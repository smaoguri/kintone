(function() {
    'use strict';

    // ==================== グローバル設定 ====================
    
    // アプリID定義
    const APP_IDS = {
        DAILY: 66,      // 日次アプリ
        PROGRESS: 63,   // 求職者進捗管理
        KPI: 65         // KPIアプリ
    };

    // ローディング画面のCSS
    const LOADING_CSS = `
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

    // 売上更新用の設定
    const SALES_UPDATE_SETTINGS = {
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

    // 変更時売上更新用の設定
    const CHANGE_SALES_UPDATE_SETTINGS = {
        refund: {
            UPDATE_CODE_FIELD: '変更時売上日更新用コード',
            RELATION_DATE_FIELD: '返金日連携先',
            LOG_MESSAGE: '返金用処理',
        },
        sales: {
            UPDATE_CODE_FIELD: '売上用更新用コード',
            RELATION_DATE_FIELD: '計上日連携先',
            LOG_MESSAGE: '売上用処理',
        },
    };

    // リファレンス用の設定
    const REFERENCE_CONFIG = [
        { event: '割当日', dateField: '割当日', codeField: '割当日更新用コード' },
        { event: '通電日', dateField: '通電日', codeField: '通電日更新用コード' },
        { event: '面談日', dateField: '面談日', codeField: '面談日更新用コード' },
        { event: '本提案日', dateField: '本提案日', codeField: '本提案日更新用コード' },
        { event: '設定日', dateField: '設定日', codeField: '設定日更新用コード' },
        { event: '面接日', dateField: '面接日', codeField: '面接日更新用コード' },
        { event: '成約日', dateField: '成約日', codeField: '成約日更新用コード' },
        { event: '変更前面接日', dateField: '変更前面接日', codeField: '割当日更新用コード' }
    ];

    // 変更前リファレンス用の設定
    const PREV_REFERENCE_CONFIG = [
        { event: '割当日', dateField: '変更前割当日', codeField: '変更前割当日更新用コード' },
        { event: '通電日', dateField: '通電日', codeField: '変更前通電日更新用コード' },
        { event: '面談日', dateField: '面談日', codeField: '変更前面談日更新用コード' },
        { event: '本提案日', dateField: '本提案日', codeField: '変更前本提案日更新用コード' },
        { event: '設定日', dateField: '設定日', codeField: '変更前設定日更新用コード' },
        { event: '面接日', dateField: '面接日', codeField: '変更前面接日更新用コード' },
        { event: '成約日', dateField: '成約日', codeField: '変更前成約日更新用コード' }
    ];

    // KPI割当判定用の設定
    const KPI_DATE_FIELD_MAPPINGS = [
        { field: '割当日', judgment: '割当判定用' }
    ];

    // 共通フィールド定義
    const COMMON_FIELDS = {
        ID: 'ID',
        UPDATE_CODE: '更新用コード',
        PREV_UPDATE_CODE: '変更前用更新用コード',
        UPDATE_CODE_APP65: '更新用コード',
        MONTHLY_TABLE: '当月計上',
        LOOKUP_ID: 'ID_当月計上',
        STAFF_INFO: '担当情報',
        PREV_STAFF_INFO: '変更前担当情報',
        DAILY_TABLE: '日次',
        DAILY_ID: 'ID_日次',
        CANDIDATES: '求職者',
        USER: 'ユーザー',
        DATE: '日付',
        YEAR: '年',
        MONTH: '月',
        SALES_STAFF: '営業担当',
        PREV_SALES_STAFF: '変更前営業担当'
    };

    // ==================== 初期化処理 ====================
    
    // CSSを追加
    const style = document.createElement('style');
    style.type = 'text/css';
    if (style.styleSheet) {
        style.styleSheet.cssText = LOADING_CSS;
    } else {
        style.appendChild(document.createTextNode(LOADING_CSS));
    }
    document.head.appendChild(style);

    // ==================== ユーティリティ関数 ====================
    
    // ローディング画面を表示
    function showLoading() {
        if (!document.querySelector('.loading-overlay')) {
            const overlay = document.createElement('div');
            overlay.className = 'loading-overlay';
            const spinner = document.createElement('div');
            spinner.className = 'loading-spinner';
            const message = document.createElement('div');
            message.className = 'loading-message';
            message.textContent = '処理中...';
            overlay.appendChild(spinner);
            overlay.appendChild(message);
            document.body.appendChild(overlay);
        }
    }

    // ローディング画面を非表示
    function hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            document.body.removeChild(overlay);
        }
    }

    // リトライ機能付きAPIコール
    async function retryApiCall(apiCall, maxRetries = 3, delay = 1000) {
        let lastError;
        for (let i = 0; i < maxRetries; i++) {
            try {
                return await apiCall();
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

    // 楽観的ロックを使用したレコード更新
    async function updateRecordWithLock(app, recordId, updateFunction, maxRetries = 3) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                const getCurrentRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                    app: app,
                    id: recordId
                });
                
                const revision = getCurrentRecord.record.$revision.value;
                const updates = await updateFunction(getCurrentRecord.record);
                
                if (Object.keys(updates).length === 0) {
                    return true;
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                    app: app,
                    id: recordId,
                    revision: revision,
                    record: updates
                });
                
                return true;
            } catch (error) {
                console.error(`更新失敗 (試行 ${i + 1}/${maxRetries}):`, error);
                if (error.code === 'GAIA_CO_RECORD_ALREADY_UPDATED' && i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
                    continue;
                }
                throw error;
            }
        }
        return false;
    }

    // ==================== 売上更新処理 ====================
    
    async function processSalesUpdate(record, settings, logPrefix) {
        const app65Updates = [];
        const recordUpdates = {};

        for (const type in settings) {
            const config = settings[type];

            if (!record[COMMON_FIELDS.STAFF_INFO]?.value || !record[config.UPDATE_CODE_FIELD]?.value) {
                console.log(`【${logPrefix}】${config.LOG_MESSAGE}: 担当情報または更新用コードが空白のため、処理をスキップします。`);
                continue;
            }

            const updateCode = record[config.UPDATE_CODE_FIELD].value;
            const relationDate = record[config.RELATION_DATE_FIELD]?.value;
            const id = record[COMMON_FIELDS.ID].value;

            const query = `${COMMON_FIELDS.UPDATE_CODE_APP65} = "${updateCode}"`;
            const app65Records = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: APP_IDS.KPI,
                    query: query
                })
            );

            if (app65Records.records.length === 0) {
                console.log(`【${logPrefix}】${config.LOG_MESSAGE}: アプリ65に該当レコードが見つかりませんでした`);
                continue;
            }

            const app65Record = app65Records.records[0];
            const recordId = app65Record.$id.value;

            const subTable = app65Record[COMMON_FIELDS.MONTHLY_TABLE].value;
            let subTableRow = subTable.find(row => row.value[COMMON_FIELDS.LOOKUP_ID].value === id);
            if (!subTableRow) {
                subTable.push({
                    value: {
                        [COMMON_FIELDS.LOOKUP_ID]: { value: id }
                    }
                });
            }

            app65Updates.push({
                app: APP_IDS.KPI,
                id: recordId,
                record: {
                    [COMMON_FIELDS.MONTHLY_TABLE]: {
                        value: subTable.map(row => ({
                            id: row.id || null,
                            value: row.value
                        }))
                    }
                }
            });

            if (!relationDate || relationDate !== String(recordId)) {
                recordUpdates[config.RELATION_DATE_FIELD] = String(recordId);
                console.log(`【${logPrefix}】${config.LOG_MESSAGE}: 連携先フィールドを設定します:`, String(recordId));
            }
        }

        // アプリ65の更新を実行
        for (const update of app65Updates) {
            await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', update)
            );
            console.log(`【${logPrefix}】アプリ65のレコードを更新しました:`, update);
        }

        return recordUpdates;
    }

    // ==================== リファレンス処理 ====================
    
    async function processReference(record, config, userField, staffInfoField, logPrefix) {
        console.log(`【${logPrefix}】${config.event}の処理を開始します`);

        if (!record[userField]?.value?.length) {
            console.log(`【${logPrefix}】${config.event}：${userField}が空白のため、処理をスキップします。`);
            return;
        }

        const date = record[config.dateField]?.value;
        if (!date) {
            console.log(`【${logPrefix}】${config.event}：${config.dateField}が空白のため、処理をスキップします。`);
            return;
        }

        const user = record[userField].value;
        const updateCode = record[config.codeField]?.value;
        const idvalue = record[COMMON_FIELDS.ID]?.value;
        const year = record[COMMON_FIELDS.YEAR]?.value;
        const month = record[COMMON_FIELDS.MONTH]?.value;
        const tantou = record[staffInfoField]?.value || '';

        if (!updateCode || !idvalue || !year || !month) {
            console.log(`【${logPrefix}】${config.event}：必須フィールドのいずれかが空のため、処理をスキップします。`);
            return;
        }

        console.log(`【${logPrefix}】処理対象: ユーザー=${user[0].code}, 日付=${date}, ID=${idvalue}`);

        try {
            // アプリ66の処理
            const query66 = `${COMMON_FIELDS.USER} in ("${user[0].code}") and ${COMMON_FIELDS.DATE} = "${date}"`;
            const getRecords66Response = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: APP_IDS.DAILY,
                    query: query66
                })
            );

            let targetRecordId;

            if (getRecords66Response.records.length > 0) {
                // 既存レコードの更新
                targetRecordId = getRecords66Response.records[0].$id.value;
                
                await updateRecordWithLock(APP_IDS.DAILY, targetRecordId, async (currentRecord) => {
                    let existingCandidates = currentRecord[COMMON_FIELDS.CANDIDATES].value;
                    const existingIndex = existingCandidates.findIndex(row => 
                        row.value[COMMON_FIELDS.ID].value === idvalue
                    );
                    
                    if (existingIndex === -1) {
                        existingCandidates.push({ 
                            value: { [COMMON_FIELDS.ID]: { value: idvalue } } 
                        });
                    }

                    const updateRecord66 = {
                        [COMMON_FIELDS.CANDIDATES]: { value: existingCandidates }
                    };

                    if (tantou !== '') {
                        updateRecord66[staffInfoField] = { value: tantou };
                    }

                    return updateRecord66;
                });

                console.log(`【${logPrefix}】アプリ66: レコードID=${targetRecordId}の更新が完了しました`);

            } else {
                // 新規レコードの作成
                const createRecord66 = {
                    [COMMON_FIELDS.USER]: { value: [{ code: user[0].code }] },
                    [COMMON_FIELDS.DATE]: { value: date },
                    [COMMON_FIELDS.CANDIDATES]: { 
                        value: [{ value: { [COMMON_FIELDS.ID]: { value: idvalue } } }] 
                    }
                };

                if (tantou !== '') {
                    createRecord66[staffInfoField] = { value: tantou };
                }

                const createRecordResponse = await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                        app: APP_IDS.DAILY,
                        record: createRecord66
                    })
                );
                targetRecordId = createRecordResponse.id;

                console.log(`【${logPrefix}】アプリ66: 新規レコードID=${targetRecordId}の作成が完了しました`);
            }

            // アプリ65の処理
            const query65 = `${COMMON_FIELDS.UPDATE_CODE_APP65} = "${updateCode}"`;
            const getRecords65Response = await retryApiCall(() => 
                kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: APP_IDS.KPI,
                    query: query65
                })
            );

            if (getRecords65Response.records.length > 0) {
                // 既存レコードの更新
                const record65Id = getRecords65Response.records[0].$id.value;
                
                await updateRecordWithLock(APP_IDS.KPI, record65Id, async (currentRecord) => {
                    let dailyTable = currentRecord[COMMON_FIELDS.DAILY_TABLE].value;
                    
                    if (!dailyTable.some(row => row.value[COMMON_FIELDS.DAILY_ID].value === String(targetRecordId))) {
                        dailyTable.push({ 
                            value: { [COMMON_FIELDS.DAILY_ID]: { value: String(targetRecordId) } } 
                        });
                    }

                    const updateRecord65 = {
                        [COMMON_FIELDS.DAILY_TABLE]: { value: dailyTable }
                    };

                    if (tantou !== '') {
                        updateRecord65[staffInfoField] = { value: tantou };
                    }

                    return updateRecord65;
                });

                console.log(`【${logPrefix}】アプリ65: レコードID=${record65Id}の更新が完了しました`);

            } else {
                // 新規レコードの作成
                const createRecord65 = {
                    [COMMON_FIELDS.UPDATE_CODE_APP65]: { value: updateCode },
                    '担当者': { value: [{ code: user[0].code }] },
                    [COMMON_FIELDS.YEAR]: { value: year },
                    [COMMON_FIELDS.MONTH]: { value: month },
                    [COMMON_FIELDS.DAILY_TABLE]: { 
                        value: [{ value: { [COMMON_FIELDS.DAILY_ID]: { value: String(targetRecordId) } } }] 
                    }
                };

                if (tantou !== '') {
                    createRecord65[staffInfoField] = { value: tantou };
                }

                await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                        app: APP_IDS.KPI,
                        record: createRecord65
                    })
                );

                console.log(`【${logPrefix}】アプリ65: 新規レコードの作成が完了しました`);
            }

            console.log(`【${logPrefix}】${config.event}の処理が完了しました`);

        } catch (error) {
            console.error(`【${logPrefix}】${config.event}の処理でエラーが発生しました:`, error);
            throw error;
        }
    }

    // ==================== KPI割当判定処理（通常） ====================
    
    async function processKPIAssignment(record) {
        if (!record[COMMON_FIELDS.STAFF_INFO]?.value?.length) {
            console.log('【KPI割当判定】担当情報が空白のため、処理をスキップします。');
            return;
        }

        const user = record[COMMON_FIELDS.SALES_STAFF]?.value || [];
        if (user.length === 0) {
            console.log('【KPI割当判定】営業担当が空白のため、処理をスキップします。');
            return;
        }

        const progressData = {
            ID: record[COMMON_FIELDS.ID].value,
            更新用コード: record[COMMON_FIELDS.UPDATE_CODE].value,
            営業担当: user,
            担当情報: record[COMMON_FIELDS.STAFF_INFO].value
        };

        await processKPIJudgment(progressData, record, KPI_DATE_FIELD_MAPPINGS, COMMON_FIELDS.UPDATE_CODE, 'KPI割当判定');
    }

    // ==================== KPI割当判定処理（変更前） ====================
    
    async function processPrevKPIAssignment(record) {
        if (!record[COMMON_FIELDS.PREV_STAFF_INFO]?.value?.length) {
            console.log('【変更前KPI割当判定】変更前担当情報が空白のため、処理をスキップします。');
            return;
        }

        const user = record[COMMON_FIELDS.PREV_SALES_STAFF]?.value || [];
        if (user.length === 0) {
            console.log('【変更前KPI割当判定】変更前営業担当が空白のため、処理をスキップします。');
            return;
        }

        const progressData = {
            ID: record[COMMON_FIELDS.ID].value,
            変更前用更新用コード: record[COMMON_FIELDS.PREV_UPDATE_CODE].value,
            変更前営業担当: user,
            変更前担当情報: record[COMMON_FIELDS.PREV_STAFF_INFO].value
        };

        await processKPIJudgment(progressData, record, KPI_DATE_FIELD_MAPPINGS, COMMON_FIELDS.PREV_UPDATE_CODE, '変更前KPI割当判定');
    }

    // ==================== KPI判定共通処理 ====================
    
    async function processKPIJudgment(progressData, record, mappings, updateCodeField, logPrefix) {
        for (const { field, judgment } of mappings) {
            const date = record[field]?.value;
            if (!date) continue;

            console.log(`【${logPrefix}】${field}の処理: 日付=${date}`);

            try {
                const progressUpdateKey = progressData[updateCodeField] || progressData['更新用コード'] || progressData['変更前用更新用コード'];
                if (!progressUpdateKey) {
                    console.log(`【${logPrefix}】更新用コードがないため、スキップ`);
                    continue;
                }

                const kpiResponse = await retryApiCall(() => 
                    kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                        app: APP_IDS.KPI,
                        query: `更新用コード = "${progressUpdateKey}"`
                    })
                );

                if (kpiResponse.records && kpiResponse.records.length > 0) {
                    const kpiRecordId = kpiResponse.records[0].$id.value;
                    
                    await updateRecordWithLock(APP_IDS.KPI, kpiRecordId, async (currentRecord) => {
                        if (currentRecord[judgment]?.value === '1') {
                            return {};
                        }

                        const updateRecord = {
                            [judgment]: { value: '1' }
                        };

                        ['KPI', 'リードタイム', '売上'].forEach(subTableName => {
                            const subTable = currentRecord[subTableName]?.value || [];
                            const idField = `ID_${subTableName}`;
                            const existingIndex = subTable.findIndex(entry => 
                                entry.value[idField]?.value === progressData.ID
                            );

                            if (existingIndex === -1) {
                                subTable.push({
                                    value: { [idField]: { value: progressData.ID } }
                                });
                            }

                            updateRecord[subTableName] = { value: subTable };
                        });

                        return updateRecord;
                    });

                    console.log(`【${logPrefix}】レコードID=${kpiRecordId}の更新が完了しました`);
                } else {
                    // 新規レコード作成
                    const newKPIRecord = {
                        更新用コード: { value: progressUpdateKey },
                        担当者: { value: progressData['営業担当'] || progressData['変更前営業担当'] || [] },
                        年: { value: progressUpdateKey.substring(0, 4) },
                        月: { value: progressUpdateKey.substring(4, 6) },
                        [judgment]: { value: '1' },
                        KPI: { value: [{ value: { ID_KPI: { value: progressData.ID } } }] },
                        リードタイム: { value: [{ value: { ID_リードタイム: { value: progressData.ID } } }] },
                        売上: { value: [{ value: { ID_売上: { value: progressData.ID } } }] }
                    };

                    const createKPIResponse = await retryApiCall(() => 
                        kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
                            app: APP_IDS.KPI,
                            record: newKPIRecord
                        })
                    );
                    
                    console.log(`【${logPrefix}】新規レコードID=${createKPIResponse.id}を作成しました`);
                }
            } catch (error) {
                console.error(`【${logPrefix}】${field}の処理でエラーが発生しました:`, error);
            }
        }
    }

    // ==================== メイン処理 ====================
    
    async function executeAllProcesses(event) {
        const record = event.record;
        const allRecordUpdates = {};

        showLoading();
        
        try {
            console.log('========== 統合処理開始 ==========');
            console.log(`イベントタイプ: ${event.type}`);
            console.log(`レコードID: ${record.$id.value}`);

            // 1. 売上更新処理
            console.log('--- 売上更新処理を開始 ---');
            const salesUpdates = await processSalesUpdate(record, SALES_UPDATE_SETTINGS, '売上更新');
            Object.assign(allRecordUpdates, salesUpdates);

            // 2. 変更時売上更新処理
            console.log('--- 変更時売上更新処理を開始 ---');
            const changeSalesUpdates = await processSalesUpdate(record, CHANGE_SALES_UPDATE_SETTINGS, '変更時売上更新');
            Object.assign(allRecordUpdates, changeSalesUpdates);

            // 3. リファレンス処理
            console.log('--- リファレンス処理を開始 ---');
            for (const config of REFERENCE_CONFIG) {
                try {
                    await processReference(
                        record, 
                        config, 
                        COMMON_FIELDS.SALES_STAFF, 
                        COMMON_FIELDS.STAFF_INFO, 
                        'リファレンス'
                    );
                } catch (error) {
                    console.error(`リファレンス ${config.event}の処理でエラーが発生したため、次の処理に進みます`);
                }
            }

            // 4. 変更前リファレンス処理
            console.log('--- 変更前リファレンス処理を開始 ---');
            for (const config of PREV_REFERENCE_CONFIG) {
                try {
                    await processReference(
                        record, 
                        config, 
                        COMMON_FIELDS.PREV_SALES_STAFF, 
                        COMMON_FIELDS.PREV_STAFF_INFO, 
                        '変更前リファレンス'
                    );
                } catch (error) {
                    console.error(`変更前リファレンス ${config.event}の処理でエラーが発生したため、次の処理に進みます`);
                }
            }

            // 5. KPI割当判定処理（通常）
            console.log('--- KPI割当判定処理を開始 ---');
            await processKPIAssignment(record);

            // 6. KPI割当判定処理（変更前）
            console.log('--- 変更前KPI割当判定処理を開始 ---');
            await processPrevKPIAssignment(record);

            // レコードのフィールドを更新
            for (const field in allRecordUpdates) {
                record[field].value = allRecordUpdates[field];
            }

            // 更新後の確認
            if (Object.keys(allRecordUpdates).length > 0) {
                const updatedRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                    app: kintone.app.getId(),
                    id: kintone.app.record.getId()
                });
                console.log('更新後のレコード内容:', updatedRecord.record);
            }

            console.log('========== 統合処理完了 ==========');
            return event;

        } catch (error) {
            console.error('統合処理中にエラーが発生しました:', error);
            event.error = '処理中にエラーが発生しました';
            return event;
        } finally {
            hideLoading();
        }
    }

    // ==================== イベントハンドラー登録 ====================
    
    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], async function(event) {
        return await executeAllProcesses(event);
    });

})();
