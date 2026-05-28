(function() {
    'use strict';
    // kintoneイベント - レコード作成および編集時の保存前イベント（アプリID: 13）
    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], async function(event) {
        const record = event.record;
        // フィールドコードを変数に設定
        const registerDateField = '登録日'; // アプリID: 13 のフィールド
        const idField = 'ID'; // アプリID: 13 のフィールド
        const sourceUrlField = '流入元URL'; // アプリID: 13 のフィールド
        
        // アプリID: 16 のフィールド
        const relatedDateField = '日付';
        const mediaField = '媒体'; // 媒体フィールド（ドロップダウン）
        const campaignIdField = 'キャンペーンID';
        const adGroupIdField = '広告グループID';
        const keywordIdField = 'キーワードID';
        
        const tableField = '求職者進捗連携項目'; // アプリID: 16 のテーブルフィールド
        const relatedIdField = 'ID'; // テーブルのIDフィールド（ルックアップ）
        
        // 現在のレコードの「登録日」「ID」「流入元URL」を取得
        const registerDate = record[registerDateField].value;
        const newId = record[idField].value;
        let sourceUrl = record[sourceUrlField].value;
        
        // 必要なフィールドが空でないかチェック
        if (!registerDate) {
            console.error('Error: 「登録日」が空です。');
            return event;
        }
        if (!sourceUrl) {
            console.error('Error: 「流入元URL」が空です。');
            return event;
        }
        
        // URLからパラメータを抽出する関数
        function extractAdParams(url) {
            try {
                // URLをデコード
                const decodedUrl = decodeURIComponent(url);
                
                // 広告媒体を判定
                let adSource = null;
                let campaignId = null;
                let adGroupId = null;
                let keywordId = null;
                
                if (decodedUrl.includes('utm_source=google') || decodedUrl.includes('source=google')) {
                    adSource = 'Google';
                    
                    // Google広告のキャンペーンID抽出
                    const campaignMatch = decodedUrl.match(/[&?]campaign=([^&]*)/);
                    if (campaignMatch && campaignMatch[1]) {
                        campaignId = campaignMatch[1];
                    }
                    
                    // Google広告の広告グループID抽出
                    const adGroupMatch = decodedUrl.match(/[&?]adgroup=([^&]*)/);
                    if (adGroupMatch && adGroupMatch[1]) {
                        adGroupId = adGroupMatch[1];
                    }
                    
                    // Google広告のキーワードID抽出
                    const keywordMatch = decodedUrl.match(/[&?]targetid=kwd-([^&]*)/);
                    if (keywordMatch && keywordMatch[1]) {
                        keywordId = keywordMatch[1];
                    }
                } else if (decodedUrl.includes('utm_source=yahoo') || decodedUrl.includes('source=yss')) {
                    adSource = 'Yahoo';
                    
                    // Yahoo広告のキャンペーンID抽出
                    const campaignMatch = decodedUrl.match(/[&?]campaignid=([^&]*)/);
                    if (campaignMatch && campaignMatch[1]) {
                        campaignId = campaignMatch[1];
                    }
                    
                    // Yahoo広告の広告グループID抽出
                    const adGroupMatch = decodedUrl.match(/[&?]adgroupid=([^&]*)/);
                    if (adGroupMatch && adGroupMatch[1]) {
                        adGroupId = adGroupMatch[1];
                    }
                    
                    // Yahoo広告のキーワードID抽出
                    const keywordMatch = decodedUrl.match(/[&?]targetid=kwd-([^&]*)/);
                    if (keywordMatch && keywordMatch[1]) {
                        keywordId = keywordMatch[1];
                    }
                }
                
                return {
                    adSource,
                    campaignId,
                    adGroupId,
                    keywordId
                };
            } catch (error) {
                console.error('URLパラメータの抽出に失敗しました:', error);
                return {
                    adSource: null,
                    campaignId: null,
                    adGroupId: null,
                    keywordId: null
                };
            }
        }
        
        // 広告パラメータを抽出
        const adParams = extractAdParams(sourceUrl);
        console.log('抽出された広告パラメータ:', adParams);
        
        // gad_sourceパラメータ、yclidパラメータとそれ以降を削除する関数
        function removeGadSourceAndLpUrl(url) {
            // URLエンコードされている可能性があるのでデコード
            let decodedUrl = decodeURIComponent(url);
            // gad_sourceパラメータの位置を探す
            let gadSourceIndex = decodedUrl.indexOf('&gad_source');
            if (gadSourceIndex !== -1) {
                // gad_sourceパラメータの直前までの部分を取得
                decodedUrl = decodedUrl.substring(0, gadSourceIndex);
            }
            // yclidパラメータの位置を探す
            let yclidIndex = decodedUrl.indexOf('&yclid');
            if (yclidIndex !== -1) {
                // yclidパラメータの直前までの部分を取得
                decodedUrl = decodedUrl.substring(0, yclidIndex);
            }
            // 「https://hatarapo.com/lp」を除去
            decodedUrl = decodedUrl.replace('https://hatarapo.com/lp', '');
            return decodedUrl;
        }
        
        let query;
        
        // 広告パラメータが取得できた場合は、それを使用してクエリを構築
        if (adParams.adSource && adParams.campaignId && adParams.adGroupId && adParams.keywordId) {
            console.log('広告パラメータを使用してクエリを構築します。');
            
            // アプリID：16のレコードを検索するクエリを構築
            query = `${relatedDateField} = "${registerDate}" and ` +
                   `${campaignIdField} = "${adParams.campaignId}" and ` +
                   `${adGroupIdField} = "${adParams.adGroupId}" and ` +
                   `${keywordIdField} = "${adParams.keywordId}" and ` +
                   `${mediaField} in ("${adParams.adSource}")`;
        } else {
            console.log('広告パラメータが不十分なため、元の方法でURLを処理します。');
            console.log('取得したパラメータ:', {
                adSource: adParams.adSource,
                campaignId: adParams.campaignId,
                adGroupId: adParams.adGroupId,
                keywordId: adParams.keywordId
            });
            
            // 流入元URLを元の方法で処理
            const processedSourceUrl = removeGadSourceAndLpUrl(sourceUrl);
            console.log('処理後の流入元URL:', processedSourceUrl);
            
            // 元の方法でクエリを構築
            query = `${relatedDateField} = "${registerDate}" and 最終URL like "${processedSourceUrl}%"`;
        }
        
        console.log('検索クエリ:', query);
        
        try {
            console.log('APIリクエスト開始:', {
                app: 16,
                query: query,
                fields: ['$id', tableField]
            });
            
            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                app: 16, // APPID：16
                query: query,
                fields: ['$id', tableField] // 必要なフィールドだけ取得
            });
            
            console.log('API応答:', resp);
            
            if (resp.records.length > 0) {
                // レコードが見つかった場合、最初のレコードのテーブルを取得
                const recordToUpdate = resp.records[0];
                const table = recordToUpdate[tableField].value;
                let isUpdated = false;
                
                // テーブルの各行を確認し、既に同じIDがあるかチェック
                for (let row of table) {
                    if (row.value[relatedIdField] && row.value[relatedIdField].value === newId) {
                        // 同じIDがあった場合、行を更新
                        row.value[relatedIdField].value = newId;
                        isUpdated = true;
                        break;
                    }
                }
                
                if (!isUpdated) {
                    // 同じIDがなかった場合、新しい行を追加
                    table.push({
                        value: {
                            [relatedIdField]: {
                                type: 'SINGLE_LINE_TEXT', // 文字列フィールドとして追加
                                value: newId
                            }
                        }
                    });
                }
                
                // レコードの更新用パラメータ
                const updateParams = {
                    app: 16, // APPID：16
                    id: recordToUpdate.$id.value,
                    record: {
                        [tableField]: {
                            value: table
                        }
                    }
                };
                
                console.log('更新リクエスト:', JSON.stringify(updateParams));
                
                // レコードの更新
                try {
                    const updateResp = await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateParams);
                    console.log('更新成功:', updateResp);
                } catch (updateError) {
                    console.error('更新エラー詳細:', updateError);
                    console.error('更新パラメータ:', JSON.stringify(updateParams));
                    throw new Error(`レコード更新に失敗しました: ${updateError.message || JSON.stringify(updateError)}`);
                }
                
                console.log('レコードが正常に更新されました:', recordToUpdate.$id.value);
            } else {
                console.log('条件に一致するレコードが見つかりませんでした。');
            }
        } catch (error) {
            console.error('レコードの検索または更新に失敗しました:', error);
            console.error('クエリ:', query);
            console.error('エラーの詳細:', error.message || JSON.stringify(error));
            console.error('エラーのスタック:', error.stack);
            return event; // エラーがあっても処理を続行
        }
        
        return event;
    });
})();