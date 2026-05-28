(function () {
  'use strict';

  // ============================================================
  //  設定
  // ============================================================
  const FAX_FIELD_CODE   = 'FAX';
  const CSV_FILENAME     = 'fax_list.csv';
  const BUTTON_ID        = 'download-fax-csv-button';
  const KUC_CDN_URL      = 'https://unpkg.com/kintone-ui-component/umd/kuc.min.js';
  const ENCODING_CDN_URL = 'https://unpkg.com/encoding-japanese@2.2.0/encoding.min.js';
  const TARGET_VIEW_NAME = 'FAXリスト';
  const DELAY_MS         = 2000;

  // 除外パターン — 実質的に意味のない値を弾く
  const INVALID_PATTERN = /^[\s\-\uFF0D\u30FC\u2015\u2212\u2010\u2011]*$/;

  // ============================================================
  //  外部ライブラリを動的に読み込む（汎用）
  // ============================================================
  function loadScript(url, check) {
    if (check()) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var script  = document.createElement('script');
      script.src  = url;
      script.onload  = resolve;
      script.onerror = function () {
        reject(new Error(url + ' の読み込みに失敗しました'));
      };
      document.head.appendChild(script);
    });
  }

  function loadKuc() {
    return loadScript(KUC_CDN_URL, function () {
      return typeof Kuc !== 'undefined';
    });
  }

  function loadEncoding() {
    return loadScript(ENCODING_CDN_URL, function () {
      return typeof Encoding !== 'undefined';
    });
  }

  // ============================================================
  //  指定ミリ秒待つ
  // ============================================================
  function delay(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  // ============================================================
  //  kintone REST API で全レコードを取得
  //  offset 10,000 件制限を回避する $id カーソル方式
  // ============================================================
  function fetchAllRecords(appId, query, fields) {
    const records = [];
    const limit   = 500;

    const reqFields = fields.indexOf('$id') === -1
      ? ['$id'].concat(fields)
      : fields;

    function getRecords(lastId) {
      var idCondition = '$id > ' + lastId;
      var fullQuery;
      if (query) {
        fullQuery = '(' + query + ') and ' + idCondition;
      } else {
        fullQuery = idCondition;
      }
      fullQuery += ' order by $id asc limit ' + limit;

      var params = {
        app:    appId,
        query:  fullQuery,
        fields: reqFields,
      };

      return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
        .then(function (resp) {
          Array.prototype.push.apply(records, resp.records);
          if (resp.records.length === limit) {
            var newLastId = resp.records[resp.records.length - 1]['$id'].value;
            return getRecords(newLastId);
          }
          return records;
        });
    }

    return getRecords(0);
  }

  // ============================================================
  //  CSV 文字列を Shift_JIS でダウンロード
  // ============================================================
  function downloadCsv(values) {
    var csv = 'FAX\r\n';
    values.forEach(function (v) {
      csv += '"' + v.replace(/"/g, '""') + '"\r\n';
    });

    // Unicode 文字列 → Unicode コード配列 → Shift_JIS コード配列
    var unicodeArray  = Encoding.stringToCode(csv);
    var sjisArray     = Encoding.convert(unicodeArray, 'SJIS', 'UNICODE');
    var uint8Array    = new Uint8Array(sjisArray);

    var blob = new Blob([uint8Array], { type: 'text/csv; charset=Shift_JIS' });
    var url  = URL.createObjectURL(blob);
    var a    = document.createElement('a');
    a.href     = url;
    a.download = CSV_FILENAME;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ============================================================
  //  一覧画面表示イベント
  // ============================================================
  kintone.events.on('app.record.index.show', function (event) {

    // 一覧名が「FAXリスト」でなければ何もしない
    if (event.viewName !== TARGET_VIEW_NAME) {
      return event;
    }

    if (document.getElementById(BUTTON_ID)) {
      return event;
    }

    // 2秒遅延 → ライブラリ読み込み → ボタン生成
    delay(DELAY_MS)
      .then(function () {
        return Promise.all([loadKuc(), loadEncoding()]);
      })
      .then(function () {

        // 遅延中に一覧が切り替わっていた場合のガード
        if (document.getElementById(BUTTON_ID)) {
          return;
        }

        var headerSpace = kintone.app.getHeaderMenuSpaceElement();
        if (!headerSpace) return;

        var button = new Kuc.Button({
          text: 'FAX送信リスト書き出し',
          type: 'normal',
          id:   BUTTON_ID,
        });

        button.addEventListener('click', function () {

          button.disabled = true;
          button.text     = '取得中...';

          var appId = kintone.app.getId();
          var query = kintone.app.getQueryCondition() || '';

          fetchAllRecords(appId, query, [FAX_FIELD_CODE])
            .then(function (records) {

              var seen   = {};
              var result = [];

              records.forEach(function (rec) {
                var val = (rec[FAX_FIELD_CODE] || {}).value;
                if (!val) return;

                val = val.trim();
                if (INVALID_PATTERN.test(val)) return;
                if (seen[val]) return;
                seen[val] = true;
                result.push(val);
              });

              if (result.length === 0) {
                alert('ダウンロード対象の FAX データがありません。');
                return;
              }

              downloadCsv(result);
              alert(result.length + ' 件の FAX をダウンロードしました。');
            })
            .catch(function (err) {
              console.error(err);
              alert('エラーが発生しました。\n' + JSON.stringify(err));
            })
            .then(function () {
              button.disabled = false;
              button.text     = 'FAX送信リスト書き出し';
            });
        });

        headerSpace.appendChild(button);
      })
      .catch(function (err) {
        console.error(err);
      });

    return event;
  });

})();
