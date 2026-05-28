/*//ジオコーディング（カーソル版）

(function() {
    "use strict";

    // 国土地理院APIのエンドポイント
    var GSI_API_URL = 'https://msearch.gsi.go.jp/address-search/AddressSearch';

    // 現在のページのURLが特定のURLと一致するかどうかを確認
    function isTargetPage() {
        const targetUrl = 'https://jobcrea.cybozu.com/k/31/?view=8404078';
        return window.location.href === targetUrl;
    }

    // ローディング表示
    function showLoading(totalRecords, processedRecords, remainingRecords) {
        let loadingOverlay = document.getElementById('loadingOverlay');
        if (!loadingOverlay) {
            loadingOverlay = document.createElement('div');
            loadingOverlay.id = 'loadingOverlay';
            loadingOverlay.style.position = 'fixed';
            loadingOverlay.style.top = '0';
            loadingOverlay.style.left = '0';
            loadingOverlay.style.width = '100%';
            loadingOverlay.style.height = '100%';
            loadingOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
            loadingOverlay.style.color = 'white';
            loadingOverlay.style.zIndex = '9999';
            loadingOverlay.style.display = 'flex';
            loadingOverlay.style.flexDirection = 'column';
            loadingOverlay.style.justifyContent = 'center';
            loadingOverlay.style.alignItems = 'center';
            loadingOverlay.style.fontSize = '1.5em';
            loadingOverlay.style.fontFamily = 'Arial, sans-serif';
            loadingOverlay.style.textAlign = 'center';
            loadingOverlay.style.borderRadius = '10px';
            loadingOverlay.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.5)';
            document.body.appendChild(loadingOverlay);
        }
        loadingOverlay.innerHTML = `
            <div style="margin-bottom: 10px;">実行中...</div>
            <div>総件数: ${totalRecords}</div>
            <div>実行済み件数: ${processedRecords}</div>
            <div>残り件数: ${remainingRecords}</div>
        `;
    }

    // ローディング非表示
    function hideLoading() {
        var loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            document.body.removeChild(loadingOverlay);
        }
    }

    // カーソルを使用してすべてのレコードを取得
    async function getAllRecordsWithCursor() {
        const query = kintone.app.getQueryCondition() || '';
        const size = 500; // カーソルAPIの最大値
        let allRecords = [];
        let cursorId = null;
        
        try {
            // カーソルの作成
            const cursorResponse = await kintone.api(
                kintone.api.url('/k/v1/records/cursor', true), 
                'POST', 
                {
                    app: kintone.app.getId(),
                    query: query,
                    size: size
                }
            );
            
            cursorId = cursorResponse.id;
            const totalCount = cursorResponse.totalCount || 0;
            
            console.log('Cursor created:', cursorId, 'Total records:', totalCount);
            
            // レコードが0件の場合は早期リターン
            if (totalCount === 0) {
                return {
                    records: [],
                    totalCount: 0
                };
            }
            
            // 初期ローディング表示
            showLoading(totalCount, 0, totalCount);
            
            // カーソルからレコードを取得
            let hasNext = true;
            while (hasNext) {
                try {
                    const recordsResponse = await kintone.api(
                        kintone.api.url('/k/v1/records/cursor', true),
                        'GET',
                        {
                            id: cursorId
                        }
                    );
                    
                    allRecords = allRecords.concat(recordsResponse.records);
                    hasNext = recordsResponse.next;
                    
                    // ローディング表示を更新
                    showLoading(totalCount, allRecords.length, totalCount - allRecords.length);
                    
                } catch (getError) {
                    console.error('Error getting records from cursor:', getError);
                    throw getError;
                }
            }
            
            return {
                records: allRecords,
                totalCount: totalCount
            };
            
        } catch (error) {
            console.error('Error in cursor operation:', error);
            throw error;
            
        } finally {
            // カーソルが作成されていれば削除を試みる
            if (cursorId) {
                try {
                    await kintone.api(
                        kintone.api.url('/k/v1/records/cursor', true),
                        'DELETE',
                        {
                            id: cursorId
                        }
                    );
                    console.log('Cursor deleted successfully');
                } catch (deleteError) {
                    // カーソル削除エラーは無視（すでに削除されている可能性がある）
                    console.warn('Cursor deletion failed (this is often normal):', deleteError);
                }
            }
        }
    }

    // 一覧画面のレコードを更新
    async function updateRecordsForList() {
        try {
            const result = await getAllRecordsWithCursor();
            const allRecords = result.records;
            const totalRecords = result.totalCount;
            
            if (totalRecords === 0) {
                hideLoading();
                return {
                    totalRecords: 0,
                    updatedRecords: 0
                };
            }
            
            let processedRecords = 0;
            let successRecords = 0;
            showLoading(totalRecords, processedRecords, totalRecords);
            
            for (let i = 0; i < allRecords.length; i++) {
                const record = allRecords[i];
                
                try {
                    if (await updateRecord(record)) {
                        successRecords++;
                    }
                } catch (updateError) {
                    console.error(`Error updating record ${record.$id.value}:`, updateError);
                }
                
                processedRecords++;
                
                // ローディング表示を更新
                const overlay = document.getElementById('loadingOverlay');
                if (overlay) {
                    overlay.querySelectorAll('div')[2].innerText = `実行済み件数: ${processedRecords} (成功: ${successRecords})`;
                    overlay.querySelectorAll('div')[3].innerText = `残り件数: ${totalRecords - processedRecords}`;
                }
                
                // APIへの負荷を軽減するため、10件ごとに短い遅延を入れる
                if ((i + 1) % 10 === 0 && i < allRecords.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500)); // 500ms待機
                }
            }
            
            hideLoading();
            return {
                totalRecords: totalRecords,
                updatedRecords: successRecords
            };
        } catch (error) {
            hideLoading();
            throw error;
        }
    }

    // 詳細画面のレコードを更新
    async function updateRecordForDetail(record) {
        return await updateRecord(record);
    }

    // レコードのジオコーディングを更新
    async function updateRecord(record) {
        let address = record['所在地'].value;

        if (!address) return false;

        address = address.replace(/（.*?）/g, ''); // 括弧内の情報を削除
        address = address.replace(/(?:ビル|マンション|アパート|タワー).*$/, ''); // 住所の余分な部分を削除

        console.log('Requesting coordinates for address:', address); // 住所をコンソールに表示

        // キャッシュバスター用のタイムスタンプを追加
        var timestamp = new Date().getTime();
        var url = `${GSI_API_URL}?q=${encodeURIComponent(address)}&_=${timestamp}`;

        try {
            const response = await kintone.proxy(url, 'GET', {}, {});
            const body = JSON.parse(response[0]);

            if (body.length > 0) {
                let bestMatch = body[0];
                if (body.length > 1) {
                    bestMatch = body.reduce((a, b) => (a.score > b.score ? a : b));
                }

                if (bestMatch.geometry) {
                    let coordinates = bestMatch.geometry.coordinates;
                    record['緯度'].value = coordinates[1];
                    record['経度'].value = coordinates[0];

                    await kintone.api(
                        kintone.api.url('/k/v1/record', true), 'PUT', {
                            app: kintone.app.getId(),
                            id: record.$id.value,
                            record: {
                                '緯度': { 'value': record['緯度'].value },
                                '経度': { 'value': record['経度'].value }
                            }
                        }
                    );
                    return true;
                }
            }
        } catch (error) {
            console.error('Error updating record:', record.$id.value, error);
        }
        return false;
    }

    // ボタンのスタイルを適用
    function applyButtonStyles(button) {
        button.style.webkitTextSizeAdjust = '100%';
        button.style.backgroundColor = '#3498db';
        button.style.border = '1px solid #e3e7e8';
        button.style.color = '#fff';
        button.style.fontSize = '16px';
        button.style.padding = '0 16px';
        button.style.height = '48px';
        button.style.lineHeight = '48px';
        button.style.textAlign = 'center';
        button.style.borderRadius = '4px';
        button.style.boxSizing = 'border-box';
        button.style.cursor = 'pointer';
        button.style.display = 'inline-block';
        button.style.marginLeft = '16px';
        button.style.userSelect = 'none';
        button.style.font = 'inherit';
        button.style.textTransform = 'none';
        button.style.overflow = 'visible';
        button.style.wordWrap = 'break-word';
        button.style.position = 'relative';
        button.style.outline = '0';
        button.style.webkitAppearance = 'button';
        button.style.top = '-11px';
        button.style.marginLeft = '-4px';
    }

    kintone.events.on(['app.record.index.show', 'app.record.detail.show'], function(event) {
        // 特定のURLでのみスクリプトを実行
        if (!isTargetPage()) {
            return;
        }

        if (event.type === 'app.record.index.show') {
            if (document.getElementById('geocodeButton') !== null) {
                return;
            }
            var listButton = document.createElement('button');
            listButton.id = 'geocodeButton';
            listButton.innerText = '一括ジオコーディング';
            applyButtonStyles(listButton);
            listButton.onclick = async function() {
                try {
                    const { totalRecords, updatedRecords } = await updateRecordsForList();
                    alert(`ジオコーディングが完了しました!\n対象レコード数: ${totalRecords}\n更新成功レコード数: ${updatedRecords}`);
                } catch (error) {
                    console.error('An error occurred:', error);
                    alert('エラーが発生しました。コンソールを確認してください。');
                }
            };
            kintone.app.getHeaderMenuSpaceElement().appendChild(listButton);
        }

        if (event.type === 'app.record.detail.show') {
            if (document.getElementById('geocodeButtonDetail') !== null) {
                return;
            }
            var detailButton = document.createElement('button');
            detailButton.id = 'geocodeButtonDetail';
            detailButton.innerText = 'ジオコーディング';
            applyButtonStyles(detailButton);
            detailButton.onclick = async function() {
                showLoading(1, 0, 1);
                try {
                    const success = await updateRecordForDetail(event.record);
                    if (success) {
                        alert('ジオコーディングが完了しました!');
                        location.reload(); // 画面をリロードして緯度経度を表示
                    } else {
                        alert('ジオコーディングに失敗しました。');
                    }
                } catch (error) {
                    console.error('An error occurred:', error);
                    alert('エラーが発生しました。コンソールを確認してください。');
                } finally {
                    hideLoading();
                }
            };
            kintone.app.record.getSpaceElement('geocodeButtonSpace').appendChild(detailButton);
        }
    });
})();*/