(function() {
    'use strict';

    const eventConfig = [
        { event: '割当日', dateField: '変更前割当日', codeField: '変更前割当日更新用コード' },
        { event: '通電日', dateField: '通電日', codeField: '変更前通電日更新用コード' },
        { event: '面談日', dateField: '面談日', codeField: '変更前面談日更新用コード' },
        { event: '本提案日', dateField: '本提案日', codeField: '変更前本提案日更新用コード' },
        { event: '設定日', dateField: '設定日', codeField: '変更前設定日更新用コード' },
        { event: '面接日', dateField: '面接日', codeField: '変更前面接日更新用コード' },
        { event: '成約日', dateField: '成約日', codeField: '変更前成約日更新用コード' }
    ];

    async function handleEvent(event, config) {
        const record = event.record;

        // 必須フィールドの確認
        if (!record['変更前営業担当'] || !record['変更前営業担当'].value.length) {
            console.log(`${config.event}：変更前営業担当が空白のため、処理をスキップします。`);
            return;
        }

        const date = record[config.dateField]?.value;
        if (!date) {
            console.log(`${config.event}：${config.dateField}が空白のため、処理をスキップします。`);
            return;
        }

        // 各フィールドの値を取得
        const user = record['変更前営業担当'].value;
        const updateCode = record[config.codeField]?.value;
        const idvalue = record['ID']?.value;
        const year = record['年']?.value;
        const month = record['月']?.value;
        const tantou = record['変更前担当情報']?.value;

        if (!updateCode || !idvalue || !year || !month || !tantou) {
            console.log(`${config.event}：必須フィールドのいずれかが空のため、処理をスキップします。`);
            return;
        }

        // アプリ11の処理
        const query11 = `ユーザー in ("${user[0].code}") and 日付 = "${date}"`;
        const getRecords11Response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: 11,
            query: query11
        });

        let targetRecordId;
        if (getRecords11Response.records.length > 0) {
            targetRecordId = getRecords11Response.records[0].$id.value;
            let existingCandidates = getRecords11Response.records[0]['求職者'].value;

            if (!existingCandidates.some(row => row.value['ID'].value === idvalue)) {
                existingCandidates.push({ value: { 'ID': { value: idvalue } } });
            }

            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                app: 11,
                id: targetRecordId,
                record: { '求職者': { value: existingCandidates } }
            });
        } else {
            const createRecordResponse = await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                app: 11,
                record: {
                    'ユーザー': { value: [{ code: user[0].code }] },
                    '日付': { value: date },
                    '求職者': { value: [{ value: { 'ID': { value: idvalue } } }] },
                    '変更前担当情報': { value: tantou }
                }
            });
            targetRecordId = createRecordResponse.id;
        }

        // アプリ15の処理
        const query15 = `更新用コード = "${updateCode}"`;
        const getRecords15Response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: 15,
            query: query15
        });

        let dailyTable = [];
        if (getRecords15Response.records.length > 0) {
            const record15Id = getRecords15Response.records[0].$id.value;
            dailyTable = getRecords15Response.records[0]['日次'].value;

            if (!dailyTable.some(row => row.value['ID_日次'].value === targetRecordId)) {
                dailyTable.push({ value: { 'ID_日次': { value: targetRecordId } } });
            }

            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                app: 15,
                id: record15Id,
                record: { '日次': { value: dailyTable } }
            });
        } else {
            await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                app: 15,
                record: {
                    '更新用コード': { value: updateCode },
                    '担当者': { value: [{ code: user[0].code }] },
                    '年': { value: year },
                    '月': { value: month },
                    '変更前担当情報': { value: tantou },
                    '日次': { value: [{ value: { 'ID_日次': { value: targetRecordId } } }] }
                }
            });
        }
    }

    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], async function(event) {
        for (const config of eventConfig) {
            try {
                await handleEvent(event, config);
            } catch (error) {
                console.error(`${config.event}：エラーが発生しました - ${error.message}`);
            }
        }
        return event;
    });

})();
