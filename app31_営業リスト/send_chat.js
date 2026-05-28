(function () {
  'use strict';

  // ==========================================
  // 共通設定・定数定義
  // ==========================================
  const CHATWORK_ROOM_ID = '366063551';
  const CHATWORK_API_TOKEN = '887261d05302b4f15278843a6cec0989';
  const OFFICE_APP_ID = 31; // 事業所マスタのアプリID

  // フィールドコード定義
  const FIELD_CODES = {
    OFFICE_NAME: '事業所名',
    ADDRESS: '所在地',
    CORPORATION_NAME: '企業名',
  };

  // デバッグ設定
  const DEBUG = true;

  // KUC / ボタン共通設定
  const KUC_CDN_URL = 'https://unpkg.com/kintone-ui-component/umd/kuc.min.js';
  const DELAY_MS = 1000;
  const BUTTON_ID_INDEX = 'fee_negotiation_button_index';
  const BUTTON_ID_DETAIL_NEGOTIATION = 'fee_negotiation_button_detail';
  const BUTTON_ID_DETAIL_CLOSE = 'close_tab_button_detail';

  // ==========================================
  // ユーティリティ関数
  // ==========================================
  function debugLog(message, data) {
    if (DEBUG) {
      if (data) {
        console.log('[DEBUG] ' + message, data);
      } else {
        console.log('[DEBUG] ' + message);
      }
    }
  }

  function getLoginUserName() {
    var user = kintone.getLoginUser();
    return user.name || 'Unknown User';
  }

  // ==========================================
  // KUC ライブラリを動的に読み込む
  // ==========================================
  function loadKuc() {
    if (typeof Kuc !== 'undefined') {
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = KUC_CDN_URL;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('kintone UI Component の読み込みに失敗しました'));
      };
      document.head.appendChild(script);
    });
  }

  // ==========================================
  // 指定ミリ秒待つ
  // ==========================================
  function delay(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  // ==========================================
  // ダイアログスタイル
  // ==========================================
  function getDialogStyles() {
    return (
      '<style>' +
      '.swal2-close {' +
      '  position: absolute; top: 0; right: 0; z-index: 2;' +
      '  align-items: center; justify-content: center;' +
      '  width: 3rem; height: 3rem; padding: 0;' +
      '  transition: color 0.1s, box-shadow 0.1s;' +
      '  border: none; border-radius: 0.25rem; background: transparent;' +
      '  color: #ccc; font-family: serif; font-size: 2.5rem;' +
      '  line-height: 1.2; cursor: pointer;' +
      '}' +
      '.swal2-close:hover { transform: none; background: transparent; color: #f27474; }' +
      '.swal2-close:focus { outline: none; box-shadow: inset 0 0 0 3px rgba(100, 150, 200, 0.5); }' +
      '.swal-container-custom { text-align: left; }' +
      '.swal-input-group { margin-bottom: 1em; }' +
      '.swal-input-group label { display: block; margin-bottom: .3em; font-weight: bold; }' +
      '.swal-input-group input, .swal-input-group textarea {' +
      '  width: 100%; padding: 8px; border: 1px solid #e3e3e3;' +
      '  border-radius: 4px; box-sizing: border-box;' +
      '}' +
      '.fee-input-wrapper { position: relative; display: flex; align-items: center; }' +
      '.fee-input-wrapper input { padding-right: 30px; }' +
      '.fee-unit { position: absolute; right: 10px; color: #666; pointer-events: none; font-weight: normal; }' +
      '</style>'
    );
  }

  // ==========================================
  // 事業所の所在地を取得
  // ==========================================
  async function getOfficeAddress(officeName) {
    try {
      var escapedOfficeName = officeName.replace(/"/g, '\\"');
      var query = FIELD_CODES.OFFICE_NAME + ' = "' + escapedOfficeName + '"';

      debugLog('事業所検索クエリ:', query);

      var params = {
        app: OFFICE_APP_ID,
        query: query,
        fields: ['所在地', FIELD_CODES.OFFICE_NAME],
      };

      var resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
      debugLog('事業所検索結果:', resp);

      if (resp.records && resp.records.length > 0) {
        var matchedRecord = resp.records.find(function (record) {
          return (
            record[FIELD_CODES.OFFICE_NAME] &&
            record[FIELD_CODES.OFFICE_NAME].value === officeName
          );
        });

        if (matchedRecord && matchedRecord['所在地']) {
          return matchedRecord['所在地'].value || '';
        }
      }

      debugLog('事業所が見つかりませんでした:', officeName);
      return '';
    } catch (error) {
      console.error('事業所住所の取得エラー:', error);
      return '';
    }
  }

  // ==========================================
  // Chatworkへの送信
  // ==========================================
  async function sendToChatwork(messageBody) {
    var CHATWORK_API_ENDPOINT =
      'https://api.chatwork.com/v2/rooms/' + CHATWORK_ROOM_ID + '/messages';

    var [response, status] = await kintone.proxy(
      CHATWORK_API_ENDPOINT,
      'POST',
      {
        'X-ChatWorkToken': CHATWORK_API_TOKEN,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      'body=' + encodeURIComponent(messageBody)
    );

    var responseBody = response ? JSON.parse(response) : null;

    if (status === 200 && responseBody && responseBody.message_id) {
      return responseBody;
    } else {
      throw { name: 'ChatworkAPIError', response: responseBody };
    }
  }

  // ==========================================
  // エラーハンドリング
  // ==========================================
  function handleError(error) {
    console.error(error);

    if (error.isDismissed) return;

    var title = '予期せぬエラー';
    var html =
      '<p>処理中に予期せぬエラーが発生しました。開発者コンソールをご確認ください。</p>';

    if (error.name === 'ChatworkAPIError') {
      title = 'Chatwork送信エラー';
      var detailedError = error.response
        ? JSON.stringify(error.response.errors, null, 2)
        : '不明なAPIエラー';
      html =
        '<p style="text-align: left;">Chatwork APIがエラーを返しました。<br>以下のエラー内容をご確認ください。</p>' +
        '<pre class="swal-error-details">' +
        detailedError +
        '</pre>' +
        '<p style="text-align: left; margin-top: 1em;"><b>APIトークンは正しいですか？<br>トークンに必要な権限(スコープ)はありますか？</b><br>設定を再度ご確認ください。</p>';
    }

    Swal.fire({ icon: 'error', title: title, html: html });
  }

  // ==========================================
  // 手数料交渉相談ダイアログ
  // ==========================================
  async function showFeeNegotiationDialog(record) {
    var defaultCorporationName = '';
    var defaultOfficeName = '';
    var defaultAddress = '';

    if (record && record[FIELD_CODES.CORPORATION_NAME]) {
      defaultCorporationName = record[FIELD_CODES.CORPORATION_NAME].value || '';
    }
    if (record && record[FIELD_CODES.OFFICE_NAME]) {
      defaultOfficeName = record[FIELD_CODES.OFFICE_NAME].value || '';
    }
    if (record && record[FIELD_CODES.ADDRESS]) {
      defaultAddress = record[FIELD_CODES.ADDRESS].value || '';
    }

    var result = await Swal.fire({
      title: '手数料交渉相談',
      width: '700px',
      html:
        getDialogStyles() +
        '<div class="swal-container-custom">' +
        '  <div class="swal-input-group">' +
        '    <label>⚫︎法人名：</label>' +
        '    <input type="text" id="swal-corporation-name" placeholder="株式会社〇〇" value="' +
        defaultCorporationName +
        '">' +
        '  </div>' +
        '  <div class="swal-input-group" style="margin-left: 20px;">' +
        '    <label>└事業所名：</label>' +
        '    <input type="text" id="swal-office-name" placeholder="事業所名を入力してください" value="' +
        defaultOfficeName +
        '">' +
        '  </div>' +
        '  <div class="swal-input-group">' +
        '    <label>⚫︎住所：</label>' +
        '    <input type="text" id="swal-address" placeholder="住所を入力してください" value="' +
        defaultAddress +
        '">' +
        '  </div>' +
        '  <div class="swal-input-group">' +
        '    <label>⚫︎HP URL：</label>' +
        '    <input type="text" id="swal-url" placeholder="https://example.com">' +
        '  </div>' +
        '  <div class="swal-input-group">' +
        '    <label>⚫︎希望手数料：</label>' +
        '    <div class="fee-input-wrapper">' +
        '      <input type="number" id="swal-desired-fee" placeholder="20" min="0" max="100" step="0.1">' +
        '      <span class="fee-unit">%</span>' +
        '    </div>' +
        '  </div>' +
        '  <div class="swal-input-group">' +
        '    <label>⚫︎交渉が必要な理由：</label>' +
        '    <textarea id="swal-reason" rows="3" placeholder="交渉が必要な理由を記入してください"></textarea>' +
        '  </div>' +
        '</div>',
      confirmButtonText: '送信',
      confirmButtonColor: '#3498db',
      showCancelButton: true,
      cancelButtonText: 'キャンセル',
      showCloseButton: true,
      focusConfirm: false,
      didOpen: function () {
        var officeNameInput = document.getElementById('swal-office-name');
        var addressInput = document.getElementById('swal-address');

        officeNameInput.addEventListener('blur', async function () {
          var officeName = this.value.trim();
          if (officeName && !addressInput.value) {
            try {
              var address = await getOfficeAddress(officeName);
              if (address) {
                addressInput.value = address;
              }
            } catch (error) {
              console.error('住所取得エラー:', error);
            }
          }
        });

        var feeInput = document.getElementById('swal-desired-fee');
        feeInput.addEventListener('input', function () {
          var value = parseFloat(this.value);
          if (value > 100) {
            this.value = 100;
          } else if (value < 0) {
            this.value = 0;
          }
        });
      },
      preConfirm: function () {
        var feeValue = document.getElementById('swal-desired-fee').value;
        return {
          corporationName: document.getElementById('swal-corporation-name').value,
          officeName: document.getElementById('swal-office-name').value,
          address: document.getElementById('swal-address').value,
          url: document.getElementById('swal-url').value,
          desiredFee: feeValue ? feeValue + '%' : '',
          reason: document.getElementById('swal-reason').value,
        };
      },
    });

    if (!result.isConfirmed) return;

    var messageBody = createFeeNegotiationMessage(result.value);
    await sendToChatwork(messageBody);
    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
  }

  // ==========================================
  // メッセージ作成関数
  // ==========================================
  function createFeeNegotiationMessage(data) {
    return [
      '[toall]',
      '担当者:' + getLoginUserName(),
      '',
      '【手数料交渉相談】',
      '⚫︎法人名:' + data.corporationName,
      '└事業所名:' + data.officeName,
      '⚫︎住所:' + data.address,
      '⚫︎HP URL:' + data.url,
      '⚫︎希望手数料:' + data.desiredFee,
      '⚫︎交渉が必要な理由:' + data.reason,
    ].join('\n');
  }

  // ==========================================
  // 一覧画面にボタンを表示
  // ==========================================
  kintone.events.on('app.record.index.show', function (event) {
    if (document.getElementById(BUTTON_ID_INDEX)) {
      return event;
    }

    delay(DELAY_MS)
      .then(function () {
        return loadKuc();
      })
      .then(function () {
        if (document.getElementById(BUTTON_ID_INDEX)) {
          return;
        }

        var button = new Kuc.Button({
          text: '手数料交渉相談',
          type: 'normal',
          id: BUTTON_ID_INDEX,
        });

        button.addEventListener('click', async function () {
          try {
            await showFeeNegotiationDialog(null);
          } catch (error) {
            handleError(error);
          }
        });

        var headerSpace = kintone.app.getHeaderMenuSpaceElement();
        if (headerSpace) {
          headerSpace.appendChild(button);
        }
      })
      .catch(function (err) {
        console.error(err);
      });

    return event;
  });

  // ==========================================
  // 詳細画面にボタンを表示
  // ==========================================
  kintone.events.on('app.record.detail.show', function (event) {
    var record = event.record;

    delay(DELAY_MS)
      .then(function () {
        return loadKuc();
      })
      .then(function () {
        var headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
        if (!headerSpace) return;

        // 1. 手数料交渉相談ボタン
        if (!document.getElementById(BUTTON_ID_DETAIL_NEGOTIATION)) {
          var negotiationButton = new Kuc.Button({
            text: '手数料交渉相談',
            type: 'normal',
            id: BUTTON_ID_DETAIL_NEGOTIATION,
          });

          negotiationButton.addEventListener('click', async function () {
            try {
              await showFeeNegotiationDialog(record);
            } catch (error) {
              handleError(error);
            }
          });

          headerSpace.appendChild(negotiationButton);
        }

        // 2. タブを閉じるボタン
        if (!document.getElementById(BUTTON_ID_DETAIL_CLOSE)) {
          var closeButton = new Kuc.Button({
            text: 'タブを閉じる',
            type: 'normal',
            id: BUTTON_ID_DETAIL_CLOSE,
          });

          closeButton.addEventListener('click', function () {
            window.close();
          });

          headerSpace.appendChild(closeButton);
        }
      })
      .catch(function (err) {
        console.error(err);
      });

    return event;
  });
})();
