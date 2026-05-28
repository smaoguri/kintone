(function() {
  'use strict';

  // ========== 設定 ==========
  const CHATWORK_API_TOKEN = '887261d05302b4f15278843a6cec0989'; // Chatwork APIトークン
  const CHATWORK_ROOM_ID = '366063551'; // Chatwork ルームID

  // フィールドコード設定（左側の項目名 ＝ フィールドコード）
  const FIELD_SETTINGS = {
    assignee: '担当者',           // ユーザー選択
    job_seeker_name: '求職者名',
    company_name: '法人名',
    business_location: '事業所名',
    facts: '事実',                // 複数行
    background: '背景',           // 複数行
    under_consideration_na: '考案中NA', // 複数行
    next_report_timing: '次回報告タイミング' // 複数行
  };

  // ========== ボタンのスタイル定義 ==========
  const BUTTON_STYLES = `
    .chatwork-send-button {
      /* ご提示いただいたデザイン定義 */
      font-family: "メイリオ","Hiragino Kaku Gothic ProN",Meiryo,sans-serif;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      overflow-wrap: normal;
      display: inline-block;
      box-sizing: border-box;
      padding: 0px 16px;
      text-align: center;
      border: 1px solid rgb(227, 231, 232);
      background-color: rgb(247, 249, 250);
      box-shadow: rgb(255, 255, 255) 1px 1px 1px inset;
      color: rgb(52, 152, 219);
      min-width: 80px;
      max-width: 280px;
      height: 40px;
      line-height: 40px;
      font-size: 14px;
      border-radius: 4px;
      cursor: pointer;
      margin-left: 10px;
      transition: all 0.2s ease;
    }

    /* ホバー時の挙動 */
    .chatwork-send-button:hover {
      background-color: #e2f0f9;
      color: #00478e;
    }

    /* プレビュー画面のスタイル */
    .chatwork-preview-container {
      background-color: #f8f8f8;
      border-radius: 8px;
      padding: 16px;
      max-height: 500px;
      overflow-y: auto;
      text-align: left;
      font-size: 13px;
      color: #333;
      font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
    }
    .chatwork-preview-section { margin-bottom: 12px; }
    .chatwork-preview-label { font-weight: bold; margin-bottom: 4px; color: #555; }
    .chatwork-preview-value {
      background: #fff;
      border: 1px solid #ddd;
      padding: 8px;
      border-radius: 4px;
      white-space: pre-wrap;
    }
    .chatwork-divider {
      border-top: 1px dashed #ccc;
      margin: 10px 0;
    }
  `;

  // ========== SweetAlert2の読み込み ==========
  function loadSweetAlert2() {
    return new Promise((resolve) => {
      if (typeof Swal !== 'undefined') {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.all.min.js';
      script.onload = () => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
        document.head.appendChild(link);
        resolve();
      };
      document.head.appendChild(script);
    });
  }

  // ========== スタイルの追加 ==========
  function injectStyles() {
    if (document.getElementById('chatwork-send-styles')) return;
    const style = document.createElement('style');
    style.id = 'chatwork-send-styles';
    style.textContent = BUTTON_STYLES;
    document.head.appendChild(style);
  }

  // ========== ボタン作成関数 ==========
  function createButton() {
    if (document.getElementById('chatwork-button-container')) return;

    const headerMenu = kintone.app.record.getHeaderMenuSpaceElement();
    if (!headerMenu) return;

    const buttonContainer = document.createElement('div');
    buttonContainer.id = 'chatwork-button-container';
    buttonContainer.style.display = 'inline-block';
    buttonContainer.style.verticalAlign = 'top'; 

    const button = document.createElement('button');
    button.className = 'chatwork-send-button';
    
    // アイコン削除、テキストのみ
    button.textContent = 'Chatworkに送信';

    button.onclick = showPreviewAndSend;
    buttonContainer.appendChild(button);
    headerMenu.appendChild(buttonContainer);
  }

  // ========== データ取得処理 ==========
  function getPreviewData(record) {
    const getValue = (fieldCode) => {
      const field = record[fieldCode];
      if (!field) return '—';

      if (field.type === 'USER_SELECT' || field.type === 'ORGANIZATION_SELECT' || field.type === 'GROUP_SELECT') {
        if (field.value && field.value.length > 0) {
          return field.value.map(u => u.name).join('、');
        }
        return '—';
      }
      return field.value || '—';
    };

    return {
      assignee: getValue(FIELD_SETTINGS.assignee),
      jobSeekerName: getValue(FIELD_SETTINGS.job_seeker_name),
      companyName: getValue(FIELD_SETTINGS.company_name),
      businessLocation: getValue(FIELD_SETTINGS.business_location),
      facts: getValue(FIELD_SETTINGS.facts),
      background: getValue(FIELD_SETTINGS.background),
      underConsiderationNA: getValue(FIELD_SETTINGS.under_consideration_na),
      nextReportTiming: getValue(FIELD_SETTINGS.next_report_timing)
    };
  }

  // ========== メッセージ本文作成 ([toall]追加) ==========
  function createMessage(data, recordId) {
    const formatMultiLine = (val) => {
        return (val === '—') ? val : `\n${val}`;
    };

    let msg = '';
    
    // ▼ ここに [toall] を追加しました ▼
    msg += `[toall]\n`; 
    
    msg += `担当者：${data.assignee}\n`;
    msg += `【事前相談】\n`;
    msg += `求職者名：${data.jobSeekerName}\n`;
    msg += `--------------------\n`;
    msg += `法人名：${data.companyName}\n`;
    msg += `└事業所名：${data.businessLocation}\n`;
    msg += `事実：${formatMultiLine(data.facts)}\n`;
    msg += `背景：${formatMultiLine(data.background)}\n`;
    msg += `考案中NA：${formatMultiLine(data.underConsiderationNA)}\n`;
    msg += `次回報告タイミング：${formatMultiLine(data.nextReportTiming)}\n`;

    return msg;
  }

  // ========== プレビューHTML作成 ==========
  function createPreviewHtml(data) {
    const escape = (str) => {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    };

    return `
      <div class="chatwork-preview-container">
        <div style="font-weight:bold; color:#ff0000; margin-bottom:10px;">※ [toall] を付けて送信します</div>
        
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">担当者</div>
          <div class="chatwork-preview-value">${escape(data.assignee)}</div>
        </div>
        <div class="chatwork-preview-section" style="border-bottom: 2px solid #0064c8; padding-bottom:5px; margin-bottom:10px;">
          <strong>【事前相談】</strong>
        </div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">求職者名</div>
          <div class="chatwork-preview-value">${escape(data.jobSeekerName)}</div>
        </div>
        <div class="chatwork-divider">--------------------</div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">法人名</div>
          <div class="chatwork-preview-value">${escape(data.companyName)}</div>
        </div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">└事業所名</div>
          <div class="chatwork-preview-value">${escape(data.businessLocation)}</div>
        </div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">事実</div>
          <div class="chatwork-preview-value">${escape(data.facts)}</div>
        </div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">背景</div>
          <div class="chatwork-preview-value">${escape(data.background)}</div>
        </div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">考案中NA</div>
          <div class="chatwork-preview-value">${escape(data.underConsiderationNA)}</div>
        </div>
        <div class="chatwork-preview-section">
          <div class="chatwork-preview-label">次回報告タイミング</div>
          <div class="chatwork-preview-value">${escape(data.nextReportTiming)}</div>
        </div>
      </div>
    `;
  }

  // ========== メイン処理：プレビューと送信 ==========
  async function showPreviewAndSend() {
    await loadSweetAlert2();

    const recordObj = kintone.app.record.get();
    if (!recordObj) {
      Swal.fire('エラー', 'レコード情報の取得に失敗しました', 'error');
      return;
    }

    const recordData = recordObj.record;
    const recordId = recordObj.recordId;
    const previewData = getPreviewData(recordData);
    const messageBody = createMessage(previewData, recordId);

    const result = await Swal.fire({
      title: '送信プレビュー',
      html: createPreviewHtml(previewData),
      showCancelButton: true,
      confirmButtonText: '送信する',
      cancelButtonText: 'キャンセル',
      confirmButtonColor: '#0064c8',
      width: '600px'
    });

    if (result.isConfirmed) {
      sendToChatwork(messageBody);
    }
  }

  // ========== Chatwork送信処理 (kintone.proxy) ==========
  function sendToChatwork(bodyText) {
    Swal.fire({
      title: '送信中...',
      didOpen: () => Swal.showLoading()
    });

    const url = `https://api.chatwork.com/v2/rooms/${CHATWORK_ROOM_ID}/messages`;
    const headers = {
      'X-ChatworkToken': CHATWORK_API_TOKEN,
      'Content-Type': 'application/x-www-form-urlencoded'
    };
    const data = 'body=' + encodeURIComponent(bodyText);

    kintone.proxy(url, 'POST', headers, data).then((args) => {
      const responseBody = args[0];
      const statusCode = args[1];

      if (statusCode === 200 || statusCode === 201) {
        Swal.fire({
          title: '送信完了',
          text: 'Chatworkにメッセージを送信しました',
          icon: 'success',
          confirmButtonColor: '#0064c8'
        });
      } else {
        console.error('Chatwork Error:', responseBody);
        Swal.fire({
          title: '送信失敗',
          text: `エラーが発生しました (Status: ${statusCode})`,
          icon: 'error'
        });
      }
    }).catch((err) => {
      console.error(err);
      Swal.fire('送信エラー', '通信エラーが発生しました', 'error');
    });
  }

  // ========== イベントハンドラ ==========
  kintone.events.on('app.record.detail.show', function(event) {
    injectStyles();
    createButton();
    return event;
  });

})();