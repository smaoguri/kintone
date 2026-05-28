(function() {
    'use strict';

    // 各イベントごとの設定情報
    const eventConfig = [
        { event: '割当日', dateField: '割当日', codeField: '割当日更新用コード' },
        { event: '通電日', dateField: '通電日', codeField: '通電日更新用コード' },
        { event: '面談日', dateField: '面談日', codeField: '面談日更新用コード' },
        { event: '本提案日', dateField: '本提案日', codeField: '本提案日更新用コード' },
        { event: '設定日', dateField: '設定日', codeField: '設定日更新用コード' },
        { event: '面接日', dateField: '面接日', codeField: '面接日更新用コード' },
        { event: '成約日', dateField: '成約日', codeField: '成約日更新用コード' },
        { event: '変更前面接日', dateField: '変更前面接日', codeField: '割当日更新用コード' }
    ];

    /**
     * 各イベントの処理を行う関数
     * @param {Object} event - kintoneイベントオブジェクト
     * @param {Object} config - イベント設定情報
     */
    async function handleEvent(event, config) {
        console.log(`【リファレンス】${config.event}の処理を開始します`);
        
        const record = event.record;
        
        // 必要なフィールドの取得
        const userField = record['営業担当'];
        const dateField = record[config.dateField];
        const codeField = record[config.codeField];

        // 営業担当のチェック
        if (!userField || !userField.value.length) {
            console.log(`【リファレンス】${config.event}：営業担当が空白のため、処理をスキップします。`);
            return;
        }
        
        // 日付フィールドのチェック
        if (!dateField || !dateField.value) {
            console.log(`【リファレンス】${config.event}：${config.dateField}が空白のため、処理をスキップします。`);
            return;
        }

        // 各種値の取得
        const user = userField.value;
        const date = dateField.value;
        const updateCode = codeField.value;
        const idvalue = record['ID'].value;
        const year = record['年'].value;
        const month = record['月'].value;
        
        // 担当情報の値を確実に取得（空の場合はデフォルト値を設定）
        const tantou = record['担当情報'] && record['担当情報'].value ? record['担当情報'].value : '';
        
        console.log(`【リファレンス】処理対象: ユーザー=${user[0].code}, 日付=${date}, ID=${idvalue}`);
        
        // ===== アプリ11の処理 =====
        console.log('【リファレンス】アプリ11の処理を開始します');
        
        // 既存レコードの検索
        const query11 = `ユーザー in ("${user[0].code}") and 日付 = "${date}"`;
        const getRecords11Response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: 11,
            query: query11
        });

        let targetRecordId;
        
        if (getRecords11Response.records.length > 0) {
            // 既存レコードが存在する場合：更新処理
            console.log('【リファレンス】アプリ11: 既存レコードを更新します');
            
            targetRecordId = getRecords11Response.records[0].$id.value;
            let existingCandidates = getRecords11Response.records[0]['求職者'].value;
            
            // 既存のIDを検索して更新または追加
            const existingIndex = existingCandidates.findIndex(row => row.value['ID'].value === idvalue);
            if (existingIndex !== -1) {
                // 既存のレコードを更新
                existingCandidates[existingIndex].value['ID'].value = idvalue;
                console.log(`【リファレンス】アプリ11: 既存の求職者ID=${idvalue}を更新しました`);
            } else {
                // 新規追加
                existingCandidates.push({ value: { 'ID': { value: idvalue } } });
                console.log(`【リファレンス】アプリ11: 新規の求職者ID=${idvalue}を追加しました`);
            }

            // レコードを更新（求職者と担当情報を同時に更新）
            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                app: 11,
                id: targetRecordId,
                record: { 
                    '求職者': { value: existingCandidates },
                    '担当情報': { value: tantou }  // 担当情報も必ず更新
                }
            });
            
            console.log(`【リファレンス】アプリ11: レコードID=${targetRecordId}の更新が完了しました`);
            
        } else {
            // 新規レコードを作成
            console.log('【リファレンス】アプリ11: 新規レコードを作成します');
            
            const createRecordResponse = await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                app: 11,
                record: {
                    'ユーザー': { value: [{ code: user[0].code }] },
                    '日付': { value: date },
                    '求職者': { value: [{ value: { 'ID': { value: idvalue } } }] },
                    '担当情報': { value: tantou }
                }
            });
            targetRecordId = createRecordResponse.id;
            
            console.log(`【リファレンス】アプリ11: 新規レコードID=${targetRecordId}の作成が完了しました`);
        }

        // ===== アプリ15の処理 =====
        console.log('【リファレンス】アプリ15の処理を開始します');
        
        // 更新用コードで既存レコードを検索
        const query15 = `更新用コード = "${updateCode}"`;
        const getRecords15Response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: 15,
            query: query15
        });

        let dailyTable = [];
        
        if (getRecords15Response.records.length > 0) {
            // 既存レコードが存在する場合：更新処理
            console.log('【リファレンス】アプリ15: 既存レコードを更新します');
            
            const record15Id = getRecords15Response.records[0].$id.value;
            dailyTable = getRecords15Response.records[0]['日次'].value;

            // 日次テーブルにIDが存在しない場合のみ追加
            if (!dailyTable.some(row => row.value['ID_日次'].value === targetRecordId)) {
                dailyTable.push({ value: { 'ID_日次': { value: targetRecordId } } });
                console.log(`【リファレンス】アプリ15: 日次テーブルにID=${targetRecordId}を追加しました`);
            } else {
                console.log(`【リファレンス】アプリ15: 日次テーブルにID=${targetRecordId}は既に存在します`);
            }

            // レコードを更新（日次と担当情報を同時に更新）
            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                app: 15,
                id: record15Id,
                record: { 
                    '日次': { value: dailyTable },
                    '担当情報': { value: tantou }  // 担当情報も必ず更新
                }
            });
            
            console.log(`【リファレンス】アプリ15: レコードID=${record15Id}の更新が完了しました`);
            
        } else {
            // 新規レコードを作成
            console.log('【リファレンス】アプリ15: 新規レコードを作成します');
            
            await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                app: 15,
                record: {
                    '更新用コード': { value: updateCode },
                    '担当者': { value: [{ code: user[0].code }] },
                    '年': { value: year },
                    '月': { value: month },
                    '担当情報': { value: tantou },
                    '日次': { value: [{ value: { 'ID_日次': { value: targetRecordId } } }] }
                }
            });
            
            console.log(`【リファレンス】アプリ15: 新規レコードの作成が完了しました`);
        }
        
        console.log(`【リファレンス】${config.event}の処理が完了しました`);
    }

    // レコードの作成・編集成功時のイベントハンドラ
    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], async function(event) {
        console.log('【リファレンス】=== 処理開始 ===');
        console.log(`【リファレンス】イベントタイプ: ${event.type}`);
        
        // 全ての設定済みイベントについて処理を実行
        for (const config of eventConfig) {
            await handleEvent(event, config);
        }
        
        console.log('【リファレンス】=== 処理完了 ===');
        return event;
    });

})();