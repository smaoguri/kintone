/* 
 * 統合されたKintoneカスタマイズコード
 * 
 * 以下の4つの機能を1つのファイルに統合しています（var不使用、let/const準拠）：
 * 1. 面接予定日入力 (サブテーブルから直近の日付を算出)
 * 2. 成約後キャンセル処理 (チェックボックス連動の返金処理)
 * 3. ステータス説明ボタン (スペースフィールドへのボタン配置)
 * 4. メール配信停止時の架電状況自動変更
 */

(function() {
  'use strict';

  /* ==========================================================================
     1. 面接予定日入力
     概要: テーブル内の面接日をチェックし、本日以降で最も近い日付をフィールドにセットする
     ========================================================================== */
  
  // 設定：フィールドコード
  const FIELD_CODE_TABLE = 'テーブル';
  const FIELD_CODE_DATE_IN_TABLE = '面接日_0_0';
  const FIELD_CODE_CHECK_IN_TABLE = '面接実施';
  const FIELD_CODE_TARGET_DATE = '面接予定日';

  // イベント設定
  const interviewEvents = [
    `app.record.create.change.${FIELD_CODE_CHECK_IN_TABLE}`,
    `app.record.edit.change.${FIELD_CODE_CHECK_IN_TABLE}`,
    'app.record.create.submit',
    'app.record.edit.submit'
  ];

  kintone.events.on(interviewEvents, function(event) {
    const record = event.record;
    
    // テーブルが存在しない場合は処理を終了
    if (!record[FIELD_CODE_TABLE] || !record[FIELD_CODE_TABLE].value) return event;

    const table = record[FIELD_CODE_TABLE].value;

    // 本日の日付を取得
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let closestDateStr = null;
    let minDiff = Infinity;

    // テーブルの各行をループ処理
    table.forEach(function(row) {
      const dateVal = row.value[FIELD_CODE_DATE_IN_TABLE].value;
      const checkVal = row.value[FIELD_CODE_CHECK_IN_TABLE].value;

      // 日付が入っている かつ チェックボックスが空（未実施）の場合のみ処理
      if (dateVal && checkVal.length === 0) {
        const targetDate = new Date(dateVal);
        targetDate.setHours(0, 0, 0, 0);

        // 「本日以降」かどうか判定
        if (targetDate >= today) {
          const diff = targetDate.getTime() - today.getTime();

          // これまでの最小差より小さい（より本日に近い）場合、更新
          if (diff < minDiff) {
            minDiff = diff;
            closestDateStr = dateVal;
          }
        }
      }
    });

    // 結果をフィールドにセット
    if (record[FIELD_CODE_TARGET_DATE]) {
      record[FIELD_CODE_TARGET_DATE].value = closestDateStr;
    }

    return event;
  });


  /* ==========================================================================
     2. 成約後キャンセル処理
     概要: 「成約後キャンセル」にチェックが入った際、返金情報を自動セットする
     ========================================================================== */

  // 返金情報をセットする処理
  function applyReturnSettings(record) {
    let today = new Date();
    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, '0');
    let day = String(today.getDate()).padStart(2, '0');
    let todayString = year + '-' + month + '-' + day;

    // フィールドに値をセット
    if (record['返金発生日']) record['返金発生日'].value = todayString;
    if (record['返金割合']) record['返金割合'].value = '100%';
    if (record['チェックボックス']) record['チェックボックス'].value = ['✔'];
  }

  // レコード編集画面でのイベント
  kintone.events.on('app.record.edit.show', function(event) {
    let record = event.record;
    let checkboxValue = record['成約後キャンセル'].value;
    
    // 初期表示時に既にチェックされている場合の処理
    if (checkboxValue && checkboxValue.length > 0) {
      applyReturnSettings(record);
    }
    return event;
  });

  // フィールド値変更時のイベント
  kintone.events.on('app.record.edit.change.成約後キャンセル', function(event) {
    let record = event.record;
    let checkboxValue = record['成約後キャンセル'].value;

    // チェックボックスに「✔」が含まれているかチェック
    if (checkboxValue && checkboxValue.includes('✔')) {
      applyReturnSettings(record);
    } else {
      // チェック解除時は返金情報をクリア
      if (record['返金発生日']) record['返金発生日'].value = '';
      if (record['返金割合']) record['返金割合'].value = '';
      if (record['チェックボックス']) record['チェックボックス'].value = [];
    }

    return event;
  });


  /* ==========================================================================
     3. ステータス説明ボタン (button_status)
     概要: スペースフィールド'status'にインフォメーションアイコンを表示する
     ========================================================================== */

  // レコード詳細・編集画面の表示イベント
  kintone.events.on(['app.record.detail.show', 'app.record.edit.show'], function(event) {
    
    // スペース要素を取得
    const spaceElement = kintone.app.record.getSpaceElement('status');
    
    // スペースが見つからない場合、または既にボタンが存在する場合は何もしない
    if (!spaceElement || spaceElement.querySelector('.status-info-button')) {
      return event;
    }
    
    // アイコンボタンを作成
    const button = document.createElement('button');
    button.className = 'status-info-button';
    button.textContent = 'i';
    button.style.cssText = `
      width: 24px;
      height: 24px;
      padding: 0;
      background-color: #3498db;
      color: white;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      font-size: 14px;
      font-weight: bold;
      font-style: italic;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
    `;
    
    // ホバー効果
    button.addEventListener('mouseenter', function() {
      button.style.backgroundColor = '#2980b9';
    });
    button.addEventListener('mouseleave', function() {
      button.style.backgroundColor = '#3498db';
    });
    
    // ツールチップコンテンツを作成
    const tooltip = document.createElement('div');
    tooltip.className = 'status-tooltip';
    tooltip.style.cssText = `
      display: none;
      position: absolute;
      background-color: white;
      border: 1px solid #ddd;
      border-radius: 4px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      z-index: 1000;
      min-width: 300px;
      max-width: 400px;
      margin-top: 8px;
      left: 0;
    `;
    
    tooltip.innerHTML = `
      <div style="font-size: 14px; line-height: 1.6;">
        <div style="font-weight: bold; margin-bottom: 12px; font-size: 15px; border-bottom: 2px solid #3498db; padding-bottom: 8px;">現状ステータスが自動で切り替わるアクション</div>
        
        <div style="margin-bottom: 12px;">
          <div style="font-weight: bold; color: #2c3e50; margin-bottom: 4px;">面談：</div>
          <ul style="margin: 0; padding-left: 20px;">
            <li>面談報告送信時</li>
            <li>ヒアリングシートから面談報告送信時</li>
            <li>※面談OKにならないと変更されません</li>
          </ul>
        </div>
        
        <div style="margin-bottom: 12px;">
          <div style="font-weight: bold; color: #2c3e50; margin-bottom: 4px;">本提案：</div>
          <ul style="margin: 0; padding-left: 20px;">
            <li>見込み管理に法人追加時</li>
          </ul>
        </div>
        
        <div style="margin-bottom: 12px;">
          <div style="font-weight: bold; color: #2c3e50; margin-bottom: 4px;">設定：</div>
          <ul style="margin: 0; padding-left: 20px;">
            <li>設定報告実施時</li>
          </ul>
        </div>
        
        <div style="margin-bottom: 12px;">
          <div style="font-weight: bold; color: #2c3e50; margin-bottom: 4px;">実施：</div>
          <ul style="margin: 0; padding-left: 20px;">
            <li>実施報告実施時</li>
          </ul>
        </div>
        
        <div>
          <div style="font-weight: bold; color: #2c3e50; margin-bottom: 4px;">成約：</div>
          <ul style="margin: 0; padding-left: 20px;">
            <li>成約報告実施時</li>
          </ul>
        </div>
      </div>
    `;
    
    // ボタンクリックイベント
    button.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (tooltip.style.display === 'none') {
        tooltip.style.display = 'block';
      } else {
        tooltip.style.display = 'none';
      }
    });
    
    // ツールチップ外をクリックしたら閉じる
    document.addEventListener('click', function(e) {
      if (!button.contains(e.target) && !tooltip.contains(e.target)) {
        tooltip.style.display = 'none';
      }
    });
    
    // スペースに要素を追加
    const container = document.createElement('div');
    container.style.position = 'relative';
    container.style.display = 'inline-block';
    container.appendChild(button);
    container.appendChild(tooltip);
    spaceElement.appendChild(container);
    
    return event;
  });


  /* ==========================================================================
     4. メール配信停止時の架電状況自動変更
     概要: 「メール配信」が「停止」に変更された際、「架電状況」を「完全NG」にセットする
     ========================================================================== */

  /* ==========================================================================
     4. 架電状況「完全NG」時のメール配信自動変更
     概要: 「架電状況」が「完全NG」に変更された際、「メール配信」を「停止」にセットする
     ========================================================================== */

  const CALL_FIELD = '架電状況';
  const MAIL_FIELD = 'メール配信';
  const CALL_TRIGGER_VALUE = '完全NG';
  const MAIL_SET_VALUE = '停止';

  const callStatusEvents = [
    `app.record.create.change.${CALL_FIELD}`,
    `app.record.edit.change.${CALL_FIELD}`,
  ];

  kintone.events.on(callStatusEvents, function(event) {
    const record = event.record;

    // 「架電状況」が「完全NG」になった場合のみ処理
    if (record[CALL_FIELD].value === CALL_TRIGGER_VALUE) {
      record[MAIL_FIELD].value = MAIL_SET_VALUE;
    }

    return event;
  });

})();
