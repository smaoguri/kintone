// kintone カスタマイズコード - チェックボックス連動イベント

(function() {
  'use strict';

  // レコード編集画面でのイベント
  kintone.events.on('app.record.edit.show', function(event) {
    setupCheckboxListener(event);
    return event;
  });

  // フィールド値変更時のイベント
  kintone.events.on('app.record.edit.change.成約後キャンセル', function(event) {
    handleCheckboxChange(event);
    return event;
  });

  // チェックボックス値の監視とリスナー設定
  function setupCheckboxListener(event) {
    let record = event.record;
    let checkboxValue = record['成約後キャンセル'].value;
    
    // 初期表示時に既にチェックされている場合の処理
    if (checkboxValue && checkboxValue.length > 0) {
      applyReturnSettings(event);
    }
  }

  // チェックボックス変更時の処理
  function handleCheckboxChange(event) {
    let record = event.record;
    let checkboxValue = record['成約後キャンセル'].value;

    // チェックボックスに「✔」が含まれているかチェック
    // ※ここもアプリの設定に合わせて '✔' を正しい選択肢の文字列に変更する必要があります
    if (checkboxValue && checkboxValue.includes('✔')) {
      applyReturnSettings(event);
    } else {
      // チェック解除時は返金情報をクリア
      record['返金発生日'].value = '';
      record['返金割合'].value = '';
      record['チェックボックス'].value = [];
    }

    return event;
  }

  // 返金情報をセットする処理
  function applyReturnSettings(event) {
    let record = event.record;
    
    // 当日の日付を取得（YYYY-MM-DD形式）
    let today = new Date();
    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, '0');
    let day = String(today.getDate()).padStart(2, '0');
    let todayString = year + '-' + month + '-' + day;

    // フィールドに値をセット
    record['返金発生日'].value = todayString;
    record['返金割合'].value = '100%';
    
    record['チェックボックス'].value = ['✔'];
  }
})();
