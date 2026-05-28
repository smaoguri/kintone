(function () {
  'use strict';

  // ============================================================
  // 設定値
  // ============================================================
  const TARGET_APP_ID = 31;

  // 同期するフィールドコード
  const SYNC_FIELDS = [
    '通常fee',
    '入金期限',
    'FAX状況',
    '契約状況',
    '契約書_URL',
    '掲載許可',
    '初回限定',
    '紹介NG',
  ];

  // キー項目
  const KEY = {
    corporateNumber: '法人番号',
    companyName: '企業名',
    address: '法人所在地',
    phone: '法人電話番号',
    representative: '法人代表者',
  };

  // 発火条件: 以下のいずれかのフィールドが TRIGGER_VALUES を含むこと
  const TRIGGER_FIELDS = ['FAX状況', '契約状況'];
  const TRIGGER_VALUES = ['OK', 'NG'];

  const SWAL_CDN = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.all.min.js';

  // ============================================================
  // SweetAlert2 ローダー
  // ============================================================
  let swalPromise = null;
  function loadSwal() {
    if (window.Swal) return Promise.resolve(window.Swal);
    if (swalPromise) return swalPromise;
    swalPromise = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = SWAL_CDN;
      s.onload  = function () { resolve(window.Swal); };
      s.onerror = function () { reject(new Error('SweetAlert2の読み込みに失敗しました')); };
      document.head.appendChild(s);
    });
    return swalPromise;
  }
  // 事前読み込み
  loadSwal().catch(function () {});

  function notify(opts) {
    return loadSwal().then(function (Swal) {
      return Swal.fire(opts);
    }).catch(function (e) {
      console.error(e);
      const msg = (opts.text || opts.html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
      alert((opts.title || '') + '\n\n' + msg);
    });
  }

  // ============================================================
  // ユーティリティ
  // ============================================================
  function fetchRecords(appId, query) {
    return kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', {
      app: appId,
      query: query + ' limit 500',
    });
  }

  function updateRecords(appId, records) {
    if (!records.length) return Promise.resolve();
    const chunks = [];
    for (let i = 0; i < records.length; i += 100) {
      chunks.push(records.slice(i, i + 100));
    }
    return chunks.reduce(function (promise, chunk) {
      return promise.then(function () {
        return kintone.api(kintone.api.url('/k/v1/records.json', true), 'PUT', {
          app: appId,
          records: chunk,
        });
      });
    }, Promise.resolve());
  }

  function esc(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  }

  function val(record, fieldCode) {
    const field = record[fieldCode];
    if (!field) return '';
    if (Array.isArray(field.value)) return field.value;
    return field.value || '';
  }

  function normalize(v) {
    if (v == null) return '';
    if (Array.isArray(v)) return v.slice().sort().join('|');
    return String(v);
  }

  // ============================================================
  // 発火条件チェック
  // ============================================================
  function shouldRun(record) {
    // 法人番号が空ならスキップ
    const corp = val(record, KEY.corporateNumber);
    if (!corp) return false;

    // FAX状況 or 契約状況 が OK/NG を含む
    return TRIGGER_FIELDS.some(function (f) {
      const v = val(record, f);
      if (!v) return false;
      if (Array.isArray(v)) return v.some(function (x) { return TRIGGER_VALUES.indexOf(x) >= 0; });
      return TRIGGER_VALUES.indexOf(v) >= 0;
    });
  }

  // ============================================================
  // 検索戦略（優先順位）
  // ============================================================
  function buildSearchStrategies(record) {
    const corpNum = val(record, KEY.corporateNumber);
    const name    = val(record, KEY.companyName);
    const addr    = val(record, KEY.address);
    const phone   = val(record, KEY.phone);
    const rep     = val(record, KEY.representative);

    const strategies = [];

    if (corpNum) {
      strategies.push({
        label: '法人番号',
        query: KEY.corporateNumber + ' = "' + esc(corpNum) + '"',
      });
    }
    if (name && addr) {
      strategies.push({
        label: '企業名＋法人所在地',
        query: KEY.companyName + ' = "' + esc(name) + '" and ' +
               KEY.address + ' = "' + esc(addr) + '"',
      });
    }
    if (name && phone) {
      strategies.push({
        label: '企業名＋法人電話番号',
        query: KEY.companyName + ' = "' + esc(name) + '" and ' +
               KEY.phone + ' = "' + esc(phone) + '"',
      });
    }
    if (name && phone && rep) {
      strategies.push({
        label: '企業名＋法人電話番号＋法人代表者',
        query: KEY.companyName + ' = "' + esc(name) + '" and ' +
               KEY.phone + ' = "' + esc(phone) + '" and ' +
               KEY.representative + ' = "' + esc(rep) + '"',
      });
    }
    return strategies;
  }

  function buildUpdatePayload(record) {
    const payload = {};
    SYNC_FIELDS.forEach(function (f) {
      if (record[f] !== undefined) {
        payload[f] = { value: record[f].value };
      }
    });
    return payload;
  }

  function findMatchingRecords(strategies, currentRecordId) {
    return strategies.reduce(function (chain, strategy, index) {
      return chain.then(function (state) {
        if (state.found) return state;
        const exclusion = '$id != "' + currentRecordId + '"';
        const fullQuery = strategy.query + ' and ' + exclusion;
        console.log('[kintone-sync] 検索 優先度' + (index + 1) + '（' + strategy.label + '）: ' + fullQuery);
        return fetchRecords(TARGET_APP_ID, fullQuery).then(function (resp) {
          if (resp.records.length > 0) {
            console.log('[kintone-sync] ヒット: ' + resp.records.length + '件（' + strategy.label + '）');
            return { found: true, records: resp.records, label: strategy.label };
          }
          return state;
        });
      });
    }, Promise.resolve({ found: false, records: [], label: '' }));
  }

  // ============================================================
  // 更新後の検証
  // ============================================================
  function verifyUpdates(targetIds, sourceRecord) {
    const query = '$id in (' + targetIds.join(',') + ') limit 500';
    return kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', {
      app: TARGET_APP_ID,
      query: query,
      fields: ['$id'].concat(SYNC_FIELDS),
    }).then(function (resp) {
      const failures = [];
      resp.records.forEach(function (r) {
        const diff = [];
        SYNC_FIELDS.forEach(function (f) {
          const expected = normalize(sourceRecord[f] && sourceRecord[f].value);
          const actual   = normalize(r[f] && r[f].value);
          if (expected !== actual) {
            diff.push(f + '（期待:"' + expected + '" / 実際:"' + actual + '"）');
          }
        });
        if (diff.length) {
          failures.push('<b>id=' + r.$id.value + '</b><br>' + diff.join('<br>'));
        }
      });
      return { total: resp.records.length, failures: failures };
    });
  }

  // ============================================================
  // メインイベント
  // ============================================================
  const events = [
    'app.record.create.submit.success',
    'app.record.edit.submit.success',
    'app.record.index.edit.submit.success',
  ];

  kintone.events.on(events, function (event) {
    const record = event.record;
    const currentRecordId = (event.recordId) || (record.$id && record.$id.value);

    // --- 発火条件 ---
    if (!shouldRun(record)) {
      console.log('[kintone-sync] 発火条件を満たさないためスキップ');
      return event;
    }

    const strategies = buildSearchStrategies(record);
    if (!strategies.length) {
      console.log('[kintone-sync] 更新キーが空のためスキップ');
      return event;
    }

    const updatePayload = buildUpdatePayload(record);

    return findMatchingRecords(strategies, currentRecordId)
      .then(function (state) {
        if (!state.found) {
          console.log('[kintone-sync] 一致するレコードが見つかりませんでした');
          notify({
            icon: 'info',
            title: '更新対象なし',
            text: '一致するレコードが見つかりませんでした。',
            toast: true,
            position: 'top-end',
            timer: 3000,
            showConfirmButton: false,
          });
          return event;
        }

        const matched = state.records;
        const targetIds = matched.map(function (r) { return r.$id.value; });
        const updateList = matched.map(function (r) {
          return { id: r.$id.value, record: updatePayload };
        });

        console.log('[kintone-sync] 更新対象: ' + updateList.length + '件（' + state.label + '）');

        return updateRecords(TARGET_APP_ID, updateList)
          .then(function () {
            console.log('[kintone-sync] 更新完了。検証開始');
            return verifyUpdates(targetIds, record);
          })
          .then(function (result) {
            if (result.failures.length) {
              console.error('[kintone-sync] 検証NG:', result.failures);
              notify({
                icon: 'warning',
                title: '他レコード更新：検証で不一致',
                html:
                  '一致キー: <b>' + state.label + '</b><br>' +
                  '不一致: <b>' + result.failures.length + '</b> / ' + result.total + ' 件<br><br>' +
                  '<div style="text-align:left;max-height:300px;overflow:auto;font-size:12px;">' +
                  result.failures.slice(0, 10).join('<hr>') +
                  (result.failures.length > 10 ? '<hr>...他 ' + (result.failures.length - 10) + ' 件' : '') +
                  '</div>',
                width: 600,
              });
            } else {
              console.log('[kintone-sync] 検証OK: ' + result.total + '件');
              notify({
                icon: 'success',
                title: '他レコード更新 完了',
                text: state.label + ' で ' + result.total + ' 件を更新・検証しました。',
                toast: true,
                position: 'top-end',
                timer: 2500,
                showConfirmButton: false,
              });
            }
            return event;
          });
      })
      .catch(function (error) {
        console.error('[kintone-sync] エラー:', error);
        notify({
          icon: 'error',
          title: '他レコード更新エラー',
          text: (error && error.message) ? error.message : String(error),
        });
        return event;
      });
  });
})();
