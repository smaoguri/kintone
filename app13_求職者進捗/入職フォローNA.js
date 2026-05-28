(function() {
    'use strict';

    // 処理対象のフィールドマッピング
    const fieldMappings = [
        { dateField: '入職日', numField: '入社初日NARN', naContent: '入社初日NA', checkboxField: '入社初日' },
        { dateField: '入社1週間前日付', numField: '入社1週間前NARN', naContent: '入社1週間前NA', checkboxField: '入社1週間前' },
        { dateField: '入社前日日付', numField: '入社前日NARN', naContent: '入社前日NA', checkboxField: '入社前日' },
        { dateField: '入社1週間日付', numField: '入社1週間NARN', naContent: '入社1週間NA', checkboxField: '入社1週間' },
        { dateField: '入社1ヶ月日付', numField: '入社1か月目NARN', naContent: '入社1か月目NA', checkboxField: '_1ヶ月' },
        { dateField: '入社2ヶ月日付', numField: '入社2か月目NARN', naContent: '入社2か月目NA', checkboxField: '_2ヶ月' },
        { dateField: '入社3ヶ月日付', numField: '入社3か月目NARN', naContent: '入社3か月目NA', checkboxField: '_3ヶ月' }
    ];

    // イベントハンドラー
    const events = [
        'app.record.index.edit.submit.success',
        'app.record.edit.submit.success'
    ];

    kintone.events.on(events, async function(event) {
        const record = event.record;
        const promises = [];
        
        // 「現状ステータス」が「成約」でない場合
        if (!record['現状ステータス'] || record['現状ステータス'].value !== '成約') {
            console.log('現状ステータスが成約ではないため、既存レコードを削除します。');
            
            // 既存のレコードを削除し、番号フィールドをクリア
            for (const mapping of fieldMappings) {
                const recordNumberValue = record[mapping.numField] ? record[mapping.numField].value : null;
                
                if (recordNumberValue) {
                    // APP14のレコードを削除
                    const deletePromise = kintone.api(kintone.api.url('/k/v1/records', true), 'DELETE', {
                        app: 14,
                        ids: [recordNumberValue]
                    }).then(() => {
                        console.log(`APP14のレコード ${recordNumberValue} を削除しました。`);
                        // レコード番号フィールドをクリア
                        return updateCurrentRecord(event.recordId || record.$id.value, mapping.numField, '');
                    }).catch(error => {
                        console.error(`レコード ${recordNumberValue} の削除中にエラーが発生しました:`, error);
                    });
                    
                    promises.push(deletePromise);
                }
            }
            
            // すべての削除処理を待つ
            if (promises.length > 0) {
                try {
                    await Promise.all(promises);
                    console.log('All cleanup completed successfully');
                } catch (error) {
                    console.error('Error during cleanup:', error);
                }
            }
            
            return event;
        }
        
        // 以下、「現状ステータス」が「成約」の場合の処理
        for (const mapping of fieldMappings) {
            try {
                // 日付フィールドが空欄の場合はスキップ
                if (!record[mapping.dateField] || !record[mapping.dateField].value) {
                    continue;
                }

                const dateValue = record[mapping.dateField].value;
                const recordNumberValue = record[mapping.numField] ? record[mapping.numField].value : null;
                const checkboxValue = record[mapping.checkboxField] ? record[mapping.checkboxField].value : [];

                // 日時を作成（日本時間 08:00）
                const dateTime = createDateTime(dateValue);

                if (!recordNumberValue) {
                    // 新規作成
                    const promise = createApp14Record(record, mapping, dateTime, checkboxValue)
                        .then(resp => {
                            // レコード番号を数値フィールドに保存
                            return updateCurrentRecord(event.recordId || record.$id.value, mapping.numField, resp.id);
                        });
                    promises.push(promise);
                } else {
                    // 更新処理
                    const updateData = {
                        app: 14,
                        id: recordNumberValue,
                        record: {
                            '期日': { value: dateValue },
                            'ID': { value: record.ID ? record.ID.value : null },
                            'NA内容': { value: mapping.naContent },
                            '時刻_0': { value: '08:00' },
                            '期日日時': { value: dateTime },
                            '担当者': { value: record['営業担当'] ? record['営業担当'].value : [] }
                        }
                    };

                    // チェックボックスが空でない場合は完了フラグを設定
                    if (checkboxValue && checkboxValue.length > 0) {
                        updateData.record['チェックボックス_1'] = { value: ['完了'] };
                    }

                    const promise = kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                    promises.push(promise);
                }
            } catch (error) {
                console.error(`Error processing ${mapping.dateField}:`, error);
            }
        }

        // すべての処理を待つ
        if (promises.length > 0) {
            try {
                await Promise.all(promises);
                console.log('All records processed successfully');
            } catch (error) {
                console.error('Error processing records:', error);
                event.error = 'レコードの処理中にエラーが発生しました。';
            }
        }

        return event;
    });

    // 日時を作成する関数（日本時間）
    function createDateTime(dateStr) {
        // dateStrは "YYYY-MM-DD" 形式
        const date = new Date(dateStr + 'T08:00:00+09:00');
        // ISO形式で返す（kintoneの日時フィールド用）
        return date.toISOString();
    }

    // APP14にレコードを作成する関数
    function createApp14Record(record, mapping, dateTime, checkboxValue) {
        const body = {
            app: 14,
            record: {
                '期日': { value: record[mapping.dateField].value },
                'ID': { value: record.ID ? record.ID.value : null },
                'NA内容': { value: mapping.naContent },
                '時刻_0': { value: '08:00' },
                '期日日時': { value: dateTime },
                '担当者': { value: record['営業担当'] ? record['営業担当'].value : [] }
            }
        };

        // 新規作成時もチェックボックスが空でない場合は完了フラグを設定
        if (checkboxValue && checkboxValue.length > 0) {
            body.record['チェックボックス_1'] = { value: ['完了'] };
        }

        return kintone.api(kintone.api.url('/k/v1/record', true), 'POST', body);
    }

    // 現在のアプリのレコードを更新する関数
    function updateCurrentRecord(recordId, fieldCode, value) {
        const body = {
            app: kintone.app.getId(),
            id: recordId,
            record: {
                [fieldCode]: { value: value }
            }
        };

        return kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', body);
    }

})();
