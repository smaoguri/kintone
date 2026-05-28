(async function () {
  'use strict';

  // ■■■■■■【要編集】■■■■■■
  const CHATWORK_ROOM_ID = '366063551';
  const CHATWORK_API_TOKEN = '887261d05302b4f15278843a6cec0989';
  const FIELD_CODE_TABLE = 'テーブル';
  const FIELD_CODE_INTERVIEW_DATE = '転職活動における面接可能な日にち';
  const FIELD_CODE_NAME = '氏名';
  const FIELD_CODE_INTERVIEW_OK = '面談OK';
  const FIELD_CODE_MEETING_EVAL = '面談評価';
  const TARGET_APP_ID = 13;
  // ■■■■■■【ここまで】■■■■■■

  kintone.events.on('app.record.detail.show', function (event) {
    const existingButton = document.getElementById('custom_button_send_to_chatwork_async');
    if (existingButton) {
      existingButton.remove();
    }

    const record = event.record;
    const targetElement = document.getElementsByClassName('gaia-argoui-app-toolbar-statusmenu')[0];
    if (!targetElement) return event;

    const sendButton = document.createElement('button');
    sendButton.id = 'custom_button_send_to_chatwork_async';
    sendButton.textContent = 'Chatworkに通知';
    sendButton.className = 'kintoneplugin-button-dialog-ok';
    sendButton.style.marginLeft = '12px';

    let interviewOkValue = '';
    if (record[FIELD_CODE_INTERVIEW_OK]) {
      const fieldValue = record[FIELD_CODE_INTERVIEW_OK].value;
      if (Array.isArray(fieldValue)) {
        interviewOkValue = fieldValue.includes('OK') ? 'OK' : '';
      } else {
        interviewOkValue = fieldValue;
      }
    }

    console.log('面談OKの値:', interviewOkValue);

    if (interviewOkValue !== 'OK') {
      sendButton.disabled = true;
      sendButton.style.opacity = '0.5';
      sendButton.style.cursor = 'not-allowed';
      sendButton.title = '面談OKが"OK"の場合のみ送信できます';
    } else {
      sendButton.disabled = false;
      sendButton.style.opacity = '1';
      sendButton.style.cursor = 'pointer';
      sendButton.title = 'Chatworkに通知を送信';
    }

    sendButton.onclick = async () => {
      if (interviewOkValue !== 'OK') {
        await Swal.fire({
          icon: 'warning',
          title: '送信できません',
          text: '面談OKが"OK"の場合のみChatworkに送信できます。',
        });
        return;
      }

      try {
        const result = await Swal.fire({
          title: 'Chatworkへ送信',
          width: '600px',
          html: createPopupHtml(record),
          confirmButtonText: '送信',
          confirmButtonColor: '#3498db',
          showCancelButton: true,
          cancelButtonText: 'キャンセル',
          showCloseButton: true,
          focusConfirm: false,
          didOpen: () => {
            const naTypeRadios = document.querySelectorAll('input[name="na-type"]');
            const naInputSection = document.getElementById('meeting-na-input-section');
            const naNoneReasonSection = document.getElementById('meeting-na-none-reason-section');
            const detailFields = document.getElementById('meeting-detail-fields');

            naTypeRadios.forEach(radio => {
              radio.addEventListener('change', function () {
                if (this.value === 'NAあり') {
                  naInputSection.style.display = 'block';
                  naNoneReasonSection.style.display = 'none';
                  detailFields.style.display = 'block';
                } else {
                  naInputSection.style.display = 'none';
                  naNoneReasonSection.style.display = 'block';
                  detailFields.style.display = 'none';
                }
              });
            });

            const tempProposalRadios = document.querySelectorAll('input[name="temp-proposal"]');
            const officeNameSection = document.getElementById('office-name-section');

            tempProposalRadios.forEach(radio => {
              radio.addEventListener('change', function () {
                if (this.value === '有') {
                  officeNameSection.style.display = 'block';
                } else {
                  officeNameSection.style.display = 'none';
                  document.getElementById('swal-input-office-name').value = '';
                }
              });
            });
          },
          preConfirm: () => validateAndGetPopupData(),
        });

        if (!result.isConfirmed) return;

        const messageBody = createMessageBody(result.value);
        await sendToChatwork(messageBody);

        await updateTargetAppRecord(record, result.value);

        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
      } catch (error) {
        handleError(error);
      }
    };

    targetElement.appendChild(sendButton);
    return event;
  });

  function createPopupHtml(record) {
    let interviewDatesText = '';
    if (record[FIELD_CODE_TABLE] && record[FIELD_CODE_TABLE].value.length > 0) {
      interviewDatesText = record[FIELD_CODE_TABLE].value
        .map(row => {
          const dateValue = row.value[FIELD_CODE_INTERVIEW_DATE].value;
          return dateValue ? `${new Date(dateValue).getMonth() + 1}月${new Date(dateValue).getDate()}日` : null;
        })
        .filter(Boolean)
        .join(', ');
    }
    const recordUrl = location.href;

    const nameValue = record[FIELD_CODE_NAME] ? record[FIELD_CODE_NAME].value : '';
    const creatorName = record['作成者'] ? record['作成者'].value.name : '';
    const meetingEvaluation = record[FIELD_CODE_MEETING_EVAL] ? record[FIELD_CODE_MEETING_EVAL].value : '';

    return `
      <style>
        .swal-container-custom { text-align: left; }
        .swal-input-group { margin-bottom: 1em; }
        .swal-input-group label { display: block; margin-bottom: .3em; font-weight: bold; }
        .swal-input-group input, .swal-input-group textarea, .swal-input-group select {
          width: 100%; padding: 8px;
          border: 1px solid #e3e3e3;
          border-radius: 4px; box-sizing: border-box;
        }
        .swal-radio-group {
          display: flex; gap: 15px; padding: 8px 0;
        }
        .swal-radio-item {
          display: flex; align-items: center; gap: 5px;
        }
        .swal-radio-item input[type="radio"] {
          width: auto; margin: 0;
        }
        .swal-error-details {
          text-align: left; background-color: #f7f7f9;
          padding: 10px; border-radius: 4px;
          border: 1px solid #e3e3e3;
          margin-top: 10px; white-space: pre-wrap; word-break: break-word;
        }
        .time-input-group {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .time-input-group input {
          width: 60px;
          text-align: center;
        }
        .required-mark {
          color: red;
          margin-left: 3px;
        }
        .validation-error {
          color: red;
          font-size: 12px;
          margin-top: 5px;
          display: none;
        }
      </style>
      <div class="swal-container-custom">
        <div class="swal-input-group">
          <label for="swal-input-name">⚫︎案件名：</label>
          <input id="swal-input-name" value="${nameValue}" readonly>
        </div>
        <div class="swal-input-group">
          <label for="swal-input-creator">⚫︎担当者：</label>
          <input id="swal-input-creator" value="${creatorName}" readonly>
        </div>
        <div class="swal-input-group">
          <label>⚫︎面談評価：</label>
          <input type="text" id="swal-input-meeting-eval" value="${meetingEvaluation || '未入力'}" readonly style="background-color: #f5f5f5;">
        </div>
        <div class="swal-input-group">
          <label>⚫︎NA：<span class="required-mark">*</span></label>
          <div class="swal-radio-group">
            <div class="swal-radio-item">
              <input type="radio" id="swal-na-type-input" name="na-type" value="NAあり" checked>
              <label for="swal-na-type-input">NAあり</label>
            </div>
            <div class="swal-radio-item">
              <input type="radio" id="swal-na-type-none" name="na-type" value="NAなし">
              <label for="swal-na-type-none">NAなし</label>
            </div>
          </div>
          <div class="validation-error" id="error-na-type">NAありまたはNAなしを選択してください</div>
        </div>
        <div id="meeting-na-input-section" style="display: block;">
          <div class="swal-input-group">
            <label for="swal-input-na">⚫︎NA内容：<span class="required-mark">*</span></label>
            <textarea id="swal-input-na" rows="3"></textarea>
            <div class="validation-error" id="error-na">NAを入力してください</div>
          </div>
        </div>
        <div id="meeting-na-none-reason-section" style="display: none;">
          <div class="swal-input-group">
            <label for="swal-input-na-none-reason">⚫︎NAなし理由：<span class="required-mark">*</span></label>
            <textarea id="swal-input-na-none-reason" rows="3" placeholder="NAなしの理由を入力してください"></textarea>
            <div class="validation-error" id="error-na-none-reason">NAなし理由を入力してください</div>
          </div>
        </div>
        <div id="meeting-detail-fields" style="display: block;">
          <div class="swal-input-group">
            <label for="swal-input-next-apo-date">⚫︎次アポ日：<span class="required-mark">*</span></label>
            <div style="display: flex; gap: 10px;">
              <input type="date" id="swal-input-next-apo-date" style="flex: 1;">
              <div class="time-input-group">
                <input type="number" id="swal-input-next-apo-hour" min="0" max="23" placeholder="時">
                <span>:</span>
                <input type="number" id="swal-input-next-apo-minute" min="0" max="59" placeholder="分">
              </div>
            </div>
            <div class="validation-error" id="error-next-apo">日付と時間の両方を入力してください</div>
          </div>
          <div class="swal-input-group">
            <label for="swal-input-interview-date">⚫︎面接可能日：<span class="required-mark">*</span></label>
            <input id="swal-input-interview-date" value="${interviewDatesText}">
            <div class="validation-error" id="error-interview-date">面接可能日を入力してください</div>
          </div>
          <div class="swal-input-group">
            <label for="swal-input-question">⚫︎事業所に聞く内容：<span class="required-mark">*</span></label>
            <textarea id="swal-input-question" rows="3"></textarea>
            <div class="validation-error" id="error-question">事業所に聞く内容を入力してください</div>
          </div>
          <div class="swal-input-group">
            <label>⚫︎仮提案先：<span class="required-mark">*</span></label>
            <div class="swal-radio-group">
              <div class="swal-radio-item">
                <input type="radio" id="swal-input-temp-proposal-yes" name="temp-proposal" value="有">
                <label for="swal-input-temp-proposal-yes">有</label>
              </div>
              <div class="swal-radio-item">
                <input type="radio" id="swal-input-temp-proposal-no" name="temp-proposal" value="無">
                <label for="swal-input-temp-proposal-no">無</label>
              </div>
            </div>
            <div class="validation-error" id="error-temp-proposal">仮提案先を選択してください</div>
          </div>
          <div class="swal-input-group" id="office-name-section">
            <label for="swal-input-office-name">⚫︎事業所名：<span class="required-mark">*</span></label>
            <input id="swal-input-office-name">
            <div class="validation-error" id="error-office-name">事業所名を入力してください</div>
          </div>
        </div>
        <div class="swal-input-group">
          <label for="swal-input-record-url">⚫︎ヒアリングシート：</label>
          <input id="swal-input-record-url" value="${recordUrl}" readonly>
        </div>
      </div>
    `;
  }

  function validateAndGetPopupData() {
    document.querySelectorAll('.validation-error').forEach(el => el.style.display = 'none');

    let hasError = false;
    const errors = [];

    const naTypeRadio = document.querySelector('input[name="na-type"]:checked');
    if (!naTypeRadio) {
      document.getElementById('error-na-type').style.display = 'block';
      errors.push('「NAあり」または「NAなし」を選択してください。');
      hasError = true;
    }

    const isNaInput = naTypeRadio && naTypeRadio.value === 'NAあり';

    if (isNaInput) {
      const na = document.getElementById('swal-input-na').value.trim();
      if (!na) {
        document.getElementById('error-na').style.display = 'block';
        errors.push('「NA」を入力してください。');
        hasError = true;
      }

      const nextApoDate = document.getElementById('swal-input-next-apo-date').value;
      const nextApoHour = document.getElementById('swal-input-next-apo-hour').value;
      const nextApoMinute = document.getElementById('swal-input-next-apo-minute').value;

      if (!nextApoDate || !nextApoHour || !nextApoMinute) {
        document.getElementById('error-next-apo').style.display = 'block';
        errors.push('「次アポ日」の日付と時刻を入力してください。');
        hasError = true;
      }

      const interviewDate = document.getElementById('swal-input-interview-date').value.trim();
      if (!interviewDate) {
        document.getElementById('error-interview-date').style.display = 'block';
        errors.push('「面接可能日」を入力してください。');
        hasError = true;
      }

      const question = document.getElementById('swal-input-question').value.trim();
      if (!question) {
        document.getElementById('error-question').style.display = 'block';
        errors.push('「事業所に聞く内容」を入力してください。');
        hasError = true;
      }

      const tempProposalRadio = document.querySelector('input[name="temp-proposal"]:checked');
      if (!tempProposalRadio) {
        document.getElementById('error-temp-proposal').style.display = 'block';
        errors.push('「仮提案先」を選択してください。');
        hasError = true;
      }

      const tempProposalValue = tempProposalRadio ? tempProposalRadio.value : '';
      const officeName = document.getElementById('swal-input-office-name').value.trim();
      if (tempProposalValue === '有' && !officeName) {
        document.getElementById('error-office-name').style.display = 'block';
        errors.push('「事業所名」を入力してください。');
        hasError = true;
      }
    } else if (naTypeRadio && naTypeRadio.value === 'NAなし') {
      const naNoneReason = document.getElementById('swal-input-na-none-reason').value.trim();
      if (!naNoneReason) {
        document.getElementById('error-na-none-reason').style.display = 'block';
        errors.push('「NAなし理由」を入力してください。');
        hasError = true;
      }
    }

    if (hasError) {
      Swal.showValidationMessage(errors.join('<br>'));
      return false;
    }

    if (!isNaInput) {
      return {
        name: document.getElementById('swal-input-name').value,
        creator: document.getElementById('swal-input-creator').value,
        meetingEvaluation: document.getElementById('swal-input-meeting-eval').value,
        naType: 'NAなし',
        naNoneReason: document.getElementById('swal-input-na-none-reason').value.trim(),
        na: '',
        nextApo: '',
        nextApoDate: '',
        nextApoTime: '',
        interviewDate: '',
        question: '',
        tempProposal: '',
        officeName: '',
        recordUrl: document.getElementById('swal-input-record-url').value,
      };
    }

    const nextApoDate = document.getElementById('swal-input-next-apo-date').value;
    const nextApoHour = document.getElementById('swal-input-next-apo-hour').value;
    const nextApoMinute = document.getElementById('swal-input-next-apo-minute').value;
    const tempProposalRadio = document.querySelector('input[name="temp-proposal"]:checked');

    let nextApoDateTime = '';
    if (nextApoDate) {
      const date = new Date(nextApoDate);
      nextApoDateTime = `${date.getMonth() + 1}月${date.getDate()}日`;

      if (nextApoHour && nextApoMinute) {
        const formattedHour = nextApoHour.padStart(2, '0');
        const formattedMinute = nextApoMinute.padStart(2, '0');
        nextApoDateTime += ` ${formattedHour}:${formattedMinute}`;
      }
    }

    const rawHour = nextApoHour.padStart(2, '0');
    const rawMinute = nextApoMinute.padStart(2, '0');

    return {
      name: document.getElementById('swal-input-name').value,
      creator: document.getElementById('swal-input-creator').value,
      meetingEvaluation: document.getElementById('swal-input-meeting-eval').value,
      naType: 'NAあり',
      naNoneReason: '',
      na: document.getElementById('swal-input-na').value.trim(),
      nextApo: nextApoDateTime,
      nextApoDate: nextApoDate,
      nextApoTime: `${rawHour}:${rawMinute}`,
      interviewDate: document.getElementById('swal-input-interview-date').value.trim(),
      question: document.getElementById('swal-input-question').value.trim(),
      tempProposal: tempProposalRadio ? tempProposalRadio.value : '',
      officeName: document.getElementById('swal-input-office-name').value.trim(),
      recordUrl: document.getElementById('swal-input-record-url').value,
    };
  }

  function formatMultilineText(text) {
    if (!text || text.trim() === '') return '';
    if (text.includes('\n')) {
      return '\n' + text;
    }
    return text;
  }

  function createMessageBody(data) {
    if (data.naType === 'NAなし') {
      return [
        '[toall]',
        `担当:${data.creator}`,
        '',
        `【面談報告】:${data.name}様`,
        `⚫︎面談評価:${data.meetingEvaluation || '未入力'}`,
        `⚫︎NA:NAなし`,
        `⚫︎NAなし理由:${formatMultilineText(data.naNoneReason)}`,
        `⚫︎ヒアリングシート:${data.recordUrl}`
      ].join('\n');
    }

    return [
      '[toall]',
      `担当:${data.creator}`,
      '',
      `【面談報告】:${data.name}様`,
      `⚫︎面談評価:${data.meetingEvaluation || '未入力'}`,
      `⚫︎NA:${formatMultilineText(data.na)}`,
      `⚫︎次アポ日:${data.nextApo}`,
      `⚫︎面接可能日:${data.interviewDate}`,
      `⚫︎事業所に聞く内容:${formatMultilineText(data.question)}`,
      `⚫︎仮提案先:${data.tempProposal}`,
      `⚫︎事業所名:${data.officeName}`,
      `⚫︎ヒアリングシート:${data.recordUrl}`
    ].join('\n');
  }

  async function sendToChatwork(messageBody) {
    const CHATWORK_API_ENDPOINT = `https://api.chatwork.com/v2/rooms/${CHATWORK_ROOM_ID}/messages`;

    const [response, status] = await kintone.proxy(
      CHATWORK_API_ENDPOINT,
      'POST',
      {
        'X-ChatWorkToken': CHATWORK_API_TOKEN,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      `body=${encodeURIComponent(messageBody)}`
    );

    const responseBody = response ? JSON.parse(response) : null;

    if (status === 200 && responseBody && responseBody.message_id) {
      return responseBody;
    } else {
      throw { name: 'ChatworkAPIError', response: responseBody };
    }
  }

  async function updateTargetAppRecord(currentRecord, popupData) {
    const currentRecordId = currentRecord['ID'].value;

    const query = `ID = "${currentRecordId}"`;
    const getBody = {
      app: TARGET_APP_ID,
      query: query
    };

    try {
      const getResp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', getBody);

      if (getResp.records.length > 0) {
        const targetRecord = getResp.records[0];

        const today = new Date();
        const todayStr = today.getFullYear() + '-' +
          String(today.getMonth() + 1).padStart(2, '0') + '-' +
          String(today.getDate()).padStart(2, '0');

        const updateRecord = {
          '現状ステータス': {
            value: '面談'
          }
        };

        const interviewDateValue = targetRecord['面談日'] ? targetRecord['面談日'].value : '';
        if (!interviewDateValue || interviewDateValue.trim() === '') {
          updateRecord['面談日'] = {
            value: todayStr
          };
        }

        const callStatusValue = targetRecord['架電状況'] ? targetRecord['架電状況'].value : '';
        if (callStatusValue !== '通電') {
          updateRecord['架電状況'] = {
            value: '通電'
          };
        }

        const callDateValue = targetRecord['通電日'] ? targetRecord['通電日'].value : '';
        if (!callDateValue || callDateValue.trim() === '') {
          updateRecord['通電日'] = {
            value: todayStr
          };
        }

        // 次アポ日 → 期日・時刻にセット
        if (popupData.nextApoDate) {
          updateRecord['期日'] = {
            value: popupData.nextApoDate
          };
        }
        if (popupData.nextApoTime) {
          updateRecord['時刻'] = {
            value: popupData.nextApoTime
          };
        }

        // NA内容をセット
        if (popupData.na) {
          updateRecord['NA内容'] = {
            value: popupData.na
          };
        }

        const updateBody = {
          app: TARGET_APP_ID,
          id: targetRecord.$id.value,
          record: updateRecord
        };

        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateBody);
        console.log('APPID13のレコードを更新しました');
      } else {
        console.log('APPID13に該当するレコードが見つかりませんでした');
      }
    } catch (error) {
      console.error('APPID13のレコード更新エラー:', error);
    }
  }

  function handleError(error) {
    console.error(error);
    if (error.isDismissed) return;

    let title = '予期せぬエラー';
    let html = '<p>処理中に予期せぬエラーが発生しました。開発者コンソールをご確認ください。</p>';

    if (error.name === 'ChatworkAPIError') {
      title = 'Chatwork送信エラー';
      const detailedError = error.response ? JSON.stringify(error.response.errors, null, 2) : '不明なAPIエラー';
      html = `
        <p style="text-align: left;">Chatwork APIがエラーを返しました。<br>以下のエラー内容をご確認ください。</p>
        <pre class="swal-error-details">${detailedError}</pre>
        <p style="text-align: left; margin-top: 1em;"><b>APIトークンは正しいですか？<br>トークンに必要な権限(スコープ)はありますか？</b><br>設定を再度ご確認ください。</p>
      `;
    }

    Swal.fire({ icon: 'error', title: title, html: html });
  }
})();
