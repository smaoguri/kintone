/*(function() {
  "use strict";
    // テーブルのフィールドコードと結合先のフィールドコード
  const TABLE_FIELD_CODE = 'テーブル';
  const CONCAT_FIELD_CODE = '法人結合用';
  const TABLE_DATE_FIELD_CODE = '面接日_0_0';
  const MAIN_DATE_FIELD_CODE = '面接予定日';

  // イベントの設定
  const events = [
    'app.record.create.submit',
    'app.record.edit.submit',
    'app.record.create.show',
    'app.record.edit.show',
    'app.record.create.change.テーブル',
    'app.record.edit.change.テーブル',
    'app.record.create.change.法人',
    'app.record.edit.change.法人',
    'app.record.create.change.' + TABLE_DATE_FIELD_CODE,
    'app.record.edit.change.' + TABLE_DATE_FIELD_CODE
  ];



  // テーブルのデータを結合する関数
  function combineTableValues(event) {
    try {
      const tableRecords = event.record[TABLE_FIELD_CODE]?.value || [];
      const combinedString = tableRecords
        .map(record => record.value.法人?.value || '')
        .filter(value => value)
        .join('\n');

      // 結合結果をフィールドにセット
      event.record[CONCAT_FIELD_CODE].value = combinedString;

      // デバッグログ
      console.log('結合された文字列:', combinedString);
    } catch (error) {
      console.error('テーブルデータ結合中にエラー:', error);
    }
    return event;
  }

  // サブテーブル内の最初の有効な日付を取得する関数
  function getFirstValidDate(tableRows) {
    for (const row of tableRows) {
      const tableDateValue = row.value[TABLE_DATE_FIELD_CODE]?.value;
      if (tableDateValue) {
        return tableDateValue;
      }
    }
    return null; // 有効な日付がない場合
  }

  // 面接日をセットする関数
  function setInterviewDate(event) {
    try {
      const record = event.record;

      // サブテーブル全体を取得
      const tableRows = record[TABLE_FIELD_CODE]?.value || [];

      // 最初の有効な面接日を取得
      const firstValidDate = getFirstValidDate(tableRows);

      // 「面接予定日」を常に最初の有効な日付に更新
      if (firstValidDate) {
        record[MAIN_DATE_FIELD_CODE].value = firstValidDate;
      } else {
        record[MAIN_DATE_FIELD_CODE].value = ''; // 有効な日付がない場合は空白に
      }

      // デバッグログ
      console.log('最初の有効な面接日:', firstValidDate);
      console.log('面接予定日:', record[MAIN_DATE_FIELD_CODE]?.value);
    } catch (error) {
      console.error('面接予定日の設定中にエラー:', error);
    }
    return event;
  }

  // イベント登録
  kintone.events.on(events, function(event) {
    combineTableValues(event); // 法人結合用の更新
    setInterviewDate(event); // 面接予定日の更新
    return event;
  });

})();
*/
