/**
 * ボイスFB確認タスク登録プラグイン
 *
 * レコード詳細画面にボタンを設置し、Chatwork にタスクを登録する。
 * タスクのあて先はダイアログで選択可能（肥田尚大さん / 森田真悠さん / 両方）。
 *
 * ※ Chatwork API へのリクエストは kintone.proxy を経由して
 *   CORS 制約を回避しています。
 */
(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // 定数定義
  // ─────────────────────────────────────────────
  var CONFIG = {
    SPACE_ELEMENT_ID: 'button',
    BUTTON_LABEL:     'Chatworkタスク登録',

    FIELD: {
      ASSIGNEE: '担当者',
    },

    CHATWORK: {
      API_BASE_URL:  'https://api.chatwork.com/v2',
      API_TOKEN:     '887261d05302b4f15278843a6cec0989',
      ROOM_ID:       '433991292',
      // 送付先を配列で管理
      TO_MEMBERS: [
        { ACCOUNT_ID: '11294215', NAME: '肥田尚大' },
        { ACCOUNT_ID: '9775929', NAME: '森田真悠' },
      ],
    },

    // デフォルトメッセージ
    DEFAULT_MESSAGE: 'ボイス確認お願いします',

    SWAL2_CSS_URL: 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css',
    SWAL2_JS_URL:  'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.all.min.js',
  };

  // ─────────────────────────────────────────────
  // SweetAlert2 動的読み込み
  // ─────────────────────────────────────────────
  function loadCSS(url) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('link[href="' + url + '"]')) {
        resolve();
        return;
      }
      var link  = document.createElement('link');
      link.rel  = 'stylesheet';
      link.href = url;
      link.addEventListener('load', resolve);
      link.addEventListener('error', function () {
        reject(new Error('CSS の読み込みに失敗しました: ' + url));
      });
      document.head.appendChild(link);
    });
  }

  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + url + '"]')) {
        resolve();
        return;
      }
      var script  = document.createElement('script');
      script.src  = url;
      script.addEventListener('load', resolve);
      script.addEventListener('error', function () {
        reject(new Error('スクリプトの読み込みに失敗しました: ' + url));
      });
      document.body.appendChild(script);
    });
  }

  function loadSwal2() {
    if (window.Swal) {
      return Promise.resolve(window.Swal);
    }
    return loadCSS(CONFIG.SWAL2_CSS_URL)
      .then(function () { return loadScript(CONFIG.SWAL2_JS_URL); })
      .then(function () { return window.Swal; });
  }

  // ─────────────────────────────────────────────
  // レコード URL 生成
  // ─────────────────────────────────────────────
  function buildRecordURL() {
    var appId    = kintone.app.getId();
    var recordId = kintone.app.record.getId();
    return location.origin + '/k/' + appId + '/show#record=' + recordId;
  }

  // ─────────────────────────────────────────────
  // チェックボックス HTML を生成
  // ─────────────────────────────────────────────
  function buildMemberCheckboxesHTML() {
    var html = '<div id="swal-member-checkboxes" style="text-align:left; margin-bottom:12px;">'
      + '<label style="display:block; font-size:13px; font-weight:700; margin-bottom:6px;">あて先（1人以上選択）</label>';

    CONFIG.CHATWORK.TO_MEMBERS.forEach(function (m, i) {
      html += '<label style="display:inline-flex; align-items:center; margin-right:16px; font-size:14px; cursor:pointer;">'
        + '<input type="checkbox" class="swal-member-cb" value="' + i + '" checked '
        + 'style="width:18px; height:18px; margin-right:6px; cursor:pointer;">'
        + m.NAME + 'さん'
        + '</label>';
    });

    html += '</div>';
    return html;
  }

  // ─────────────────────────────────────────────
  // 選択されたメンバーを取得
  // ─────────────────────────────────────────────
  function getSelectedMembers() {
    var checkboxes = document.querySelectorAll('.swal-member-cb:checked');
    var selected = [];
    checkboxes.forEach(function (cb) {
      var idx = parseInt(cb.value, 10);
      selected.push(CONFIG.CHATWORK.TO_MEMBERS[idx]);
    });
    return selected;
  }

  // ─────────────────────────────────────────────
  // Chatwork タスク登録（kintone.proxy 経由）
  // ─────────────────────────────────────────────
  function createChatworkTask(body, selectedMembers) {
    var url = CONFIG.CHATWORK.API_BASE_URL
      + '/rooms/' + CONFIG.CHATWORK.ROOM_ID + '/tasks';

    var headers = {
      'X-ChatWorkToken': CONFIG.CHATWORK.API_TOKEN,
      'Content-Type':    'application/x-www-form-urlencoded',
    };

    // to_ids はカンマ区切りで複数人指定（選択されたメンバーのみ）
    var toIds = selectedMembers.map(function (m) {
      return m.ACCOUNT_ID;
    }).join(',');

    var params = 'body='         + encodeURIComponent(body)
      + '&to_ids='     + encodeURIComponent(toIds)
      + '&limit_type=' + encodeURIComponent('none');

    return kintone.proxy(url, 'POST', headers, params)
      .then(function (args) {
        var responseBody = args[0];
        var statusCode   = args[1];

        if (statusCode >= 200 && statusCode < 300) {
          return JSON.parse(responseBody);
        }
        throw new Error(
          'Chatwork API エラー (HTTP ' + statusCode + '): ' + responseBody
        );
      });
  }

  // ─────────────────────────────────────────────
  // ボタン生成
  // ─────────────────────────────────────────────
  function createButton() {
    var button       = document.createElement('button');
    button.id        = 'chatwork-task-button';
    button.innerText = CONFIG.BUTTON_LABEL;
    button.type      = 'button';

    button.style.cssText = [
      'display: inline-block',
      'box-sizing: border-box',
      'padding: 0 16px',
      'min-width: 163px',
      'height: 48px',
      'text-align: center',
      'line-height: 48px',
      'border: 1px solid #e3e7e8',
      'background-color: #3498db',
      'color: #fff',
      'font-size: 16px',
      'font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif',
      'position: relative',
      'margin-left: 16px',
      'cursor: pointer',
      'outline: 0',
      'user-select: none',
      '-webkit-appearance: button',
      'text-transform: none',
      'overflow: visible',
      'word-wrap: break-word',
      'border-radius: 4px',
      'transition: background-color 0.2s, box-shadow 0.2s',
    ].join('; ') + ';';

    button.addEventListener('mouseenter', function () {
      button.style.backgroundColor = '#2a80b9';
    });
    button.addEventListener('mouseleave', function () {
      button.style.backgroundColor = '#3498db';
    });

    return button;
  }

  // ─────────────────────────────────────────────
  // ボタン押下時のハンドラ
  // ─────────────────────────────────────────────
  function handleButtonClick() {
    loadSwal2().then(function (Swal) {

      var record    = kintone.app.record.get().record;
      var assignees = record[CONFIG.FIELD.ASSIGNEE].value;

      if (!assignees || assignees.length === 0) {
        Swal.fire({
          icon:  'warning',
          title: '担当者未設定',
          text:  '担当者が設定されていません。レコードを編集して担当者を設定してください。',
        });
        return;
      }

      var assigneeNames = assignees.map(function (user) {
        return user.name;
      }).join('、');

      var recordURL = buildRecordURL();

      // メンバー選択チェックボックス + 情報表示 + メッセージ入力
      var dialogHTML =
        buildMemberCheckboxesHTML()
        + '<div style="text-align:left; line-height:1.8; font-size:14px; margin-bottom:12px;">'
        + '<b>依頼者：</b>' + assigneeNames + '<br>'
        + '<b>URL：</b><span style="word-break:break-all;">' + recordURL + '</span>'
        + '</div>'
        + '<label style="display:block; text-align:left; font-size:13px; font-weight:700; margin-bottom:4px;">メッセージ</label>';

      Swal.fire({
        title: 'タスクを登録しますか？',
        html:  dialogHTML,
        input:            'textarea',
        inputValue:       CONFIG.DEFAULT_MESSAGE,
        inputAttributes:  {
          style: 'font-size:14px; line-height:1.6; resize:vertical; min-height:60px;',
        },
        icon:               'question',
        showCancelButton:    true,
        confirmButtonText:  '登録する',
        cancelButtonText:   'キャンセル',
        confirmButtonColor: '#3498db',
        cancelButtonColor:  '#6e7881',
        reverseButtons:      true,
        preConfirm: function (message) {
          // メッセージのバリデーション
          if (!message || !message.trim()) {
            Swal.showValidationMessage('メッセージを入力してください。');
            return false;
          }
          // あて先のバリデーション
          var selected = getSelectedMembers();
          if (selected.length === 0) {
            Swal.showValidationMessage('あて先を1人以上選択してください。');
            return false;
          }
          // 選択されたメンバーとメッセージを返す
          return {
            message:         message.trim(),
            selectedMembers: selected,
          };
        },
      }).then(function (result) {
        if (!result.isConfirmed) {
          return;
        }

        var message         = result.value.message;
        var selectedMembers = result.value.selectedMembers;

        // あて先の表示名一覧（選択されたメンバーのみ）
        var toNamesDisplay = selectedMembers.map(function (m) {
          return m.NAME + 'さん';
        }).join('、');

        // タスク本文を組み立て（選択されたメンバーに [To:] を付与）
        var toTags = selectedMembers.map(function (m) {
          return '[To:' + m.ACCOUNT_ID + ']' + m.NAME + 'さん';
        }).join('\n');

        var taskBody = toTags + '\n'
          + '依頼者：' + assigneeNames + '\n'
          + recordURL + '\n'
          + message;

        Swal.fire({
          title:             '処理中...',
          text:              'Chatwork タスクを登録しています。',
          allowOutsideClick: false,
          allowEscapeKey:    false,
          didOpen: function () { Swal.showLoading(); },
        });

        createChatworkTask(taskBody, selectedMembers)
          .then(function () {
            Swal.fire({
              icon:  'success',
              title: 'タスク登録完了',
              text:  toNamesDisplay + 'にタスクを登録しました。',
            });
          })
          .catch(function (error) {
            Swal.fire({
              icon:  'error',
              title: 'タスク登録失敗',
              text:  error.message,
            });
          });
      });
    });
  }

  // ─────────────────────────────────────────────
  // kintone イベント登録
  // ─────────────────────────────────────────────
  kintone.events.on('app.record.detail.show', function (event) {
    if (document.getElementById('chatwork-task-button')) {
      return event;
    }

    var spaceElement = kintone.app.record.getSpaceElement(CONFIG.SPACE_ELEMENT_ID);
    if (!spaceElement) {
      console.error(
        '[Chatworkタスク登録] スペース "' + CONFIG.SPACE_ELEMENT_ID + '" が見つかりません。'
      );
      return event;
    }

    var button = createButton();
    button.addEventListener('click', handleButtonClick);
    spaceElement.appendChild(button);

    return event;
  });
})();
