/*(function() {
  'use strict';
  // フィールドコードの設定
  const UPDATE_CODE_FIELD = '返金用更新用コード';
  const RELATION_DATE_FIELD = '返金日連携先';  // 文字列フィールド
  const ID_FIELD = 'ID';
  const UPDATE_CODE_FIELD_APP15 = '更新用コード';
  const MONTHLY_TABLE_FIELD = '当月計上';
  const LOOKUP_ID_FIELD = 'ID_当月計上';
  const STAFF_INFO_FIELD = '担当情報';  // 新しく追加したフィールド

  // レコード保存前に実行されるイベント
  const events = ['app.record.create.submit.success', 'app.record.edit.submit.success'];
  kintone.events.on(events, async function(event) {
    try {
      const record = event.record;
      
      // 担当情報または返金用更新用コードが空白の場合は処理を中断
      if (!record[STAFF_INFO_FIELD].value || !record[UPDATE_CODE_FIELD].value) {
        console.log('担当情報または返金用更新用コードが空白のため、処理をスキップします。');
        return event;
      }

      const updateCode = record[UPDATE_CODE_FIELD].value;
      const relationDate = record[RELATION_DATE_FIELD].value;
      const id = record[ID_FIELD].value;

      // アプリ15から該当レコードを取得
      const query = `${UPDATE_CODE_FIELD_APP15} = "${updateCode}"`;
      const app15Records = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
        app: 15,
        query: query
      });

      // レコードが見つからない場合は処理を中断
      if (app15Records.records.length === 0) {
        console.log('アプリ15に該当レコードが見つかりませんでした');
        return event;  // エラーをスローせず、単に処理を終了する
      }

      const app15Record = app15Records.records[0];
      const recordId = app15Record.$id.value;

      // 更新したレコード番号をコンソールログで出力
      console.log('更新したレコード番号:', recordId);

      // すでに同じIDがあるかチェック
      const subTable = app15Record[MONTHLY_TABLE_FIELD].value;
      let subTableRow = subTable.find(row => row.value[LOOKUP_ID_FIELD].value === id);
      if (subTableRow) {
        // 既存のサブテーブル行を更新
        subTableRow.value[LOOKUP_ID_FIELD].value = id;
      } else {
        // 新しい行を追加
        subTable.push({
          value: {
            [LOOKUP_ID_FIELD]: {
              value: id
            }
          }
        });
      }

      // アプリ15のレコードを更新
      await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
        app: 15,
        id: recordId,
        record: {
          [MONTHLY_TABLE_FIELD]: {
            value: subTable
          }
        }
      });

      // 返金日連携先が空白または異なる場合の処理
      if (!relationDate || relationDate !== String(recordId)) {
        if (relationDate && relationDate !== String(recordId)) {
          // 古いレコードからサブテーブル行を削除
          const oldRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
            app: 15,
            id: relationDate
          });
          // 古いレコードのサブテーブルから一致するID_当月計上を持つ行を削除
          const oldSubTable = oldRecord.record[MONTHLY_TABLE_FIELD].value.filter(row => row.value[LOOKUP_ID_FIELD].value !== id);
          // サブテーブル更新APIの呼び出し
          await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
            app: 15,
            id: relationDate,
            record: {
              [MONTHLY_TABLE_FIELD]: {
                value: oldSubTable
              }
            }
          });
        }

        // 新しいレコード番号を「返金日連携先」にセット
        event.record[RELATION_DATE_FIELD].value = String(recordId);
        console.log('返金日連携先フィールドにセット:', String(recordId));
      }

      return event;
    } catch (error) {
      console.error(error);
      event.error = 'レコード更新中にエラーが発生しました';
      return event;
    }
  });
})();
*/