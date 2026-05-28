(function () {
  'use strict';

  // 売上更新.js の設定
  const SALES_UPDATE_FIELD_SETTINGS = {
    refund: {
      UPDATE_CODE_FIELD: '返金用更新用コード',
      RELATION_DATE_FIELD: '返金日連携先',
      LOG_MESSAGE: '返金用処理',
    },
    sales: {
      UPDATE_CODE_FIELD: '売上用更新用コード',
      RELATION_DATE_FIELD: '計上日連携先',
      LOG_MESSAGE: '売上用処理',
    },
  };

  // 変更時売上更新.js の設定
  const CHANGE_SALES_UPDATE_FIELD_SETTINGS = {
    refund: {
      UPDATE_CODE_FIELD: '変更時売上日更新用コード',
      RELATION_DATE_FIELD: '返金日連携先',
      LOG_MESSAGE: '返金用処理',
    },
    sales: {
      UPDATE_CODE_FIELD: '売上用更新用コード',
      RELATION_DATE_FIELD: '計上日連携先',
      LOG_MESSAGE: '売上用処理',
    },
  };

  const ID_FIELD = 'ID';
  const UPDATE_CODE_FIELD_APP15 = '更新用コード';
  const MONTHLY_TABLE_FIELD = '当月計上';
  const LOOKUP_ID_FIELD = 'ID_当月計上';
  const STAFF_INFO_FIELD = '担当情報';

  const events = ['app.record.create.submit.success', 'app.record.edit.submit.success'];

  // 売上更新.js の処理
  async function handleSalesUpdateEvent(event) {
    try {
      const record = event.record;

      const app15Updates = []; // アプリ15の更新情報をまとめる
      const recordUpdates = {}; // レコードの更新内容

      for (const type in SALES_UPDATE_FIELD_SETTINGS) {
        const settings = SALES_UPDATE_FIELD_SETTINGS[type];

        // 担当情報または更新用コードが空白の場合はスキップ
        if (!record[STAFF_INFO_FIELD].value || !record[settings.UPDATE_CODE_FIELD].value) {
          console.log(`${settings.LOG_MESSAGE}: 担当情報または更新用コードが空白のため、処理をスキップします。`);
          continue;
        }

        const updateCode = record[settings.UPDATE_CODE_FIELD].value;
        const relationDate = record[settings.RELATION_DATE_FIELD].value;
        const id = record[ID_FIELD].value;

        const query = `${UPDATE_CODE_FIELD_APP15} = "${updateCode}"`;
        const app15Records = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
          app: 15,
          query: query
        });

        if (app15Records.records.length === 0) {
          console.log(`${settings.LOG_MESSAGE}: アプリ15に該当レコードが見つかりませんでした`);
          continue;
        }

        const app15Record = app15Records.records[0];
        const recordId = app15Record.$id.value;

        const subTable = app15Record[MONTHLY_TABLE_FIELD].value;
        let subTableRow = subTable.find(row => row.value[LOOKUP_ID_FIELD].value === id);
        if (!subTableRow) {
          subTable.push({
            value: {
              [LOOKUP_ID_FIELD]: {
                value: id
              }
            }
          });
        }

        // 更新情報をまとめる
        app15Updates.push({
          app: 15,
          id: recordId,
          record: {
            [MONTHLY_TABLE_FIELD]: {
              value: subTable.map(row => ({
                id: row.id || null,
                value: row.value
              }))
            }
          }
        });

        if (!relationDate || relationDate !== String(recordId)) {
          recordUpdates[settings.RELATION_DATE_FIELD] = String(recordId);
          console.log(`${settings.LOG_MESSAGE}: 連携先フィールドを設定します:`, String(recordId));
        }
      }

      // アプリ15の更新を一括で実行
      for (const update of app15Updates) {
        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', update);
        console.log('アプリ15のレコードを更新しました:', update);
      }

      // レコードのフィールドを更新
      for (const field in recordUpdates) {
        record[field].value = recordUpdates[field];
      }

      // 更新後の確認ログ
      const updatedRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
        app: kintone.app.getId(),
        id: kintone.app.record.getId()
      });

      console.log('更新後のレコード内容:', updatedRecord.record);

      return event;
    } catch (error) {
      console.error('エラーが発生しました:', error);
      event.error = 'レコード更新中にエラーが発生しました';
      return event;
    }
  }

  // 変更時売上更新.js の処理
  async function handleChangeSalesUpdateEvent(event) {
    try {
      const record = event.record;

      const app15Updates = []; // アプリ15の更新情報をまとめる
      const recordUpdates = {}; // レコードの更新内容

      for (const type in CHANGE_SALES_UPDATE_FIELD_SETTINGS) {
        const settings = CHANGE_SALES_UPDATE_FIELD_SETTINGS[type];

        // 担当情報または更新用コードが空白の場合はスキップ
        if (!record[STAFF_INFO_FIELD].value || !record[settings.UPDATE_CODE_FIELD].value) {
          console.log(`${settings.LOG_MESSAGE}: 【変更時処理】担当情報または更新用コードが空白のため、処理をスキップします。`);
          continue;
        }

        const updateCode = record[settings.UPDATE_CODE_FIELD].value;
        const relationDate = record[settings.RELATION_DATE_FIELD].value;
        const id = record[ID_FIELD].value;

        const query = `${UPDATE_CODE_FIELD_APP15} = "${updateCode}"`;
        const app15Records = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
          app: 15,
          query: query
        });

        if (app15Records.records.length === 0) {
          console.log(`${settings.LOG_MESSAGE}: アプリ15に該当レコードが見つかりませんでした`);
          continue;
        }

        const app15Record = app15Records.records[0];
        const recordId = app15Record.$id.value;

        const subTable = app15Record[MONTHLY_TABLE_FIELD].value;
        let subTableRow = subTable.find(row => row.value[LOOKUP_ID_FIELD].value === id);
        if (!subTableRow) {
          subTable.push({
            value: {
              [LOOKUP_ID_FIELD]: {
                value: id
              }
            }
          });
        }

        // 更新情報をまとめる
        app15Updates.push({
          app: 15,
          id: recordId,
          record: {
            [MONTHLY_TABLE_FIELD]: {
              value: subTable.map(row => ({
                id: row.id || null,
                value: row.value
              }))
            }
          }
        });

        if (!relationDate || relationDate !== String(recordId)) {
          recordUpdates[settings.RELATION_DATE_FIELD] = String(recordId);
          console.log(`${settings.LOG_MESSAGE}: 連携先フィールドを設定します:`, String(recordId));
        }
      }

      // アプリ15の更新を一括で実行
      for (const update of app15Updates) {
        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', update);
        console.log('アプリ15のレコードを更新しました:', update);
      }

      // レコードのフィールドを更新
      for (const field in recordUpdates) {
        record[field].value = recordUpdates[field];
      }

      // 更新後の確認ログ
      const updatedRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
        app: kintone.app.getId(),
        id: kintone.app.record.getId()
      });

      console.log('更新後のレコード内容:', updatedRecord.record);

      return event;
    } catch (error) {
      console.error('エラーが発生しました:', error);
      event.error = 'レコード更新中にエラーが発生しました';
      return event;
    }
  }

  // 両方の処理を順番に実行するメイン関数
  async function executeAllUpdates(event) {
    try {
      // 最初に売上更新.jsの処理を実行
      console.log('--- 売上更新処理を開始します ---');
      event = await handleSalesUpdateEvent(event);
      
      // 次に変更時売上更新.jsの処理を実行
      console.log('--- 変更時売上更新処理を開始します ---');
      event = await handleChangeSalesUpdateEvent(event);
      
      console.log('--- すべての処理が完了しました ---');
      return event;
    } catch (error) {
      console.error('処理中にエラーが発生しました:', error);
      event.error = '処理中にエラーが発生しました';
      return event;
    }
  }

  // イベントハンドラーを登録
  kintone.events.on(events, async event => {
    return await executeAllUpdates(event);
  });
})();