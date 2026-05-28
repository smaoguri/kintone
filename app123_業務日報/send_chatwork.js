(function () {
  'use strict';

  // ============================================================
  //  設定値
  // ============================================================
  var CONFIG = {
    CHATWORK_API_TOKEN: '887261d05302b4f15278843a6cec0989',
    CHATWORK_ROOM_ID: '366063551',
  };

  // ============================================================
  //  フィールドコード定義
  // ============================================================
  var FIELDS = {
    RECORD_NO: '$id',
    DATE: '日付',
    USER: 'ユーザー',
    JISSEKI: '実績',
    KOUDOU: '行動量',
    COMMIT: 'コミット宣言',
    OD_TEL: 'OD架電',
    FURIKAERI: '本日の振り返り',
    SOUDAN: '相談・ヘルプ',
  };

  // ============================================================
  //  ボタンスタイル定義
  // ============================================================
  var BUTTON_STYLES = {
    display: 'inline-block',
    boxSizing: 'border-box',
    padding: '0 16px',
    minWidth: '163px',
    height: '48px',
    textAlign: 'center',
    lineHeight: '48px',
    border: '1px solid #e3e7e8',
    backgroundColor: '#3498db',
    color: '#fff',
    fontSize: '16px',
    fontFamily: '"メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif',
    fontWeight: '400',
    position: 'relative',
    marginLeft: '16px',
    userSelect: 'none',
    cursor: 'pointer',
    outline: '0',
    overflow: 'visible',
    textTransform: 'none',
    WebkitAppearance: 'button',
    WebkitTextSizeAdjust: '100%',
    wordWrap: 'break-word',
    borderRadius: '0',
    textDecoration: 'none',
    transition: 'background-color 0.2s, box-shadow 0.2s',
  };

  // ============================================================
  //  レコード詳細画面表示時にボタンを設置
  // ============================================================
  kintone.events.on('app.record.detail.show', function (event) {

    if (document.getElementById('btn-chatwork-send')) {
      return event;
    }

    var button = document.createElement('button');
    button.id = 'btn-chatwork-send';
    button.type = 'button';
    button.textContent = 'Chatworkに送信';

    Object.keys(BUTTON_STYLES).forEach(function (key) {
      button.style[key] = BUTTON_STYLES[key];
    });

    button.addEventListener('mouseenter', function () {
      button.style.backgroundColor = '#2a80b9';
    });
    button.addEventListener('mouseleave', function () {
      button.style.backgroundColor = '#3498db';
    });
    button.addEventListener('mousedown', function () {
      button.style.backgroundColor = '#2176a9';
    });
    button.addEventListener('mouseup', function () {
      button.style.backgroundColor = '#2a80b9';
    });

    button.addEventListener('click', function () {
      sendToChatwork(event.record);
    });

    var targetContainer = document.querySelector(
      '.gaia-argoui-app-toolbar-statusmenu .gaia-app-statusbar-actionlist-wrapper'
    );

    if (targetContainer) {
      targetContainer.appendChild(button);
      var statusBar = document.querySelector(
        '.gaia-argoui-app-toolbar-statusmenu .gaia-app-statusbar'
      );
      if (statusBar) {
        statusBar.style.display = '';
      }
    } else {
      var headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
      if (headerSpace) {
        headerSpace.appendChild(button);
      }
    }

    return event;
  });

  // ============================================================
  //  Chatwork 送信処理（SweetAlert2 版）
  // ============================================================
  function sendToChatwork(record) {

    // --- レコード URL ---
    var appId = kintone.app.getId();
    var recordId = record[FIELDS.RECORD_NO].value;
    var subdomain = location.hostname;
    var recordUrl = 'https://' + subdomain + '/k/' + appId + '/show#record=' + recordId;

    // --- ユーザー名 ---
    var userName = getUserName(record);

    // --- 値取得ヘルパー ---
    var v = function (fieldCode) {
      var val = record[fieldCode] ? record[fieldCode].value : '';
      return val || '-';
    };

    // --- メッセージ本文 ---
    var message = [
      '[info][title]📋 日報が提出されました[/title]',
      '📅 日付　　：' + v(FIELDS.DATE),
      '👤 ユーザー：' + (userName || '-'),
      '',
      '━━━━━━━━━━━━━━━━━━━━',
      '',
      '■ 実績',
      v(FIELDS.JISSEKI),
      '',
      '■ 行動量',
      v(FIELDS.KOUDOU),
      '',
      '■ コミット宣言',
      v(FIELDS.COMMIT),
      '',
      '■ OD架電',
      v(FIELDS.OD_TEL),
      '',
      '■ 本日の振り返り・ナレッジ（気づき）',
      v(FIELDS.FURIKAERI),
      '',
      '■ 相談・ヘルプ（上司へ）',
      v(FIELDS.SOUDAN),
      '',
      '━━━━━━━━━━━━━━━━━━━━',
      '🔗 レコード URL',
      recordUrl,
      '[/info]',
    ].join('\n');

    // --- プレビュー用 HTML ---
    var previewHtml = ''
      + '<div style="text-align:left; font-size:13px; line-height:1.7; max-height:400px; overflow-y:auto; padding:12px 16px; background:#f8f9fa; border-radius:8px; border:1px solid #e3e3e3;">'
      +   '<table style="width:100%; border-collapse:collapse; margin-bottom:12px;">'
      +     '<tr>'
      +       '<td style="padding:4px 8px; color:#666; white-space:nowrap; vertical-align:top;">📅 日付</td>'
      +       '<td style="padding:4px 8px; font-weight:bold;">' + escapeHtml(v(FIELDS.DATE)) + '</td>'
      +     '</tr>'
      +     '<tr>'
      +       '<td style="padding:4px 8px; color:#666; white-space:nowrap; vertical-align:top;">👤 ユーザー</td>'
      +       '<td style="padding:4px 8px; font-weight:bold;">' + escapeHtml(userName || '-') + '</td>'
      +     '</tr>'
      +   '</table>'
      +   '<hr style="border:none; border-top:1px solid #ddd; margin:8px 0;">'
      +   buildPreviewSection('実績',           FIELDS.JISSEKI, record)
      +   buildPreviewSection('行動量',         FIELDS.KOUDOU, record)
      +   buildPreviewSection('コミット宣言',    FIELDS.COMMIT, record)
      +   buildPreviewSection('OD架電',         FIELDS.OD_TEL, record)
      +   buildPreviewSection('振り返り・ナレッジ', FIELDS.FURIKAERI, record)
      +   buildPreviewSection('相談・ヘルプ',    FIELDS.SOUDAN, record)
      +   '<hr style="border:none; border-top:1px solid #ddd; margin:8px 0;">'
      +   '<div style="font-size:12px; color:#3498db; word-break:break-all;">🔗 ' + escapeHtml(recordUrl) + '</div>'
      + '</div>';

    // =========================================================
    //  確認ダイアログ（SweetAlert2）
    // =========================================================
    Swal.fire({
      title: 'Chatworkに送信',
      html: '<p style="color:#666; margin-bottom:12px;">以下の内容で送信します。よろしいですか？</p>' + previewHtml,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: '送信する',
      cancelButtonText: 'キャンセル',
      confirmButtonColor: '#3498db',
      cancelButtonColor: '#6e7881',
      width: '640px',
      customClass: {
        popup: 'swal2-popup-custom',
      },
      showLoaderOnConfirm: true,
      allowOutsideClick: function () { return !Swal.isLoading(); },

      // 「送信する」押下時の非同期処理
      preConfirm: function () {
        var url = 'https://api.chatwork.com/v2/rooms/' + CONFIG.CHATWORK_ROOM_ID + '/messages';
        var headers = {
          'X-ChatWorkToken': CONFIG.CHATWORK_API_TOKEN,
          'Content-Type': 'application/x-www-form-urlencoded',
        };
        var body = 'body=' + encodeURIComponent(message);

        return kintone.proxy(url, 'POST', headers, body).then(function (args) {
          var statusCode = args[1];
          if (statusCode === 200) {
            return { success: true };
          } else {
            Swal.showValidationMessage('送信失敗（ステータス: ' + statusCode + '）');
            console.error('Chatwork API Error:', statusCode, args[0]);
            return { success: false };
          }
        }).catch(function (error) {
          console.error('kintone.proxy Error:', error);
          Swal.showValidationMessage('通信エラーが発生しました');
          return { success: false };
        });
      },
    }).then(function (result) {
      // =========================================================
      //  結果表示（SweetAlert2）
      // =========================================================
      if (result.isConfirmed && result.value && result.value.success) {
        Swal.fire({
          title: '送信完了',
          text: 'Chatworkに日報を送信しました！',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#3498db',
          timer: 3000,
          timerProgressBar: true,
        });
      } else if (result.isConfirmed && result.value && !result.value.success) {
        Swal.fire({
          title: '送信失敗',
          text: '送信に失敗しました。コンソールを確認してください。',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#e74c3c',
        });
      }
      // キャンセル時は何もしない
    });
  }

  // ============================================================
  //  ユーザーフィールド取得ヘルパー
  // ============================================================
  function getUserName(record) {
    var field = record[FIELDS.USER];
    if (!field || !field.value) return '';

    if (Array.isArray(field.value)) {
      return field.value.map(function (u) { return u.name; }).join(', ');
    }
    if (field.value.name) {
      return field.value.name;
    }
    return String(field.value);
  }

  // ============================================================
  //  プレビューセクション生成ヘルパー
  // ============================================================
  function buildPreviewSection(label, fieldCode, record) {
    var val = record[fieldCode] ? record[fieldCode].value : '';
    val = val || '-';
    return ''
      + '<div style="margin-bottom:10px;">'
      +   '<div style="font-weight:bold; color:#333; margin-bottom:2px;">■ ' + escapeHtml(label) + '</div>'
      +   '<div style="color:#555; white-space:pre-wrap; padding-left:4px;">' + escapeHtml(val) + '</div>'
      + '</div>';
  }

  // ============================================================
  //  HTMLエスケープ
  // ============================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

})();
