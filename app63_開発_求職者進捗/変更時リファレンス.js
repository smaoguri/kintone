/*(function () {
    'use strict';

    // ========== 共通設定（テスト環境） ==========
    const appIdProgress = 63; // 求職者進捗管理
    const appIdKPI = 65;      // KPI
    const appIdDaily = 66;    // 日次管理

    // ========== ローディング画面のCSS ==========
    const css = `
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.7);
        display: flex;
        flex-direction: column;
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
        text-align: center;
    }
    .loading-detail {
        color: #ccc;
        font-size: 14px;
        margin-top: 10px;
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

    // ========== 各処理の設定 ==========
    // 処理1: KPI更新の設定
    const dateFieldMappings = [
        { field: '割当日', judgment: '割当判定用' }
    ];

    // 処理2: 売上更新の設定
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

    // 処理3: 変更時売上更新の設定
    const CHANGE_SALES_UPDATE_FIELD_SETTINGS = {
        refund: {
            UPDATE_CODE_FIELD: '変更時売上日更新用コード',
            RELATION_DATE_FIELD: '返金日連携先',
            LOG_MESSAGE: '変更時返金用処理',
        },
        sales: {
            UPDATE_CODE_FIELD: '売上用更新用コード',
            RELATION_DATE_FIELD: '計上日連携先',
            LOG_MESSAGE: '変更時売上用処理',
        },
    };

    // 処理4: リファレンスの設定
    const referenceEventConfig = [
        { event: '割当日', dateField: '割当日', codeField: '割当日更新用コード' },
        { event: '通電日', dateField: '通電日', codeField: '通電日更新用コード' },
        { event: '面談日', dateField: '面談日', codeField: '面談日更新用コード' },
        { event: '本提案日', dateField: '本提案日', codeField: '本提案日更新用コード' },
        { event: '設定日', dateField: '設定日', codeField: '設定日更新用コード' },
        { event: '面接日', dateField: '面接日', codeField: '面接日更新用コード' },
        { event: '成約日', dateField: '成約日', codeField: '成約日更新用コード' },
        { event: '変更前面接日', dateField: '変更前面接日', codeField: '割当日更新用コード' }
    ];

    // 処理5: 変更前リファレンスの設定
    const changeReferenceEventConfig = [
        { event: '割当日', dateField: '変更前割当日', codeField: '変更前割当日更新用コード' },
        { event: '通電日', dateField: '通電日', codeField: '変更前通電日更新用コード' },
        { event: '面談日', dateField: '面談日', codeField: '変更前面談日更新用コード' },
        { event: '本提案日', dateField: '本提案日', codeField: '変更前本提案日更新用コード' },
        { event: '設定日', dateField: '設定日', codeField: '変更前設定日更新用コード' },
        { event: '面接日', dateField: '面接日', codeField: '変更前面接日更新用コード' },
        { event: '成約日', dateField: '成約日', codeField: '変更前成約日更新用コード' }
    ];

    // 処理6: 変更前KPI更新の設定（新規追加）
    const changeDateFieldMappings = [
        { field: '割当日', judgment: '割当判定用' }
    ];

    const ID_FIELD = 'ID';
    const UPDATE_CODE_FIELD_APP15 = '更新用コード';
    const MONTHLY_TABLE_FIELD = '当月計上';
    const LOOKUP_ID_FIELD = 'ID_当月計上';
    const STAFF_INFO_FIELD = '担当情報';

    // ========== 共通ユーティリティ関数 ==========
    let loadingDetail = null;

    function showLoading(message = '', detail = '') {
        if (!document.querySelector('.loading-overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'loading-overlay';
            const spinner = document.createElement('div');
            spinner.className = 'loading-spinner';
            const messageDiv = document.createElement('div');
            messageDiv.className = 'loading-message';
            messageDiv.textContent = message;
            loadingDetail = document.createElement('div');
            loadingDetail.className = 'loading-detail';
            loadingDetail.textContent = detail;
            overlay.appendChild(spinner);
            overlay.appendChild(messageDiv);
            overlay.appendChild(loadingDetail);
            document.body.appendChild(overlay);
        } else {
            const messageDiv = document.querySelector('.loading-message');
            if (messageDiv) {
                messageDiv.textContent = message;
            }
            if (loadingDetail) {
                loadingDetail.textContent = detail;
            }
        }
    }

    function hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            document.body.removeChild(overlay);
        }
        loadingDetail = null;
    }

    async function retryApiCall(apiCall, maxRetries = 3, delay = 1000) {
        let lastError;
        for (let i = 0; i < maxRetries; i++) {
            try {
                const result = await apiCall();
                return result;
            } catch (error) {
                lastError = error;
                console.error(`API呼び出しエラー (試行 ${i + 1}/${maxRetries}):`, error);
                if (i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
                }
            }
        }
        throw lastError;
    }

    async function updateRecordWithLock(app, recordId, updateFunction, maxRetries = 3) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                console.log(`レコード更新開始: アプリ${app}, レコードID${recordId}`);
                
                const getCurrentRecord = await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                        app: app,
                        id: recordId
                    })
                );
                
                const revision = getCurrentRecord.record.$revision.value;
                const updates = await updateFunction(getCurrentRecord.record);
                
                if (Object.keys(updates).length === 0) {
                    console.log(`更新対象なし: アプリ${app}, レコードID${recordId}`);
                    return true;
                }
                
                await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                        app: app,
                        id: recordId,
                        revision: revision,
                        record: updates
                    })
                );
                
                console.log(`レコード更新成功: アプリ${app}, レコードID${recordId}`);
                return true;
            } catch (error) {
                console.error(`レコード更新失敗 (試行 ${i + 1}/${maxRetries}):`, error);
                if (error.code === 'GAIA_CO_RECORD_ALREADY_UPDATED' && i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
                    continue;
                }
                throw error;
            }
        }
        return false;
    }

    // ========== 処理1: KPI更新関数 ==========
    async function updateKPIRecord(progressData, dateField) {
        try {
            console.log(`KPI更新開始: 日付フィールド=${dateField}`);
            const progressUpdateKey = progressData['更新用コード'];
            if (!progressUpdateKey) {
                console.log('更新用コードなし、KPI更新をスキップ');
                return;
            }

            const kpiResponse = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: appIdKPI,
                    query: `更新用コード = "${progressUpdateKey}"`
                })
            );

            let kpiRecordId;
            if (kpiResponse.records && kpiResponse.records.length > 0) {
                kpiRecordId = kpiResponse.records[0].$id.value;
                console.log(`既存KPIレコード発見: ID=${kpiRecordId}`);
                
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

                            if (existingIndex === -1) {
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
                console.log('新規KPIレコード作成');
                const newKPIRecord = {
                    更新用コード: { value: progressUpdateKey },
                    担当者: { value: progressData.営業担当 || [] },
                    年: { value: progressUpdateKey.substring(0, 4) },
                    月: { value: progressUpdateKey.substring(4, 6) },
                    KPI: { value: [{ value: { [`ID_KPI`]: { value: progressData.ID } } }] },
                    リードタイム: { value: [{ value: { [`ID_リードタイム`]: { value: progressData.ID } } }] },
                    売上: { value: [{ value: { [`ID_売上`]: { value: progressData.ID } } }] }
                };

                const createKPIResponse = await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                        app: appIdKPI,
                        record: newKPIRecord
                    })
                );
                kpiRecordId = createKPIResponse.id;
                console.log(`新規KPIレコード作成完了: ID=${kpiRecordId}`);
            }

            return kpiRecordId;
        } catch (error) {
            console.error('KPI更新エラー:', error);
            throw error;
        }
    }

    async function processKPIUpdate(record) {
        if (!record['担当情報'] || !record['担当情報'].value || record['担当情報'].value.length === 0) {
            console.log('担当情報が空白のため、KPI処理をスキップ');
            return;
        }

        const user = record['営業担当'] ? record['営業担当'].value : [];
        if (user.length === 0) {
            console.log('営業担当が空白のため、KPI処理をスキップ');
            return;
        }

        console.log('KPI処理開始');
        const progressData = {
            ID: record['ID'].value,
            更新用コード: record['更新用コード'].value,
            営業担当: user,
            担当情報: record['担当情報'].value
        };

        for (const { field } of dateFieldMappings) {
            const date = record[field] ? record[field].value : null;
            if (date) {
                console.log(`日付フィールド処理: ${field} = ${date}`);
                try {
                    await updateKPIRecord(progressData, field);
                } catch (error) {
                    console.error(`日付フィールド処理エラー (${field}):`, error);
                }
            }
        }
    }

    // ========== 処理2&3: 売上更新関数（修正版） ==========
    async function handleSalesUpdate(record, settings, processName) {
        const recordUpdates = {};

        for (const type in settings) {
            const setting = settings[type];

            if (!record[STAFF_INFO_FIELD] || !record[STAFF_INFO_FIELD].value || 
                !record[setting.UPDATE_CODE_FIELD] || !record[setting.UPDATE_CODE_FIELD].value) {
                console.log(`${setting.LOG_MESSAGE}: ${processName} - 必須フィールドが空白のため、処理をスキップ`);
                continue;
            }

            const updateCode = record[setting.UPDATE_CODE_FIELD].value;
            const relationDate = record[setting.RELATION_DATE_FIELD] ? record[setting.RELATION_DATE_FIELD].value : null;
            const id = record[ID_FIELD].value;

            console.log(`${processName}: 更新用コード=${updateCode}, ID=${id}`);

            const query = `${UPDATE_CODE_FIELD_APP15} = "${updateCode}"`;
            const app15Records = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: appIdKPI,
                    query: query
                })
            );

            if (app15Records.records.length === 0) {
                console.log(`${setting.LOG_MESSAGE}: ${processName} - アプリ${appIdKPI}に該当レコードなし`);
                continue;
            }

            const app15Record = app15Records.records[0];
            const recordId = app15Record.$id.value;

            // サブテーブルの更新
            await updateRecordWithLock(appIdKPI, recordId, async (currentRecord) => {
                const subTable = currentRecord[MONTHLY_TABLE_FIELD] ? currentRecord[MONTHLY_TABLE_FIELD].value : [];
                const exists = subTable.some(row => 
                    row.value[LOOKUP_ID_FIELD] && row.value[LOOKUP_ID_FIELD].value === id
                );
                
                if (!exists) {
                    // ID_当月計上はルックアップフィールドなので、参照元のIDのみを設定
                    // ルックアップフィールドは自動的に関連データを取得する
                    subTable.push({
                        value: {
                            [LOOKUP_ID_FIELD]: {
                                value: id  // 参照元レコードのIDのみを設定
                            }
                        }
                    });
                    
                    console.log(`${processName}: サブテーブルにID=${id}を追加`);
                    
                    return {
                        [MONTHLY_TABLE_FIELD]: {
                            value: subTable
                        }
                    };
                }
                
                console.log(`${processName}: ID=${id}は既に存在`);
                return {};
            });

            if (!relationDate || relationDate !== String(recordId)) {
                recordUpdates[setting.RELATION_DATE_FIELD] = String(recordId);
                console.log(`${setting.LOG_MESSAGE}: ${processName} - 連携先フィールド更新: ${recordId}`);
            }
        }

        return recordUpdates;
    }

    // ========== 処理4&5: リファレンス処理関数 ==========
    async function handleReferenceEvent(record, config, prefix = '') {
        showLoading('', `${prefix}${config.event}を処理中...`);
        console.log(`【リファレンス${prefix}】${config.event}の処理開始`);
        
        const userFieldName = prefix ? '変更前営業担当' : '営業担当';
        const tantouFieldName = prefix ? '変更前担当情報' : '担当情報';
        
        const userField = record[userFieldName];
        const dateField = record[config.dateField];
        const codeField = record[config.codeField];

        if (!userField || !userField.value || userField.value.length === 0) {
            console.log(`【リファレンス${prefix}】${config.event}：${userFieldName}が空白のため、スキップ`);
            return;
        }
        
        if (!dateField || !dateField.value) {
            console.log(`【リファレンス${prefix}】${config.event}：${config.dateField}が空白のため、スキップ`);
            return;
        }

        if (!codeField || !codeField.value) {
            console.log(`【リファレンス${prefix}】${config.event}：${config.codeField}が空白のため、スキップ`);
            return;
        }

        const user = userField.value;
        const date = dateField.value;
        const updateCode = codeField.value;
        const idvalue = record['ID'].value;
        const year = record['年'] ? record['年'].value : '';
        const month = record['月'] ? record['月'].value : '';
        const tantou = record[tantouFieldName] && record[tantouFieldName].value ? record[tantouFieldName].value : '';
        
        console.log(`【リファレンス${prefix}】処理対象: ユーザー=${user[0].code}, 日付=${date}, ID=${idvalue}`);
        
        // アプリ66（日次管理）の処理
        console.log(`【リファレンス${prefix}】アプリ${appIdDaily}の処理開始`);
        
        const query11 = `ユーザー in ("${user[0].code}") and 日付 = "${date}"`;
        const getRecords11Response = await retryApiCall(() => 
            kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                app: appIdDaily,
                query: query11
            })
        );

        let targetRecordId;
        
        if (getRecords11Response.records.length > 0) {
            console.log(`【リファレンス${prefix}】アプリ${appIdDaily}: 既存レコード更新`);
            
            targetRecordId = getRecords11Response.records[0].$id.value;
            
            await updateRecordWithLock(appIdDaily, targetRecordId, async (currentRecord) => {
                let existingCandidates = currentRecord['求職者'] ? currentRecord['求職者'].value : [];
                
                const existingIndex = existingCandidates.findIndex(row => 
                    row.value['ID'] && row.value['ID'].value === idvalue
                );
                
                if (existingIndex === -1) {
                    existingCandidates.push({ value: { 'ID': { value: idvalue } } });
                    console.log(`【リファレンス${prefix}】アプリ${appIdDaily}: 求職者ID=${idvalue}を追加`);
                }

                const updateFields = {
                    '求職者': { value: existingCandidates }
                };
                
                if (prefix) {
                    updateFields['変更前担当情報'] = { value: tantou };
                } else {
                    updateFields['担当情報'] = { value: tantou };
                }
                
                return updateFields;
            });
            
        } else {
            console.log(`【リファレンス${prefix}】アプリ${appIdDaily}: 新規レコード作成`);
            
            const newRecord = {
                'ユーザー': { value: [{ code: user[0].code }] },
                '日付': { value: date },
                '求職者': { value: [{ value: { 'ID': { value: idvalue } } }] }
            };
            
            if (prefix) {
                newRecord['変更前担当情報'] = { value: tantou };
            } else {
                newRecord['担当情報'] = { value: tantou };
            }
            
            const createRecordResponse = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                    app: appIdDaily,
                    record: newRecord
                })
            );
            targetRecordId = createRecordResponse.id;
            console.log(`【リファレンス${prefix}】アプリ${appIdDaily}: 新規レコードID=${targetRecordId}作成完了`);
        }

        // アプリ65（KPI）の処理
        console.log(`【リファレンス${prefix}】アプリ${appIdKPI}の処理開始`);
        
        const query15 = `更新用コード = "${updateCode}"`;
        const getRecords15Response = await retryApiCall(() => 
            kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                app: appIdKPI,
                query: query15
            })
        );
        
        if (getRecords15Response.records.length > 0) {
            console.log(`【リファレンス${prefix}】アプリ${appIdKPI}: 既存レコード更新`);
            
            const record15Id = getRecords15Response.records[0].$id.value;
            
            await updateRecordWithLock(appIdKPI, record15Id, async (currentRecord) => {
                let dailyTable = currentRecord['日次'] ? currentRecord['日次'].value : [];

                const exists = dailyTable.some(row => 
                    row.value['ID_日次'] && row.value['ID_日次'].value === String(targetRecordId)
                );

                if (!exists) {
                    dailyTable.push({ value: { 'ID_日次': { value: String(targetRecordId) } } });
                    console.log(`【リファレンス${prefix}】アプリ${appIdKPI}: 日次テーブルにID=${targetRecordId}を追加`);
                }

                const updateFields = {
                    '日次': { value: dailyTable }
                };
                
                if (prefix) {
                    updateFields['変更前担当情報'] = { value: tantou };
                } else {
                    updateFields['担当情報'] = { value: tantou };
                }
                
                return updateFields;
            });
            
        } else {
            console.log(`【リファレンス${prefix}】アプリ${appIdKPI}: 新規レコード作成`);
            
            const newRecord = {
                '更新用コード': { value: updateCode },
                '担当者': { value: [{ code: user[0].code }] },
                '年': { value: year },
                '月': { value: month },
                '日次': { value: [{ value: { 'ID_日次': { value: String(targetRecordId) } } }] }
            };
            
            if (prefix) {
                newRecord['変更前担当情報'] = { value: tantou };
            } else {
                newRecord['担当情報'] = { value: tantou };
            }
            
            await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                    app: appIdKPI,
                    record: newRecord
                })
            );
            
            console.log(`【リファレンス${prefix}】アプリ${appIdKPI}: 新規レコード作成完了`);
        }
        
        console.log(`【リファレンス${prefix}】${config.event}の処理完了`);
    }

    // ========== 処理6: 変更前KPI更新関数（新規追加） ==========
    async function updateChangeKPIRecord(progressData, dateField) {
        try {
            console.log(`変更前KPI更新開始: 日付フィールド=${dateField}`);
            const progressUpdateKey = progressData['変更前用更新用コード'];
            if (!progressUpdateKey) {
                console.log('変更前用更新用コードなし、変更前KPI更新をスキップ');
                return;
            }

            const kpiResponse = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: appIdKPI,
                    query: `更新用コード = "${progressUpdateKey}"`
                })
            );

            let kpiRecordId;
            if (kpiResponse.records && kpiResponse.records.length > 0) {
                kpiRecordId = kpiResponse.records[0].$id.value;
                console.log(`既存変更前KPIレコード発見: ID=${kpiRecordId}`);
                
                await updateRecordWithLock(appIdKPI, kpiRecordId, async (record) => {
                    const mapping = changeDateFieldMappings.find(m => m.field === dateField);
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

                            if (existingIndex === -1) {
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
                console.log('新規変更前KPIレコード作成');
                const newKPIRecord = {
                    更新用コード: { value: progressUpdateKey },  // フィールド名を修正
                    担当者: { value: progressData.変更前営業担当 || [] },
                    年: { value: progressUpdateKey.substring(0, 4) },
                    月: { value: progressUpdateKey.substring(4, 6) },
                    KPI: { value: [] },
                    リードタイム: { value: [] },
                    売上: { value: [] }
                };

                const createKPIResponse = await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                        app: appIdKPI,
                        record: newKPIRecord
                    })
                );
                kpiRecordId = createKPIResponse.id;
                console.log(`新規変更前KPIレコード作成完了: ID=${kpiRecordId}`);
            }

            return kpiRecordId;
        } catch (error) {
            console.error('変更前KPI更新エラー:', error);
            throw error;
        }
    }

    async function processChangeKPIUpdate(record) {
        if (!record['変更前担当情報'] || !record['変更前担当情報'].value || record['変更前担当情報'].value.length === 0) {
            console.log('変更前担当情報が空白のため、変更前KPI処理をスキップ');
            return;
        }

        const user = record['変更前営業担当'] ? record['変更前営業担当'].value : [];
        if (user.length === 0) {
            console.log('変更前営業担当が空白のため、変更前KPI処理をスキップ');
            return;
        }

        console.log('変更前KPI処理開始');
        const progressData = {
            ID: record['ID'].value,
            変更前用更新用コード: record['変更前用更新用コード'].value,
            変更前営業担当: user,
            変更前担当情報: record['変更前担当情報'].value
        };

        for (const { field } of changeDateFieldMappings) {
            const date = record[field] ? record[field].value : null;
            if (date) {
                console.log(`変更前日付フィールド処理: ${field} = ${date}`);
                try {
                    await updateChangeKPIRecord(progressData, field);
                } catch (error) {
                    console.error(`変更前日付フィールド処理エラー (${field}):`, error);
                }
            }
        }
    }

    // ========== メイン処理関数 ==========
    async function executeAllUpdates(event) {
        const record = event.record;
        const results = {
            success: [],
            errors: []
        };

        showLoading('処理を開始しています...', 'データを準備中...');

        try {
            // 処理1: KPI更新
            try {
                showLoading('処理1/6: KPI更新処理', '割当判定用フィールドを更新中...');
                console.log('\n=== 処理1: KPI更新を開始 ===');
                await processKPIUpdate(record);
                results.success.push('KPI更新');
                console.log('=== 処理1: KPI更新が完了 ===\n');
            } catch (error) {
                console.error('処理1エラー:', error);
                results.errors.push(`KPI更新: ${error.message}`);
            }

            // 処理2: 売上更新
            try {
                showLoading('処理2/6: 売上更新処理', '売上・返金データを処理中...');
                console.log('\n=== 処理2: 売上更新を開始 ===');
                const salesUpdates = await handleSalesUpdate(record, SALES_UPDATE_FIELD_SETTINGS, '売上更新処理');
                for (const field in salesUpdates) {
                    record[field].value = salesUpdates[field];
                }
                results.success.push('売上更新');
                console.log('=== 処理2: 売上更新が完了 ===\n');
            } catch (error) {
                console.error('処理2エラー:', error);
                results.errors.push(`売上更新: ${error.message}`);
            }

            // 処理3: 変更時売上更新
            try {
                showLoading('処理3/6: 変更時売上更新処理', '変更時の売上データを処理中...');
                console.log('\n=== 処理3: 変更時売上更新を開始 ===');
                const changeSalesUpdates = await handleSalesUpdate(record, CHANGE_SALES_UPDATE_FIELD_SETTINGS, '変更時売上更新処理');
                for (const field in changeSalesUpdates) {
                    record[field].value = changeSalesUpdates[field];
                }
                results.success.push('変更時売上更新');
                console.log('=== 処理3: 変更時売上更新が完了 ===\n');
            } catch (error) {
                console.error('処理3エラー:', error);
                results.errors.push(`変更時売上更新: ${error.message}`);
            }

            // 処理4: リファレンス処理
            try {
                showLoading('処理4/6: リファレンス処理', '各イベントの日次データを処理中...');
                console.log('\n=== 処理4: リファレンス処理を開始 ===');
                let refCount = 0;
                for (const config of referenceEventConfig) {
                    try {
                        await handleReferenceEvent(record, config, '');
                        refCount++;
                    } catch (error) {
                        console.error(`リファレンス処理エラー（${config.event}）:`, error);
                    }
                }
                results.success.push(`リファレンス処理 (${refCount}/${referenceEventConfig.length}件)`);
                console.log('=== 処理4: リファレンス処理が完了 ===\n');
            } catch (error) {
                console.error('処理4エラー:', error);
                results.errors.push(`リファレンス処理: ${error.message}`);
            }

            // 処理5: 変更前リファレンス処理
            try {
                showLoading('処理5/6: 変更前リファレンス処理', '変更前の日次データを処理中...');
                console.log('\n=== 処理5: 変更前リファレンス処理を開始 ===');
                let changeRefCount = 0;
                for (const config of changeReferenceEventConfig) {
                    try {
                        await handleReferenceEvent(record, config, '変更前');
                        changeRefCount++;
                    } catch (error) {
                        console.error(`変更前リファレンス処理エラー（${config.event}）:`, error);
                    }
                }
                results.success.push(`変更前リファレンス処理 (${changeRefCount}/${changeReferenceEventConfig.length}件)`);
                console.log('=== 処理5: 変更前リファレンス処理が完了 ===\n');
            } catch (error) {
                console.error('処理5エラー:', error);
                results.errors.push(`変更前リファレンス処理: ${error.message}`);
            }

            // 処理6: 変更前KPI更新（新規追加）
            try {
                showLoading('処理6/6: 変更前KPI更新処理', '変更前の割当判定用フィールドを更新中...');
                console.log('\n=== 処理6: 変更前KPI更新を開始 ===');
                await processChangeKPIUpdate(record);
                results.success.push('変更前KPI更新');
                console.log('=== 処理6: 変更前KPI更新が完了 ===\n');
            } catch (error) {
                console.error('処理6エラー:', error);
                results.errors.push(`変更前KPI更新: ${error.message}`);
            }

            // 処理結果のサマリー
            console.log('\n=== 処理結果サマリー ===');
            console.log('成功した処理:', results.success);
            console.log('エラーが発生した処理:', results.errors);
            console.log('=== すべての処理が完了しました ===\n');

            hideLoading();
            
            if (results.errors.length > 0) {
                event.error = `一部の処理でエラーが発生しました:\n${results.errors.join('\n')}`;
            }
            
            return event;

        } catch (error) {
            console.error('処理中に予期しないエラーが発生しました:', error);
            hideLoading();
            event.error = '処理中に予期しないエラーが発生しました: ' + error.message;
            return event;
        }
    }

    // イベントハンドラーの登録
    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], async function (event) {
        console.log(`\n========== 統合処理開始 ==========`);
        console.log(`イベントタイプ: ${event.type}`);
        console.log(`レコードID: ${event.record.$id.value}`);
        console.log(`現在時刻: ${new Date().toLocaleString()}`);
        console.log(`==================================\n`);
        
        return await executeAllUpdates(event);
    });

})();
