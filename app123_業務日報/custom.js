(function () {
  'use strict';

  // ============================================
  // フィールドコード設定
  // ============================================
  const USER_FIELD = 'ユーザー';       // ユーザー選択フィールドのフィールドコード
  const TARGET_FIELD = '担当情報';     // セット先のフィールドコード（文字列1行など）

  // ============================================
  // ログイン名をセットする共通関数
  // ============================================
  function setLoginName(record) {
    const userField = record[USER_FIELD];

    if (userField && userField.value && userField.value.length > 0) {
      // ユーザー選択フィールドは配列なので、全ユーザーのログイン名をカンマ区切りで結合
      const loginNames = userField.value.map(function (user) {
        return user.code;
      }).join(', ');

      record[TARGET_FIELD].value = loginNames;
    } else {
      // ユーザーが未選択の場合は空にする
      record[TARGET_FIELD].value = '';
    }

    return record;
  }

  // ============================================
  // 1. 詳細画面 - 新規作成・編集の表示イベント
  //    （初期表示時に値をセット）
  // ============================================
  const showEvents = [
    'app.record.create.show',
    'app.record.edit.show',
    'app.record.index.edit.show'
  ];

  kintone.events.on(showEvents, function (event) {
    const record = event.record;
    setLoginName(record);
    return event;
  });

  // ============================================
  // 2. 値変更イベント
  //    （ユーザー選択フィールドが変更されたとき）
  // ============================================
  const changeEvents = [
    'app.record.create.change.' + USER_FIELD,
    'app.record.edit.change.' + USER_FIELD,
    'app.record.index.edit.change.' + USER_FIELD
  ];

  kintone.events.on(changeEvents, function (event) {
    const record = event.record;
    setLoginName(record);
    return event;
  });

  // ============================================
  // 3. 保存前イベント（保存直前にも確実にセット）
  // ============================================
  const submitEvents = [
    'app.record.create.submit',
    'app.record.edit.submit',
    'app.record.index.edit.submit'
  ];

  kintone.events.on(submitEvents, function (event) {
    const record = event.record;
    setLoginName(record);
    return event;
  });

})();
