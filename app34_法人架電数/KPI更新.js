(function() {
    'use strict';

    kintone.events.on(['app.record.create.submit', 'app.record.edit.submit'], async function(event) {
        const record = event.record;

        // 34アプリの「担当者」と「日付」の値を取得
        const user = record['担当者'].value;
        const date = record['日付'].value;
        const caseCount = record['件数'].value;
        const updateCode = record['更新用コード'].value;
        const year = record['年'].value;  // 年フィールドから値を取得
        const month = record['月'].value;  // 月フィールドから値を取得

        // 11アプリのクエリで「ユーザー」と「日付」が一致するレコードを検索
        const query11 = `ユーザー in ("${user[0].code}") and 日付 = "${date}"`;
        const getRecords11Response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: 11,
            query: query11
        });

        let targetRecordId;

        if (getRecords11Response.records.length > 0) {
            // 該当レコードがある場合、レコードIDを取得
            targetRecordId = getRecords11Response.records[0].$id.value;

            // 法人架電件数を更新
            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                app: 11,
                id: targetRecordId,
                record: {
                    '法人架電件数': {
                        value: caseCount
                    }
                }
            });
        } else {
            // 該当レコードがない場合、新規作成
            const createRecordResponse = await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                app: 11,
                record: {
                    'ユーザー': {
                        value: [{code: user[0].code}]
                    },
                    '日付': {
                        value: date
                    },
                    '法人架電件数': {
                        value: caseCount
                    },
                    '担当情報': {
                        value: record['担当情報'].value
                    }
                }
            });
            targetRecordId = createRecordResponse.id;
        }

        // 15アプリのクエリで「更新用コード」が一致するレコードを検索
        const query15 = `更新用コード = "${updateCode}"`;
        const getRecords15Response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: 15,
            query: query15
        });

        let record15Id;
        let dailyTable = [];

        if (getRecords15Response.records.length > 0) {
            // 該当レコードがある場合、レコードIDを取得
            record15Id = getRecords15Response.records[0].$id.value;
            dailyTable = getRecords15Response.records[0]['日次'].value;

            // サブテーブル内で同じ「ID_日次」が存在するかチェック
            let idExists = false;
            for (const row of dailyTable) {
                if (row.value['ID_日次'].value === targetRecordId) {
                    idExists = true;
                    break;
                }
            }

            if (!idExists) {
                // サブテーブルに新しい行を追加
                dailyTable.push({
                    value: {
                        'ID_日次': {
                            value: targetRecordId
                        }
                    }
                });
            }

            // 15アプリのレコードを更新
            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                app: 15,
                id: record15Id,
                record: {
                    '日次': {
                        value: dailyTable
                    }
                }
            });
        } else {
            // 該当レコードがない場合、新規作成
            await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                app: 15,
                record: {
                    '更新用コード': {
                        value: updateCode
                    },
                    '担当者': {
                        value: [{code: user[0].code}]
                    },
                    '年': {
                        value: year  // 年フィールドの値を使用
                    },
                    '月': {
                        value: month  // 月フィールドの値を使用
                    },
                    '日次': {
                        value: [
                            {
                                value: {
                                    'ID_日次': {
                                        value: targetRecordId
                                    }
                                }
                            }
                        ]
                    }
                }
            });
        }

        return event;
    });
})();