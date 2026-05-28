(function() {
    'use strict';

    // 「目標作成」アプリのレコード保存時に実行
    kintone.events.on(['app.record.create.submit', 'app.record.edit.submit'], async function(event) {
        return handleRecord(event);
    });

    async function handleRecord(event) {
        const record = event.record;
        const appIdKPI = 15;  // KPIアプリのAPPID
        const appIdGoal = 41; // 目標作成アプリのAPPID

        try {
            // 「目標作成」アプリから必要なデータを取得
            const year = record['年'].value;
            const month = record['月'].value;
            const date = record['日付'].value;

            // サブテーブル「KPI」からデータを取得
            const kpiSubTable = record['KPI'].value;
            console.log('サブテーブルデータ:', kpiSubTable);

            // 各サブテーブルの行に対して処理を行う
            for (const row of kpiSubTable) {
                console.log('処理中の行:', row.value);

                // サブテーブルの「更新用コード」を取得
                const updateCode = row.value['更新用コード'].value;
                
                // 「KPI」アプリのレコードを作成
                const kpiRecord = {
                    app: appIdKPI,
                    record: {
                        年: { value: year },
                        月: { value: month },
                        担当者: { value: row.value['担当者'].value },
                        当月目標: { value: row.value['当月目標'].value },
                        架電数目標: { value: row.value['架電数目標'].value },
                        割当数目標: { value: row.value['割当数目標'].value },
                        通電数目標: { value: row.value['通電数目標'].value },
                        面談数目標: { value: row.value['面談数目標'].value },
                        本提案数目標: { value: row.value['本提案数目標'].value },
                        設定数目標: { value: row.value['設定数目標'].value },
                        実施数目標: { value: row.value['実施数目標'].value },
                        成約数目標: { value: row.value['成約数目標'].value },
                        担当情報: { value: row.value['担当情報'].value },                        
                        DATE: { value: date },
                        更新用コード: { value: row.value['更新用コード'].value },
                    }
                };
                console.log('送信するレコード:', kpiRecord);

                // 更新用コードで「KPI」アプリのレコードを検索
                const query = `更新用コード = "${updateCode}"`;
                console.log('クエリ:', query);

                const existingRecords = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: appIdKPI,
                    query: query
                });

                console.log('検索結果:', existingRecords);

                if (existingRecords.records.length > 0) {
                    // レコードが存在する場合、更新する
                    const recordId = existingRecords.records[0].$id.value;
                    console.log('更新するレコードID:', recordId);
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                        app: appIdKPI,
                        id: recordId,
                        record: kpiRecord.record
                    });
                } else {
                    // レコードが存在しない場合、新規作成する
                    console.log('新規レコード作成');
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                        app: appIdKPI,
                        record: kpiRecord.record
                    });
                }
            }
        } catch (error) {
            console.error('エラーが発生しました:', error);
            event.error = 'データ処理中にエラーが発生しました。';
        }

        return event;
    }
})();
