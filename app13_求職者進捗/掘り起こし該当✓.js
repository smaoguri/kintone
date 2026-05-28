(function() {
  "use strict";

  // ▼▼フィールドコードの設定（ここを実際のアプリの設定に合わせてください）▼▼
  const FIELD_CODE_URL = '流入元URL';       // 流入元URLのフィールドコード
  const FIELD_CODE_CHECKBOX = '掘り起こし案件'; // チェックボックスのフィールドコード
  const TARGET_VALUE = '該当';             // チェックボックスの選択肢の値
  const SEARCH_TEXT = 'utm_source=sms';    // 検索する文字列
  // ▲▲設定ここまで▲▲

  // 編集画面表示時(edit.show) と 一覧での編集画面表示時(index.edit.show) に実行
  const events = [
    'app.record.edit.show',
    'app.record.index.edit.show'
  ];

  kintone.events.on(events, function(event) {
    const record = event.record;
    const urlValue = record[FIELD_CODE_URL].value;

    // URLフィールドが空の場合は何もしない
    if (!urlValue) {
      return event;
    }

    // URLに特定の文字列が含まれているかチェック
    if (urlValue.indexOf(SEARCH_TEXT) !== -1) {
      
      // 現在のチェックボックスの値を取得
      const checkboxValues = record[FIELD_CODE_CHECKBOX].value;

      // まだ「該当」にチェックが入っていない場合のみ追加する
      // (すでにチェックが入っている場合に重複させないため)
      if (checkboxValues.indexOf(TARGET_VALUE) === -1) {
        checkboxValues.push(TARGET_VALUE);
        
        // 変更をレコードに適用
        record[FIELD_CODE_CHECKBOX].value = checkboxValues;
      }
    }

    return event;
  });
})();