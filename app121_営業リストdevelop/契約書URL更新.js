(function() {
    'use strict';

    // ==========================================
    // 設定エリア
    // ==========================================
    const TARGET_APP_ID = 13;          // 更新先のアプリID
    const TARGET_TABLE_CODE = 'テーブル'; // 更新先テーブルのフィールドコード
    const TARGET_SEARCH_FIELD = '事業所RN'; // 検索対象のフィールドコード（テーブル内）
    const TARGET_UPDATE_FIELD = '契約書URL'; // 更新対象のフィールドコード（テーブル内）
    
    const MY_URL_FIELD = '契約書_URL'; // 当アプリのフィールドコード
    // ==========================================

    // レコード編集保存時、および一覧画面での編集保存時に実行
    const events = [
        'app.record.edit.submit'
    ];

    kintone.events.on(events, function(event) {
        const record = event.record;
        const myRecordId = event.recordId || record.$id.value; // レコード番号
        const myUrlValue = record[MY_URL_FIELD].value; // セットしたいURL

        console.log('=== 処理開始 ===');
        console.log(`当レコードID: ${myRecordId}`);
        console.log(`セットするURL値: ${myUrlValue}`);

        // 1. APPID 13からレコードを取得（APIでの絞り込みは行わず、広めに取得する）
        // ※テーブル内検索がAPIで制限されているため、全件(または最新500件)取得してJSで探します
        const query = `limit 500`; 
        
        console.log(`検索クエリ: (API制限回避のため条件指定なしで取得) ${query}`);

        // API実行
        return kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', {
            app: TARGET_APP_ID,
            query: query,
            fields: ['$id', TARGET_TABLE_CODE] // レコードIDとテーブル情報だけ取得
        }).then(function(resp) {
            const records = resp.records;
            console.log(`取得レコード数: ${records.length} 件`);
            console.log('--- クライアント側での検索・解析を開始します ---');

            const updateRecords = [];

            // 2. 取得したレコードをループして、JS内で条件判定を行う
            records.forEach(function(targetRecord) {
                const targetRecordId = targetRecord.$id.value;
                const tableRows = targetRecord[TARGET_TABLE_CODE].value;
                let isUpdateNeeded = false;
                
                // テーブルの行（Row）更新用配列
                const newTableRows = [];

                tableRows.forEach(function(row) {
                    const rowId = row.id; // 行ID
                    const rnValue = row.value[TARGET_SEARCH_FIELD].value || ""; // 事業所RNの値
                    const urlValue = row.value[TARGET_UPDATE_FIELD].value; // 現在の契約書URL

                    // 条件チェック (JS内で比較)
                    // 1. 事業所RNが当レコードIDと一致するか（文字列変換して比較）
                    // 2. 契約書URLが空か
                    if (String(rnValue) === String(myRecordId) && !urlValue) {
                        console.log(`  > ヒット行あり! (Target Record ID: ${targetRecordId}, Row ID: ${rowId})`);
                        console.log(`    - 事業所RN: ${rnValue}`);
                        
                        // 更新対象の行データを作成
                        newTableRows.push({
                            id: rowId,
                            value: {
                                [TARGET_UPDATE_FIELD]: {
                                    value: myUrlValue
                                }
                            }
                        });
                        isUpdateNeeded = true;
                    } 
                });

                if (isUpdateNeeded) {
                    updateRecords.push({
                        id: targetRecordId,
                        record: {
                            [TARGET_TABLE_CODE]: {
                                value: newTableRows
                            }
                        }
                    });
                }
            });

            // 3. 更新対象があれば一括更新実行
            if (updateRecords.length > 0) {
                console.log(`更新対象のレコード数: ${updateRecords.length} 件`);
                console.log('更新実行用ペイロード:', updateRecords);
                
                return kintone.api(kintone.api.url('/k/v1/records.json', true), 'PUT', {
                    app: TARGET_APP_ID,
                    records: updateRecords
                }).then(function(putResp) {
                    console.log('更新成功:', putResp);
                    console.log('=== 処理終了 ===');
                    return event;
                }).catch(function(error) {
                    console.error('更新エラー:', error);
                    event.error = '別アプリの更新に失敗しました。詳細はコンソールを確認してください。';
                    return event;
                });
            } else {
                console.log('条件に一致するデータは見つかりませんでした。(検索範囲: 最新500件)');
                console.log('=== 処理終了 ===');
                return event;
            }

        }).catch(function(error) {
            console.error('データ取得エラー:', error);
            event.error = 'データの取得に失敗しました: ' + (error.message || JSON.stringify(error));
            return event;
        });
    });
})();