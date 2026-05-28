/*(function () {
    'use strict';

    // ローディング画面のCSSを追加
    const css = `
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }
    .loading-spinner {
        border: 16px solid #f3f3f3;
        border-top: 16px solid #3498db;
        border-radius: 50%;
        width: 120px;
        height: 120px;
        animation: spin 2s linear infinite;
    }
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    .loading-message {
        color: #fff;
        font-size: 20px;
        margin-top: 20px;
        font-family: Arial, sans-serif;
    }`;

    const style = document.createElement('style');
    style.type = 'text/css';
    if (style.styleSheet) {
        style.styleSheet.cssText = css;
    } else {
        style.appendChild(document.createTextNode(css));
    }
    document.head.appendChild(style);

    const appIdProgress = 63; // 求職者進捗管理
    const appIdKPI = 65;      // KPI

    const dateFieldMappings = [
        { field: '割当日', judgment: '割当判定用' }
    ];

    // ローディング画面を表示する関数
    function showLoading() {
        if (!document.querySelector('.loading-overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'loading-overlay';
            const spinner = document.createElement('div');
            spinner.className = 'loading-spinner';
            const message = document.createElement('div');
            message.className = 'loading-message';
            message.textContent = '';
            overlay.appendChild(spinner);
            overlay.appendChild(message);
            document.body.appendChild(overlay);
        }
    }

    // ローディング画面を非表示にする関数
    function hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            document.body.removeChild(overlay);
        }
    }

    // リトライ用の関数
    async function retryApiCall(apiCall, maxRetries = 3, delay = 1000) {
        let lastError;
        for (let i = 0; i < maxRetries; i++) {
            try {
                const result = await apiCall();
                return result;
            } catch (error) {
                lastError = error;
                console.error(`Error on retry ${i + 1}:`, error);
                if (i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
                }
            }
        }
        throw lastError;
    }

    // 楽観的ロックを使用したレコード更新関数
    async function updateRecordWithLock(app, recordId, updateFunction, maxRetries = 3) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                const getCurrentRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                    app: app,
                    id: recordId
                });
                
                const revision = getCurrentRecord.record.$revision.value;
                const updates = await updateFunction(getCurrentRecord.record);
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                    app: app,
                    id: recordId,
                    revision: revision,
                    record: updates
                });
                
                return true;
            } catch (error) {
                console.error(`Update failed attempt ${i + 1}:`, error);
                if (error.code === 'GAIA_CO_RECORD_ALREADY_UPDATED' && i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
                    continue;
                }
                throw error;
            }
        }
        return false;
    }

    async function updateKPIRecord(progressData, dateField) {
        try {
            console.log(`Updating KPI record for date field: ${dateField}`);
            const progressUpdateKey = progressData['変更前用更新用コード'];
            if (!progressUpdateKey) {
                console.log('No update key found, skipping KPI update');
                return;
            }

            const kpiResponse = await retryApiCall(() => kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                app: appIdKPI,
                query: `更新用コード = "${progressUpdateKey}"`
            }));

            let kpiRecordId;
            if (kpiResponse.records && kpiResponse.records.length > 0) {
                kpiRecordId = kpiResponse.records[0].$id.value;
                
                await updateRecordWithLock(appIdKPI, kpiRecordId, async (record) => {
                    const mapping = dateFieldMappings.find(m => m.field === dateField);
                    if (mapping && (!record[mapping.judgment] || record[mapping.judgment].value === '')) {
                        const updateRecord = {
                            [mapping.judgment]: { value: '1' }
                        };

                        ['KPI', 'リードタイム', '売上'].forEach(subTableName => {
                            const subTable = record[subTableName] ? record[subTableName].value : [];
                            const existingIndex = subTable.findIndex(entry => 
                                entry.value[`ID_${subTableName}`] && 
                                entry.value[`ID_${subTableName}`].value === progressData.ID
                            );

                            if (existingIndex !== -1) {
                                subTable[existingIndex].value = {
                                    [`ID_${subTableName}`]: { value: progressData.ID }
                                };
                            } else {
                                subTable.push({
                                    value: {
                                        [`ID_${subTableName}`]: { value: progressData.ID }
                                    }
                                });
                            }

                            updateRecord[subTableName] = { value: subTable };
                        });

                        return updateRecord;
                    }

                    return {};
                });
            } else {
                const newKPIRecord = {
                    変更前用更新用コード: { value: progressUpdateKey },
                    担当者: { value: progressData.変更前営業担当 || [] },
                    年: { value: progressUpdateKey.substring(0, 4) },
                    月: { value: progressUpdateKey.substring(4, 6) },
                    KPI: { value: [] },
                    リードタイム: { value: [] },
                    売上: { value: [] }
                };

                const createKPIResponse = await retryApiCall(() => kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                    app: appIdKPI,
                    record: newKPIRecord
                }));
                kpiRecordId = createKPIResponse.id;
            }

            return kpiRecordId;
        } catch (error) {
            console.error('Error in updateKPIRecord:', error);
            throw error;
        }
    }

    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], async function (event) {
        const record = event.record;

        if (!record['変更前担当情報'] || !record['変更前担当情報'].value.length) {
            console.log('変更前担当情報が空白のため、処理をスキップします。');
            return event;
        }

        const user = record['変更前営業担当'] ? record['変更前営業担当'].value : [];
        if (user.length === 0) {
            console.log('変更前営業担当が空白のため、処理をスキップします。');
            return event;
        }

        showLoading();
        try {
            console.log('Starting record processing');
            const progressData = {
                ID: record['ID'].value,
                変更前用更新用コード: record['変更前用更新用コード'].value,
                変更前営業担当: user,
                変更前担当情報: record['変更前担当情報'].value
            };

            for (const { field } of dateFieldMappings) {
                const date = record[field] ? record[field].value : null;
                if (date) {
                    console.log(`Processing date field: ${field} with value: ${date}`);
                    try {
                        await updateKPIRecord(progressData, field);
                    } catch (error) {
                        console.error(`Error processing date field ${field}:`, error);
                    }
                }
            }

            return event;
        } catch (error) {
            console.error('Error occurred:', error);
            event.error = 'エラーが発生しました。';
            return event;
        } finally {
            hideLoading();
        }
    });

})();
*/