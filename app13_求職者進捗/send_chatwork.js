(function() {

    'use strict';

    // ==========================================
    // KUC バージョン取得
    // ==========================================
    const KucLib = (typeof Kucs !== 'undefined' && Kucs['1.x.x']) ? Kucs['1.x.x'] : ((typeof Kuc !== 'undefined') ? Kuc : null);
    // ==========================================
    // システム設定・定数定義
    // ==========================================
    
    const CHATWORK_CONFIG = {
        ROOM_ID: '366063551',
        API_TOKEN: '887261d05302b4f15278843a6cec0989'
    };

    const APP_IDS = {
        OFFICE: 31,
        HEARING_SHEET: 21,
        REPORT_APP: 116,            // APP116(面接記録)
        MANAGEMENT_LEDGER: 59       // APP59(管理簿)
    };

    const FIELD_CODES = {
        STATUS: '現状ステータス',
        CALL_STATUS: '架電状況',
        INTERVIEW_STATUS: '面接実施',
        RESULT: '結果',
        NAME: '氏名',
        ID: 'ID',
        TABLE: 'テーブル',
        CORPORATION: '法人',
        OFFICE_NAME: '事業所名',
        INTERVIEW_DATE_TABLE: '面接日_0_0',
        CONTRACT_STATUS: '成約',
        INTERVIEW_POSSIBLE_DATE: '転職活動における面接可能な日にち',
        CONTRACT_URL: '契約書URL',
        ROW_ID: '行ID',
        SETTING_FMT_SENT: '設定FMT送信',
        IMPLEMENTATION_FMT_SENT: '実施FMT送信',
        REFUND_FMT_SENT: '返金FMT送信',
        REJECTION_FMT_SENT: '失注FMT送信',
        MEETING_FMT_SENT: '面談FMT送信',
        ENTRY_DATE: '入職日',
        INTERVIEW_DATE: '面接日',
        PREV_INTERVIEW_DATE: '変更前面接日',
        CALL_DATE: '通電日',
        MEETING_DATE: '面談日',
        PROPOSAL_DATE: '本提案日',
        SETTING_DATE: '設定日',
        CONTRACT_DATE: '成約日',
        REFUND_OCCURRENCE_DATE: '返金発生日',
        REFUND_DATE: '返金日',
        EXPECTED_PAYMENT_DATE: '着金予定日_月',
        POSTING_DATE: '計上日',
        POSTING_DATE_BACKUP: '計上日保存用',
        REFUND_DATE_BACKUP: '返金日保存用',
        CHANGE_SALES_DATE: '変更時売上日',
        CHANGE_REFUND_DATE: '変更時返金日',
        RETIREMENT_DATE: '退職日',
        SALES_REP: '営業担当',
        REP_INFO: '担当情報',
        PREV_SALES_REP: '変更前営業担当',
        PREV_REP_INFO: '変更前担当情報',
        ASSIGN_DATE: '割当日',
        PREV_ASSIGN_DATE: '変更前割当日',
        CONFIRMED_AMOUNT: '確定金額',
        PAYMENT_AMOUNT: '着金額',
        WAGE: '賃金の額等',
        EXPECTED_AMOUNT: '想定金額',
        FEE_PERCENTAGE: '手数料割合等',
        REFUND_PERCENTAGE: '返金割合',
        REFUND_PERCENTAGE_OTHER: '返金割合_その他',
        REFUND_AMOUNT_MANUAL: '返金金額_手動',
        ELAPSED_DAYS: '経過日数',
        CALL_TIME: '架電時刻',
        CONTRACT_DESTINATION: '成約先',
        CHECKBOX: 'チェックボックス',
        EXCAVATION_TYPE: '掘り起こしor追い切り',
        NA_CONTENT: 'NA内容',
        HIRE_DATE: '採用日付',
        ANNUAL_SALARY: '想定年収',
        REGISTRATION_DATE: '登録日',
        INTERVIEW_SETTING_DATE: '面接設定日'
    };

    const APP116_FIELD_CODES = {
        ROW_ID: '行ID',
        
        SETTING_REPORT: {
            実施日: '実施日',
            同行有無: '同行有無',
            面接会場: '面接会場',
            住所: '住所',
            GoogleMapURL: 'GoogleMapURL',
            面接会場までの移動手段: '面接会場までの移動手段',
            駐車場場所: '駐車場場所',
            面接担当者: '面接担当者',
            緊急連絡先: '緊急連絡先',
            持ち物: '持ち物',
            服装: '服装',
            実施形態: '実施形態',
            面接設定日: '面接設定日'
        },
        
        IMPLEMENTATION_REPORT: {
            ヨミ: 'ヨミ',
            意向: '意向',
            入社意向: '入社意向',
            理由_入社意向: '理由_入社意向',
            今受けている会社での優先度: '今受けている会社での優先度',
            理由_優先度: '理由_優先度',
            事業所: '事業所',
            内定: '内定',
            理由_内定: '理由_内定',
            面接官氏名: '面接官氏名',
            面接官役職: '面接官役職',
            面接官人数: '面接官人数',
            面接官の雰囲気: '面接官の雰囲気',
            面接の流れ: '面接の流れ',
            面接での質問事項: '面接での質問事項',
            合否LT: '合否LT',
            給与: '給与'
        },
        
        CONTRACT_REPORT: {
            成約金額: '成約金額',
            入社日: '入社日',
            良かった点: '良かった点',
            改善点: '改善点',
            リードタイム: 'リードタイム',
            採用日付: '採用日付'
        },
        
        CF_REQUEST: {
            紹介Fee: '紹介Fee',
            紹介料: '紹介料',
            月収_年収: '月収_年収',
            想定: '想定',
            着金日: '着金日',
            労働時間区分: '労働時間区分'
        },
        
        REJECTION_REPORT: {
            不採用理由: '不採用理由',
            お見送りフェーズ: 'お見送りフェーズ',
            NA: 'NA'
        },

        HIRING_REPORT: {
            採用日付: '採用日付',
            採用理由: '採用理由'
        },
        
        LOST_SALE_REPORT: {
            失注理由: '失注理由',
            失注理由_自由記述: '失注理由_自由記述',
            改善案: '改善案',
            NA: 'NA'
        },
        
        REFUND_REPORT: {
            返金金額: '返金金額',
            退職日: '退職日',
            返金発生日: '返金発生日',
            返金支払期日: '返金支払期日',
            返金理由: '返金理由',
            対策: '対策'
        }
    };

    const STATUS_DATE_MAPPING = {
        '通電': FIELD_CODES.CALL_DATE,
        '面談': FIELD_CODES.MEETING_DATE,
        '本提案': FIELD_CODES.PROPOSAL_DATE,
        '面接': FIELD_CODES.INTERVIEW_DATE,
        '設定': FIELD_CODES.SETTING_DATE,
        '成約': FIELD_CODES.CONTRACT_DATE
    };

    const DEBUG = true;

    let isProcessingDialog = false;

    let previousExcavationValue = [];

    // ==========================================
    // [v4.10.0 追加] APP59遷移の保留管理
    // ==========================================
    // 報告ダイアログでChatwork送信完了後、編集画面ではすぐAPP59を開かず、
    // レコード保存成功(submit.success)を待ってから開く。
    // キャンセル時はアラートで確認する。
    let pendingApp59Open = null;
    // 形式: { idValue, app116RecordId, mode: 'existingOrNew' | 'newOnly', recordId, reportLabel }

    let beforeUnloadHandler = null;

    // ==========================================
    // ユーティリティ関数
    // ==========================================

    function debugLog(message, data) {
        if (DEBUG) {
            if (data) {
                console.log(`[DEBUG] ${message}`, data);
            } else {
                console.log(`[DEBUG] ${message}`);
            }
        }
    }

    function logApp116Integration(message, data) {
        if (data) {
            console.log(`[APP116] ${message}`, data);
        } else {
            console.log(`[APP116] ${message}`);
        }
    }

    function isValidUrl(urlString) {
        if (!urlString || urlString.trim() === '') return false;
        try {
            new URL(urlString);
            return true;
        } catch (error) {
            return false;
        }
    }

    function isValidGoogleDriveUrl(urlString) {
        if (!urlString || urlString.trim() === '') return false;
        const googleDrivePattern = /^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/view(\?.*)?$/;
        debugLog('Google Drive URL検証:', { urlString, isValid: googleDrivePattern.test(urlString) });
        return googleDrivePattern.test(urlString);
    }

    function sanitizeNumericValue(value, allowDecimal = false) {
        if (value === null || value === undefined) return '';

        let sanitized = String(value).replace(/,/g, '');

        if (allowDecimal) {
            sanitized = sanitized.replace(/[^\d.]/g, '');
            const parts = sanitized.split('.');
            if (parts.length > 2) {
                sanitized = parts[0] + '.' + parts.slice(1).join('');
            }
        } else {
            sanitized = sanitized.replace(/[^\d]/g, '');
        }

        return sanitized;
    }

    function formatNumberWithCommas(value, allowDecimal = false) {
        const sanitized = sanitizeNumericValue(value, allowDecimal);
        if (!sanitized) return '';

        if (allowDecimal) {
            const parts = sanitized.split('.');
            const formattedInteger = Number(parts[0] || 0).toLocaleString('ja-JP');
            return parts.length > 1 ? `${formattedInteger}.${parts.slice(1).join('')}` : formattedInteger;
        }

        return Number(sanitized).toLocaleString('ja-JP');
    }

    function getNumericInputValue(inputId, allowDecimal = false) {
        const input = document.getElementById(inputId);
        if (!input) return '';
        return sanitizeNumericValue(input.value, allowDecimal);
    }

    function setupNumericInput(inputId, allowDecimal = false, formatOnBlur = false) {
        setTimeout(() => {
            const input = document.getElementById(inputId);
            if (!input) return;

            const sanitizeCurrentValue = () => {
                input.value = sanitizeNumericValue(input.value, allowDecimal);
            };

            input.addEventListener('focus', function() {
                sanitizeCurrentValue();
            });

            input.addEventListener('input', function() {
                sanitizeCurrentValue();
            });

            input.addEventListener('blur', function() {
                if (formatOnBlur && this.value) {
                    this.value = formatNumberWithCommas(this.value, allowDecimal);
                }
            });

            input.addEventListener('paste', function(e) {
                e.preventDefault();
                const pastedText = (e.clipboardData || window.clipboardData).getData('text');
                const numericText = sanitizeNumericValue(pastedText, allowDecimal);
                this.value += numericText;
            });

            if (formatOnBlur && input.value) {
                input.value = formatNumberWithCommas(input.value, allowDecimal);
            }

            debugLog(`数値入力フィールドのセットアップ完了: ${inputId} (小数点許可: ${allowDecimal}, カンマ表示: ${formatOnBlur})`);
        }, 100);
    }

    // ==========================================
    // APP59(管理簿) 連携ヘルパー
    // ==========================================

    /**
     * APP116(面接記録) の「行ID」から、APP116 のレコード番号($id)を取得する
     */
    async function getApp116RecordIdByRowId(rowId) {
        if (!rowId || String(rowId).trim() === '') {
            debugLog('getApp116RecordIdByRowId: rowIdが空のためスキップ');
            return '';
        }
        try {
            const query = `行ID = "${String(rowId).replace(/"/g, '\\"')}"`;
            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                app: APP_IDS.REPORT_APP,
                query: query,
                fields: ['$id']
            });
            if (resp.records && resp.records.length > 0) {
                const recordId = resp.records[0].$id.value;
                debugLog(`APP116(面接記録)レコード番号取得: rowId=${rowId} → $id=${recordId}`);
                return recordId;
            }
            debugLog(`APP116(面接記録)レコードが見つかりません: rowId=${rowId}`);
            return '';
        } catch (error) {
            console.error('APP116(面接記録)レコード番号取得エラー:', error);
            return '';
        }
    }

    function openApp59NewRecord(idValue, app116RecordId) {
        try {
            const params = new URLSearchParams();
            if (idValue !== undefined && idValue !== null && String(idValue) !== '') {
                params.append('ID', String(idValue));
            }
            if (app116RecordId !== undefined && app116RecordId !== null && String(app116RecordId) !== '') {
                params.append('面接管理RN', String(app116RecordId));
            }
            params.append('autoLookup', '1');

            const url = `/k/${APP_IDS.MANAGEMENT_LEDGER}/edit?${params.toString()}`;
            debugLog('APP59(管理簿) 新規作成画面を別タブで開く:', url);

            const win = window.open(url, '_blank');
            if (!win) {
                Swal.fire({
                    icon: 'info',
                    title: 'APP59(管理簿) を開きます',
                    html: `下のリンクをクリックしてください。<br><a href="${url}" target="_blank" rel="noopener">APP59(管理簿) 新規作成画面を開く</a>`,
                    confirmButtonText: 'OK'
                });
            }
        } catch (error) {
            console.error('APP59(管理簿)新規作成画面オープンエラー:', error);
        }
    }

    async function findApp59RecordIdByInterviewRN(app116RecordId) {
        if (!app116RecordId || String(app116RecordId).trim() === '') return '';
        try {
            const query = `面接管理RN = "${String(app116RecordId).replace(/"/g, '\\"')}"`;
            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                app: APP_IDS.MANAGEMENT_LEDGER,
                query: query,
                fields: ['$id']
            });
            if (resp.records && resp.records.length > 0) {
                const recordId = resp.records[0].$id.value;
                debugLog(`APP59(管理簿)既存レコード検出: 面接管理RN=${app116RecordId} → $id=${recordId}`);
                return recordId;
            }
            debugLog(`APP59(管理簿)既存レコードなし: 面接管理RN=${app116RecordId}`);
            return '';
        } catch (error) {
            console.error('APP59(管理簿)既存レコード検索エラー:', error);
            return '';
        }
    }

    function openApp59ExistingRecord(app59RecordId) {
        try {
            const url = `/k/${APP_IDS.MANAGEMENT_LEDGER}/show#record=${encodeURIComponent(app59RecordId)}`;
            debugLog('APP59(管理簿) 既存レコードを別タブで開く:', url);
            const win = window.open(url, '_blank');
            if (!win) {
                Swal.fire({
                    icon: 'info',
                    title: 'APP59(管理簿) を開きます',
                    html: `下のリンクをクリックしてください。<br><a href="${url}" target="_blank" rel="noopener">APP59(管理簿) レコードを開く</a>`,
                    confirmButtonText: 'OK'
                });
            }
        } catch (error) {
            console.error('APP59(管理簿)既存レコードオープンエラー:', error);
        }
    }

    // ==========================================
    // [v4.10.0 追加] APP59遷移 保留/即時実行/キャンセルガード
    // ==========================================

    function isEditMode() {
        try {
            return !!kintone.app.record.get();
        } catch (e) {
            return false;
        }
    }

    /**
     * 保留中のAPP59遷移を実際に実行する
     */
    async function executePendingApp59Open(pending) {
        try {
            if (pending.mode === 'existingOrNew') {
                if (pending.app116RecordId) {
                    const existingApp59Id = await findApp59RecordIdByInterviewRN(pending.app116RecordId);
                    if (existingApp59Id) {
                        openApp59ExistingRecord(existingApp59Id);
                        return;
                    }
                }
                openApp59NewRecord(pending.idValue, pending.app116RecordId);
            } else if (pending.mode === 'newOnly') {
                openApp59NewRecord(pending.idValue, pending.app116RecordId);
            }
        } catch (error) {
            console.error('保留中APP59遷移の実行エラー:', error);
        }
    }

    /**
     * 採用報告 / 不採用報告: 新規作成画面を開く。編集画面なら保存成功まで保留。
     */
    async function scheduleApp59AfterReport(record, rowId, reportLabel) {
        try {
            const idValue = (record && record[FIELD_CODES.ID] && record[FIELD_CODES.ID].value !== undefined)
                ? record[FIELD_CODES.ID].value : '';
            const app116RecordId = rowId ? await getApp116RecordIdByRowId(rowId) : '';
            const recordId = (record && record.$id && record.$id.value) ? record.$id.value : '';

            if (isEditMode()) {
                pendingApp59Open = {
                    idValue,
                    app116RecordId,
                    mode: 'newOnly',
                    recordId,
                    reportLabel: reportLabel || '報告'
                };
                debugLog('APP59遷移を保留(編集画面): 保存成功後に新規作成画面を開きます', pendingApp59Open);
                attachBeforeUnloadGuard();
                attachKintoneCancelGuard();
            } else {
                // 詳細画面: 即時実行(データ保存済み)
                openApp59NewRecord(idValue, app116RecordId);
            }
        } catch (error) {
            console.error('scheduleApp59AfterReport エラー:', error);
        }
    }

    /**
     * 成約報告: 既存があれば既存、なければ新規を開く。編集画面なら保存成功まで保留。
     */
    async function scheduleApp59ExistingOrNew(record, rowId, reportLabel) {
        try {
            const idValue = (record && record[FIELD_CODES.ID] && record[FIELD_CODES.ID].value !== undefined)
                ? record[FIELD_CODES.ID].value : '';
            const app116RecordId = rowId ? await getApp116RecordIdByRowId(rowId) : '';
            const recordId = (record && record.$id && record.$id.value) ? record.$id.value : '';

            if (isEditMode()) {
                pendingApp59Open = {
                    idValue,
                    app116RecordId,
                    mode: 'existingOrNew',
                    recordId,
                    reportLabel: reportLabel || '報告'
                };
                debugLog('APP59遷移を保留(編集画面): 保存成功後に既存/新規分岐で開きます', pendingApp59Open);
                attachBeforeUnloadGuard();
                attachKintoneCancelGuard();
            } else {
                // 詳細画面: 即時実行
                if (app116RecordId) {
                    const existingApp59Id = await findApp59RecordIdByInterviewRN(app116RecordId);
                    if (existingApp59Id) {
                        openApp59ExistingRecord(existingApp59Id);
                        return;
                    }
                }
                openApp59NewRecord(idValue, app116RecordId);
            }
        } catch (error) {
            console.error('scheduleApp59ExistingOrNew エラー:', error);
        }
    }

    /**
     * ブラウザ離脱(タブクローズ・戻る等)防止ガード
     */
    function attachBeforeUnloadGuard() {
        if (beforeUnloadHandler) return;
        beforeUnloadHandler = function(e) {
            if (pendingApp59Open) {
                const msg = `${pendingApp59Open.reportLabel}が完了していますが、レコードがまだ保存されていません。保存しないとAPP59(管理簿)は開かれません。`;
                e.preventDefault();
                e.returnValue = msg;
                return msg;
            }
        };
        window.addEventListener('beforeunload', beforeUnloadHandler);
        debugLog('beforeunload ガードを設定しました');
    }

    function detachBeforeUnloadGuard() {
        if (!beforeUnloadHandler) return;
        window.removeEventListener('beforeunload', beforeUnloadHandler);
        beforeUnloadHandler = null;
        debugLog('beforeunload ガードを解除しました');
    }

    /**
     * kintoneのキャンセルボタンクリックを検知してSwalで確認
     */
    function attachKintoneCancelGuard() {
        setTimeout(() => {
            // kintoneのキャンセルボタンを探す(複数のセレクタで網羅)
            const selectors = [
                '.gaia-ui-actionmenu-cancel',
                'button.gaia-ui-actionmenu-cancel',
                'button[name="cancel"]',
                '.gaia-argoui-app-edit-cancel',
                'a.gaia-ui-actionmenu-cancel'
            ];
            const cancelButtons = document.querySelectorAll(selectors.join(','));
            
            cancelButtons.forEach(btn => {
                if (btn.dataset.app59GuardAttached === '1') return;
                btn.dataset.app59GuardAttached = '1';

                btn.addEventListener('click', async function(e) {
                    if (!pendingApp59Open) return;

                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();

                    const label = pendingApp59Open.reportLabel;
                    const result = await Swal.fire({
                        icon: 'warning',
                        title: '保存されていません',
                        html: `<b>${label}</b>のChatwork通知は送信済みですが、<br>レコードがまだ保存されていません。<br><br>キャンセルすると、APP59(管理簿)は開かれません。<br>本当にキャンセルしますか？`,
                        showCancelButton: true,
                        confirmButtonText: 'キャンセルする（保存しない）',
                        cancelButtonText: '編集画面に戻る',
                        confirmButtonColor: '#e74c3c',
                        reverseButtons: true,
                        allowOutsideClick: false,
                        allowEscapeKey: false
                    });

                    if (result.isConfirmed) {
                        // キャンセル続行: 保留破棄してキャンセルボタンを再クリック
                        pendingApp59Open = null;
                        detachBeforeUnloadGuard();
                        btn.dataset.app59GuardAttached = '2'; // 再防止解除マーク
                        // 再度click発火(今度はpendingApp59Open=nullなのでスルーされる)
                        setTimeout(() => {
                            btn.click();
                        }, 50);
                    }
                    // 「編集画面に戻る」場合は何もしない(preventDefault済み)
                }, true);
            });
            debugLog(`kintoneキャンセルガード: ${cancelButtons.length}個のボタンに設定`);
        }, 300);
    }

    // ==========================================
    // ユーザー情報取得
    // ==========================================

    function getLoginUserName(record) {
        if (record && record[FIELD_CODES.SALES_REP] && 
            record[FIELD_CODES.SALES_REP].value && 
            record[FIELD_CODES.SALES_REP].value.length > 0) {
            return record[FIELD_CODES.SALES_REP].value[0].name;
        }
        const user = kintone.getLoginUser();
        return user.name || 'Unknown User';
    }

    function getLoginUserLastName(record) {
        const fullName = getLoginUserName(record);
        const parts = fullName.split(/[\s　]+/);
        return parts[0] || fullName;
    }

    async function getLoginUserSurNameAsync(record) {
        const fullName = getLoginUserName(record);
        const parts = fullName.split(/[\s　]+/);
        if (parts.length >= 2) {
            return parts[0];
        }

        let userCode = '';
        if (record && record[FIELD_CODES.SALES_REP] &&
            record[FIELD_CODES.SALES_REP].value &&
            record[FIELD_CODES.SALES_REP].value.length > 0) {
            userCode = record[FIELD_CODES.SALES_REP].value[0].code;
        } else {
            const user = kintone.getLoginUser();
            userCode = user.code || '';
        }

        if (userCode) {
            try {
                const resp = await kintone.api(
                    kintone.api.url('/v1/users.json', true),
                    'GET',
                    { codes: [userCode] }
                );
                if (resp.users && resp.users.length > 0 && resp.users[0].surName) {
                    debugLog('REST APIから姓を取得:', resp.users[0].surName);
                    return resp.users[0].surName;
                }
            } catch (e) {
                debugLog('ユーザーAPI姓取得エラー:', e);
            }
        }

        return fullName;
    }

    function setDateByStatus(record, statusValue) {
        const today = new Date().toISOString().split('T')[0];
        debugLog(`setDateByStatus実行: ステータス=${statusValue}, 今日の日付=${today}`);

        const targetField = STATUS_DATE_MAPPING[statusValue];
        if (targetField) {
            debugLog(`対応する日付フィールド: ${targetField}`);
            
            if (record[targetField] && !record[targetField].value) {
                record[targetField].value = today;
                debugLog(`${targetField}に今日の日付(${today})を設定しました`);
            } else if (!record[targetField]) {
                debugLog(`警告: フィールド ${targetField} がレコードオブジェクトに存在しません。`);
            } else {
                debugLog(`情報: ${targetField}には既に値(${record[targetField].value})が設定されています。`);
            }
        } else {
            debugLog(`ステータス「${statusValue}」に対応する日付フィールドのマッピングがありません`);
        }
    }

    function safeSetStatusAndDate(record, statusValue) {
        try {
            debugLog(`safeSetStatusAndDate実行: ステータス=${statusValue}`);
            
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                currentRecord.record[FIELD_CODES.STATUS].value = statusValue;
                setDateByStatus(currentRecord.record, statusValue);
                kintone.app.record.set(currentRecord);
                debugLog(`ステータス「${statusValue}」を設定しました(編集画面)`);
                
                setTimeout(() => {
                    const verifyRecord = kintone.app.record.get();
                    if (verifyRecord && verifyRecord.record[FIELD_CODES.STATUS].value !== statusValue) {
                        debugLog(`ステータス設定の再確認: 期待値=${statusValue}, 実際値=${verifyRecord.record[FIELD_CODES.STATUS].value}`);
                        verifyRecord.record[FIELD_CODES.STATUS].value = statusValue;
                        setDateByStatus(verifyRecord.record, statusValue);
                        kintone.app.record.set(verifyRecord);
                        debugLog(`ステータス「${statusValue}」を再設定しました`);
                    }
                }, 100);
            }
        } catch (error) {
            console.error('ステータス設定エラー:', error);
        }
    }

    function getTableFieldValues(record, tableCode, fieldCode) {
        const values = [];
        if (record[tableCode] && record[tableCode].value) {
            record[tableCode].value.forEach(row => {
                if (row.value[fieldCode] && row.value[fieldCode].value) {
                    values.push(row.value[fieldCode].value);
                }
            });
        }
        return [...new Set(values)];
    }

    function formatMultilineText(text) {
        if (!text || text.trim() === '') return '';
        if (text.includes('\n')) {
            return '\n' + text;
        }
        return text;
    }

    async function getHearingSheetUrl(recordId) {
        try {
            debugLog('ヒアリングシート検索開始', { recordId });
            
            const query = `ID = "${recordId}"`;
            const params = {
                app: APP_IDS.HEARING_SHEET,
                query: query,
                fields: ['$id', 'ID']
            };
            
            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
            debugLog('ヒアリングシート検索結果:', resp);
            
            if (resp.records && resp.records.length > 0) {
                const hearingSheetRecordId = resp.records[0].$id.value;
                const domain = window.location.hostname;
                const hearingSheetUrl = `https://${domain}/k/${APP_IDS.HEARING_SHEET}/show#record=${hearingSheetRecordId}`;
                debugLog('ヒアリングシートURL生成:', hearingSheetUrl);
                return hearingSheetUrl;
            }
            
            debugLog('ヒアリングシートが見つかりませんでした');
            return location.href;
        } catch (error) {
            console.error('ヒアリングシートURL取得エラー:', error);
            return location.href;
        }
    }

    async function getHearingSheetInfo(recordId) {
        try {
            debugLog('ヒアリングシート情報取得開始', { recordId });

            const query = `ID = "${recordId}"`;
            const params = {
                app: APP_IDS.HEARING_SHEET,
                query: query,
                fields: ['$id', 'ID', '面談評価']
            };

            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
            debugLog('ヒアリングシート検索結果:', resp);

            if (resp.records && resp.records.length > 0) {
                const hearingSheetRecord = resp.records[0];
                const hearingSheetRecordId = hearingSheetRecord.$id.value;
                const domain = window.location.hostname;
                const hearingSheetUrl = `https://${domain}/k/${APP_IDS.HEARING_SHEET}/show#record=${hearingSheetRecordId}`;

                const meetingEvaluation = hearingSheetRecord['面談評価'] ? hearingSheetRecord['面談評価'].value : '';

                debugLog('ヒアリングシート情報:', { hearingSheetUrl, meetingEvaluation });
                return {
                    url: hearingSheetUrl,
                    meetingEvaluation: meetingEvaluation
                };
            }

            debugLog('ヒアリングシートが見つかりませんでした');
            return {
                url: location.href,
                meetingEvaluation: ''
            };
        } catch (error) {
            console.error('ヒアリングシート情報取得エラー:', error);
            return {
                url: location.href,
                meetingEvaluation: ''
            };
        }
    }

    function checkContractCheckboxes(record) {
        const tableRecords = record[FIELD_CODES.TABLE].value;
        let hasCheckedRow = false;
        
        debugLog('成約チェックボックス確認開始', { tableRecords });
        
        for (let i = 0; i < tableRecords.length; i++) {
            const contractField = tableRecords[i].value[FIELD_CODES.CONTRACT_STATUS];
            debugLog(`行${i}の成約フィールド:`, contractField);
            
            if (contractField && contractField.value && 
                Array.isArray(contractField.value) && 
                contractField.value.length > 0 && 
                contractField.value.includes('✓')) {
                hasCheckedRow = true;
                debugLog(`行${i}に✓が見つかりました`);
                break;
            }
        }
        
        debugLog('成約チェックボックス確認結果:', { hasCheckedRow });
        return hasCheckedRow;
    }

    async function getLatestTableData(recordId) {
        try {
            debugLog('最新テーブルデータ取得開始', { recordId });
            const latestRecord = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                app: kintone.app.getId(),
                id: recordId
            });
            debugLog('最新テーブルデータ取得完了');
            return latestRecord.record[FIELD_CODES.TABLE].value;
        } catch (error) {
            console.error('最新テーブルデータ取得エラー:', error);
            throw error;
        }
    }

    function getDayOfWeek(dateStr) {
        const days = ['日', '月', '火', '水', '木', '金', '土'];
        const date = new Date(dateStr);
        return days[date.getDay()];
    }

    function calculateLeadTime(meetingDateStr) {
        if (!meetingDateStr) return null;
        const meetingDate = new Date(meetingDateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        meetingDate.setHours(0, 0, 0, 0);
        const diffTime = today - meetingDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    function calculateDaysBetween(startDateStr, endDateStr) {
        if (!startDateStr || !endDateStr) return null;
        const startDate = new Date(startDateStr);
        const endDate = new Date(endDateStr);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);
        const diffTime = endDate - startDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ==========================================
    // 事業所マスタから「求人データベース経由」を取得
    // ==========================================

    async function checkJobDatabaseFlag(record, rowIndex) {
        try {
            let officeRN = '';

            if (rowIndex !== -1 &&
                record[FIELD_CODES.TABLE] &&
                record[FIELD_CODES.TABLE].value[rowIndex] &&
                record[FIELD_CODES.TABLE].value[rowIndex].value['事業所RN'] &&
                record[FIELD_CODES.TABLE].value[rowIndex].value['事業所RN'].value) {
                officeRN = record[FIELD_CODES.TABLE].value[rowIndex].value['事業所RN'].value;
            }

            if (!officeRN) {
                debugLog('事業所RNが取得できませんでした。求人データベース経由=false として扱います');
                return false;
            }

            debugLog('求人データベース経由チェック: 事業所RN=' + officeRN);

            const query = `$id = "${officeRN}"`;
            const params = {
                app: APP_IDS.OFFICE,
                query: query,
                fields: ['求人データベース経由']
            };

            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
            debugLog('事業所マスタ検索結果(求人データベース経由):', resp);

            if (resp.records && resp.records.length > 0) {
                const fieldValue = resp.records[0]['求人データベース経由'];
                if (fieldValue && fieldValue.value && Array.isArray(fieldValue.value)) {
                    const isChecked = fieldValue.value.includes('✓');
                    debugLog('求人データベース経由の値:', { value: fieldValue.value, isChecked });
                    return isChecked;
                }
            }

            debugLog('求人データベース経由フィールドが見つからないか空です');
            return false;
        } catch (error) {
            console.error('求人データベース経由チェックエラー:', error);
            return false;
        }
    }

    // ==========================================
    // APP116連携機能
    // ==========================================

    function generateRowId(record, rowIndex) {
        const recordId = record.$id ? record.$id.value : (record['$id'] ? record['$id'].value : 'NEW');
        const rowNumber = rowIndex + 1;
        const generatedId = `${recordId}-${rowNumber}`;
        logApp116Integration(`行IDを自動生成: ${generatedId}`);
        return generatedId;
    }

    async function createApp116Record(rowId, reportType, reportData) {
        try {
            logApp116Integration('APP116レコード新規作成開始', { rowId, reportType, reportData });

            const createData = {
                app: APP_IDS.REPORT_APP,
                record: {
                    [APP116_FIELD_CODES.ROW_ID]: { value: rowId }
                }
            };

            let reportFields = {};
            switch(reportType) {
                case 'setting':
                    reportFields = buildApp116SettingUpdate(reportData);
                    break;
                case 'implementation':
                    reportFields = buildApp116ImplementationUpdate(reportData);
                    break;
                case 'contract':
                    reportFields = buildApp116ContractUpdate(reportData);
                    break;
                case 'cf':
                    reportFields = buildApp116CFUpdate(reportData);
                    break;
                case 'rejection':
                    reportFields = buildApp116RejectionUpdate(reportData);
                    break;
                case 'hiring':
                    reportFields = buildApp116HiringUpdate(reportData);
                    break;
                case 'lost_sale':
                    reportFields = buildApp116LostSaleUpdate(reportData);
                    break;
                case 'refund':
                    reportFields = buildApp116RefundUpdate(reportData);
                    break;
                default:
                    logApp116Integration(`エラー: 不明な報告タイプ: ${reportType}`);
                    return false;
            }

            Object.assign(createData.record, reportFields);

            logApp116Integration('APP116新規作成データ:', createData);

            const createResp = await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', createData);
            logApp116Integration('APP116新規作成完了:', createResp);

            return true;
        } catch (error) {
            console.error('APP116レコード新規作成エラー:', error);
            logApp116Integration('新規作成エラー詳細:', error);
            return false;
        }
    }

    async function updateApp116Record(rowId, reportType, reportData) {
        try {
            logApp116Integration('APP116レコード更新開始', { rowId, reportType, reportData });
            
            if (!rowId || rowId.trim() === '') {
                logApp116Integration(`警告: 行IDが空です。更新をスキップします`);
                return false;
            }
            
            const query = `行ID = "${rowId.replace(/"/g, '\\"')}"`;
            logApp116Integration('APP116検索クエリ:', query);
            
            const searchParams = {
                app: APP_IDS.REPORT_APP,
                query: query
            };
            
            const searchResp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', searchParams);
            logApp116Integration('APP116検索結果:', searchResp);
            
            if (!searchResp.records || searchResp.records.length === 0) {
                logApp116Integration(`行ID="${rowId}"のレコードが見つかりません。新規作成します。`);
                return await createApp116Record(rowId, reportType, reportData);
            }
            
            const targetRecord = searchResp.records[0];
            const recordId = targetRecord.$id.value;
            logApp116Integration('対象レコードを発見:', { recordId, rowId });
            
            const updateData = {
                app: APP_IDS.REPORT_APP,
                id: recordId,
                record: {}
            };
            
            switch(reportType) {
                case 'setting':
                    updateData.record = buildApp116SettingUpdate(reportData);
                    break;
                case 'implementation':
                    updateData.record = buildApp116ImplementationUpdate(reportData);
                    break;
                case 'contract':
                    updateData.record = buildApp116ContractUpdate(reportData);
                    break;
                case 'cf':
                    updateData.record = buildApp116CFUpdate(reportData);
                    break;
                case 'rejection':
                    updateData.record = buildApp116RejectionUpdate(reportData);
                    break;
                case 'hiring':
                    updateData.record = buildApp116HiringUpdate(reportData);
                    break;
                case 'lost_sale':
                    updateData.record = buildApp116LostSaleUpdate(reportData);
                    break;
                case 'refund':
                    updateData.record = buildApp116RefundUpdate(reportData);
                    break;
                default:
                    logApp116Integration(`エラー: 不明な報告タイプ: ${reportType}`);
                    return false;
            }
            
            logApp116Integration('APP116更新データ:', updateData);
            
            const updateResp = await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
            logApp116Integration('APP116更新完了:', updateResp);
            
            return true;
        } catch (error) {
            console.error('APP116レコード更新エラー:', error);
            logApp116Integration('エラー詳細:', error);
            return false;
        }
    }

    function buildApp116SettingUpdate(data) {
        const record = {};
        if (data.実施日) record[APP116_FIELD_CODES.SETTING_REPORT.実施日] = { value: data.実施日 };
        if (data.同行有無) record[APP116_FIELD_CODES.SETTING_REPORT.同行有無] = { value: data.同行有無 };
        if (data.面接会場) record[APP116_FIELD_CODES.SETTING_REPORT.面接会場] = { value: data.面接会場 };
        if (data.住所) record[APP116_FIELD_CODES.SETTING_REPORT.住所] = { value: data.住所 };
        if (data.GoogleMapURL) record[APP116_FIELD_CODES.SETTING_REPORT.GoogleMapURL] = { value: data.GoogleMapURL };
        if (data.面接会場までの移動手段) record[APP116_FIELD_CODES.SETTING_REPORT.面接会場までの移動手段] = { value: data.面接会場までの移動手段 };
        if (data.駐車場場所) record[APP116_FIELD_CODES.SETTING_REPORT.駐車場場所] = { value: data.駐車場場所 };
        if (data.面接担当者) record[APP116_FIELD_CODES.SETTING_REPORT.面接担当者] = { value: data.面接担当者 };
        if (data.緊急連絡先) record[APP116_FIELD_CODES.SETTING_REPORT.緊急連絡先] = { value: data.緊急連絡先 };
        if (data.持ち物) record[APP116_FIELD_CODES.SETTING_REPORT.持ち物] = { value: data.持ち物 };
        if (data.服装) record[APP116_FIELD_CODES.SETTING_REPORT.服装] = { value: data.服装 };
        if (data.実施形態) record[APP116_FIELD_CODES.SETTING_REPORT.実施形態] = { value: data.実施形態 };
        if (data.面接設定日) record[APP116_FIELD_CODES.SETTING_REPORT.面接設定日] = { value: data.面接設定日 };
        
        logApp116Integration('構築された設定報告データ:', record);
        return record;
    }

    function buildApp116ImplementationUpdate(data) {
        const record = {};
        
        if (data.ヨミ) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.ヨミ] = { value: data.ヨミ };
        if (data.意向) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.意向] = { value: data.意向 };
        if (data.入社意向) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.入社意向] = { value: data.入社意向 };
        if (data.理由_入社意向) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.理由_入社意向] = { value: data.理由_入社意向 };
        if (data.今受けている会社での優先度) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.今受けている会社での優先度] = { value: data.今受けている会社での優先度 };
        if (data.理由_優先度) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.理由_優先度] = { value: data.理由_優先度 };
        if (data.事業所) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.事業所] = { value: data.事業所 };
        if (data.内定) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.内定] = { value: data.内定 };
        if (data.理由_内定) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.理由_内定] = { value: data.理由_内定 };
        if (data.面接官氏名) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.面接官氏名] = { value: data.面接官氏名 };
        if (data.面接官役職) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.面接官役職] = { value: data.面接官役職 };
        
        if (data.面接官人数) {
            const num = parseInt(data.面接官人数, 10);
            record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.面接官人数] = { 
                value: isNaN(num) ? 0 : num 
            };
        }
        
        if (data.給与) {
            const salary = parseInt(data.給与, 10);
            record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.給与] = { 
                value: isNaN(salary) ? 0 : salary 
            };
        }
        
        if (data.合否LT) {
            const lt = parseInt(data.合否LT, 10);
            record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.合否LT] = { 
                value: isNaN(lt) ? 0 : lt 
            };
        }
        
        if (data.面接官の雰囲気) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.面接官の雰囲気] = { value: data.面接官の雰囲気 };
        if (data.面接の流れ) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.面接の流れ] = { value: data.面接の流れ };
        if (data.面接での質問事項) record[APP116_FIELD_CODES.IMPLEMENTATION_REPORT.面接での質問事項] = { value: data.面接での質問事項 };
        
        logApp116Integration('構築された実施報告データ:', record);
        return record;
    }

    function buildApp116ContractUpdate(data) {
        const record = {};
        
        if (data.成約金額) {
            const amount = parseInt(data.成約金額, 10);
            record[APP116_FIELD_CODES.CONTRACT_REPORT.成約金額] = { 
                value: isNaN(amount) ? 0 : amount 
            };
        }
        
        if (data.入社日) record[APP116_FIELD_CODES.CONTRACT_REPORT.入社日] = { value: data.入社日 };
        if (data.良かった点) record[APP116_FIELD_CODES.CONTRACT_REPORT.良かった点] = { value: data.良かった点 };
        if (data.改善点) record[APP116_FIELD_CODES.CONTRACT_REPORT.改善点] = { value: data.改善点 };
        
        if (data.リードタイム !== undefined && data.リードタイム !== null) {
            const lt = parseInt(data.リードタイム, 10);
            record[APP116_FIELD_CODES.CONTRACT_REPORT.リードタイム] = { 
                value: isNaN(lt) ? 0 : lt 
            };
        }

        if (data.採用日付) {
            record[APP116_FIELD_CODES.CONTRACT_REPORT.採用日付] = { value: data.採用日付 };
        }
        
        logApp116Integration('構築された成約報告データ:', record);
        return record;
    }

    function buildApp116CFUpdate(data) {
        const record = {};
        
        if (data.紹介Fee) {
            const fee = parseFloat(data.紹介Fee);
            record[APP116_FIELD_CODES.CF_REQUEST.紹介Fee] = { 
                value: isNaN(fee) ? 0 : fee 
            };
        }
        
        if (data.紹介料) {
            const price = parseInt(data.紹介料, 10);
            record[APP116_FIELD_CODES.CF_REQUEST.紹介料] = { 
                value: isNaN(price) ? 0 : price 
            };
        }
        
        if (data.月収_年収) record[APP116_FIELD_CODES.CF_REQUEST.月収_年収] = { value: data.月収_年収 };
        
        if (data.想定) {
            const expected = parseInt(data.想定, 10);
            record[APP116_FIELD_CODES.CF_REQUEST.想定] = { 
                value: isNaN(expected) ? 0 : expected 
            };
        }
        
        if (data.着金日) record[APP116_FIELD_CODES.CF_REQUEST.着金日] = { value: data.着金日 };
        
        if (data.労働時間区分) record[APP116_FIELD_CODES.CF_REQUEST.労働時間区分] = { value: data.労働時間区分 };
        
        logApp116Integration('構築されたCF要求データ:', record);
        return record;
    }

    function buildApp116RejectionUpdate(data) {
        const record = {};
        if (data.不採用理由) record[APP116_FIELD_CODES.REJECTION_REPORT.不採用理由] = { value: data.不採用理由 };
        if (data.お見送りフェーズ) record[APP116_FIELD_CODES.REJECTION_REPORT.お見送りフェーズ] = { value: data.お見送りフェーズ };
        if (data.NA) record[APP116_FIELD_CODES.REJECTION_REPORT.NA] = { value: data.NA };
        
        logApp116Integration('構築された不採用報告データ:', record);
        return record;
    }

    function buildApp116HiringUpdate(data) {
        const record = {};
        if (data.採用日付) record[APP116_FIELD_CODES.HIRING_REPORT.採用日付] = { value: data.採用日付 };
        if (data.採用理由) record[APP116_FIELD_CODES.HIRING_REPORT.採用理由] = { value: data.採用理由 };

        logApp116Integration('構築された採用報告データ:', record);
        return record;
    }

    function buildApp116LostSaleUpdate(data) {
        const record = {};
        if (data.失注理由) record[APP116_FIELD_CODES.LOST_SALE_REPORT.失注理由] = { value: data.失注理由 };
        if (data.失注理由_自由記述) record[APP116_FIELD_CODES.LOST_SALE_REPORT.失注理由_自由記述] = { value: data.失注理由_自由記述 };
        if (data.改善案) record[APP116_FIELD_CODES.LOST_SALE_REPORT.改善案] = { value: data.改善案 };
        if (data.NA) record[APP116_FIELD_CODES.LOST_SALE_REPORT.NA] = { value: data.NA };
        
        logApp116Integration('構築された失注報告データ:', record);
        return record;
    }

    function buildApp116RefundUpdate(data) {
        const record = {};
        
        if (data.返金金額) {
            const amount = parseInt(data.返金金額, 10);
            record[APP116_FIELD_CODES.REFUND_REPORT.返金金額] = { 
                value: isNaN(amount) ? 0 : amount 
            };
        }
        
        if (data.退職日) record[APP116_FIELD_CODES.REFUND_REPORT.退職日] = { value: data.退職日 };
        if (data.返金発生日) record[APP116_FIELD_CODES.REFUND_REPORT.返金発生日] = { value: data.返金発生日 };
        if (data.返金支払期日) record[APP116_FIELD_CODES.REFUND_REPORT.返金支払期日] = { value: data.返金支払期日 };
        if (data.返金理由) record[APP116_FIELD_CODES.REFUND_REPORT.返金理由] = { value: data.返金理由 };
        if (data.対策) record[APP116_FIELD_CODES.REFUND_REPORT.対策] = { value: data.対策 };
        
        logApp116Integration('構築された返金報告データ:', record);
        return record;
    }

    function getRowIdFromTable(record, rowIndex) {
        try {
            if (!record[FIELD_CODES.TABLE] || 
                !record[FIELD_CODES.TABLE].value ||
                !record[FIELD_CODES.TABLE].value[rowIndex]) {
                logApp116Integration(`警告: テーブル行${rowIndex}が存在しません`);
                return null;
            }
            
            const row = record[FIELD_CODES.TABLE].value[rowIndex];
            
            if (!row.value || !row.value[FIELD_CODES.ROW_ID]) {
                logApp116Integration(`警告: 行${rowIndex}に「行ID」フィールドがありません。自動生成します。`);
                const generatedId = generateRowId(record, rowIndex);
                return generatedId;
            }
            
            let rowId = row.value[FIELD_CODES.ROW_ID].value;
            
            if (!rowId || rowId.trim() === '') {
                logApp116Integration(`行${rowIndex}の行IDが空です。自動生成します。`);
                rowId = generateRowId(record, rowIndex);
                
                row.value[FIELD_CODES.ROW_ID].value = rowId;
                
                if (kintone.app.record.get()) {
                    try {
                        const currentRecord = kintone.app.record.get();
                        if (currentRecord.record[FIELD_CODES.TABLE] &&
                            currentRecord.record[FIELD_CODES.TABLE].value[rowIndex] &&
                            currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.ROW_ID]) {
                            currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.ROW_ID].value = rowId;
                            kintone.app.record.set(currentRecord);
                            logApp116Integration(`行${rowIndex}の行IDをレコードに反映(編集画面): ${rowId}`);
                        }
                    } catch (e) {
                        logApp116Integration(`行ID反映時の警告(編集画面):`, e);
                    }
                }
                
                logApp116Integration(`行${rowIndex}に行IDを自動生成: ${rowId}`);
                return rowId;
            }
            
            logApp116Integration(`行${rowIndex}から行IDを取得: ${rowId}`);
            return rowId;
        } catch (error) {
            console.error('行ID取得エラー:', error);
            logApp116Integration('行ID取得時のエラー詳細:', error);
            const fallbackId = generateRowId(record, rowIndex);
            logApp116Integration(`エラー時のフォールバック行ID: ${fallbackId}`);
            return fallbackId;
        }
    }

    async function saveGeneratedRowIdToRecord(record, rowIndex, rowId) {
        try {
            if (!record.$id || !record.$id.value) {
                logApp116Integration('レコードIDが未確定のため、行IDの保存をスキップします');
                return;
            }

            const latestTableData = await getLatestTableData(record.$id.value);
            
            if (latestTableData[rowIndex] && 
                latestTableData[rowIndex].value[FIELD_CODES.ROW_ID]) {
                
                const currentRowId = latestTableData[rowIndex].value[FIELD_CODES.ROW_ID].value;
                if (currentRowId && currentRowId.trim() !== '') {
                    logApp116Integration(`行${rowIndex}の行IDは既に設定済み: ${currentRowId}`);
                    return;
                }
                
                latestTableData[rowIndex].value[FIELD_CODES.ROW_ID].value = rowId;
                
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.TABLE]: { value: latestTableData }
                    }
                };
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                logApp116Integration(`行${rowIndex}の行ID(${rowId})をレコードに保存完了`);
            }
        } catch (error) {
            console.error('行IDのレコード保存エラー:', error);
            logApp116Integration('行ID保存エラー詳細:', error);
        }
    }

    // ==========================================
    // ツールチップ表示機能
    // ==========================================

    function createTooltipButton() {
        const tooltipContent = `
            <div style="
                background: #333;
                color: white;
                padding: 15px;
                border-radius: 8px;
                font-size: 13px;
                line-height: 1.6;
                box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                min-width: 380px;
            ">
                <h3 style="margin: 0 0 10px 0; font-size: 14px; border-bottom: 1px solid #555; padding-bottom: 5px;">
                    📋 Chatwork通知の表示条件
                </h3>
                <div style="margin-bottom: 8px;">
                    <strong style="color: #4fc3f7;">▶ 面談報告:</strong><br>
                    ・提案状況タブ内の現状ステータスを「面談」に変更時
                </div>
                <div style="margin-bottom: 8px;">
                    <strong style="color: #4fc3f7;">▶ 設定報告:</strong><br>
                    ・見込管理タブ内のテーブル内の「面接日」に日付を入力時
                </div>
                <div style="margin-bottom: 8px;">
                    <strong style="color: #4fc3f7;">▶ 実施報告:</strong><br>
                   ・見込管理タブ内のテーブル内の「面接実施」を「済」に変更時
                </div>
                <div style="margin-bottom: 8px;">
                    <strong style="color: #4fc3f7;">▶ 成約報告:</strong><br>
                    ・見込管理タブ内のテーブル内の「成約」を「✓」に変更時
                </div>
                <div style="margin-bottom: 8px;">
                    <strong style="color: #4fc3f7;">▶ 不採用報告:</strong><br>
                    ・見込管理タブ内のテーブル内の「結果」を「不採用」に変更時
                </div>
                <div style="margin-bottom: 8px;">
                    <strong style="color: #4fc3f7;">▶ 失注報告:</strong><br>
                    ・見込管理タブ内の「掘り起こしor追い切り」に「掘り起こし」をチェック時
                </div>
                <div style="margin-bottom: 0;">
                    <strong style="color: #4fc3f7;">▶ 返金報告:</strong><br>
                    ・見込管理タブ内「チェックボックス」を「✔」に変更時
                </div>
            </div>
        `;
        
        const buttonHtml = `
            <div id="chatwork-tooltip-button-container" style="
                display: inline-block;
                position: relative;
                vertical-align: middle;
            ">
                <button id="chatwork-tooltip-button" style="
                    padding: 8px 16px;
                    background-color: #3498db;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 500;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    transition: background-color 0.3s, transform 0.1s;
                    font-family: 'メイリオ', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif;
                ">
                    Chatwork送信FMT送信条件
                </button>
                <div id="chatwork-tooltip-content" style="
                    position: absolute;
                    top: 100%;
                    left: 50%;
                    transform: translateX(-50%);
                    margin-top: 10px;
                    display: none;
                    z-index: 10000;
                    white-space: nowrap;
                ">
                    ${tooltipContent}
                </div>
            </div>
        `;
        
        return buttonHtml;
    }

    function showTooltipInSpace() {
        const tooltipSpace = kintone.app.record.getSpaceElement('tooltip');
        if (tooltipSpace) {
            tooltipSpace.innerHTML = createTooltipButton();
            tooltipSpace.style.cssText = 'margin: 10px 0; display: inline-block;';
            
            setTimeout(() => {
                const button = document.getElementById('chatwork-tooltip-button');
                const content = document.getElementById('chatwork-tooltip-content');
                
                if (button && content) {
                    let isOpen = false;
                    
                    button.addEventListener('mouseenter', function() {
                        if (!isOpen) {
                            this.style.backgroundColor = '#2980b9';
                            this.style.transform = 'translateY(-1px)';
                        }
                    });
                    
                    button.addEventListener('mouseleave', function() {
                        if (!isOpen) {
                            this.style.backgroundColor = '#3498db';
                            this.style.transform = 'translateY(0)';
                        }
                    });
                    
                    button.addEventListener('click', function(e) {
                        e.stopPropagation();
                        isOpen = !isOpen;
                        
                        if (isOpen) {
                            content.style.display = 'block';
                            this.style.backgroundColor = '#2471a3';
                        } else {
                            content.style.display = 'none';
                            this.style.backgroundColor = '#3498db';
                        }
                    });
                    
                    document.addEventListener('click', function(e) {
                        if (!button.contains(e.target) && !content.contains(e.target)) {
                            if (isOpen) {
                                isOpen = false;
                                content.style.display = 'none';
                                button.style.backgroundColor = '#3498db';
                                button.style.transform = 'translateY(0)';
                            }
                        }
                    });
                    
                    content.addEventListener('click', function(e) {
                        e.stopPropagation();
                    });
                }
            }, 100);
        }
    }

    // ==========================================
    // ダイアログスタイル定義
    // ==========================================

    function getDialogStyles() {
        return `
            <style>
                .swal2-close {
                    position: absolute;
                    top: 0;
                    right: 0;
                    z-index: 2;
                    align-items: center;
                    justify-content: center;
                    width: 3rem;
                    height: 3rem;
                    padding: 0;
                    transition: color 0.1s, box-shadow 0.1s;
                    border: none;
                    border-radius: 0.25rem;
                    background: transparent;
                    color: #ccc;
                    font-family: serif;
                    font-size: 2.5rem;
                    line-height: 1.2;
                    cursor: pointer;
                }
                .swal2-close:hover {
                    transform: none;
                    background: transparent;
                    color: #f27474;
                }
                .swal2-close:focus {
                    outline: none;
                    box-shadow: inset 0 0 0 3px rgba(100, 150, 200, 0.5);
                }
                .swal-container-custom {
                    text-align: left;
                }
                .swal-input-group {
                    margin-bottom: 1em;
                }
                .swal-input-group label {
                    display: block;
                    margin-bottom: .3em;
                    font-weight: bold;
                }
                .swal-input-group input,
                .swal-input-group textarea,
                .swal-input-group select {
                    width: 100%;
                    padding: 8px;
                    border: 1px solid #e3e3e3;
                    border-radius: 4px;
                    box-sizing: border-box;
                }
                .swal-radio-group {
                    display: flex;
                    gap: 15px;
                    padding: 8px 0;
                    flex-wrap: wrap;
                }
                .swal-radio-item {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }
                .swal-radio-item input[type="radio"] {
                    width: auto;
                    margin: 0;
                }
                .swal-note {
                    background-color: #f0f0f0;
                    padding: 10px;
                    margin: 10px 0;
                    border-radius: 4px;
                    font-size: 0.9em;
                }
                .suggestion-item {
                    padding: 8px 12px;
                    cursor: pointer;
                    transition: background-color 0.2s;
                }
                .suggestion-item:hover {
                    background-color: #dfeefc;
                }
                .required::after {
                    content: ' *';
                    color: #e74c3c;
                    font-weight: normal;
                    font-size: 0.9em;
                }
                .time-input-group {
                    display: flex;
                    gap: 10px;
                    align-items: center;
                }
                .time-input-group input {
                    width: 60px;
                    text-align: center;
                }
                .google-map-link {
                    color: #3498db;
                    text-decoration: none;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                }
                .google-map-link:hover {
                    text-decoration: underline;
                }
                .validation-error {
                    color: red;
                    font-size: 12px;
                    margin-top: 5px;
                    display: none;
                }
                .required-mark {
                    color: red;
                    margin-left: 3px;
                }
                .conditional-field {
                    display: none;
                    margin-top: 10px;
                    padding: 10px;
                    background-color: #f9f9f9;
                    border-radius: 4px;
                }
                .conditional-field.active {
                    display: block;
                }
                .auto-calc-display {
                    background-color: #e8f5e9;
                    padding: 8px 12px;
                    border-radius: 4px;
                    border: 1px solid #c8e6c9;
                    font-weight: bold;
                    margin-top: 5px;
                }
                .swal-checkbox-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 0;
                }
                .swal-checkbox-item input[type="checkbox"] {
                    width: auto;
                    margin: 0;
                }
            </style>
        `;
    }

    // ==========================================
    // Chatwork送信機能
    // ==========================================

    async function sendToChatwork(messageBody) {
        const CHATWORK_API_ENDPOINT = `https://api.chatwork.com/v2/rooms/${CHATWORK_CONFIG.ROOM_ID}/messages`;
        
        const [response, status] = await kintone.proxy(
            CHATWORK_API_ENDPOINT,
            'POST',
            {
                'X-ChatWorkToken': CHATWORK_CONFIG.API_TOKEN,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            `body=${encodeURIComponent(messageBody)}`
        );
        
        const responseBody = response ? JSON.parse(response) : null;
        
        if (status === 200 && responseBody && responseBody.message_id) {
            return responseBody;
        } else {
            throw { name: 'ChatworkAPIError', response: responseBody };
        }
    }

    function handleError(error) {
        console.error(error);
        if (error.isDismissed) return;
        
        let title = '予期せぬエラー';
        let html = '<p>処理中に予期せぬエラーが発生しました。開発者コンソールをご確認ください。</p>';
        
        if (error.name === 'ChatworkAPIError') {
            title = 'Chatwork送信エラー';
            const detailedError = error.response ? JSON.stringify(error.response.errors, null, 2) : '不明なAPIエラー';
            html = `
                <p style="text-align: left;">Chatwork APIがエラーを返しました。<br>以下のエラー内容をご確認ください。</p>
                <pre class="swal-error-details">${detailedError}</pre>
                <p style="text-align: left; margin-top: 1em;"><b>APIトークンは正しいですか?<br>トークンに必要な権限(スコープ)はありますか?</b><br>設定を再度ご確認ください。</p>
            `;
        }
        
        Swal.fire({ icon: 'error', title: title, html: html });
    }

    // ==========================================
    // CWメッセージ確認・編集・送信選択ダイアログ
    // ==========================================

    async function showMessageConfirmDialog(messageBody) {
        const result = await Swal.fire({
            title: 'Chatworkメッセージ確認',
            width: '800px',
            html: `
                <div style="text-align: left;">
                    <p style="margin-bottom: 10px; color: #666; font-size: 13px;">
                        送信するメッセージを確認・編集できます。編集後に送信するかどうかを選択してください。
                    </p>
                    <textarea id="cw-message-edit" style="
                        width: 100%;
                        min-height: 350px;
                        padding: 12px;
                        border: 1px solid #ccc;
                        border-radius: 6px;
                        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
                        font-size: 13px;
                        line-height: 1.6;
                        resize: vertical;
                        box-sizing: border-box;
                        background-color: #fafafa;
                    ">${escapeHtml(messageBody)}</textarea>
                </div>
            `,
            confirmButtonText: '📩 Chatworkに送信',
            confirmButtonColor: '#e74c3c',
            showDenyButton: true,
            denyButtonText: '送信しない（閉じる）',
            denyButtonColor: '#95a5a6',
            showCloseButton: true,
            focusConfirm: false,
            reverseButtons: false,
            preConfirm: () => {
                return document.getElementById('cw-message-edit').value;
            }
        });

        if (result.isConfirmed) {
            return { send: true, message: result.value };
        }
        return { send: false };
    }

    // ==========================================
    // チェックボックス更新機能
    // ==========================================

    async function updateNonTableCheckbox(record, fieldCode, value) {
        try {
            debugLog(`updateNonTableCheckbox開始: fieldCode=${fieldCode}, value=${value}`);
            
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[fieldCode]) {
                    currentRecord.record[fieldCode].value = [value];
                    kintone.app.record.set(currentRecord);
                    debugLog(`チェックボックス更新完了(編集画面)`);
                }
            } else {
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [fieldCode]: { value: [value] }
                    }
                };
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog(`チェックボックス更新完了(詳細画面)`);
                
                setTimeout(() => {
                    location.reload();
                }, 500);
            }
        } catch (error) {
            console.error('チェックボックス更新エラー:', error);
            await Swal.fire('警告', 'チェックボックスの自動更新に失敗しました。手動で更新してください。', 'warning');
        }
    }

    async function updateTableCheckbox(record, rowIndex, fieldCode, value) {
        try {
            debugLog(`updateTableCheckbox開始: rowIndex=${rowIndex}, fieldCode=${fieldCode}, value=${value}`);
            
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.TABLE] && 
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[fieldCode]) {
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[fieldCode].value = [value];
                    kintone.app.record.set(currentRecord);
                    debugLog(`テーブル内チェックボックス更新完了(編集画面)`);
                }
            } else {
                const latestTableData = await getLatestTableData(record.$id.value);
                
                if (latestTableData[rowIndex] && 
                    latestTableData[rowIndex].value[fieldCode]) {
                    latestTableData[rowIndex].value[fieldCode].value = [value];
                } else {
                    debugLog(`警告: 最新レコードの行${rowIndex}にフィールド${fieldCode}が見つかりません`);
                    return;
                }
                
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.TABLE]: { value: latestTableData }
                    }
                };
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog(`テーブル内チェックボックス更新完了(詳細画面 - 最新データ使用)`);
                
                setTimeout(() => {
                    location.reload();
                }, 500);
            }
        } catch (error) {
            console.error('テーブル内チェックボックス更新エラー:', error);
            await Swal.fire('警告', 'チェックボックスの自動更新に失敗しました。手動で更新してください。', 'warning');
        }
    }

    // ==========================================
    // サジェスト付きドロップダウン機能
    // ==========================================

    function createSuggestDropdown(id, options, placeholder = '選択または入力してください', defaultValue = '') {
        const uniqueId = `${id}-${Date.now()}`;
        return `
            <div class="suggest-dropdown-container" style="position: relative;">
                <input type="text"
                       id="${id}"
                       class="suggest-input"
                       placeholder="${placeholder}"
                       value="${defaultValue}"
                       autocomplete="off"
                       style="width: 100%; padding: 8px; border: 1px solid #e3e3e3; border-radius: 4px; box-sizing: border-box;">
                <div id="${uniqueId}-suggestions" class="suggestions-list" style="
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    max-height: 200px;
                    overflow-y: auto;
                    background: white;
                    border: 1px solid #e3e3e3;
                    border-top: none;
                    border-radius: 0 0 4px 4px;
                    display: none;
                    z-index: 1000;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                ">
                    ${options.map(opt => `
                        <div class="suggestion-item" data-value="${opt}">${opt}</div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function setupSuggestDropdown(inputId, options, onChangeCallback) {
        setTimeout(() => {
            const input = document.getElementById(inputId);
            if (!input) return;
            
            const container = input.parentElement;
            const suggestionsList = container.querySelector('.suggestions-list');
            let isSelecting = false;
            
            input.addEventListener('input', function() {
                const value = this.value.toLowerCase();
                const filteredOptions = options.filter(opt =>
                    opt.toLowerCase().includes(value)
                );
                
                if (filteredOptions.length > 0 && value !== '') {
                    suggestionsList.innerHTML = filteredOptions.map(opt => `
                        <div class="suggestion-item" data-value="${opt}">${opt}</div>
                    `).join('');
                    suggestionsList.style.display = 'block';
                    setupSuggestionItems(suggestionsList, input, onChangeCallback);
                } else {
                    suggestionsList.style.display = 'none';
                }
            });
            
            input.addEventListener('focus', function() {
                if (!isSelecting && this.value === '') {
                    suggestionsList.innerHTML = options.map(opt => `
                        <div class="suggestion-item" data-value="${opt}">${opt}</div>
                    `).join('');
                    suggestionsList.style.display = 'block';
                    setupSuggestionItems(suggestionsList, input, onChangeCallback);
                }
            });
            
            if (onChangeCallback) {
                input.addEventListener('change', onChangeCallback);
            }
            
            const closeSuggestions = function(e) {
                if (!container.contains(e.target)) {
                    suggestionsList.style.display = 'none';
                    isSelecting = false;
                }
            };
            
            document.removeEventListener('click', closeSuggestions);
            document.addEventListener('click', closeSuggestions);
            
            function setupSuggestionItems(list, inputEl, callback) {
                list.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', function(e) {
                        e.stopPropagation();
                        isSelecting = true;
                        inputEl.value = this.dataset.value;
                        list.style.display = 'none';
                        
                        setTimeout(() => {
                            isSelecting = false;
                        }, 100);
                        
                        if (callback) {
                            callback.call(inputEl);
                        }
                    });
                });
            }
        }, 100);
    }

    async function getOfficeAddress(officeName) {
        try {
            const escapedOfficeName = officeName.replace(/"/g, '\\"');
            const query = `事業所名 = "${escapedOfficeName}"`;
            
            debugLog('事業所検索クエリ:', query);
            
            const params = {
                app: APP_IDS.OFFICE,
                query: query,
                fields: ['所在地', '事業所名']
            };
            
            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
            debugLog('事業所検索結果:', resp);
            
            if (resp.records && resp.records.length > 0) {
                const matchedRecord = resp.records.find(record =>
                    record['事業所名'] &&
                    record['事業所名'].value === officeName
                );
                
                if (matchedRecord && matchedRecord['所在地']) {
                    return matchedRecord['所在地'].value || '';
                }
            }
            
            debugLog('事業所が見つかりませんでした:', officeName);
            return '';
        } catch (error) {
            console.error('事業所住所の取得エラー:', error);
            return '';
        }
    }

    // ==========================================
    // イベントハンドラー: ステータス変更
    // ==========================================

    kintone.events.on(['app.record.create.change.' + FIELD_CODES.STATUS,
                       'app.record.edit.change.' + FIELD_CODES.STATUS], function(event) {
        try {
            const record = event.record;
            const statusValue = record[FIELD_CODES.STATUS].value;
            
            debugLog('現状ステータス変更イベント発火', { statusValue, isProcessingDialog });
            
            if (isProcessingDialog) {
                debugLog('ダイアログ処理中のため、イベントをスキップします');
                return event;
            }
            
            if (statusValue === '通電') {
                setDateByStatus(record, statusValue);
            }
            
            if (statusValue === '面談') {
                const meetingFmtSent = record[FIELD_CODES.MEETING_FMT_SENT].value;
                const isAlreadySent = meetingFmtSent && Array.isArray(meetingFmtSent) && meetingFmtSent.includes('済');
                
                debugLog('面談FMT送信の状態:', { meetingFmtSent, isAlreadySent });
                
                if (isAlreadySent) {
                    debugLog('面談FMT送信が既に「済」のため、ダイアログをスキップします');
                    setDateByStatus(record, statusValue);
                    return event;
                }
                
                const previousStatus = event.record[FIELD_CODES.STATUS].value;
                
                isProcessingDialog = true;
                setTimeout(() => {
                    showMeetingReportDialog(record, previousStatus).catch(error => {
                        console.error('面談報告ダイアログエラー:', error);
                    }).finally(() => {
                        isProcessingDialog = false;
                    });
                }, 100);
            } else if (statusValue === '実施') {
                isProcessingDialog = true;
                setTimeout(() => {
                    showImplementationReportDialog(record).catch(error => {
                        console.error('実施報告ダイアログエラー:', error);
                    }).finally(() => {
                        isProcessingDialog = false;
                    });
                }, 100);
            } else if (statusValue === '成約') {
                isProcessingDialog = true;
                setTimeout(async () => {
                    try {
                        debugLog('成約処理開始: 成約報告→CFシート入力依頼の順で表示');
                        
                        const contractResult = await showContractReportDialog(record);
                        
                        if (contractResult === undefined) {
                            debugLog('成約報告ダイアログがキャンセルされました');
                            return;
                        }
                        
                        debugLog('成約報告が完了。CFシート入力依頼ダイアログを表示します');
                        
                        const cfResult = await showCFRequestDialog(record);
                        
                        if (cfResult === undefined) {
                            debugLog('CFシート入力依頼ダイアログがキャンセルされました');
                            return;
                        }
                        
                        debugLog('CFシート入力依頼ダイアログが完了しました');
                        
                        const tableRecords = record[FIELD_CODES.TABLE].value;
                        const hasCheckedRow = checkContractCheckboxes(record);
                        
                        if (!hasCheckedRow && tableRecords.length > 0) {
                            debugLog('成約チェックボックスの確認アラートを表示します');
                            await Swal.fire({
                                icon: 'warning',
                                title: '確認が必要です',
                                text: '見込管理タブ内の成約案件の「成約」チェックボックスに✔してください。',
                                confirmButtonText: 'OK',
                                confirmButtonColor: '#3085d6',
                                allowOutsideClick: false,
                                allowEscapeKey: false,
                                allowEnterKey: true,
                                showCloseButton: false,
                                timer: undefined
                            });
                        }
                        
                        debugLog('成約処理完了');
                    } catch (error) {
                        console.error('成約処理エラー:', error);
                    } finally {
                        isProcessingDialog = false;
                    }
                }, 100);
            }
            
            return event;
        } catch (error) {
            console.error('ステータス変更処理中のエラー:', error);
            isProcessingDialog = false;
            return event;
        }
    });

    // ==========================================
    // ダイアログ表示関数: 面談報告
    // ==========================================

    async function showMeetingReportDialog(record, previousStatus, isPreview = false) {
        const nameValue = record[FIELD_CODES.NAME] ? record[FIELD_CODES.NAME].value : '';
        const creatorName = getLoginUserName(record);
        const recordId = record[FIELD_CODES.ID] ? record[FIELD_CODES.ID].value : '';

        if (previousStatus === undefined || previousStatus === null) {
            previousStatus = '';
        }
        debugLog('面談報告: 変更前ステータスを保持', { previousStatus });

        const hearingSheetInfo = await getHearingSheetInfo(recordId);
        const hearingSheetUrl = hearingSheetInfo.url;
        const meetingEvaluation = hearingSheetInfo.meetingEvaluation;

        debugLog('面談評価取得:', { meetingEvaluation });

        const previousMeetingDate = record[FIELD_CODES.MEETING_DATE] ? record[FIELD_CODES.MEETING_DATE].value : '';
        debugLog('面談報告: 変更前面談日を保持', { previousMeetingDate });

        const registrationDate = record[FIELD_CODES.REGISTRATION_DATE] ? record[FIELD_CODES.REGISTRATION_DATE].value : '';
        const todayStr = new Date().toISOString().split('T')[0];
        const meetingLT = calculateDaysBetween(registrationDate, todayStr);
        let meetingLTDisplay = '';
        if (meetingLT !== null && !isNaN(meetingLT)) {
            meetingLTDisplay = `${meetingLT}日`;
        } else {
            meetingLTDisplay = '登録日未設定のため計算不可';
        }
        debugLog('面談報告LT:', { registrationDate, todayStr, meetingLT, meetingLTDisplay });
        
        let interviewDatesText = '';
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value.length > 0) {
            const dates = [];
            record[FIELD_CODES.TABLE].value.forEach(row => {
                if (row.value[FIELD_CODES.INTERVIEW_POSSIBLE_DATE] && 
                    row.value[FIELD_CODES.INTERVIEW_POSSIBLE_DATE].value) {
                    const dateValue = row.value[FIELD_CODES.INTERVIEW_POSSIBLE_DATE].value;
                    const date = new Date(dateValue);
                    dates.push(`${date.getMonth() + 1}月${date.getDate()}日`);
                }
            });
            interviewDatesText = dates.join(', ');
        }

        const dialogTitle = isPreview ? '面談報告（プレビュー）' : '面談報告';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>⚫︎案件名:</label>
                        <input type="text" id="swal-input-name" value="${nameValue}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎担当者:</label>
                        <input type="text" id="swal-input-creator" value="${creatorName}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎LT(登録日〜面談日):</label>
                        <div style="padding: 10px; background-color: #e8f5e9; border-radius: 4px; font-weight: bold; font-size: 1.1em;">
                            ${meetingLTDisplay}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎面談評価:</label>
                        <input type="text" id="swal-input-meeting-eval" value="${meetingEvaluation || '未入力'}" readonly style="background-color: #f5f5f5;">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎NA:<span class="required-mark">*</span></label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-na-type-input" name="na-type" value="NAあり">
                                <label for="swal-na-type-input">NAあり</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-na-type-none" name="na-type" value="NAなし">
                                <label for="swal-na-type-none">NAなし</label>
                            </div>
                        </div>
                        <div class="validation-error" id="error-na-type">NAありまたはNAなしを選択してください</div>
                    </div>
                    <div id="meeting-na-input-section" style="display: none;">
                        <div class="swal-input-group">
                            <label>⚫︎NA内容:<span class="required-mark">*</span></label>
                            <textarea id="swal-input-na" rows="3"></textarea>
                            <div class="validation-error" id="error-na">NAを入力してください</div>
                        </div>
                    </div>
                    <div id="meeting-na-none-reason-section" style="display: none;">
                        <div class="swal-input-group">
                            <label>⚫︎NAなし理由:<span class="required-mark">*</span></label>
                            <textarea id="swal-input-na-none-reason" rows="3" placeholder="NAなしの理由を入力してください"></textarea>
                            <div class="validation-error" id="error-na-none-reason">NAなし理由を入力してください</div>
                        </div>
                    </div>
                    <div id="meeting-detail-fields" style="display: none;">
                        <div class="swal-input-group">
                            <label>⚫︎次アポ日:<span class="required-mark">*</span></label>
                            <div style="display: flex; gap: 10px;">
                                <input type="date" id="swal-input-next-apo-date" style="flex: 1;">
                                <div class="time-input-group">
                                    <input type="number" id="swal-input-next-apo-hour" min="0" max="23" placeholder="時">
                                    <span>:</span>
                                    <input type="number" id="swal-input-next-apo-minute" min="0" max="59" placeholder="分">
                                </div>
                            </div>
                            <div class="validation-error" id="error-next-apo">日付と時間の両方を入力してください</div>
                        </div>
                        <div class="swal-input-group">
                            <label>⚫︎面接可能日:<span class="required-mark">*</span></label>
                            <input type="text" id="swal-input-interview-date" value="${interviewDatesText}">
                            <div class="validation-error" id="error-interview-date">面接可能日を入力してください</div>
                        </div>
                        <div class="swal-input-group">
                            <label>⚫︎事業所に聞く内容:<span class="required-mark">*</span></label>
                            <textarea id="swal-input-question" rows="3"></textarea>
                            <div class="validation-error" id="error-question">事業所に聞く内容を入力してください</div>
                        </div>
                        <div class="swal-input-group">
                            <label>⚫︎仮提案先:<span class="required-mark">*</span></label>
                            <div class="swal-radio-group">
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-input-temp-proposal-yes" name="temp-proposal" value="有">
                                    <label for="swal-input-temp-proposal-yes">有</label>
                                </div>
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-input-temp-proposal-no" name="temp-proposal" value="無">
                                    <label for="swal-input-temp-proposal-no">無</label>
                                </div>
                            </div>
                            <div class="validation-error" id="error-temp-proposal">仮提案先を選択してください</div>
                        </div>
                        <div class="swal-input-group">
                            <label>⚫︎事業所名:<span class="required-mark">*</span></label>
                            <input type="text" id="swal-input-office-name">
                            <div class="validation-error" id="error-office-name">事業所名を入力してください</div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎ヒアリングシート:</label>
                        <input type="text" id="swal-input-record-url" value="${hearingSheetUrl}" readonly>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupNumericInput('swal-input-next-apo-hour');
                setupNumericInput('swal-input-next-apo-minute');
                
                const naTypeRadios = document.querySelectorAll('input[name="na-type"]');
                const naInputSection = document.getElementById('meeting-na-input-section');
                const naNoneReasonSection = document.getElementById('meeting-na-none-reason-section');
                const detailFields = document.getElementById('meeting-detail-fields');
                
                naTypeRadios.forEach(radio => {
                    radio.addEventListener('change', function() {
                        if (this.value === 'NAあり') {
                            naInputSection.style.display = 'block';
                            naNoneReasonSection.style.display = 'none';
                            detailFields.style.display = 'block';
                        } else {
                            naInputSection.style.display = 'none';
                            naNoneReasonSection.style.display = 'block';
                            detailFields.style.display = 'none';
                        }
                    });
                });
            },
            preConfirm: () => {
                document.querySelectorAll('.validation-error').forEach(el => el.style.display = 'none');
                
                let hasError = false;
                const errors = [];
                
                const naTypeRadio = document.querySelector('input[name="na-type"]:checked');
                if (!naTypeRadio) {
                    document.getElementById('error-na-type').style.display = 'block';
                    errors.push('「NAあり」または「NAなし」を選択してください。');
                    hasError = true;
                }
                
                const isNaInput = naTypeRadio && naTypeRadio.value === 'NAあり';
                
                if (isNaInput) {
                    const na = document.getElementById('swal-input-na').value.trim();
                    if (!na) {
                        document.getElementById('error-na').style.display = 'block';
                        errors.push('「NA」を入力してください。');
                        hasError = true;
                    }
                    
                    const nextApoDate = document.getElementById('swal-input-next-apo-date').value;
                    const nextApoHour = document.getElementById('swal-input-next-apo-hour').value;
                    const nextApoMinute = document.getElementById('swal-input-next-apo-minute').value;
                    
                    if (!nextApoDate || !nextApoHour || !nextApoMinute) {
                        document.getElementById('error-next-apo').style.display = 'block';
                        errors.push('「次アポ日」の日付と時刻を入力してください。');
                        hasError = true;
                    }
                    
                    const interviewDate = document.getElementById('swal-input-interview-date').value.trim();
                    if (!interviewDate) {
                        document.getElementById('error-interview-date').style.display = 'block';
                        errors.push('「面接可能日」を入力してください。');
                        hasError = true;
                    }
                    
                    const question = document.getElementById('swal-input-question').value.trim();
                    if (!question) {
                        document.getElementById('error-question').style.display = 'block';
                        errors.push('「事業所に聞く内容」を入力してください。');
                        hasError = true;
                    }
                    
                    const tempProposalRadio = document.querySelector('input[name="temp-proposal"]:checked');
                    if (!tempProposalRadio) {
                        document.getElementById('error-temp-proposal').style.display = 'block';
                        errors.push('「仮提案先」を選択してください。');
                        hasError = true;
                    }
                    
                    const officeName = document.getElementById('swal-input-office-name').value.trim();
                    if (!officeName) {
                        document.getElementById('error-office-name').style.display = 'block';
                        errors.push('「事業所名」を入力してください。');
                        hasError = true;
                    }
                } else if (naTypeRadio && naTypeRadio.value === 'NAなし') {
                    const naNoneReason = document.getElementById('swal-input-na-none-reason').value.trim();
                    if (!naNoneReason) {
                        document.getElementById('error-na-none-reason').style.display = 'block';
                        errors.push('「NAなし理由」を入力してください。');
                        hasError = true;
                    }
                }
                
                if (hasError) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }
                
                if (!isNaInput) {
                    return {
                        name: document.getElementById('swal-input-name').value,
                        creator: document.getElementById('swal-input-creator').value,
                        meetingEvaluation: document.getElementById('swal-input-meeting-eval').value,
                        meetingLTDisplay: meetingLTDisplay,
                        naType: 'NAなし',
                        naNoneReason: document.getElementById('swal-input-na-none-reason').value.trim(),
                        na: '',
                        nextApo: '',
                        interviewDate: '',
                        question: '',
                        tempProposal: '',
                        officeName: '',
                        recordUrl: document.getElementById('swal-input-record-url').value
                    };
                }
                
                const nextApoDate = document.getElementById('swal-input-next-apo-date').value;
                const nextApoHour = document.getElementById('swal-input-next-apo-hour').value;
                const nextApoMinute = document.getElementById('swal-input-next-apo-minute').value;
                const tempProposalRadio = document.querySelector('input[name="temp-proposal"]:checked');
                
                let nextApoDateTime = '';
                if (nextApoDate) {
                    const date = new Date(nextApoDate);
                    nextApoDateTime = `${date.getMonth() + 1}月${date.getDate()}日`;
                    
                    if (nextApoHour && nextApoMinute) {
                        const formattedHour = nextApoHour.padStart(2, '0');
                        const formattedMinute = nextApoMinute.padStart(2, '0');
                        nextApoDateTime += ` ${formattedHour}:${formattedMinute}`;
                    }
                }
                
                return {
                    name: document.getElementById('swal-input-name').value,
                    creator: document.getElementById('swal-input-creator').value,
                    meetingEvaluation: document.getElementById('swal-input-meeting-eval').value,
                    meetingLTDisplay: meetingLTDisplay,
                    naType: 'NAあり',
                    naNoneReason: '',
                    na: document.getElementById('swal-input-na').value.trim(),
                    nextApo: nextApoDateTime,
                    interviewDate: document.getElementById('swal-input-interview-date').value.trim(),
                    question: document.getElementById('swal-input-question').value.trim(),
                    tempProposal: tempProposalRadio ? tempProposalRadio.value : '',
                    officeName: document.getElementById('swal-input-office-name').value.trim(),
                    recordUrl: document.getElementById('swal-input-record-url').value
                };
            }
        });
        
        if (!result.isConfirmed) {
            if (!isPreview) {
                debugLog('面談報告: キャンセルされました。ステータスを変更前の値に戻します', { previousStatus });

                if (kintone.app.record.get()) {
                    const currentRecord = kintone.app.record.get();
                    currentRecord.record[FIELD_CODES.STATUS].value = previousStatus;

                    if (previousStatus !== '面談' && currentRecord.record[FIELD_CODES.MEETING_DATE]) {
                        if (!previousMeetingDate) {
                            currentRecord.record[FIELD_CODES.MEETING_DATE].value = '';
                            debugLog('面談報告: 面談日をクリアしました');
                        } else {
                            currentRecord.record[FIELD_CODES.MEETING_DATE].value = previousMeetingDate;
                            debugLog('面談報告: 面談日を変更前の値に戻しました', { previousMeetingDate });
                        }
                    }

                    kintone.app.record.set(currentRecord);
                    debugLog('面談報告: ステータスを変更前の値に戻しました(編集画面)', { previousStatus });
                }
            }
            return;
        }
        
        const messageBody = createMeetingReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        
        debugLog('面談報告: Chatwork送信完了');
        
        const naContentValue = result.value.naType === 'NAあり' ? result.value.na : 
                               (result.value.naNoneReason ? `【NAなし】${result.value.naNoneReason}` : '');

        if (naContentValue) {
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.NA_CONTENT] !== undefined) {
                    currentRecord.record[FIELD_CODES.NA_CONTENT].value = naContentValue;
                    kintone.app.record.set(currentRecord);
                    debugLog('面談報告: NA内容フィールドに値をコピー(編集画面)');
                }
            } else {
                try {
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                        app: kintone.app.getId(),
                        id: record.$id.value,
                        record: {
                            [FIELD_CODES.NA_CONTENT]: { value: naContentValue }
                        }
                    });
                    debugLog('面談報告: NA内容フィールドに値をコピー(詳細画面)');
                } catch (error) {
                    console.error('NA内容の更新エラー:', error);
                }
            }
        }
        
        await updateNonTableCheckbox(record, FIELD_CODES.MEETING_FMT_SENT, '済');

        safeSetStatusAndDate(record, '面談');
        
        if (!kintone.app.record.get()) {
            try {
                const today = new Date().toISOString().split('T')[0];
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.STATUS]: { value: '面談' }
                    }
                };
                
                if (!record[FIELD_CODES.MEETING_DATE].value) {
                    updateData.record[FIELD_CODES.MEETING_DATE] = { value: today };
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('面談報告: 現状ステータスを「面談」に変更(詳細画面)');
            } catch (error) {
                console.error('現状ステータス更新エラー:', error);
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
        
        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return true;
    }

    function createMeetingReportMessage(data, record) {
        if (data.naType === 'NAなし') {
            return [
                '[toall]',
                `担当:${data.creator}`,
                '',
                `【面談報告】:${data.name}様`,
                `⚫︎LT(登録日〜面談日):${data.meetingLTDisplay}`,
                `⚫︎面談評価:${data.meetingEvaluation || '未入力'}`,
                `⚫︎NA:NAなし`,
                `⚫︎NAなし理由:${formatMultilineText(data.naNoneReason)}`,
                `⚫︎ヒアリングシート:${data.recordUrl}`
            ].join('\n');
        }
        
        return [
            '[toall]',
            `担当:${data.creator}`,
            '',
            `【面談報告】:${data.name}様`,
            `⚫︎LT(登録日〜面談日):${data.meetingLTDisplay}`,
            `⚫︎面談評価:${data.meetingEvaluation || '未入力'}`,
            `⚫︎NA:${formatMultilineText(data.na)}`,
            `⚫︎次アポ日:${data.nextApo}`,
            `⚫︎面接可能日:${data.interviewDate}`,
            `⚫︎事業所に聞く内容:${formatMultilineText(data.question)}`,
            `⚫︎仮提案先:${data.tempProposal}`,
            `⚫︎事業所名:${data.officeName}`,
            `⚫︎ヒアリングシート:${data.recordUrl}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 設定報告
    // ==========================================

    async function showSettingReportDialog(record, defaultCorporation = '', defaultOfficeName = '', defaultInterviewDate = '', rowIndex = -1, isPreview = false) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        const nameValue = record[FIELD_CODES.NAME] ? record[FIELD_CODES.NAME].value : '';
        const salesRepLastName = await getLoginUserSurNameAsync(record);
        
        const defaultBelongings = '履歴書/職務経歴書/資格証明書/実務経験証明書/運転免許証';

        const proposalDate = record[FIELD_CODES.PROPOSAL_DATE] ? record[FIELD_CODES.PROPOSAL_DATE].value : '';
        const todayStr = new Date().toISOString().split('T')[0];
        const settingLT = calculateDaysBetween(proposalDate, todayStr);
        let settingLTDisplay = '';
        if (settingLT !== null && !isNaN(settingLT)) {
            settingLTDisplay = `${settingLT}日`;
        } else {
            settingLTDisplay = '本提案日未設定のため計算不可';
        }
        debugLog('設定報告LT:', { proposalDate, todayStr, settingLT, settingLTDisplay });

        const dialogTitle = isPreview ? '設定報告（プレビュー）' : '設定報告';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${nameValue}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">法人</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '法人を選択または入力', defaultCorporation)}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力', defaultOfficeName)}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎LT(本提案日〜当日):</label>
                        <div style="padding: 10px; background-color: #e8f5e9; border-radius: 4px; font-weight: bold; font-size: 1.1em;">
                            ${settingLTDisplay}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎設定数</label>
                        <div class="swal-radio-group">
                            ${[1,2,3,4,5,6].map(num => `
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-setting-count-${num}" name="setting-count" value="${num}">
                                    <label for="swal-setting-count-${num}">${num}</label>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎実施形態</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-format-offline" name="interview-format" value="対面">
                                <label for="swal-format-offline">対面</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-format-online" name="interview-format" value="オンライン">
                                <label for="swal-format-online">オンライン</label>
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎実施日(日付と時刻を両方入力してください)</label>
                        <div style="display: flex; gap: 10px;">
                            <input type="date" id="swal-interview-date" value="${defaultInterviewDate}" style="flex: 1;">
                            <div class="time-input-group">
                                <input type="number" id="swal-interview-hour" min="0" max="23" placeholder="時" required>
                                <span>:</span>
                                <input type="number" id="swal-interview-minute" min="0" max="59" placeholder="分" required>
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎同行有無</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-accompany-yes" name="accompany" value="有">
                                <label for="swal-accompany-yes">有</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-accompany-no" name="accompany" value="無">
                                <label for="swal-accompany-no">無</label>
                            </div>
                        </div>
                    </div>
                    <div id="offline-fields">
                        <div class="swal-input-group">
                            <label class="required">⚫︎面接会場</label>
                            <input type="text" id="swal-office-name-display" placeholder="面接会場">
                        </div>
                        <div class="swal-input-group">
                            <label class="required">⚫︎住所</label>
                            <input type="text" id="swal-office-address" placeholder="住所">
                        </div>
                        <div class="swal-input-group">
                            <label class="required">⚫︎GoogleMapURL</label>
                            <input type="url" id="swal-google-map-url" placeholder="https://maps.google.com/...">
                            <div class="validation-error" id="error-google-map-url">有効なURLを入力してください</div>
                        </div>
                        <div class="swal-input-group">
                            <label class="required">⚫︎面接会場までの移動手段</label>
                            <div class="swal-radio-group">
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-transport-train" name="transport" value="電車">
                                    <label for="swal-transport-train">電車</label>
                                </div>
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-transport-car" name="transport" value="車">
                                    <label for="swal-transport-car">車</label>
                                </div>
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-transport-motorcycle" name="transport" value="原付">
                                    <label for="swal-transport-motorcycle">原付</label>
                                </div>
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-transport-bicycle" name="transport" value="自転車">
                                    <label for="swal-transport-bicycle">自転車</label>
                                </div>
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-transport-walk" name="transport" value="徒歩">
                                    <label for="swal-transport-walk">徒歩</label>
                                </div>
                            </div>
                        </div>
                        <div id="parking-field" class="conditional-field">
                            <div class="swal-input-group">
                                <label class="required">⚫︎駐車場場所</label>
                                <input type="text" id="swal-parking-location" placeholder="駐車場の場所を入力">
                            </div>
                        </div>
                    </div>
                    <div id="online-fields" style="display: none;">
                        <div class="swal-input-group">
                            <label class="required">⚫︎オンライン面接詳細</label>
                            <textarea id="swal-online-details" rows="10" style="font-family: monospace;"></textarea>
                            <div style="font-size: 0.85em; color: #888; margin-top: 3px;">※【面接日時】は実施日の入力内容から自動で設定されます</div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎当日面接担当者</label>
                        <input type="text" id="swal-interviewer-name" placeholder="氏名">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎緊急連絡先</label>
                        <input type="text" id="swal-emergency-contact" placeholder="電話番号">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎持ち物</label>
                        <input type="text" id="swal-belongings" value="${defaultBelongings}">
                        <div style="font-size: 0.85em; color: #888; margin-top: 3px;">※不要なものは削除してください（/区切り）</div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎服装</label>
                        ${createSuggestDropdown('swal-clothes', ['スーツ', 'カジュアル', '動きやすい格好'], '服装を選択または入力')}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接現場へ周知してもらえているか</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-notified-yes" name="notified" value="はい">
                                <label for="swal-notified-yes">はい</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-notified-no" name="notified" value="いいえ">
                                <label for="swal-notified-no">いいえ</label>
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e3e3e3;">
                        <div class="swal-checkbox-item">
                            <input type="checkbox" id="swal-create-seeker-msg">
                            <label for="swal-create-seeker-msg" style="font-weight: bold; cursor: pointer;">求職者用メッセージも作成しますか？</label>
                        </div>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                const formatRadios = document.querySelectorAll('input[name="interview-format"]');
                const offlineFields = document.getElementById('offline-fields');
                const onlineFields = document.getElementById('online-fields');
                
                formatRadios.forEach(radio => {
                    radio.addEventListener('change', function() {
                        if (this.value === '対面') {
                            offlineFields.style.display = 'block';
                            onlineFields.style.display = 'none';
                        } else {
                            offlineFields.style.display = 'none';
                            onlineFields.style.display = 'block';
                            updateOnlineTemplate();
                        }
                    });
                });
                
                const dateInput = document.getElementById('swal-interview-date');
                const hourInput = document.getElementById('swal-interview-hour');
                const minuteInput = document.getElementById('swal-interview-minute');
                
                function updateOnlineTemplate() {
                    const formatRadio = document.querySelector('input[name="interview-format"]:checked');
                    if (!formatRadio || formatRadio.value !== 'オンライン') return;
                    
                    const dateVal = document.getElementById('swal-interview-date').value;
                    const hourVal = document.getElementById('swal-interview-hour').value;
                    const minuteVal = document.getElementById('swal-interview-minute').value;
                    
                    let dateTimeStr = '';
                    if (dateVal) {
                        const date = new Date(dateVal);
                        const dayOfWeek = getDayOfWeek(dateVal);
                        dateTimeStr = `${date.getMonth() + 1}月${date.getDate()}日(${dayOfWeek})`;
                        if (hourVal && minuteVal) {
                            const fh = hourVal.padStart(2, '0');
                            const fm = minuteVal.padStart(2, '0');
                            dateTimeStr += ` ${fh}:${fm}～`;
                        }
                    }
                    
                    const onlineTextarea = document.getElementById('swal-online-details');
                    const currentText = onlineTextarea.value;
                    
                    if (!currentText || currentText.trim() === '' || currentText.indexOf('【面接日時】') === 0) {
                        const template = `【面接日時】${dateTimeStr}\n\n【面接方法】\n\n【WEB面接】\n《面接官》\n《面接時間》\n《ミーティングID》\n《パスコード》\n《URL》\n`;
                        onlineTextarea.value = template;
                    } else {
                        const lines = currentText.split('\n');
                        let updated = false;
                        for (let i = 0; i < lines.length; i++) {
                            if (lines[i].startsWith('【面接日時】')) {
                                lines[i] = `【面接日時】${dateTimeStr}`;
                                updated = true;
                                break;
                            }
                        }
                        if (updated) {
                            onlineTextarea.value = lines.join('\n');
                        }
                    }
                }
                
                dateInput.addEventListener('change', updateOnlineTemplate);
                hourInput.addEventListener('input', updateOnlineTemplate);
                minuteInput.addEventListener('input', updateOnlineTemplate);
                
                const transportRadios = document.querySelectorAll('input[name="transport"]');
                const parkingField = document.getElementById('parking-field');
                
                transportRadios.forEach(radio => {
                    radio.addEventListener('change', function() {
                        if (this.value === '車' || this.value === '原付' || this.value === '自転車') {
                            parkingField.classList.add('active');
                        } else {
                            parkingField.classList.remove('active');
                            document.getElementById('swal-parking-location').value = '';
                        }
                    });
                });
                
                setupSuggestDropdown('swal-corporation', corporations);
                setupSuggestDropdown('swal-office-select', officeNames, async function() {
                    const selectedOffice = this.value;
                    if (selectedOffice && officeNames.includes(selectedOffice)) {
                        try {
                            const address = await getOfficeAddress(selectedOffice);
                            document.getElementById('swal-office-address').value = address || '';
                        } catch (error) {
                            console.error('住所取得エラー:', error);
                        }
                    }
                });
                
                setupSuggestDropdown('swal-clothes', ['スーツ', 'カジュアル', '動きやすい格好']);
                
                if (defaultOfficeName && officeNames.includes(defaultOfficeName)) {
                    getOfficeAddress(defaultOfficeName).then(address => {
                        document.getElementById('swal-office-address').value = address || '';
                    }).catch(error => {
                        console.error('住所取得エラー:', error);
                    });
                }
                
                setupNumericInput('swal-interview-hour');
                setupNumericInput('swal-interview-minute');
            },
            preConfirm: () => {
                const errors = [];
                document.querySelectorAll('.validation-error').forEach(el => el.style.display = 'none');
                
                const hour = document.getElementById('swal-interview-hour').value;
                const minute = document.getElementById('swal-interview-minute').value;
                const formatRadio = document.querySelector('input[name="interview-format"]:checked');
                const isOffline = formatRadio && formatRadio.value === '対面';
                const isOnline = formatRadio && formatRadio.value === 'オンライン';
                
                if (!document.getElementById('swal-name').value) {
                    errors.push('「求職者名」を入力してください。');
                }
                if (!document.getElementById('swal-corporation').value) {
                    errors.push('「法人」を入力してください。');
                }
                if (!document.getElementById('swal-office-select').value) {
                    errors.push('「事業所名」を入力してください。');
                }
                if (!document.querySelector('input[name="setting-count"]:checked')) {
                    errors.push('「設定数」を選択してください。');
                }
                if (!formatRadio) {
                    errors.push('「実施形態」を選択してください。');
                }
                if (!document.getElementById('swal-interview-date').value) {
                    errors.push('「実施日」の日付を入力してください。');
                }
                if (!hour || !minute) {
                    errors.push('「実施日」の時刻(時と分)を入力してください。');
                }
                if (!document.querySelector('input[name="accompany"]:checked')) {
                    errors.push('「同行有無」を選択してください。');
                }
                
                if (isOffline) {
                    const googleMapUrl = document.getElementById('swal-google-map-url').value;
                    const transportRadio = document.querySelector('input[name="transport"]:checked');
                    
                    if (!document.getElementById('swal-office-name-display').value) {
                        errors.push('「面接会場」を入力してください。');
                    }
                    if (!document.getElementById('swal-office-address').value) {
                        errors.push('「住所」を入力してください。');
                    }
                    if (!googleMapUrl) {
                        document.getElementById('error-google-map-url').style.display = 'block';
                        errors.push('「GoogleMapURL」を入力してください。');
                    } else if (!isValidUrl(googleMapUrl)) {
                        document.getElementById('error-google-map-url').style.display = 'block';
                        errors.push('「GoogleMapURL」は有効なURL形式で入力してください。');
                    }
                    if (!transportRadio) {
                        errors.push('「面接会場までの移動手段」を選択してください。');
                    }
                    
                    if (transportRadio && (transportRadio.value === '車' || transportRadio.value === '原付' || transportRadio.value === '自転車')) {
                        if (!document.getElementById('swal-parking-location').value) {
                            errors.push('「駐車場場所」を入力してください。');
                        }
                    }
                }
                
                if (isOnline) {
                    if (!document.getElementById('swal-online-details').value.trim()) {
                        errors.push('「オンライン面接詳細」を入力してください。');
                    }
                }
                
                if (!document.getElementById('swal-interviewer-name').value) {
                    errors.push('「当日面接担当者」を入力してください。');
                }
                if (!document.getElementById('swal-emergency-contact').value) {
                    errors.push('「緊急連絡先」を入力してください。');
                }
                if (!document.getElementById('swal-belongings').value) {
                    errors.push('「持ち物」を入力してください。');
                }
                if (!document.getElementById('swal-clothes').value) {
                    errors.push('「服装」を入力してください。');
                }
                if (!document.querySelector('input[name="notified"]:checked')) {
                    errors.push('「面接現場へ周知してもらえているか」を選択してください。');
                }

                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }
                
                const accompanyRadio = document.querySelector('input[name="accompany"]:checked');
                const notifiedRadio = document.querySelector('input[name="notified"]:checked');
                const settingCountRadio = document.querySelector('input[name="setting-count"]:checked');
                const transportRadio = document.querySelector('input[name="transport"]:checked');
                const createSeekerMsg = document.getElementById('swal-create-seeker-msg').checked;
                
                let interviewDateTime = document.getElementById('swal-interview-date').value;
                const formattedHour = hour.padStart(2, '0');
                const formattedMinute = minute.padStart(2, '0');
                interviewDateTime += ` ${formattedHour}:${formattedMinute}`;
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    office: document.getElementById('swal-office-select').value,
                    settingCount: settingCountRadio ? settingCountRadio.value : '',
                    settingLTDisplay: settingLTDisplay,
                    実施形態: formatRadio ? formatRadio.value : '',
                    interviewDateTime: interviewDateTime,
                    interviewDate: document.getElementById('swal-interview-date').value,
                    interviewTime: `${formattedHour}:${formattedMinute}`,
                    accompany: accompanyRadio ? accompanyRadio.value : '',
                    面接会場: isOffline ? document.getElementById('swal-office-name-display').value : '',
                    officeAddress: isOffline ? document.getElementById('swal-office-address').value : '',
                    googleMapUrl: isOffline ? document.getElementById('swal-google-map-url').value : '',
                    transport: (isOffline && transportRadio) ? transportRadio.value : '',
                    parkingLocation: isOffline ? document.getElementById('swal-parking-location').value : '',
                    onlineDetails: isOnline ? document.getElementById('swal-online-details').value : '',
                    面接担当者: document.getElementById('swal-interviewer-name').value,
                    緊急連絡先: document.getElementById('swal-emergency-contact').value,
                    持ち物: document.getElementById('swal-belongings').value,
                    服装: document.getElementById('swal-clothes').value,
                    notified: notifiedRadio ? notifiedRadio.value : '',
                    createSeekerMsg: createSeekerMsg,
                    salesRepLastName: salesRepLastName
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const messageBody = createSettingReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        
        debugLog('設定報告: Chatwork送信完了');

        const todayForSetting = new Date().toISOString().split('T')[0];
        debugLog('設定報告: 面接設定日に今日の日付を設定', { todayForSetting, rowIndex });

        if (rowIndex !== -1) {
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.TABLE] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.INTERVIEW_SETTING_DATE]) {
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.INTERVIEW_SETTING_DATE].value = todayForSetting;
                    kintone.app.record.set(currentRecord);
                    debugLog(`設定報告: テーブル行${rowIndex}の面接設定日に${todayForSetting}を設定(編集画面)`);
                }
            } else {
                try {
                    const latestTableData = await getLatestTableData(record.$id.value);
                    if (latestTableData[rowIndex] &&
                        latestTableData[rowIndex].value[FIELD_CODES.INTERVIEW_SETTING_DATE]) {
                        latestTableData[rowIndex].value[FIELD_CODES.INTERVIEW_SETTING_DATE].value = todayForSetting;
                        
                        const updateData = {
                            app: kintone.app.getId(),
                            id: record.$id.value,
                            record: {
                                [FIELD_CODES.TABLE]: { value: latestTableData }
                            }
                        };
                        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                        debugLog(`設定報告: テーブル行${rowIndex}の面接設定日に${todayForSetting}を設定(詳細画面)`);
                    }
                } catch (error) {
                    console.error('面接設定日の更新エラー:', error);
                }
            }
        }
        
        if (rowIndex !== -1) {
            const rowId = getRowIdFromTable(record, rowIndex);
            if (rowId) {
                const app116Data = {
                    実施日: result.value.interviewDate,
                    同行有無: result.value.accompany,
                    面接会場: result.value.面接会場,
                    住所: result.value.officeAddress,
                    GoogleMapURL: result.value.googleMapUrl,
                    面接会場までの移動手段: result.value.transport,
                    駐車場場所: result.value.parkingLocation,
                    面接担当者: result.value.面接担当者,
                    緊急連絡先: result.value.緊急連絡先,
                    持ち物: result.value.持ち物,
                    服装: result.value.服装,
                    実施形態: result.value.実施形態,
                    面接設定日: todayForSetting
                };
                
                await updateApp116Record(rowId, 'setting', app116Data);
                
                await saveGeneratedRowIdToRecord(record, rowIndex, rowId);
            }
        }
        
        if (rowIndex !== -1) {
            await updateTableCheckbox(record, rowIndex, FIELD_CODES.SETTING_FMT_SENT, '済');
        }
        
        safeSetStatusAndDate(record, '設定');
        
        if (!kintone.app.record.get()) {
            try {
                const today = new Date().toISOString().split('T')[0];
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.STATUS]: { value: '設定' }
                    }
                };
                
                if (!record[FIELD_CODES.SETTING_DATE].value) {
                    updateData.record[FIELD_CODES.SETTING_DATE] = { value: today };
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('設定報告: 現状ステータスを「設定」に変更(詳細画面)');
            } catch (error) {
                console.error('現状ステータス更新エラー:', error);
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
        
        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return true;
    }

    function createSettingReportMessage(data, record) {
        let interviewDateStr = '';
        let interviewDateForTemplate = '';
        if (data.interviewDateTime) {
            const parts = data.interviewDateTime.split(' ');
            if (parts[0]) {
                const date = new Date(parts[0]);
                const dayOfWeek = getDayOfWeek(parts[0]);
                interviewDateStr = `${date.getMonth() + 1}月${date.getDate()}日(${dayOfWeek})`;
                interviewDateForTemplate = interviewDateStr;
                if (parts[1]) {
                    interviewDateStr += ` ${parts[1]}`;
                    interviewDateForTemplate += ` ${parts[1]}～`;
                }
            }
        }
        
        const salesRepLastName = data.salesRepLastName || getLoginUserLastName(record);
        
        let message = [
            '[toall]',
            `担当者:${salesRepLastName}`,
            '',
            `【設定報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            '',
            `⚫︎LT(本提案日〜当日):${data.settingLTDisplay}`,
            `⚫︎設定数:${data.settingCount}`,
            `⚫︎実施形態:${data.実施形態}`,
            `⚫︎実施日:${interviewDateStr}`,
            `⚫︎同行有無:${data.accompany}`
        ];
        
        if (data.実施形態 === '対面') {
            message.push(
                `⚫︎面接会場:${data.面接会場}`,
                `⚫︎住所:${data.officeAddress}`,
                `⚫︎GoogleMapURL:${data.googleMapUrl}`,
                `⚫︎面接会場までの移動手段:${data.transport}`
            );
            
            if (data.parkingLocation) {
                message.push(`⚫︎駐車場場所:${data.parkingLocation}`);
            }
        } else if (data.実施形態 === 'オンライン') {
            message.push(`⚫︎オンライン面接詳細:`);
            message.push(data.onlineDetails);
        }
        
        message.push(
            `⚫︎当日面接担当者(氏名):${data.面接担当者}`,
            `⚫︎緊急連絡先:${data.緊急連絡先}`,
            `⚫︎持ち物:${data.持ち物}`,
            `⚫︎服装:${data.服装}`
        );
        
        if (data.createSeekerMsg) {
            if (data.実施形態 === '対面') {
                const template = [
                    '',
                    '[code]',
                    `${data.name}様`,
                    '',
                    'お世話になっております。',
                    `前向き転職はたらぽ ${salesRepLastName}でございます。`,
                    `${data.office}の面接日程が確定しましたので、ご確認の上、問題ございませんでしたらお返事をいただければ幸いです。`,
                    '',
                    '【面接詳細】',
                    `事業所名：${data.office}`,
                    `住所：${data.officeAddress}`,
                    `マップURL：${data.googleMapUrl}`,
                    `日時：${interviewDateForTemplate}`,
                    `持ち物：${data.持ち物}`,
                    `服装：${data.服装}`,
                    `面接担当者：${data.面接担当者}`,
                    `緊急連絡先：${data.緊急連絡先}`,
                    '',
                    '以上、よろしくお願いいたします。',
                    'ご確認のお返事お待ちしております。',
                    '[/code]'
                ];
                message = message.concat(template);
            }
            
            if (data.実施形態 === 'オンライン') {
                const template = [
                    '',
                    '[code]',
                    `${data.name}様`,
                    '',
                    'お世話になっております。',
                    `前向き転職はたらぽ ${salesRepLastName}でございます。`,
                    `${data.office}の面接日程が確定しましたので、ご確認の上、問題ございませんでしたらお返事をいただければ幸いです。`,
                    '',
                    '【面接詳細】',
                    `事業所名：${data.office}`,
                    data.onlineDetails,
                    `持ち物：${data.持ち物}`,
                    `服装：${data.服装}`,
                    `面接担当者：${data.面接担当者}`,
                    `緊急連絡先：${data.緊急連絡先}`,
                    '',
                    '以上、よろしくお願いいたします。',
                    'ご確認のお返事お待ちしております。',
                    '[/code]'
                ];
                message = message.concat(template);
            }
        }
        
        return message.join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 実施報告
    // ==========================================

    async function showImplementationReportDialog(record, defaultCorporation = '', defaultOfficeName = '', rowIndex = -1, defaultContractUrl = '', isPreview = false) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);

        const isJobDatabase = await checkJobDatabaseFlag(record, rowIndex);
        debugLog('実施報告: 求人データベース経由フラグ', { isJobDatabase, rowIndex });

        let implementationLTDisplay = '';
        if (rowIndex !== -1 &&
            record[FIELD_CODES.TABLE] &&
            record[FIELD_CODES.TABLE].value[rowIndex]) {
            const row = record[FIELD_CODES.TABLE].value[rowIndex];
            const interviewSettingDate = row.value[FIELD_CODES.INTERVIEW_SETTING_DATE] ? row.value[FIELD_CODES.INTERVIEW_SETTING_DATE].value : '';
            const interviewDateTable = row.value[FIELD_CODES.INTERVIEW_DATE_TABLE] ? row.value[FIELD_CODES.INTERVIEW_DATE_TABLE].value : '';
            
            debugLog('実施報告LT計算:', { interviewSettingDate, interviewDateTable, rowIndex });
            
            const implLT = calculateDaysBetween(interviewSettingDate, interviewDateTable);
            if (implLT !== null && !isNaN(implLT)) {
                implementationLTDisplay = `${implLT}日`;
            } else {
                implementationLTDisplay = '面接設定日または面接日未設定のため計算不可';
            }
        } else {
            implementationLTDisplay = '行情報なしのため計算不可';
        }
        debugLog('実施報告LT:', { implementationLTDisplay });

        const dialogTitle = isPreview ? '実施報告（プレビュー）' : '実施報告';

        const contractUrlRequired = isJobDatabase ? '' : 'class="required"';
        const contractUrlNote = isJobDatabase
            ? '<div style="margin-top: 5px; padding: 6px 10px; background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; font-size: 0.85em; color: #856404;">※求人データベース経由のため、契約書URLは任意です</div>'
            : '';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">法人</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '法人を選択または入力', defaultCorporation)}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力', defaultOfficeName)}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎LT(面接設定日〜面接日):</label>
                        <div style="padding: 10px; background-color: #e8f5e9; border-radius: 4px; font-weight: bold; font-size: 1.1em;">
                            ${implementationLTDisplay}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label ${contractUrlRequired}>⚫︎契約書URL</label>
                        <input type="url" id="swal-contract-url" value="${defaultContractUrl}" placeholder="https://drive.google.com/file/d/...">
                        <div class="validation-error" id="error-contract-url">GoogleドライブのURLで入力してください（https://drive.google.com/file/d/[ID]/view?usp=sharingの形式）</div>
                        ${contractUrlNote}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎実施総数(予定も含む)</label>
                        <div class="swal-radio-group">
                            ${[1,2,3,4,5,6].map(num => `
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-implementation-count-${num}" name="implementation-count" value="${num}">
                                    <label for="swal-implementation-count-${num}">${num}</label>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎ヨミ</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-yomi-a" name="yomi" value="A">
                                <label for="swal-yomi-a">A</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-yomi-b" name="yomi" value="B">
                                <label for="swal-yomi-b">B</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-yomi-c" name="yomi" value="C">
                                <label for="swal-yomi-c">C</label>
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎意向</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-seeker-yes" name="seeker" value="意向あり">
                                <label for="swal-seeker-yes">意向あり</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-seeker-no" name="seeker" value="意向なし">
                                <label for="swal-seeker-no">意向なし</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-seeker-thinking" name="seeker" value="悩んでいる">
                                <label for="swal-seeker-thinking">悩んでいる</label>
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">※「内定もらったら入社したい」ですか?</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-offer-yes" name="offer" value="はい">
                                <label for="swal-offer-yes">はい</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-offer-no" name="offer" value="いいえ">
                                <label for="swal-offer-no">いいえ</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-offer-hesitate" name="offer" value="迷っている">
                                <label for="swal-offer-hesitate">迷っている</label>
                            </div>
                        </div>
                        <label class="required" style="margin-top: 8px;">└理由</label>
                        <textarea id="swal-offer-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-note">
                        ※以下は記入時に見れるようにラベル表示:いいところ、懸念点具体的なトークも含めてきく。ハード面(給与、距離、勤務時間)も含めて問題ないか?
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎今受けている会社での優先度</label>
                        <div class="swal-radio-group">
                            ${[1,2,3,4,5,6,7,8,9,10].map(num => `
                                <div class="swal-radio-item">
                                    <input type="radio" id="swal-priority-${num}" name="priority" value="${num}">
                                    <label for="swal-priority-${num}">${num}</label>
                                </div>
                            `).join('')}
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-priority-current" name="priority" value="現職">
                                <label for="swal-priority-current">現職</label>
                            </div>
                        </div>
                        <label class="required" style="margin-top: 8px;">└理由</label>
                        <textarea id="swal-priority-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎事業所</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-office-yes" name="office" value="意向あり">
                                <label for="swal-office-yes">意向あり</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-office-no" name="office" value="意向なし">
                                <label for="swal-office-no">意向なし</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-office-thinking" name="office" value="悩んでいる">
                                <label for="swal-office-thinking">悩んでいる</label>
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">※「内定」ですか?</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-pass-yes" name="pass" value="はい">
                                <label for="swal-pass-yes">はい</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-pass-no" name="pass" value="いいえ">
                                <label for="swal-pass-no">いいえ</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-pass-undecided" name="pass" value="未定">
                                <label for="swal-pass-undecided">未定</label>
                            </div>
                        </div>
                        <label class="required" style="margin-top: 8px;">└理由</label>
                        <textarea id="swal-pass-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label><strong>◾️面接内容</strong></label>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接官氏名</label>
                        <input type="text" id="swal-interviewer" placeholder="名前">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接官役職</label>
                        <input type="text" id="swal-interviewer-position" placeholder="役職">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接官人数</label>
                        <input type="number" id="swal-number" placeholder="人数" min="1">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接官の雰囲気</label>
                        <input type="text" id="swal-atmosphere">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接の流れ</label>
                        <textarea id="swal-flow" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎面接での質問事項</label>
                        <textarea id="swal-questions" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎合否LT</label>
                        <input type="number" id="swal-lt" placeholder="日数" min="0">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎給与</label>
                        <input type="text" id="swal-salary" placeholder="例: 300000 (○円で表示されます)">
                        <div style="margin-top: 5px; font-size: 0.9em; color: #666;">
                            入力例: <strong>300000</strong> → 表示: <strong id="swal-salary-display">¥0</strong>
                        </div>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupSuggestDropdown('swal-corporation', corporations);
                setupSuggestDropdown('swal-office-select', officeNames);
                
                setupNumericInput('swal-number');
                setupNumericInput('swal-lt');
                
                setupNumericInput('swal-salary', false, true);

                const salaryInput = document.getElementById('swal-salary');
                const salaryDisplay = document.getElementById('swal-salary-display');
                
                if (salaryInput && salaryDisplay) {
                    salaryInput.addEventListener('input', function() {
                        const rawValue = sanitizeNumericValue(this.value);
                        if (rawValue) {
                            salaryDisplay.textContent = `¥${Number(rawValue).toLocaleString()}`;
                        } else {
                            salaryDisplay.textContent = '¥0';
                        }
                    });

                    if (salaryInput.value) {
                        const rawValue = sanitizeNumericValue(salaryInput.value);
                        salaryDisplay.textContent = rawValue ? `¥${Number(rawValue).toLocaleString()}` : '¥0';
                    }
                }
            },
            preConfirm: () => {
                const errors = [];
                document.querySelectorAll('.validation-error').forEach(el => el.style.display = 'none');
                
                const contractUrl = document.getElementById('swal-contract-url').value;
                const salary = getNumericInputValue('swal-salary');
                
                const validationMapping = [
                    { id: 'swal-name', name: '求職者名', type: 'text' },
                    { id: 'swal-corporation', name: '法人', type: 'text' },
                    { id: 'swal-office-select', name: '事業所名', type: 'text' },
                    { id: 'swal-implementation-count', name: '実施総数', type: 'radio', radioName: 'implementation-count' },
                    { id: 'swal-yomi-a', name: 'ヨミ', type: 'radio', radioName: 'yomi' },
                    { id: 'swal-seeker-yes', name: '意向', type: 'radio', radioName: 'seeker' },
                    { id: 'swal-offer-yes', name: '「内定もらったら入社したい」ですか?', type: 'radio', radioName: 'offer' },
                    { id: 'swal-offer-reason', name: '└理由(入社意向)', type: 'text' },
                    { id: 'swal-priority-1', name: '今受けている会社での優先度', type: 'radio', radioName: 'priority' },
                    { id: 'swal-priority-reason', name: '└理由(優先度)', type: 'text' },
                    { id: 'swal-office-yes', name: '事業所', type: 'radio', radioName: 'office' },
                    { id: 'swal-pass-yes', name: '「内定」ですか?', type: 'radio', radioName: 'pass' },
                    { id: 'swal-pass-reason', name: '└理由(内定)', type: 'text' },
                    { id: 'swal-interviewer', name: '面接官氏名', type: 'text' },
                    { id: 'swal-interviewer-position', name: '面接官役職', type: 'text' },
                    { id: 'swal-number', name: '面接官人数', type: 'text' },
                    { id: 'swal-atmosphere', name: '面接官の雰囲気', type: 'text' },
                    { id: 'swal-flow', name: '面接の流れ', type: 'text' },
                    { id: 'swal-questions', name: '面接での質問事項', type: 'text' },
                    { id: 'swal-lt', name: '合否LT', type: 'text' },
                    { id: 'swal-salary', name: '給与', type: 'text' }
                ];

                validationMapping.forEach(item => {
                    if (item.type === 'text') {
                        if (!document.getElementById(item.id).value) {
                            errors.push(`「${item.name}」を入力してください。`);
                        }
                    } else if (item.type === 'radio') {
                        if (!document.querySelector(`input[name="${item.radioName}"]:checked`)) {
                            errors.push(`「${item.name}」を選択してください。`);
                        }
                    }
                });

                if (isJobDatabase) {
                    if (contractUrl && contractUrl.trim() !== '') {
                        if (!isValidGoogleDriveUrl(contractUrl)) {
                            document.getElementById('error-contract-url').style.display = 'block';
                            errors.push('「契約書URL」はGoogleドライブのURLで入力してください。(https://drive.google.com/file/d/...の形式)');
                        }
                    }
                } else {
                    if (!contractUrl) {
                        document.getElementById('error-contract-url').style.display = 'block';
                        errors.push('「契約書URL」を入力してください。');
                    } else if (!isValidGoogleDriveUrl(contractUrl)) {
                        document.getElementById('error-contract-url').style.display = 'block';
                        errors.push('「契約書URL」はGoogleドライブのURLで入力してください。(https://drive.google.com/file/d/...の形式)');
                    }
                }

                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }

                const yomiRadio = document.querySelector('input[name="yomi"]:checked');
                const seekerRadio = document.querySelector('input[name="seeker"]:checked');
                const offerRadio = document.querySelector('input[name="offer"]:checked');
                const priorityRadio = document.querySelector('input[name="priority"]:checked');
                const officeRadio = document.querySelector('input[name="office"]:checked');
                const passRadio = document.querySelector('input[name="pass"]:checked');
                const implementationCountRadio = document.querySelector('input[name="implementation-count"]:checked');
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    office: document.getElementById('swal-office-select').value,
                    contractUrl: contractUrl,
                    isJobDatabase: isJobDatabase,
                    implementationCount: implementationCountRadio ? implementationCountRadio.value : '',
                    implementationLTDisplay: implementationLTDisplay,
                    ヨミ: yomiRadio ? yomiRadio.value : '',
                    意向: seekerRadio ? seekerRadio.value : '',
                    入社意向: offerRadio ? offerRadio.value : '',
                    理由_入社意向: document.getElementById('swal-offer-reason').value,
                    今受けている会社での優先度: priorityRadio ? priorityRadio.value : '',
                    理由_優先度: document.getElementById('swal-priority-reason').value,
                    事業所: officeRadio ? officeRadio.value : '',
                    内定: passRadio ? passRadio.value : '',
                    理由_内定: document.getElementById('swal-pass-reason').value,
                    面接官氏名: document.getElementById('swal-interviewer').value,
                    面接官役職: document.getElementById('swal-interviewer-position').value,
                    面接官人数: document.getElementById('swal-number').value,
                    面接官の雰囲気: document.getElementById('swal-atmosphere').value,
                    面接の流れ: document.getElementById('swal-flow').value,
                    面接での質問事項: document.getElementById('swal-questions').value,
                    合否LT: document.getElementById('swal-lt').value,
                    給与: salary
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const messageBody = createImplementationReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        
        debugLog('実施報告: Chatwork送信完了');
        
        if (rowIndex !== -1) {
            const rowId = getRowIdFromTable(record, rowIndex);
            if (rowId) {
                const app116Data = {
                    ヨミ: result.value.ヨミ,
                    意向: result.value.意向,
                    入社意向: result.value.入社意向,
                    理由_入社意向: result.value.理由_入社意向,
                    今受けている会社での優先度: result.value.今受けている会社での優先度,
                    理由_優先度: result.value.理由_優先度,
                    事業所: result.value.事業所,
                    内定: result.value.内定,
                    理由_内定: result.value.理由_内定,
                    面接官氏名: result.value.面接官氏名,
                    面接官役職: result.value.面接官役職,
                    面接官人数: result.value.面接官人数,
                    面接官の雰囲気: result.value.面接官の雰囲気,
                    面接の流れ: result.value.面接の流れ,
                    面接での質問事項: result.value.面接での質問事項,
                    合否LT: result.value.合否LT,
                    給与: result.value.給与
                };
                
                await updateApp116Record(rowId, 'implementation', app116Data);
                
                await saveGeneratedRowIdToRecord(record, rowIndex, rowId);
            }
        }
        
        if (rowIndex !== -1) {
            if (!kintone.app.record.get()) {
                try {
                    const latestTableData = await getLatestTableData(record.$id.value);
                    let tableModified = false;
                    
                    if (result.value.contractUrl && result.value.contractUrl.trim() !== '') {
                        if (latestTableData[rowIndex] && 
                            latestTableData[rowIndex].value[FIELD_CODES.CONTRACT_URL]) {
                            latestTableData[rowIndex].value[FIELD_CODES.CONTRACT_URL].value = result.value.contractUrl;
                            tableModified = true;
                            debugLog(`テーブル行${rowIndex}の契約書URLを設定: ${result.value.contractUrl}`);
                        }
                    }
                    
                    if (latestTableData[rowIndex] && 
                        latestTableData[rowIndex].value[FIELD_CODES.IMPLEMENTATION_FMT_SENT]) {
                        latestTableData[rowIndex].value[FIELD_CODES.IMPLEMENTATION_FMT_SENT].value = ['済'];
                        tableModified = true;
                        debugLog(`テーブル行${rowIndex}の実施FMT送信を「済」に設定`);
                    }
                    
                    if (tableModified) {
                        const updateData = {
                            app: kintone.app.getId(),
                            id: record.$id.value,
                            record: {
                                [FIELD_CODES.TABLE]: { value: latestTableData }
                            }
                        };
                        
                        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                        debugLog('テーブルの一括更新完了(詳細画面: 契約書URL + 実施FMT送信)');
                    }
                } catch (error) {
                    console.error('テーブル一括更新エラー:', error);
                }
            } else {
                const currentRecord = kintone.app.record.get();
                
                if (result.value.contractUrl && result.value.contractUrl.trim() !== '' &&
                    currentRecord.record[FIELD_CODES.TABLE] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.CONTRACT_URL]) {
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.CONTRACT_URL].value = result.value.contractUrl;
                    debugLog(`テーブル行${rowIndex}の契約書URLを更新(編集画面)`);
                }
                
                if (currentRecord.record[FIELD_CODES.TABLE] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex] &&
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.IMPLEMENTATION_FMT_SENT]) {
                    currentRecord.record[FIELD_CODES.TABLE].value[rowIndex].value[FIELD_CODES.IMPLEMENTATION_FMT_SENT].value = ['済'];
                    debugLog(`テーブル行${rowIndex}の実施FMT送信を「済」に設定(編集画面)`);
                }
                
                kintone.app.record.set(currentRecord);
                debugLog('テーブルの一括更新完了(編集画面: 契約書URL + 実施FMT送信)');
            }
        }
        
        safeSetStatusAndDate(record, '面接');
        
        if (!kintone.app.record.get()) {
            try {
                const today = new Date().toISOString().split('T')[0];
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.STATUS]: { value: '面接' }
                    }
                };
                
                if (!record[FIELD_CODES.INTERVIEW_DATE].value) {
                    updateData.record[FIELD_CODES.INTERVIEW_DATE] = { value: today };
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('実施報告: 現状ステータスを「面接」に変更(詳細画面)');
            } catch (error) {
                console.error('現状ステータス更新エラー:', error);
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
        
        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return true;
    }

    function createImplementationReportMessage(data, record) {
        const formattedSalary = data.給与 ? `¥${Number(data.給与).toLocaleString()}` : '';

        let contractUrlDisplay = '';
        if (data.isJobDatabase && (!data.contractUrl || data.contractUrl.trim() === '')) {
            contractUrlDisplay = '求人データベース経由';
        } else {
            contractUrlDisplay = data.contractUrl || '';
        }
        
        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【実施報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            `⚫︎契約書URL:${contractUrlDisplay}`,
            '',
            `⚫︎LT(面接設定日〜面接日):${data.implementationLTDisplay}`,
            `⚫︎実施総数(予定も含む):${data.implementationCount}`,
            `⚫︎ヨミ:${data.ヨミ}`,
            '',
            `⚫︎意向:${data.意向}`,
            `　※「内定もらったら入社したい」ですか?:${data.入社意向}`,
            `　　└理由:${formatMultilineText(data.理由_入社意向)}`,
            '',
            `⚫︎今受けている会社での優先度:${data.今受けている会社での優先度}`,
            `　　└理由:${formatMultilineText(data.理由_優先度)}`,
            '',
            `⚫︎事業所:${data.事業所}`,
            `　※「内定」ですか?:${data.内定}`,
            `　└理由:${formatMultilineText(data.理由_内定)}`,
            '',
            `◾️面接内容`,
            `⚫︎面接官:${data.面接官氏名} (${data.面接官役職})`,
            `⚫︎人数:${data.面接官人数}人`,
            `⚫︎面接官の雰囲気:${data.面接官の雰囲気}`,
            `⚫︎面接の流れ:${formatMultilineText(data.面接の流れ)}`,
            `⚫︎面接での質問事項:${formatMultilineText(data.面接での質問事項)}`,
            `⚫︎合否LTは?:${data.合否LT}日`,
            `⚫︎給与:${formattedSalary}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: CFシート入力依頼
    // ==========================================

    async function showCFRequestDialog(record, isPreview = false) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        const wage = record[FIELD_CODES.WAGE] ? record[FIELD_CODES.WAGE].value : '';
        const expectedAmount = record[FIELD_CODES.EXPECTED_AMOUNT] ? record[FIELD_CODES.EXPECTED_AMOUNT].value : '';
        
        const cleanedWage = wage.replace(/[^\d]/g, '');
        const cleanedExpectedAmount = expectedAmount.replace(/[^\d]/g, '');
        
        const today = new Date();
        const currentYearMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
        
        let expectedPaymentDateValue = '';
        if (record[FIELD_CODES.EXPECTED_PAYMENT_DATE] && record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value) {
            expectedPaymentDateValue = record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value;
        }
        
        let entryDateValue = '';
        let entryDateFormatted = '';
        if (record[FIELD_CODES.ENTRY_DATE] && record[FIELD_CODES.ENTRY_DATE].value) {
            entryDateValue = record[FIELD_CODES.ENTRY_DATE].value;
            const date = new Date(entryDateValue);
            entryDateFormatted = `${date.getMonth() + 1}月${date.getDate()}日`;
        }
        
        let paymentDeadline = '';
        let contractUrlFromOffice = '';
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value.length > 0) {
            let officeRN = '';
            for (const row of record[FIELD_CODES.TABLE].value) {
                const contractStatus = row.value[FIELD_CODES.CONTRACT_STATUS];
                if (contractStatus && contractStatus.value && 
                    Array.isArray(contractStatus.value) && 
                    contractStatus.value.includes('✓')) {
                    if (row.value['事業所RN'] && row.value['事業所RN'].value) {
                        officeRN = row.value['事業所RN'].value;
                        break;
                    }
                }
            }
            
            if (!officeRN && record[FIELD_CODES.TABLE].value[0].value['事業所RN']) {
                officeRN = record[FIELD_CODES.TABLE].value[0].value['事業所RN'].value;
            }
            
            debugLog('取得した事業所RN:', officeRN);
            
            if (officeRN) {
                try {
                    const query = `$id = "${officeRN}"`;
                    const params = {
                        app: APP_IDS.OFFICE,
                        query: query,
                        fields: ['入金期限', '契約書_URL']
                    };
                    
                    const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
                    debugLog('事業所マスタ検索結果:', resp);
                    
                    if (resp.records && resp.records.length > 0) {
                        if (resp.records[0]['入金期限']) {
                            paymentDeadline = resp.records[0]['入金期限'].value || '';
                            debugLog('取得した入金期限:', paymentDeadline);
                        }
                        if (resp.records[0]['契約書_URL']) {
                            contractUrlFromOffice = resp.records[0]['契約書_URL'].value || '';
                            debugLog('取得した契約書URL:', contractUrlFromOffice);
                        }
                    }
                } catch (error) {
                    console.error('入金期限の取得エラー:', error);
                }
            }
        }

        const dialogTitle = isPreview ? 'CFシート入力依頼（プレビュー）' : 'CFシート入力依頼';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">⚫︎求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎法人</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '法人を選択または入力')}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎日付情報</label>
                        <div style="display: flex; gap: 15px; padding: 10px; background-color: #f9f9f9; border-radius: 4px;">
                            <div style="flex: 1;">
                                <div style="font-weight: bold; margin-bottom: 5px; font-size: 0.9em;">入金期限</div>
                                <div style="padding: 8px; background-color: white; border: 1px solid #e3e3e3; border-radius: 4px;">
                                    ${paymentDeadline || '未設定'}
                                </div>
                            </div>
                            <div style="flex: 1;">
                                <div style="font-weight: bold; margin-bottom: 5px; font-size: 0.9em;">入職日</div>
                                <input type="date" id="swal-entry-date" value="${entryDateValue}" 
                                    style="width: 100%; padding: 8px; background-color: white; border: 1px solid #e3e3e3; border-radius: 4px; box-sizing: border-box;">
                            </div>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎着金日</label>
                        <input type="date" id="swal-payment-date" value="" min="${currentYearMonth}-01"
                            style="width: 100%; padding: 8px; border: 1px solid #e3e3e3; border-radius: 4px; box-sizing: border-box;">
                        <div style="font-size: 0.85em; color: #888; margin-top: 3px;">※入力した日付が着金予定日に反映されます</div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎労働時間区分</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-work-hours-over" name="work-hours" value="32時間以上">
                                <label for="swal-work-hours-over">32時間以上</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-work-hours-under" name="work-hours" value="32時間以内">
                                <label for="swal-work-hours-under">32時間以内</label>
                            </div>
                        </div>
                    </div>
                    <div id="annual-salary-section" style="display: none;">
                        <div class="swal-input-group">
                            <label class="required">⚫︎想定年収</label>
                            <input type="text" id="swal-wage" value="${cleanedWage}" placeholder="半角数字で入力">
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎紹介Fee(%)</label>
                        <input type="text" id="swal-fee" placeholder="数値のみ入力(%は自動付加)">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎紹介料(税込)</label>
                        <input type="text" id="swal-expected-amount" value="${cleanedExpectedAmount}" placeholder="半角数字で入力">
                        <div id="auto-calc-note" class="auto-calc-display" style="display: none;">
                            自動計算: <span id="auto-calc-value">-</span>
                        </div>
                    </div>
                    <div class="swal-note" id="under32-note" style="display: none;">
                        ※32時間以内の場合、一律紹介料となり年収からの計算は不要です。紹介料を直接入力してください。
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupSuggestDropdown('swal-corporation', corporations);
                
                setupSuggestDropdown('swal-office-select', officeNames, function() {
                    const selectedOffice = this.value;
                    const corporationInput = document.getElementById('swal-corporation');
                    
                    if (selectedOffice && record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
                        const tableData = record[FIELD_CODES.TABLE].value;
                        const matchedRow = tableData.find(row => 
                            row.value[FIELD_CODES.OFFICE_NAME] && 
                            row.value[FIELD_CODES.OFFICE_NAME].value === selectedOffice
                        );
                        
                        if (matchedRow && matchedRow.value[FIELD_CODES.CORPORATION]) {
                            corporationInput.value = matchedRow.value[FIELD_CODES.CORPORATION].value || '';
                            debugLog('事業所名選択により法人名を自動設定:', corporationInput.value);
                        } else {
                            corporationInput.value = '';
                        }
                    }
                });
                
                setupNumericInput('swal-wage', false, true);
                setupNumericInput('swal-fee', true);
                setupNumericInput('swal-expected-amount', false, true);
                
                const workHoursRadios = document.querySelectorAll('input[name="work-hours"]');
                const annualSalarySection = document.getElementById('annual-salary-section');
                const under32Note = document.getElementById('under32-note');
                
                workHoursRadios.forEach(radio => {
                    radio.addEventListener('change', function() {
                        if (this.value === '32時間以上') {
                            annualSalarySection.style.display = 'block';
                            under32Note.style.display = 'none';
                            recalculate();
                        } else {
                            annualSalarySection.style.display = 'none';
                            under32Note.style.display = 'block';
                            document.getElementById('auto-calc-note').style.display = 'none';
                        }
                    });
                });
                
                function recalculate() {
                    const workHoursRadio = document.querySelector('input[name="work-hours"]:checked');
                    if (!workHoursRadio || workHoursRadio.value !== '32時間以上') return;
                    
                    const feeStr = getNumericInputValue('swal-fee', true);
                    const wageStr = getNumericInputValue('swal-wage');
                    const fee = parseFloat(feeStr);
                    const wageVal = parseInt(wageStr, 10);
                    
                    if (!isNaN(fee) && !isNaN(wageVal) && fee > 0 && wageVal > 0) {
                        const calculated = Math.round(wageVal * (fee / 100) * 1.1);
                        document.getElementById('swal-expected-amount').value = calculated.toString();
                        document.getElementById('auto-calc-note').style.display = 'block';
                        document.getElementById('auto-calc-value').textContent = `¥${calculated.toLocaleString()}(税込)`;
                    } else {
                        document.getElementById('auto-calc-note').style.display = 'none';
                    }
                }
                
                const feeInput = document.getElementById('swal-fee');
                const wageInput = document.getElementById('swal-wage');
                
                if (feeInput) {
                    feeInput.addEventListener('input', recalculate);
                }
                if (wageInput) {
                    wageInput.addEventListener('input', recalculate);
                }
            },
            preConfirm: () => {
                const name = document.getElementById('swal-name').value;
                const corporation = document.getElementById('swal-corporation').value;
                const office = document.getElementById('swal-office-select').value;
                const fee = getNumericInputValue('swal-fee', true);
                const expectedAmountVal = getNumericInputValue('swal-expected-amount');
                const paymentDateVal = document.getElementById('swal-payment-date').value;
                const workHoursRadio = document.querySelector('input[name="work-hours"]:checked');
                const entryDateVal = document.getElementById('swal-entry-date').value;
                const isOver32 = workHoursRadio && workHoursRadio.value === '32時間以上';
                const wageVal = isOver32 ? getNumericInputValue('swal-wage') : '';

                const errors = [];
                if (!name) errors.push('「求職者名」は必須です。');
                if (!corporation) errors.push('「法人」は必須です。');
                if (!office) errors.push('「事業所名」は必須です。');
                if (!paymentDateVal) errors.push('「着金日」は必須です。');
                if (!workHoursRadio) errors.push('「労働時間区分」を選択してください。');
                
                if (isOver32) {
                    if (!wageVal) {
                        errors.push('「想定年収」は必須です。');
                    } else if (!/^\d+$/.test(wageVal)) {
                        errors.push('「想定年収」には半角数字のみ入力してください。');
                    }
                }
                
                if (!fee) {
                    errors.push('「紹介Fee」は必須です。');
                } else if (!/^\d+(\.\d+)?$/.test(fee)) {
                    errors.push('「紹介Fee」には数値のみ入力してください。');
                }
                if (!expectedAmountVal) {
                    errors.push('「紹介料」は必須です。');
                } else if (!/^\d+$/.test(expectedAmountVal)) {
                    errors.push('「紹介料」には半角数字のみ入力してください。');
                }
                
                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }

                let paymentDateFormatted = '';
                if (paymentDateVal) {
                    const date = new Date(paymentDateVal);
                    paymentDateFormatted = `${date.getMonth() + 1}月${date.getDate()}日`;
                }

                let entryDateFormattedLocal = '';
                if (entryDateVal) {
                    const date = new Date(entryDateVal);
                    entryDateFormattedLocal = `${date.getMonth() + 1}月${date.getDate()}日`;
                }

                return {
                    name: name,
                    corporation: corporation,
                    office: office,
                    想定: wageVal || '',
                    月収_年収: isOver32 ? '年収' : '一律紹介料',
                    労働時間区分: workHoursRadio ? workHoursRadio.value : '',
                    紹介Fee: fee,
                    紹介料: expectedAmountVal,
                    着金日: paymentDateVal,
                    着金日_formatted: paymentDateFormatted,
                    paymentDeadline: paymentDeadline,
                    entryDate: entryDateFormattedLocal,
                    entryDateValue: entryDateVal,
                    calculatedAmount: expectedAmountVal,
                    contractUrl: contractUrlFromOffice
                };
            }
        });
        
        if (!result.isConfirmed) {
            return undefined;
        }
        
        const messageBody = createCFRequestMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return result.value;
        }

        await sendToChatwork(messageBody);
        
        debugLog('CFシート入力依頼: Chatwork送信完了');
        
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
            for (let i = 0; i < record[FIELD_CODES.TABLE].value.length; i++) {
                const contractStatus = record[FIELD_CODES.TABLE].value[i].value[FIELD_CODES.CONTRACT_STATUS];
                if (contractStatus && contractStatus.value && 
                    Array.isArray(contractStatus.value) && 
                    contractStatus.value.includes('✓')) {
                    
                    const rowId = getRowIdFromTable(record, i);
                    if (rowId) {
                        const app116Data = {
                            紹介Fee: result.value.紹介Fee,
                            紹介料: result.value.紹介料,
                            月収_年収: result.value.月収_年収,
                            想定: result.value.想定,
                            着金日: result.value.着金日,
                            労働時間区分: result.value.労働時間区分
                        };
                        
                        await updateApp116Record(rowId, 'cf', app116Data);
                        
                        await saveGeneratedRowIdToRecord(record, i, rowId);
                    }
                    break;
                }
            }
        }
        
        debugLog('CFシート: フィールドの更新処理を開始します');
        
        if (kintone.app.record.get()) {
            const currentRecord = kintone.app.record.get();
            
            if (result.value.着金日) {
                currentRecord.record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value = result.value.着金日;
                debugLog(`着金予定日を更新: ${result.value.着金日}`);
            }
            
            if (result.value.entryDateValue && result.value.entryDateValue !== entryDateValue) {
                currentRecord.record[FIELD_CODES.ENTRY_DATE].value = result.value.entryDateValue;
                debugLog(`入職日を更新: ${result.value.entryDateValue}`);
            }
            
            if (result.value.想定 && currentRecord.record[FIELD_CODES.ANNUAL_SALARY] !== undefined) {
                currentRecord.record[FIELD_CODES.ANNUAL_SALARY].value = result.value.想定;
                debugLog(`想定年収を書き戻し: ${result.value.想定}`);
            }
            
            if (result.value.紹介Fee && currentRecord.record[FIELD_CODES.FEE_PERCENTAGE] !== undefined) {
                currentRecord.record[FIELD_CODES.FEE_PERCENTAGE].value = result.value.紹介Fee + '%';
                debugLog(`手数料割合等を書き戻し: ${result.value.紹介Fee}%`);
            }
            
            if (result.value.紹介料 && currentRecord.record[FIELD_CODES.EXPECTED_AMOUNT] !== undefined) {
                currentRecord.record[FIELD_CODES.EXPECTED_AMOUNT].value = result.value.紹介料;
                debugLog(`想定金額を書き戻し: ${result.value.紹介料}`);
            }
            
            kintone.app.record.set(currentRecord);
            debugLog('CFシート: フィールド更新完了(編集画面)');
        } else {
            try {
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {}
                };
                
                if (result.value.着金日) {
                    updateData.record[FIELD_CODES.EXPECTED_PAYMENT_DATE] = { value: result.value.着金日 };
                    debugLog(`着金予定日を更新: ${result.value.着金日}`);
                }
                
                if (result.value.entryDateValue && result.value.entryDateValue !== entryDateValue) {
                    updateData.record[FIELD_CODES.ENTRY_DATE] = { value: result.value.entryDateValue };
                    debugLog(`入職日を更新: ${result.value.entryDateValue}`);
                }
                
                if (result.value.想定) {
                    updateData.record[FIELD_CODES.ANNUAL_SALARY] = { value: result.value.想定 };
                    debugLog(`想定年収を書き戻し: ${result.value.想定}`);
                }
                
                if (result.value.紹介Fee) {
                    updateData.record[FIELD_CODES.FEE_PERCENTAGE] = { value: result.value.紹介Fee + '%' };
                    debugLog(`手数料割合等を書き戻し: ${result.value.紹介Fee}%`);
                }
                
                if (result.value.紹介料) {
                    updateData.record[FIELD_CODES.EXPECTED_AMOUNT] = { value: result.value.紹介料 };
                    debugLog(`想定金額を書き戻し: ${result.value.紹介料}`);
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('CFシート: フィールド更新完了(詳細画面)');
            } catch (error) {
                console.error('フィールドの更新エラー:', error);
                await Swal.fire('警告', 'フィールドの更新に失敗しました。', 'warning');
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
        
        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return result.value;
    }

    function createCFRequestMessage(data, record) {
        const formattedExpectedAmount = data.紹介料 ? `¥${Number(data.紹介料).toLocaleString()}` : '';
        
        let wageDisplay = '';
        if (data.労働時間区分 === '32時間以上' && data.想定) {
            wageDisplay = `¥${Number(data.想定).toLocaleString()}`;
        } else {
            wageDisplay = '一律紹介料(32時間以内)';
        }

        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【CFシート入力依頼】`,
            `求職者名:${data.name}`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            `⚫︎契約書URL:${data.contractUrl || '未設定'}`,
            '',
            `⚫︎入金期限:${data.paymentDeadline || '未設定'} / 着金日:${data.着金日_formatted || '未設定'} / 入職日:${data.entryDate || '未設定'}`,
            `⚫︎労働時間区分:${data.労働時間区分}`,
            `⚫︎想定年収:${wageDisplay}`,
            `⚫︎紹介Fee:${data.紹介Fee}%`,
            `⚫︎紹介料:${formattedExpectedAmount}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 成約報告
    // ==========================================

    async function showContractReportDialog(record, prefilledAmount = '', isPreview = false) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        
        const meetingDate = record[FIELD_CODES.MEETING_DATE] ? record[FIELD_CODES.MEETING_DATE].value : '';
        const todayStr = new Date().toISOString().split('T')[0];
        const contractLTDays = calculateDaysBetween(meetingDate, todayStr);
        let contractLTDisplay = '';
        if (contractLTDays !== null && !isNaN(contractLTDays)) {
            contractLTDisplay = `${contractLTDays}日`;
        } else {
            contractLTDisplay = '面談日未設定のため計算不可';
        }
        
        const defaultAmount = prefilledAmount || '';

        const existingHireDate = record[FIELD_CODES.HIRE_DATE] ? record[FIELD_CODES.HIRE_DATE].value : '';

        const dialogTitle = isPreview ? '成約報告（プレビュー）' : '成約報告';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">法人</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '法人を選択または入力')}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎LT(面談日〜成約日)</label>
                        <div style="padding: 10px; background-color: #e8f5e9; border-radius: 4px; font-weight: bold; font-size: 1.1em;">
                            ${contractLTDisplay}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎採用日付</label>
                        <input type="date" id="swal-hire-date" value="${existingHireDate}">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎成約金額(税込)</label>
                        <input type="text" id="swal-amount" value="${defaultAmount}" placeholder="半角数字で入力">
                        <div style="margin-top: 5px; font-size: 0.9em; color: #666;">
                            表示: <strong id="swal-amount-display">${defaultAmount ? '¥' + Number(defaultAmount).toLocaleString() : '¥0'}</strong>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎入社日</label>
                        <input type="date" id="swal-join-date">
                    </div>
                    <div class="swal-input-group">
                        <label><strong>--プロセスの中で--</strong></label>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎良かった点</label>
                        <textarea id="swal-good-points" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎改善点</label>
                        <textarea id="swal-improvements" rows="3"></textarea>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupSuggestDropdown('swal-corporation', corporations);
                setupSuggestDropdown('swal-office-select', officeNames);
                
                setupNumericInput('swal-amount', false, true);
                
                const amountInput = document.getElementById('swal-amount');
                const amountDisplay = document.getElementById('swal-amount-display');
                if (amountInput && amountDisplay) {
                    amountInput.addEventListener('input', function() {
                        if (this.value) {
                            amountDisplay.textContent = `¥${Number(this.value).toLocaleString()}`;
                        } else {
                            amountDisplay.textContent = '¥0';
                        }
                    });
                }
            },
            preConfirm: () => {
                const name = document.getElementById('swal-name').value;
                const corporation = document.getElementById('swal-corporation').value;
                const office = document.getElementById('swal-office-select').value;
                const hireDate = document.getElementById('swal-hire-date').value;
                const amount = getNumericInputValue('swal-amount');
                const joinDate = document.getElementById('swal-join-date').value;
                const goodPoints = document.getElementById('swal-good-points').value;
                const improvements = document.getElementById('swal-improvements').value;
                
                const errors = [];
                if (!name) errors.push('「求職者名」は必須です。');
                if (!corporation) errors.push('「法人」は必須です。');
                if (!office) errors.push('「事業所名」は必須です。');
                if (!hireDate) errors.push('「採用日付」は必須です。');
                if (!amount) {
                    errors.push('「成約金額」は必須です。');
                } else if (!/^\d+$/.test(amount)) {
                    errors.push('「成約金額」には半角数字のみ入力してください。');
                }
                if (!joinDate) errors.push('「入社日」は必須です。');
                if (!goodPoints) errors.push('「良かった点」は必須です。');
                if (!improvements) errors.push('「改善点」は必須です。');

                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }

                let hireDateFormatted = '';
                if (hireDate) {
                    const date = new Date(hireDate);
                    hireDateFormatted = `${date.getMonth() + 1}月${date.getDate()}日`;
                }

                let joinDateFormatted = '';
                if (joinDate) {
                    const date = new Date(joinDate);
                    joinDateFormatted = `${date.getMonth() + 1}月${date.getDate()}日`;
                }
                
                return {
                    name: name,
                    corporation: corporation,
                    office: office,
                    採用日付: hireDate,
                    採用日付_formatted: hireDateFormatted,
                    成約金額: amount,
                    入社日: joinDate,
                    入社日_formatted: joinDateFormatted,
                    良かった点: goodPoints,
                    改善点: improvements,
                    リードタイム: contractLTDays,
                    リードタイム_display: contractLTDisplay
                };
            }
        });
        
        if (!result.isConfirmed) {
            return undefined;
        }
        
        const messageBody = createContractReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        
        debugLog('成約報告: Chatwork送信完了');
        
        let contractRowId = '';
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
            for (let i = 0; i < record[FIELD_CODES.TABLE].value.length; i++) {
                const contractStatus = record[FIELD_CODES.TABLE].value[i].value[FIELD_CODES.CONTRACT_STATUS];
                if (contractStatus && contractStatus.value && 
                    Array.isArray(contractStatus.value) && 
                    contractStatus.value.includes('✓')) {
                    
                    const rowId = getRowIdFromTable(record, i);
                    if (rowId) {
                        const app116Data = {
                            成約金額: result.value.成約金額,
                            入社日: result.value.入社日,
                            良かった点: result.value.良かった点,
                            改善点: result.value.改善点,
                            リードタイム: result.value.リードタイム,
                            採用日付: result.value.採用日付
                        };
                        
                        await updateApp116Record(rowId, 'contract', app116Data);
                        
                        await saveGeneratedRowIdToRecord(record, i, rowId);
                        contractRowId = rowId;
                    }
                    break;
                }
            }
        }
        
        if (kintone.app.record.get()) {
            const currentRecord = kintone.app.record.get();
            if (currentRecord.record[FIELD_CODES.CONFIRMED_AMOUNT]) {
                currentRecord.record[FIELD_CODES.CONFIRMED_AMOUNT].value = result.value.成約金額;
                debugLog('確定金額に成約金額を反映(編集画面)');
            }
            if (currentRecord.record[FIELD_CODES.HIRE_DATE] !== undefined) {
                currentRecord.record[FIELD_CODES.HIRE_DATE].value = result.value.採用日付;
                debugLog('採用日付をレコードに反映(編集画面):', result.value.採用日付);
            }
            if (result.value.入社日 && currentRecord.record[FIELD_CODES.ENTRY_DATE] !== undefined) {
                currentRecord.record[FIELD_CODES.ENTRY_DATE].value = result.value.入社日;
                debugLog('入職日に入社日を反映(編集画面):', result.value.入社日);
            }
            if (currentRecord.record[FIELD_CODES.CONTRACT_DESTINATION] !== undefined) {
                const contractDest = result.value.corporation + '／' + result.value.office;
                currentRecord.record[FIELD_CODES.CONTRACT_DESTINATION].value = contractDest;
                debugLog('成約先を反映(編集画面):', contractDest);
            }
            kintone.app.record.set(currentRecord);
        }
        
        safeSetStatusAndDate(record, '成約');
        
        if (!kintone.app.record.get()) {
            try {
                const today = new Date().toISOString().split('T')[0];
                const contractDest = result.value.corporation + '／' + result.value.office;
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.STATUS]: { value: '成約' },
                        [FIELD_CODES.CONFIRMED_AMOUNT]: { value: result.value.成約金額 },
                        [FIELD_CODES.HIRE_DATE]: { value: result.value.採用日付 },
                        [FIELD_CODES.ENTRY_DATE]: { value: result.value.入社日 },
                        [FIELD_CODES.CONTRACT_DESTINATION]: { value: contractDest }
                    }
                };
                
                if (!record[FIELD_CODES.CONTRACT_DATE].value) {
                    updateData.record[FIELD_CODES.CONTRACT_DATE] = { value: today };
                    debugLog(`成約報告: 成約日に今日の日付(${today})を設定`);
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('成約報告: 現状ステータス・成約先・入職日を更新(詳細画面)');
            } catch (error) {
                console.error('現状ステータス更新エラー:', error);
                await Swal.fire('警告', 'ステータスの更新に失敗しました。', 'warning');
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');

        // [v4.10.0 変更] APP59遷移を保留(編集画面)または即時実行(詳細画面)
        await scheduleApp59ExistingOrNew(record, contractRowId, '成約報告');

        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return true;
    }

    function createContractReportMessage(data, record) {
        const formattedAmount = data.成約金額 ? `¥${Number(data.成約金額).toLocaleString()}` : '';
        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【成約報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            '',
            `⚫︎LT(面談日〜成約日):${data.リードタイム_display}`,
            `⚫︎採用日付:${data.採用日付_formatted}`,
            `⚫︎成約金額:${formattedAmount}`,
            `⚫︎入社日:${data.入社日_formatted}`,
            `--プロセスの中で--`,
            `⚫︎良かった点:${formatMultilineText(data.良かった点)}`,
            `⚫︎改善点:${formatMultilineText(data.改善点)}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 不採用報告
    // ==========================================

    async function showNotPassedReportDialog(record, defaultCorporation = '', defaultOfficeName = '', rowIndex = -1, isPreview = false) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        
        debugLog('不採用報告ダイアログ表示開始', { defaultCorporation, defaultOfficeName, rowIndex });

        const dialogTitle = isPreview ? '不採用報告（プレビュー）' : '不採用報告';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">法人</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '法人を選択または入力', defaultCorporation)}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力', defaultOfficeName)}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎お見送りフェーズ</label>
                        <select id="swal-rejection-phase" style="width: 100%; padding: 8px; border: 1px solid #e3e3e3; border-radius: 4px;">
                            <option value="">選択してください</option>
                            <option value="書類選考">書類選考</option>
                            <option value="1次">1次</option>
                            <option value="最終">最終</option>
                        </select>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎不採用理由</label>
                        <textarea id="swal-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎NA</label>
                        <textarea id="swal-na" rows="3"></textarea>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupSuggestDropdown('swal-corporation', corporations);
                setupSuggestDropdown('swal-office-select', officeNames, function() {
                    const selectedOffice = this.value;
                    const corporationInput = document.getElementById('swal-corporation');
                    
                    if (selectedOffice && record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
                        const tableData = record[FIELD_CODES.TABLE].value;
                        const matchedRow = tableData.find(row => 
                            row.value[FIELD_CODES.OFFICE_NAME] && 
                            row.value[FIELD_CODES.OFFICE_NAME].value === selectedOffice
                        );
                        
                        if (matchedRow && matchedRow.value[FIELD_CODES.CORPORATION]) {
                            corporationInput.value = matchedRow.value[FIELD_CODES.CORPORATION].value || '';
                            debugLog('事業所名選択により法人名を自動設定:', corporationInput.value);
                        } else {
                            corporationInput.value = '';
                        }
                    }
                });
            },
            preConfirm: () => {
                const errors = [];
                if (!document.getElementById('swal-name').value) {
                    errors.push('「求職者名」を入力してください。');
                }
                if (!document.getElementById('swal-corporation').value) {
                    errors.push('「法人」を入力してください。');
                }
                if (!document.getElementById('swal-office-select').value) {
                    errors.push('「事業所名」を入力してください。');
                }
                if (!document.getElementById('swal-rejection-phase').value) {
                    errors.push('「お見送りフェーズ」を選択してください。');
                }
                if (!document.getElementById('swal-reason').value) {
                    errors.push('「不採用理由」を入力してください。');
                }
                if (!document.getElementById('swal-na').value) {
                    errors.push('「NA」を入力してください。');
                }
                
                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    office: document.getElementById('swal-office-select').value,
                    お見送りフェーズ: document.getElementById('swal-rejection-phase').value,
                    不採用理由: document.getElementById('swal-reason').value,
                    NA: document.getElementById('swal-na').value
                };
            }
        });
        
        if (!result.isConfirmed) {
            debugLog('不採用報告ダイアログがキャンセルされました');
            return;
        }
        
        debugLog('不採用報告ダイアログが完了しました');
        
        const messageBody = createNotPassedReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        
        debugLog('不採用報告: Chatwork送信完了');
        
        if (result.value.NA) {
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.NA_CONTENT] !== undefined) {
                    currentRecord.record[FIELD_CODES.NA_CONTENT].value = result.value.NA;
                    kintone.app.record.set(currentRecord);
                    debugLog('不採用報告: NA内容フィールドに値をコピー(編集画面)');
                }
            } else {
                try {
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                        app: kintone.app.getId(),
                        id: record.$id.value,
                        record: {
                            [FIELD_CODES.NA_CONTENT]: { value: result.value.NA }
                        }
                    });
                    debugLog('不採用報告: NA内容フィールドに値をコピー(詳細画面)');
                } catch (error) {
                    console.error('NA内容の更新エラー:', error);
                }
            }
        }
        
        let rejectionRowId = '';
        if (rowIndex !== -1) {
            const rowId = getRowIdFromTable(record, rowIndex);
            if (rowId) {
                const app116Data = {
                    不採用理由: result.value.不採用理由,
                    お見送りフェーズ: result.value.お見送りフェーズ,
                    NA: result.value.NA
                };
                
                await updateApp116Record(rowId, 'rejection', app116Data);
                
                await saveGeneratedRowIdToRecord(record, rowIndex, rowId);
                rejectionRowId = rowId;
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');

        // [v4.10.0 変更] APP59遷移を保留(編集画面)または即時実行(詳細画面)
        await scheduleApp59AfterReport(record, rejectionRowId, '不採用報告');

        return true;
    }

    function createNotPassedReportMessage(data, record) {
        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【不採用報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            '',
            `⚫︎お見送りフェーズ:${data.お見送りフェーズ}`,
            `⚫︎不採用理由:${formatMultilineText(data.不採用理由)}`,
            `⚫︎NA:${formatMultilineText(data.NA)}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 採用報告
    // ==========================================

    async function showHiringReportDialog(record, defaultCorporation = '', defaultOfficeName = '', rowIndex = -1, isPreview = false) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);

        debugLog('採用報告ダイアログ表示開始', { defaultCorporation, defaultOfficeName, rowIndex });

        const dialogTitle = isPreview ? '採用報告（プレビュー）' : '採用報告';
        const existingHireDate = record[FIELD_CODES.HIRE_DATE] && record[FIELD_CODES.HIRE_DATE].value
            ? record[FIELD_CODES.HIRE_DATE].value
            : '';

        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">法人</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '法人を選択または入力', defaultCorporation)}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力', defaultOfficeName)}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎採用日付</label>
                        <input type="date" id="swal-hire-date" value="${existingHireDate}">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎採用理由</label>
                        <textarea id="swal-hire-reason" rows="4"></textarea>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#27ae60',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupSuggestDropdown('swal-corporation', corporations);
                setupSuggestDropdown('swal-office-select', officeNames, function() {
                    const selectedOffice = this.value;
                    const corporationInput = document.getElementById('swal-corporation');

                    if (selectedOffice && record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
                        const tableData = record[FIELD_CODES.TABLE].value;
                        const matchedRow = tableData.find(row =>
                            row.value[FIELD_CODES.OFFICE_NAME] &&
                            row.value[FIELD_CODES.OFFICE_NAME].value === selectedOffice
                        );

                        if (matchedRow && matchedRow.value[FIELD_CODES.CORPORATION]) {
                            corporationInput.value = matchedRow.value[FIELD_CODES.CORPORATION].value || '';
                        } else {
                            corporationInput.value = '';
                        }
                    }
                });
            },
            preConfirm: () => {
                const errors = [];
                if (!document.getElementById('swal-name').value) {
                    errors.push('「求職者名」を入力してください。');
                }
                if (!document.getElementById('swal-corporation').value) {
                    errors.push('「法人」を入力してください。');
                }
                if (!document.getElementById('swal-office-select').value) {
                    errors.push('「事業所名」を入力してください。');
                }
                if (!document.getElementById('swal-hire-date').value) {
                    errors.push('「採用日付」を入力してください。');
                }
                if (!document.getElementById('swal-hire-reason').value) {
                    errors.push('「採用理由」を入力してください。');
                }

                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }

                const hireDate = document.getElementById('swal-hire-date').value;
                let hireDateFormatted = '';
                if (hireDate) {
                    const d = new Date(hireDate);
                    hireDateFormatted = `${d.getMonth() + 1}月${d.getDate()}日`;
                }

                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    office: document.getElementById('swal-office-select').value,
                    採用日付: hireDate,
                    採用日付_formatted: hireDateFormatted,
                    採用理由: document.getElementById('swal-hire-reason').value
                };
            }
        });

        if (!result.isConfirmed) {
            debugLog('採用報告ダイアログがキャンセルされました');
            return undefined;
        }

        debugLog('採用報告ダイアログが完了しました');

        const messageBody = createHiringReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        debugLog('採用報告: Chatwork送信完了');

        let hiringRowId = '';
        if (rowIndex !== -1) {
            const rowId = getRowIdFromTable(record, rowIndex);
            if (rowId) {
                const app116Data = {
                    採用日付: result.value.採用日付,
                    採用理由: result.value.採用理由
                };
                await updateApp116Record(rowId, 'hiring', app116Data);
                await saveGeneratedRowIdToRecord(record, rowIndex, rowId);
                hiringRowId = rowId;
            }
        }

        try {
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.HIRE_DATE] !== undefined) {
                    currentRecord.record[FIELD_CODES.HIRE_DATE].value = result.value.採用日付;
                    kintone.app.record.set(currentRecord);
                    debugLog('採用報告: 採用日付を本体レコードに反映(編集画面)');
                }
            } else {
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.HIRE_DATE]: { value: result.value.採用日付 }
                    }
                });
                debugLog('採用報告: 採用日付を本体レコードに反映(詳細画面)');
            }
        } catch (error) {
            console.error('採用日付反映エラー:', error);
        }

        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');

        // [v4.10.0 変更] APP59遷移を保留(編集画面)または即時実行(詳細画面)
        await scheduleApp59AfterReport(record, hiringRowId, '採用報告');

        return true;
    }

    function createHiringReportMessage(data, record) {
        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【採用報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            '',
            `⚫︎採用日付:${data.採用日付_formatted}`,
            `⚫︎採用理由:${formatMultilineText(data.採用理由)}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 失注報告
    // ==========================================

    async function showLostSaleReportDialog(record, isPreview = false) {
        const dialogTitle = isPreview ? '失注報告（プレビュー）' : '失注報告';

        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎失注理由</label>
                        <select id="swal-lost-reason-select" style="width: 100%; padding: 8px; border: 1px solid #e3e3e3; border-radius: 4px;">
                            <option value="">選択してください</option>
                            <option value="追加提案不可">追加提案不可</option>
                            <option value="自己応募で内定承諾">自己応募で内定承諾</option>
                            <option value="フェードアウト">フェードアウト</option>
                            <option value="入社前キャンセル">入社前キャンセル</option>
                        </select>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎失注理由(自由記述)</label>
                        <textarea id="swal-lost-reason-detail" rows="3" placeholder="追加の詳細があれば記入"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎改善案(次回同じ失敗をしないため)</label>
                        <textarea id="swal-improvement" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎NA</label>
                        <textarea id="swal-na" rows="3"></textarea>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            preConfirm: () => {
                const errors = [];
                if (!document.getElementById('swal-name').value) {
                    errors.push('「求職者名」を入力してください。');
                }
                if (!document.getElementById('swal-lost-reason-select').value) {
                    errors.push('「失注理由」を選択してください。');
                }
                if (!document.getElementById('swal-improvement').value) {
                    errors.push('「改善案」を入力してください。');
                }
                if (!document.getElementById('swal-na').value) {
                    errors.push('「NA」を入力してください。');
                }
                
                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }
                
                return {
                    name: document.getElementById('swal-name').value,
                    失注理由: document.getElementById('swal-lost-reason-select').value,
                    失注理由_自由記述: document.getElementById('swal-lost-reason-detail').value,
                    改善案: document.getElementById('swal-improvement').value,
                    NA: document.getElementById('swal-na').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const messageBody = createLostSaleReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);

        if (result.value.NA) {
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.NA_CONTENT] !== undefined) {
                    currentRecord.record[FIELD_CODES.NA_CONTENT].value = result.value.NA;
                    kintone.app.record.set(currentRecord);
                    debugLog('失注報告: NA内容フィールドに値をコピー(編集画面)');
                }
            } else {
                try {
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                        app: kintone.app.getId(),
                        id: record.$id.value,
                        record: {
                            [FIELD_CODES.NA_CONTENT]: { value: result.value.NA }
                        }
                    });
                    debugLog('失注報告: NA内容フィールドに値をコピー(詳細画面)');
                } catch (error) {
                    console.error('NA内容の更新エラー:', error);
                }
            }
        }
        
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
            for (let i = 0; i < record[FIELD_CODES.TABLE].value.length; i++) {
                const rowId = getRowIdFromTable(record, i);
                if (rowId) {
                    const app116Data = {
                        失注理由: result.value.失注理由,
                        失注理由_自由記述: result.value.失注理由_自由記述,
                        改善案: result.value.改善案,
                        NA: result.value.NA
                    };
                    
                    await updateApp116Record(rowId, 'lost_sale', app116Data);
                    
                    await saveGeneratedRowIdToRecord(record, i, rowId);
                    break;
                }
            }
        }
        
        await updateNonTableCheckbox(record, FIELD_CODES.REJECTION_FMT_SENT, '済');
        
        if (!kintone.app.record.get()) {
            try {
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {
                        [FIELD_CODES.REJECTION_FMT_SENT]: { value: ['済'] }
                    }
                };
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('失注FMT送信チェック: チェック完了(詳細画面)');
            } catch (error) {
                console.error('失注FMT送信チェックエラー:', error);
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
        
        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return true;
    }

    function createLostSaleReportMessage(data, record) {
        let reasonText = data.失注理由;
        if (data.失注理由_自由記述) {
            reasonText += `\n${data.失注理由_自由記述}`;
        }
        
        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【失注報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `⚫︎失注理由:${formatMultilineText(reasonText)}`,
            `⚫︎改善案(次回同じ失敗をしないため):${formatMultilineText(data.改善案)}`,
            `⚫︎NA:${formatMultilineText(data.NA)}`
        ].join('\n');
    }

    // ==========================================
    // ダイアログ表示関数: 返金報告
    // ==========================================

    async function showRefundReportDialog(record, isPreview = false) {
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        const confirmedAmount = record[FIELD_CODES.CONFIRMED_AMOUNT] ? parseFloat(record[FIELD_CODES.CONFIRMED_AMOUNT].value) || 0 : 0;

        const existingRefundPercentage = record[FIELD_CODES.REFUND_PERCENTAGE] ? record[FIELD_CODES.REFUND_PERCENTAGE].value : '';
        const existingRefundPercentageOther = record[FIELD_CODES.REFUND_PERCENTAGE_OTHER] ? record[FIELD_CODES.REFUND_PERCENTAGE_OTHER].value : '';
        const existingRefundAmountManual = record[FIELD_CODES.REFUND_AMOUNT_MANUAL] ? record[FIELD_CODES.REFUND_AMOUNT_MANUAL].value : '';
        const existingEntryDate = record[FIELD_CODES.ENTRY_DATE] ? record[FIELD_CODES.ENTRY_DATE].value : '';
        const existingElapsedDays = record[FIELD_CODES.ELAPSED_DAYS] ? record[FIELD_CODES.ELAPSED_DAYS].value : '';

        debugLog('返金報告: 既存データ取得', {
            existingRefundPercentage,
            existingRefundPercentageOther,
            existingRefundAmountManual,
            existingEntryDate,
            existingElapsedDays
        });

        let entryDateFormatted = '';
        if (existingEntryDate) {
            const date = new Date(existingEntryDate);
            entryDateFormatted = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
        }

        let tenurePeriodDisplay = '';
        if (existingElapsedDays !== '' && existingElapsedDays !== null && existingElapsedDays !== undefined) {
            const totalDays = parseInt(existingElapsedDays, 10);
            if (!isNaN(totalDays)) {
                const months = Math.floor(totalDays / 30);
                const days = totalDays % 30;
                tenurePeriodDisplay = `${months}ヶ月${days}日間`;
            } else {
                tenurePeriodDisplay = '計算不可';
            }
        } else {
            tenurePeriodDisplay = '未算出';
        }

        const refundPercentageOptions = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', 'その他', '定額'];

        let defaultRefundAmount = '';
        if (existingRefundPercentage === '定額' && existingRefundAmountManual) {
            defaultRefundAmount = String(existingRefundAmountManual).replace(/[^\d]/g, '');
        } else if (existingRefundPercentage && existingRefundPercentage !== 'その他' && existingRefundPercentage !== '定額') {
            const pct = parseInt(existingRefundPercentage, 10);
            if (!isNaN(pct) && confirmedAmount > 0) {
                defaultRefundAmount = String(Math.round(confirmedAmount * pct / 100));
            }
        } else if (existingRefundPercentage === 'その他' && existingRefundPercentageOther) {
            const pct = parseFloat(existingRefundPercentageOther);
            if (!isNaN(pct) && confirmedAmount > 0) {
                defaultRefundAmount = String(Math.round(confirmedAmount * pct / 100));
            }
        }

        const dialogTitle = isPreview ? '返金報告（プレビュー）' : '返金報告';
        
        const result = await Swal.fire({
            title: dialogTitle,
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label class="required">求職者名</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">法人</label>
                        <input type="text" id="swal-corporation" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">事業所名</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力')}
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎返金金額</label>
                        <input type="text" id="swal-refund-amount" value="${defaultRefundAmount}" placeholder="半角数字で入力">
                        <div class="swal-note" style="margin-top: 5px; font-size: 0.85em;">
                            確定金額: ¥${confirmedAmount.toLocaleString()}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎返金率</label>
                        <select id="swal-refund-percentage" style="width: 100%; padding: 8px; border: 1px solid #e3e3e3; border-radius: 4px;">
                            <option value="">選択してください</option>
                            ${refundPercentageOptions.map(opt => `
                                <option value="${opt}" ${existingRefundPercentage === opt ? 'selected' : ''}>${opt}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div id="refund-percentage-other-field" class="conditional-field ${existingRefundPercentage === 'その他' ? 'active' : ''}">
                        <div class="swal-input-group">
                            <label class="required">⚫︎返金割合(その他: %)</label>
                            <input type="text" id="swal-refund-percentage-other" value="${existingRefundPercentageOther}" placeholder="例: 25">
                        </div>
                    </div>
                    <div id="refund-amount-manual-field" class="conditional-field ${existingRefundPercentage === '定額' ? 'active' : ''}">
                        <div class="swal-input-group">
                            <label class="required">⚫︎返金金額(定額)</label>
                            <input type="text" id="swal-refund-amount-manual" value="${String(existingRefundAmountManual).replace(/[^\d]/g, '')}" placeholder="半角数字で入力">
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎入職日</label>
                        <div style="padding: 10px; background-color: #f5f5f5; border-radius: 4px; font-weight: bold;">
                            ${entryDateFormatted || '未設定'}
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎退職日</label>
                        <input type="date" id="swal-retirement-date">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎在籍期間</label>
                        <div id="swal-tenure-display" style="padding: 10px; background-color: #e8f5e9; border-radius: 4px; font-weight: bold; font-size: 1.1em;">
                            ${tenurePeriodDisplay}
                        </div>
                        <div style="font-size: 0.85em; color: #888; margin-top: 3px;">※経過日数フィールドの値から自動算出。退職日入力後に再計算されます。</div>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎返金発生日</label>
                        <input type="date" id="swal-refund-occurrence-date">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎返金支払期日</label>
                        <input type="date" id="swal-refund-payment-date">
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎返金理由</label>
                        <textarea id="swal-refund-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎対策</label>
                        <textarea id="swal-countermeasure" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label class="required">⚫︎NA</label>
                        <textarea id="swal-na" rows="3"></textarea>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                setupSuggestDropdown('swal-office-select', officeNames, function() {
                    const selectedOffice = this.value;
                    const corporationInput = document.getElementById('swal-corporation');
                    
                    if (selectedOffice && record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
                        const tableData = record[FIELD_CODES.TABLE].value;
                        const matchedRow = tableData.find(row => 
                            row.value[FIELD_CODES.OFFICE_NAME] && 
                            row.value[FIELD_CODES.OFFICE_NAME].value === selectedOffice
                        );
                        
                        if (matchedRow && matchedRow.value[FIELD_CODES.CORPORATION]) {
                            corporationInput.value = matchedRow.value[FIELD_CODES.CORPORATION].value || '';
                        } else {
                            corporationInput.value = '';
                        }
                    }
                });
                
                setupNumericInput('swal-refund-amount', false, true);
                setupNumericInput('swal-refund-percentage-other', true);
                setupNumericInput('swal-refund-amount-manual', false, true);

                const refundPercentageSelect = document.getElementById('swal-refund-percentage');
                const otherField = document.getElementById('refund-percentage-other-field');
                const manualField = document.getElementById('refund-amount-manual-field');
                const refundAmountInput = document.getElementById('swal-refund-amount');

                function recalcRefundAmount() {
                    const selectedVal = refundPercentageSelect.value;
                    
                    if (selectedVal === 'その他') {
                        otherField.classList.add('active');
                        manualField.classList.remove('active');
                        const otherPct = parseFloat(document.getElementById('swal-refund-percentage-other').value);
                        if (!isNaN(otherPct) && confirmedAmount > 0) {
                            refundAmountInput.value = String(Math.round(confirmedAmount * otherPct / 100));
                        }
                    } else if (selectedVal === '定額') {
                        otherField.classList.remove('active');
                        manualField.classList.add('active');
                        const manualVal = getNumericInputValue('swal-refund-amount-manual');
                        if (manualVal) {
                            refundAmountInput.value = manualVal;
                        }
                    } else if (selectedVal) {
                        otherField.classList.remove('active');
                        manualField.classList.remove('active');
                        const pct = parseInt(selectedVal, 10);
                        if (!isNaN(pct) && confirmedAmount > 0) {
                            refundAmountInput.value = String(Math.round(confirmedAmount * pct / 100));
                        }
                    } else {
                        otherField.classList.remove('active');
                        manualField.classList.remove('active');
                    }
                }

                refundPercentageSelect.addEventListener('change', recalcRefundAmount);

                const otherInput = document.getElementById('swal-refund-percentage-other');
                otherInput.addEventListener('input', function() {
                    const otherPct = parseFloat(this.value);
                    if (!isNaN(otherPct) && confirmedAmount > 0) {
                        refundAmountInput.value = String(Math.round(confirmedAmount * otherPct / 100));
                    }
                });

                const manualInput = document.getElementById('swal-refund-amount-manual');
                manualInput.addEventListener('input', function() {
                    if (refundPercentageSelect.value === '定額' && this.value) {
                        refundAmountInput.value = this.value;
                    }
                });

                const retirementDateInput = document.getElementById('swal-retirement-date');
                retirementDateInput.addEventListener('change', function() {
                    const retirementDate = this.value;
                    const tenureDisplay = document.getElementById('swal-tenure-display');
                    
                    if (retirementDate && existingEntryDate) {
                        const entry = new Date(existingEntryDate);
                        const retirement = new Date(retirementDate);
                        entry.setHours(0, 0, 0, 0);
                        retirement.setHours(0, 0, 0, 0);
                        const diffTime = retirement - entry;
                        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                        
                        if (diffDays >= 0) {
                            const months = Math.floor(diffDays / 30);
                            const days = diffDays % 30;
                            tenureDisplay.textContent = `${months}ヶ月${days}日間`;
                        } else {
                            tenureDisplay.textContent = '日付が不正です';
                        }
                    } else if (!existingEntryDate) {
                        tenureDisplay.textContent = '入職日未設定のため計算不可';
                    }
                });
            },
            preConfirm: () => {
                const errors = [];
                const refundAmount = getNumericInputValue('swal-refund-amount');
                const refundPercentage = document.getElementById('swal-refund-percentage').value;
                
                if (!document.getElementById('swal-name').value) {
                    errors.push('「求職者名」を入力してください。');
                }
                if (!document.getElementById('swal-corporation').value) {
                    errors.push('「法人」を入力してください。');
                }
                if (!document.getElementById('swal-office-select').value) {
                    errors.push('「事業所名」を入力してください。');
                }
                if (!refundAmount) {
                    errors.push('「返金金額」を入力してください。');
                } else if (!/^\d+$/.test(refundAmount)) {
                    errors.push('「返金金額」には半角数字のみ入力してください。');
                }
                if (!refundPercentage) {
                    errors.push('「返金率」を選択してください。');
                }
                if (refundPercentage === 'その他') {
                    const otherVal = document.getElementById('swal-refund-percentage-other').value;
                    if (!otherVal) {
                        errors.push('「返金割合(その他)」を入力してください。');
                    }
                }
                if (refundPercentage === '定額') {
                    const manualVal = getNumericInputValue('swal-refund-amount-manual');
                    if (!manualVal) {
                        errors.push('「返金金額(定額)」を入力してください。');
                    } else if (!/^\d+$/.test(manualVal)) {
                        errors.push('「返金金額(定額)」には半角数字のみ入力してください。');
                    }
                }
                if (!document.getElementById('swal-retirement-date').value) {
                    errors.push('「退職日」を入力してください。');
                }
                if (!document.getElementById('swal-refund-occurrence-date').value) {
                    errors.push('「返金発生日」を入力してください。');
                }
                if (!document.getElementById('swal-refund-payment-date').value) {
                    errors.push('「返金支払期日」を入力してください。');
                }
                if (!document.getElementById('swal-refund-reason').value) {
                    errors.push('「返金理由」を入力してください。');
                }
                if (!document.getElementById('swal-countermeasure').value) {
                    errors.push('「対策」を入力してください。');
                }
                if (!document.getElementById('swal-na').value) {
                    errors.push('「NA」を入力してください。');
                }
                
                if (errors.length > 0) {
                    Swal.showValidationMessage(errors.join('<br>'));
                    return false;
                }

                const tenureDisplayText = document.getElementById('swal-tenure-display').textContent;
                
                let refundRateDisplay = refundPercentage;
                if (refundPercentage === 'その他') {
                    refundRateDisplay = document.getElementById('swal-refund-percentage-other').value + '%';
                } else if (refundPercentage === '定額') {
                    refundRateDisplay = '定額';
                }
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    office: document.getElementById('swal-office-select').value,
                    返金金額: refundAmount,
                    返金率: refundPercentage,
                    返金率_display: refundRateDisplay,
                    返金割合_その他: refundPercentage === 'その他' ? document.getElementById('swal-refund-percentage-other').value : '',
                    返金金額_手動: refundPercentage === '定額' ? getNumericInputValue('swal-refund-amount-manual') : '',
                    入職日_display: entryDateFormatted,
                    在籍期間_display: tenureDisplayText,
                    退職日: document.getElementById('swal-retirement-date').value,
                    返金発生日: document.getElementById('swal-refund-occurrence-date').value,
                    返金支払期日: document.getElementById('swal-refund-payment-date').value,
                    返金理由: document.getElementById('swal-refund-reason').value,
                    対策: document.getElementById('swal-countermeasure').value,
                    NA: document.getElementById('swal-na').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const messageBody = createRefundReportMessage(result.value, record);

        if (isPreview) {
            const confirmResult = await showMessageConfirmDialog(messageBody);
            if (confirmResult.send) {
                try {
                    await sendToChatwork(confirmResult.message);
                    await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
                } catch (error) {
                    handleError(error);
                }
            }
            return true;
        }

        await sendToChatwork(messageBody);
        
        debugLog('返金報告: Chatwork送信完了');

        if (result.value.NA) {
            if (kintone.app.record.get()) {
                const currentRecord = kintone.app.record.get();
                if (currentRecord.record[FIELD_CODES.NA_CONTENT] !== undefined) {
                    currentRecord.record[FIELD_CODES.NA_CONTENT].value = result.value.NA;
                    kintone.app.record.set(currentRecord);
                    debugLog('返金報告: NA内容フィールドに値をコピー(編集画面)');
                }
            } else {
                try {
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                        app: kintone.app.getId(),
                        id: record.$id.value,
                        record: {
                            [FIELD_CODES.NA_CONTENT]: { value: result.value.NA }
                        }
                    });
                    debugLog('返金報告: NA内容フィールドに値をコピー(詳細画面)');
                } catch (error) {
                    console.error('NA内容の更新エラー:', error);
                }
            }
        }
        
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
            for (let i = 0; i < record[FIELD_CODES.TABLE].value.length; i++) {
                const officeInTable = record[FIELD_CODES.TABLE].value[i].value[FIELD_CODES.OFFICE_NAME];
                if (officeInTable && officeInTable.value === result.value.office) {
                    const rowId = getRowIdFromTable(record, i);
                    if (rowId) {
                        const app116Data = {
                            返金金額: result.value.返金金額,
                            退職日: result.value.退職日,
                            返金発生日: result.value.返金発生日,
                            返金支払期日: result.value.返金支払期日,
                            返金理由: result.value.返金理由,
                            対策: result.value.対策
                        };
                        
                        await updateApp116Record(rowId, 'refund', app116Data);
                        
                        await saveGeneratedRowIdToRecord(record, i, rowId);
                    }
                    break;
                }
            }
        }
        
        await updateNonTableCheckbox(record, FIELD_CODES.REFUND_FMT_SENT, '済');
        
        if (kintone.app.record.get()) {
            const currentRecord = kintone.app.record.get();
            
            if (result.value.退職日) {
                currentRecord.record[FIELD_CODES.RETIREMENT_DATE].value = result.value.退職日;
            }
            if (result.value.返金発生日) {
                currentRecord.record[FIELD_CODES.REFUND_OCCURRENCE_DATE].value = result.value.返金発生日;
            }
            if (result.value.返金支払期日) {
                currentRecord.record[FIELD_CODES.REFUND_DATE].value = result.value.返金支払期日;
            }
            
            if (result.value.返金率 && currentRecord.record[FIELD_CODES.REFUND_PERCENTAGE] !== undefined) {
                currentRecord.record[FIELD_CODES.REFUND_PERCENTAGE].value = result.value.返金率;
                debugLog('返金報告: 返金割合をセット(編集画面):', result.value.返金率);
            }
            
            if (result.value.返金割合_その他 && currentRecord.record[FIELD_CODES.REFUND_PERCENTAGE_OTHER] !== undefined) {
                currentRecord.record[FIELD_CODES.REFUND_PERCENTAGE_OTHER].value = result.value.返金割合_その他;
                debugLog('返金報告: 返金割合_その他をセット(編集画面):', result.value.返金割合_その他);
            }
            
            if (result.value.返金金額_手動 && currentRecord.record[FIELD_CODES.REFUND_AMOUNT_MANUAL] !== undefined) {
                currentRecord.record[FIELD_CODES.REFUND_AMOUNT_MANUAL].value = result.value.返金金額_手動;
                debugLog('返金報告: 返金金額_手動をセット(編集画面):', result.value.返金金額_手動);
            }
            
            kintone.app.record.set(currentRecord);
            debugLog('返金報告: フィールドへの反映完了(編集画面)');
        } else {
            try {
                const updateData = {
                    app: kintone.app.getId(),
                    id: record.$id.value,
                    record: {}
                };
                
                if (result.value.退職日) {
                    updateData.record[FIELD_CODES.RETIREMENT_DATE] = { value: result.value.退職日 };
                }
                if (result.value.返金発生日) {
                    updateData.record[FIELD_CODES.REFUND_OCCURRENCE_DATE] = { value: result.value.返金発生日 };
                }
                if (result.value.返金支払期日) {
                    updateData.record[FIELD_CODES.REFUND_DATE] = { value: result.value.返金支払期日 };
                }
                
                if (result.value.返金率) {
                    updateData.record[FIELD_CODES.REFUND_PERCENTAGE] = { value: result.value.返金率 };
                }
                
                if (result.value.返金割合_その他) {
                    updateData.record[FIELD_CODES.REFUND_PERCENTAGE_OTHER] = { value: result.value.返金割合_その他 };
                }
                
                if (result.value.返金金額_手動) {
                    updateData.record[FIELD_CODES.REFUND_AMOUNT_MANUAL] = { value: result.value.返金金額_手動 };
                }
                
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                debugLog('返金報告: フィールドへの反映完了(詳細画面)');
            } catch (error) {
                console.error('フィールドの更新エラー:', error);
                await Swal.fire('警告', 'フィールドの更新に失敗しました。手動で入力してください。', 'warning');
            }
        }
        
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
        
        if (!kintone.app.record.get()) {
            setTimeout(() => {
                location.reload();
            }, 500);
        }
        
        return true;
    }

    function createRefundReportMessage(data, record) {
        const formattedAmount = data.返金金額 ? `¥${Number(data.返金金額).toLocaleString()}` : '';
        
        let retirementDateStr = '';
        let refundOccurrenceDateStr = '';
        let refundPaymentDateStr = '';
        
        if (data.退職日) {
            const date = new Date(data.退職日);
            retirementDateStr = `${date.getMonth() + 1}月${date.getDate()}日`;
        }
        if (data.返金発生日) {
            const date = new Date(data.返金発生日);
            refundOccurrenceDateStr = `${date.getMonth() + 1}月${date.getDate()}日`;
        }
        if (data.返金支払期日) {
            const date = new Date(data.返金支払期日);
            refundPaymentDateStr = `${date.getMonth() + 1}月${date.getDate()}日`;
        }
        
        return [
            '[toall]',
            `担当者:${getLoginUserName(record)}`,
            '',
            `【返金報告】`,
            `求職者名:${data.name}様`,
            `--------------------`,
            `法人名:${data.corporation}`,
            `└事業所名:${data.office}`,
            '',
            `⚫︎返金金額:${formattedAmount}`,
            `⚫︎返金率:${data.返金率_display}`,
            `⚫︎入職日:${data.入職日_display || '未設定'}`,
            `⚫︎退職日:${retirementDateStr}`,
            `⚫︎在籍期間:${data.在籍期間_display}`,
            `⚫︎返金発生日:${refundOccurrenceDateStr}`,
            `⚫︎返金支払期日:${refundPaymentDateStr}`,
            `⚫︎返金理由:${formatMultilineText(data.返金理由)}`,
            `⚫︎対策:${formatMultilineText(data.対策)}`,
            `⚫︎NA:${formatMultilineText(data.NA)}`
        ].join('\n');
    }

    // ==========================================
    // イベントハンドラー: チェックボックス変更
    // ==========================================

    kintone.events.on(['app.record.create.change.' + FIELD_CODES.CHECKBOX,
                       'app.record.edit.change.' + FIELD_CODES.CHECKBOX], function(event) {
        try {
            const record = event.record;
            const checkboxValue = record[FIELD_CODES.CHECKBOX].value;
            
            debugLog('チェックボックス変更イベント発火', { checkboxValue });
            
            if (checkboxValue && checkboxValue.includes('✔')) {
                const cancelValue = record['成約後キャンセル'].value;
                let isCancelAfterContract = false;
                
                if (Array.isArray(cancelValue)) {
                    isCancelAfterContract = cancelValue.length > 0;
                } else if (typeof cancelValue === 'string') {
                    isCancelAfterContract = cancelValue !== '';
                }
                
                debugLog('成約後キャンセル判定:', { cancelValue, isCancelAfterContract });
                
                if (isCancelAfterContract) {
                    debugLog('成約後キャンセルのため、失注報告ダイアログを表示します');
                    setTimeout(async () => {
                        try {
                            const result = await showLostSaleReportDialog(record);
                            
                            if (result) {
                                const today = new Date().toISOString().split('T')[0];
                                debugLog('成約後キャンセル: フィールド自動セット開始', { today });
                                
                                if (kintone.app.record.get()) {
                                    const currentRecord = kintone.app.record.get();
                                    currentRecord.record[FIELD_CODES.REFUND_PERCENTAGE].value = '100%';
                                    currentRecord.record[FIELD_CODES.RETIREMENT_DATE].value = today;
                                    currentRecord.record[FIELD_CODES.REFUND_DATE].value = today;
                                    currentRecord.record[FIELD_CODES.REFUND_OCCURRENCE_DATE].value = today;
                                    kintone.app.record.set(currentRecord);
                                    debugLog('成約後キャンセル: フィールド自動セット完了(編集画面)');
                                } else {
                                    try {
                                        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
                                            app: kintone.app.getId(),
                                            id: record.$id.value,
                                            record: {
                                                [FIELD_CODES.REFUND_PERCENTAGE]: { value: '100%' },
                                                [FIELD_CODES.RETIREMENT_DATE]: { value: today },
                                                [FIELD_CODES.REFUND_DATE]: { value: today },
                                                [FIELD_CODES.REFUND_OCCURRENCE_DATE]: { value: today }
                                            }
                                        });
                                        debugLog('成約後キャンセル: フィールド自動セット完了(詳細画面)');
                                        setTimeout(() => { location.reload(); }, 500);
                                    } catch (error) {
                                        console.error('成約後キャンセル: フィールド更新エラー:', error);
                                    }
                                }
                            }
                        } catch (error) {
                            console.error('失注報告ダイアログエラー:', error);
                        }
                    }, 100);
                } else {
                    setTimeout(() => {
                        showRefundReportDialog(record).catch(error => {
                            console.error('返金報告ダイアログエラー:', error);
                        });
                    }, 100);
                }
            }
            
            return event;
        } catch (error) {
            console.error('チェックボックス変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // イベントハンドラー: 掘り起こしor追い切りチェックボックス変更
    // ==========================================

    kintone.events.on(['app.record.create.change.' + FIELD_CODES.EXCAVATION_TYPE,
                       'app.record.edit.change.' + FIELD_CODES.EXCAVATION_TYPE], function(event) {
        try {
            const record = event.record;
            let currentValue = record[FIELD_CODES.EXCAVATION_TYPE].value;

            if (!Array.isArray(currentValue)) {
                currentValue = currentValue ? [currentValue] : [];
            }

            debugLog('掘り起こしor追い切り変更イベント発火', {
                previousValue: previousExcavationValue,
                currentValue: currentValue
            });

            if (currentValue.length > 1) {
                const newlyAdded = currentValue.filter(v => !previousExcavationValue.includes(v));

                if (newlyAdded.length > 0) {
                    record[FIELD_CODES.EXCAVATION_TYPE].value = newlyAdded;
                    debugLog('排他制御: 新しく追加された値のみ残す', { newlyAdded });
                } else {
                    record[FIELD_CODES.EXCAVATION_TYPE].value = [currentValue[currentValue.length - 1]];
                    debugLog('排他制御: 最後の要素を残す', { kept: currentValue[currentValue.length - 1] });
                }

                currentValue = record[FIELD_CODES.EXCAVATION_TYPE].value;
                if (!Array.isArray(currentValue)) {
                    currentValue = currentValue ? [currentValue] : [];
                }
            }

            const newlyAddedFinal = currentValue.filter(v => !previousExcavationValue.includes(v));
            const isNewlyExcavation = newlyAddedFinal.includes('掘り起こし');

            debugLog('失注報告表示判定', {
                newlyAddedFinal: newlyAddedFinal,
                isNewlyExcavation: isNewlyExcavation
            });

            if (isNewlyExcavation) {
                debugLog('「掘り起こし」が新たに選択されました - 現状ステータスを確認します');

                const currentStatus = record[FIELD_CODES.STATUS].value;
                debugLog('現状ステータス:', currentStatus);

                const allowedStatuses = [
                    '本提案',
                    '面接',
                    '実施',
                    '成約',
                    '合格',
                    '不合格・辞退'
                ];

                if (allowedStatuses.includes(currentStatus)) {
                    debugLog('対象ステータスのため、失注報告ダイアログを表示します');

                    setTimeout(() => {
                        showLostSaleReportDialog(record).catch(error => {
                            console.error('失注報告ダイアログエラー:', error);
                        });
                    }, 100);
                } else {
                    debugLog(`現状ステータスが「${currentStatus}」のため、失注報告をスキップします`);
                }
            } else {
                debugLog('「掘り起こし」が新たに選択されていないため、失注報告はスキップします');
            }

            previousExcavationValue = [...currentValue];
            debugLog('前回の値を更新', { previousExcavationValue });

            return event;
        } catch (error) {
            console.error('掘り起こしor追い切り変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // イベントハンドラー: テーブル内フィールド変更
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.INTERVIEW_DATE_TABLE], function(event) {
        const changes = event.changes;
        if (!changes || !changes.row) return event;
        
        const changedRow = changes.row;
        const interviewDate = changedRow.value[FIELD_CODES.INTERVIEW_DATE_TABLE];
        
        let rowIndex = -1;
        const tableData = event.record[FIELD_CODES.TABLE].value;
        
        for (let i = 0; i < tableData.length; i++) {
            if (tableData[i] === changedRow) {
                rowIndex = i;
                break;
            }
        }
        
        debugLog('特定された行番号:', rowIndex);
        
        if (!interviewDate || !interviewDate.value) {
            debugLog('面接日が空になりました - チェックボックスをクリアします');
            
            if (rowIndex !== -1) {
                if (changedRow.value[FIELD_CODES.SETTING_FMT_SENT]) {
                    changedRow.value[FIELD_CODES.SETTING_FMT_SENT].value = [];
                    debugLog('設定FMT送信をクリアしました');
                }
                if (changedRow.value[FIELD_CODES.IMPLEMENTATION_FMT_SENT]) {
                    changedRow.value[FIELD_CODES.IMPLEMENTATION_FMT_SENT].value = [];
                    debugLog('実施FMT送信をクリアしました');
                }
            }
            
            return event;
        }
        
        if (interviewDate && interviewDate.value) {
            debugLog('面接日が変更されました', { 
                面接日: interviewDate.value,
                changes: changes
            });
            
            const corporation = changedRow.value[FIELD_CODES.CORPORATION] ?
                              changedRow.value[FIELD_CODES.CORPORATION].value : '';
            const officeName = changedRow.value[FIELD_CODES.OFFICE_NAME] ?
                              changedRow.value[FIELD_CODES.OFFICE_NAME].value : '';
            
            debugLog('変更された行の法人と事業所名:', { corporation, officeName });
            
            setTimeout(() => {
                showSettingReportDialog(event.record, corporation, officeName, interviewDate.value, rowIndex).catch(error => {
                    console.error('設定報告ダイアログエラー:', error);
                });
            }, 100);
        }
        
        return event;
    });

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.CONTRACT_STATUS,
                       'app.record.create.change.' + FIELD_CODES.CONTRACT_STATUS], function(event) {
        debugLog('成約フィールド変更イベント発火(テーブル内)');
        
        const changes = event.changes;
        if (!changes || !changes.row) {
            debugLog('変更情報なし、またはrow情報なし', { changes });
            return event;
        }
        
        const changedRow = changes.row;
        const contractStatus = changedRow.value[FIELD_CODES.CONTRACT_STATUS];
        
        debugLog('成約フィールドの詳細情報:', { 
            contractStatus: contractStatus,
            value: contractStatus ? contractStatus.value : 'undefined',
            valueType: contractStatus && contractStatus.value ? typeof contractStatus.value : 'undefined',
            isArray: contractStatus && contractStatus.value ? Array.isArray(contractStatus.value) : false
        });
        
        let isChecked = false;
        if (contractStatus && contractStatus.value) {
            if (Array.isArray(contractStatus.value)) {
                isChecked = contractStatus.value.includes('✓');
                debugLog('チェックボックス値(配列):', contractStatus.value);
            } else if (typeof contractStatus.value === 'string') {
                isChecked = contractStatus.value === '✓';
                debugLog('チェックボックス値(文字列):', contractStatus.value);
            }
        }
        
        debugLog('成約チェックボックス判定結果:', { isChecked });
        
        if (isChecked) {
            debugLog('成約フィールドに✓が選択されました - 成約報告→CFシート入力依頼の順で表示');
            
            const currentStatus = event.record[FIELD_CODES.STATUS].value;
            debugLog('現在の現状ステータス:', currentStatus);
            
            if (currentStatus !== '成約') {
                debugLog('現状ステータスが「成約」ではないため、処理を実行します');
                
                isProcessingDialog = true;
                
                setTimeout(async () => {
                    try {
                        debugLog('成約報告ダイアログを表示します');
                        const contractResult = await showContractReportDialog(event.record);
                        
                        if (contractResult === undefined) {
                            debugLog('成約報告ダイアログがキャンセルされました');
                            isProcessingDialog = false;
                            return;
                        }
                        
                        debugLog('成約報告が完了。CFシート入力依頼ダイアログを表示します');
                        const cfResult = await showCFRequestDialog(event.record);
                        
                        if (cfResult === undefined) {
                            debugLog('CFシート入力依頼ダイアログがキャンセルされました');
                            isProcessingDialog = false;
                            return;
                        }
                        
                        debugLog('CFシート入力依頼ダイアログが完了しました');
                        
                        const tableRecords = event.record[FIELD_CODES.TABLE].value;
                        const hasCheckedRow = checkContractCheckboxes(event.record);
                        
                        if (!hasCheckedRow && tableRecords.length > 0) {
                            debugLog('成約チェックボックスの確認アラートを表示します');
                            await Swal.fire({
                                icon: 'warning',
                                title: '確認が必要です',
                                text: '見込管理タブ内の成約案件の「成約」チェックボックスに✔してください。',
                                confirmButtonText: 'OK',
                                confirmButtonColor: '#3085d6',
                                allowOutsideClick: false,
                                allowEscapeKey: false,
                                allowEnterKey: true,
                                showCloseButton: false,
                                timer: undefined
                            });
                        }
                        
                        safeSetStatusAndDate(event.record, '成約');
                        
                        if (!kintone.app.record.get()) {
                            try {
                                const today = new Date().toISOString().split('T')[0];
                                const updateData = {
                                    app: kintone.app.getId(),
                                    id: event.record.$id.value,
                                    record: {
                                        [FIELD_CODES.STATUS]: { value: '成約' }
                                    }
                                };
                                
                                if (!event.record[FIELD_CODES.CONTRACT_DATE].value) {
                                    updateData.record[FIELD_CODES.CONTRACT_DATE] = { value: today };
                                    debugLog(`成約: 成約日に今日の日付(${today})を設定`);
                                }
                                
                                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateData);
                                debugLog('成約: 現状ステータスを「成約」に変更(詳細画面)');
                            } catch (error) {
                                console.error('現状ステータス更新エラー:', error);
                            }
                        }
                        
                        debugLog('成約処理完了');
                    } catch (error) {
                        console.error('成約処理エラー:', error);
                        debugLog('成約処理でエラーが発生しました', error);
                    } finally {
                        isProcessingDialog = false;
                    }
                }, 100);
            } else {
                debugLog('現状ステータスが既に「成約」のため、処理をスキップします');
            }
        }
        
        return event;
    });

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.RESULT], function(event) {
        const changes = event.changes;
        if (!changes || !changes.row) {
            debugLog('変更情報なし、またはrow情報なし');
            return event;
        }
        
        const changedRow = changes.row;
        const resultField = changedRow.value[FIELD_CODES.RESULT];
        
        debugLog('テーブル内「結果」フィールド変更イベント', { resultField, resultValue: resultField ? resultField.value : 'undefined' });
        
        if (!resultField || !resultField.value) return event;

        let rowIndex = -1;
        const tableData = event.record[FIELD_CODES.TABLE].value;
        for (let i = 0; i < tableData.length; i++) {
            if (tableData[i] === changedRow) {
                rowIndex = i;
                break;
            }
        }
        const corporation = changedRow.value[FIELD_CODES.CORPORATION] ?
                          changedRow.value[FIELD_CODES.CORPORATION].value : '';
        const officeName = changedRow.value[FIELD_CODES.OFFICE_NAME] ?
                          changedRow.value[FIELD_CODES.OFFICE_NAME].value : '';

        if (resultField.value === '不採用') {
            debugLog('結果が「不採用」に変更されました', { rowIndex, corporation, officeName });
            setTimeout(() => {
                showNotPassedReportDialog(event.record, corporation, officeName, rowIndex).catch(error => {
                    console.error('不採用報告ダイアログエラー:', error);
                });
            }, 100);
        } else if (resultField.value === '採用') {
            debugLog('結果が「採用」に変更されました', { rowIndex, corporation, officeName });
            setTimeout(() => {
                showHiringReportDialog(event.record, corporation, officeName, rowIndex).catch(error => {
                    console.error('採用報告ダイアログエラー:', error);
                });
            }, 100);
        }
        
        return event;
    });

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.INTERVIEW_STATUS], function(event) {
        const changes = event.changes;
        if (!changes || !changes.row) return event;
        
        const changedRow = changes.row;
        const interviewStatus = changedRow.value[FIELD_CODES.INTERVIEW_STATUS];
        
        if (interviewStatus && interviewStatus.value && interviewStatus.value.includes('済')) {
            let rowIndex = -1;
            const tableData = event.record[FIELD_CODES.TABLE].value;
            
            for (let i = 0; i < tableData.length; i++) {
                if (tableData[i] === changedRow) {
                    rowIndex = i;
                    break;
                }
            }
            
            const corporation = changedRow.value[FIELD_CODES.CORPORATION] ?
                              changedRow.value[FIELD_CODES.CORPORATION].value : '';
            const officeName = changedRow.value[FIELD_CODES.OFFICE_NAME] ?
                              changedRow.value[FIELD_CODES.OFFICE_NAME].value : '';
            const contractUrl = changedRow.value[FIELD_CODES.CONTRACT_URL] ?
                               changedRow.value[FIELD_CODES.CONTRACT_URL].value : '';
            
            debugLog('面接実施が済に変更されました', {
                行番号: rowIndex,
                法人: corporation,
                事業所名: officeName,
                契約書URL: contractUrl
            });
            
            setTimeout(() => {
                showImplementationReportDialog(event.record, corporation, officeName, rowIndex, contractUrl).catch(error => {
                    console.error('実施報告ダイアログエラー:', error);
                });
            }, 100);
        }
        
        return event;
    });

    // ==========================================
    // イベントハンドラー: テーブル内「法人」フィールド変更
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.CORPORATION,
                       'app.record.create.change.' + FIELD_CODES.CORPORATION], function(event) {
        try {
            const record = event.record;
            const changes = event.changes;
            
            debugLog('テーブル内「法人」フィールド変更イベント', {
                changes: changes,
                現状ステータス: record[FIELD_CODES.STATUS].value
            });
            
            if (!changes || !changes.row) {
                debugLog('変更情報なし、またはrow情報なし');
                return event;
            }
            
            const changedRow = changes.row;
            const corporationField = changedRow.value[FIELD_CODES.CORPORATION];
            
            debugLog('変更された法人フィールド:', corporationField);
            
            if (corporationField && corporationField.value) {
                const proposalDate = record[FIELD_CODES.PROPOSAL_DATE].value;
                
                debugLog('法人に値が入力されました', {
                    法人: corporationField.value,
                    本提案日: proposalDate
                });
                
                if (!proposalDate || proposalDate === '') {
                    record[FIELD_CODES.STATUS].value = '本提案';
                    
                    const today = new Date().toISOString().split('T')[0];
                    record[FIELD_CODES.PROPOSAL_DATE].value = today;
                    
                    debugLog('本提案日が空のため、現状ステータスを「本提案」に変更し、本提案日に今日の日付を設定', {
                        新しいステータス: '本提案',
                        本提案日: today
                    });
                    
                    setTimeout(() => {
                        const currentRecord = kintone.app.record.get();
                        if (currentRecord && currentRecord.record[FIELD_CODES.PROPOSAL_DATE]) {
                            const actualValue = currentRecord.record[FIELD_CODES.PROPOSAL_DATE].value;
                            debugLog(`本提案日の設定後の値確認: ${actualValue}`);
                            
                            if (!actualValue) {
                                debugLog('本提案日が空のため再設定します');
                                currentRecord.record[FIELD_CODES.PROPOSAL_DATE].value = today;
                                kintone.app.record.set(currentRecord);
                                debugLog(`本提案日に今日の日付(${today})を再設定しました`);
                            }
                        }
                    }, 100);
                }
            }
            
            return event;
        } catch (error) {
            console.error('法人フィールド変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // イベントハンドラー: レコード保存時のバリデーション
    // ==========================================

    const eventsOnSubmit = [
        'app.record.create.submit',
        'app.record.edit.submit'
    ];
    
    kintone.events.on(eventsOnSubmit, function(event) {
        try {
            const record = event.record;
            const statusValue = record[FIELD_CODES.STATUS].value;
            const entryDateValue = record[FIELD_CODES.ENTRY_DATE].value;
            const confirmedAmountValue = record[FIELD_CODES.CONFIRMED_AMOUNT].value;

            debugLog('レコード保存バリデーション処理開始', { statusValue, entryDateValue, confirmedAmountValue });
            
            if (statusValue === '成約' && !entryDateValue) {
                event.error = '「現状ステータス」が「成約」の場合、「入職日」を入力してください。';
                debugLog('入職日未入力エラー');
                return event;
            }

            if (confirmedAmountValue && !/^\d+$/.test(confirmedAmountValue)) {
                event.error = '「確定金額」には数値を入力してください。';
                debugLog('確定金額の数値エラー');
                return event;
            }
            
            if (statusValue === '設定') {
                const tableData = record[FIELD_CODES.TABLE].value;
                let hasInterviewDate = false;
                
                if (tableData && tableData.length > 0) {
                    for (let i = 0; i < tableData.length; i++) {
                        const interviewDateField = tableData[i].value[FIELD_CODES.INTERVIEW_DATE_TABLE];
                        if (interviewDateField && interviewDateField.value) {
                            hasInterviewDate = true;
                            break;
                        }
                    }
                }
                
                if (!hasInterviewDate) {
                    event.error = '「現状ステータス」が「設定」の場合、少なくとも1つの「面接日」を入力してください。';
                    debugLog('設定ステータス時の面接日未入力エラー');
                    return event;
                }
            }
            
            if (statusValue === '面接') {
                const interviewDateValue = record[FIELD_CODES.INTERVIEW_DATE].value;
                
                if (!interviewDateValue) {
                    const today = new Date().toISOString().split('T')[0];
                    record[FIELD_CODES.INTERVIEW_DATE].value = today;
                    debugLog('面接ステータスで面接日が空のため、今日の日付を自動設定:', today);
                    
                    setTimeout(() => {
                        const currentRecord = kintone.app.record.get();
                        if (currentRecord && currentRecord.record[FIELD_CODES.INTERVIEW_DATE]) {
                            const actualValue = currentRecord.record[FIELD_CODES.INTERVIEW_DATE].value;
                            debugLog(`面接日の設定後の値確認: ${actualValue}`);
                            
                            if (!actualValue) {
                                debugLog('面接日が空のため再設定します');
                                currentRecord.record[FIELD_CODES.INTERVIEW_DATE].value = today;
                                kintone.app.record.set(currentRecord);
                                debugLog(`面接日に今日の日付(${today})を再設定しました`);
                            }
                        }
                    }, 100);
                }
            }
            
            return event;
        } catch (error) {
            console.error('エラーが発生しました:', error);
            event.error = 'システムエラーが発生しました。管理者にお問い合わせください。';
            return event;
        }
    });

    // ==========================================
    // [v4.10.0 追加] イベントハンドラー: 保存成功時にAPP59を開く
    // ==========================================

    kintone.events.on([
        'app.record.create.submit.success',
        'app.record.edit.submit.success'
    ], async function(event) {
        try {
            if (!pendingApp59Open) {
                debugLog('保存成功: 保留中のAPP59遷移なし');
                return event;
            }

            const pending = pendingApp59Open;
            pendingApp59Open = null;  // 先にクリアして二重発火を防ぐ
            detachBeforeUnloadGuard();

            debugLog('保存成功: 保留中のAPP59遷移を実行します', pending);
            await executePendingApp59Open(pending);

            return event;
        } catch (error) {
            console.error('保存成功後のAPP59遷移エラー:', error);
            return event;
        }
    });

    // ==========================================
    // イベントハンドラー: 担当者情報変更
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.SALES_REP], function(event) {
        try {
            const record = event.record;
            const salesRep = record[FIELD_CODES.SALES_REP].value;
            
            debugLog('営業担当変更イベント', {
                新しい営業担当: salesRep.length > 0 ? salesRep[0].name : '未選択',
                現在の担当情報: record[FIELD_CODES.REP_INFO].value
            });
            
            if (record[FIELD_CODES.REP_INFO]) {
                record[FIELD_CODES.PREV_REP_INFO].value = record[FIELD_CODES.REP_INFO].value;
                debugLog('担当情報を変更前担当情報にコピー', record[FIELD_CODES.REP_INFO].value);
                
                if (record[FIELD_CODES.PREV_REP_INFO].value) {
                    const userCodes = record[FIELD_CODES.PREV_REP_INFO].value.split(',').map(code => code.trim());
                    record[FIELD_CODES.PREV_SALES_REP].value = userCodes.map(code => ({ code: code }));
                    debugLog('変更前営業担当にセット', userCodes);
                }
            }
            
            if (record[FIELD_CODES.ASSIGN_DATE]) {
                record[FIELD_CODES.PREV_ASSIGN_DATE].value = record[FIELD_CODES.ASSIGN_DATE].value;
                debugLog(`割当日の値(${record[FIELD_CODES.ASSIGN_DATE].value})を変更前割当日にコピー`);
            }
            
            if (salesRep.length === 0) {
                record[FIELD_CODES.REP_INFO].value = '';
                debugLog('営業担当が空のため、担当情報をクリア');
            } else {
                const loginName = salesRep[0].code;
                record[FIELD_CODES.REP_INFO].value = loginName;
                debugLog(`営業担当のログイン名(${loginName})を担当情報にセット`);
            }
            
            return event;
        } catch (error) {
            console.error('営業担当変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // イベントハンドラー: 画面表示時
    // ==========================================

    kintone.events.on('app.record.edit.show', function(event) {
        try {
            debugLog('編集画面表示イベント - 変更前情報のクリア処理開始');

            // [v4.10.0 追加] 別レコード遷移時の安全策: 保留フラグとガードをクリア
            pendingApp59Open = null;
            detachBeforeUnloadGuard();

            showTooltipInSpace();

            const excavationVal = event.record[FIELD_CODES.EXCAVATION_TYPE].value;
            previousExcavationValue = Array.isArray(excavationVal) ? [...excavationVal] : (excavationVal ? [excavationVal] : []);
            debugLog('掘り起こしor追い切り: 初期値を記憶(edit.show)', { previousExcavationValue });
            
            event.record[FIELD_CODES.PREV_SALES_REP].value = [];
            event.record[FIELD_CODES.PREV_REP_INFO].value = '';
            event.record[FIELD_CODES.PREV_ASSIGN_DATE].value = '';
            
            const interviewDate = event.record[FIELD_CODES.INTERVIEW_DATE].value;
            if (interviewDate) {
                event.record[FIELD_CODES.PREV_INTERVIEW_DATE].value = interviewDate;
                debugLog(`面接日(${interviewDate})を変更前面接日にコピー`);
            }
            
            event.record[FIELD_CODES.CHANGE_SALES_DATE].value = '';
            event.record[FIELD_CODES.CHANGE_REFUND_DATE].value = '';
            
            event.record[FIELD_CODES.POSTING_DATE_BACKUP].value = event.record[FIELD_CODES.POSTING_DATE].value;
            event.record[FIELD_CODES.REFUND_DATE_BACKUP].value = event.record[FIELD_CODES.REFUND_DATE].value;
            
            if (!event.record[FIELD_CODES.REP_INFO].value) {
                const salesRep = event.record[FIELD_CODES.SALES_REP].value;
                if (salesRep.length > 0) {
                    const loginName = salesRep[0].code;
                    event.record[FIELD_CODES.REP_INFO].value = loginName;
                    debugLog(`編集画面表示時: 担当情報が空のため、営業担当のログイン名(${loginName})をセット`);
                }
            }
            
            debugLog('編集画面表示イベント - 変更前情報のクリア処理完了');
            return event;
        } catch (error) {
            console.error('値のクリア中にエラーが発生しました:', error);
            return event;
        }
    });

    kintone.events.on('app.record.create.show', function(event) {
        // [v4.10.0 追加] 別レコード遷移時の安全策
        pendingApp59Open = null;
        detachBeforeUnloadGuard();

        showTooltipInSpace();

        const excavationVal = event.record[FIELD_CODES.EXCAVATION_TYPE].value;
        previousExcavationValue = Array.isArray(excavationVal) ? [...excavationVal] : (excavationVal ? [excavationVal] : []);
        debugLog('掘り起こしor追い切り: 初期値を記憶(create.show)', { previousExcavationValue });

        return event;
    });

    // ==========================================
    // イベントハンドラー: 詳細画面表示時
    // ==========================================

    kintone.events.on('app.record.detail.show', function(event) {
        // [v4.10.0 追加] 詳細画面に来たら保留フラグをクリア(ガードも解除)
        pendingApp59Open = null;
        detachBeforeUnloadGuard();

        showTooltipInSpace();

        const record = event.record;

        createFmtResendDropdownKuc(record);

        const loginUser = kintone.getLoginUser();
        if (loginUser.name === 'Administrator') {
            debugLog('Administrator検出: プレビューボタンを作成します');
            const headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
            if (headerSpace) {
                createAdminPreviewButtons(headerSpace, record);
            }
        }

        return event;
    });

    function createFmtResendDropdownKuc(record) {
        const fmtSpace = kintone.app.record.getSpaceElement('fmt');
        if (!fmtSpace) {
            debugLog('スペース「fmt」が見つかりません。FMT再送プルダウンをスキップします。');
            return;
        }

        if (document.getElementById('kuc-fmt-resend-container')) return;

        if (!Kuc) {
            debugLog('kintone UI Component が読み込まれていません。フォールバックUIを使用します。');
            createFmtResendDropdownFallback(fmtSpace, record);
            return;
        }

        const container = document.createElement('div');
        container.id = 'kuc-fmt-resend-container';
        container.style.cssText = 'display: inline-flex; align-items: center; gap: 8px; vertical-align: middle;';

        const dropdown = new Kuc.Dropdown({
            label: 'FMT再送',
            items: [
                { label: '----', value: '' },
                { label: '面談報告', value: 'meeting' },
                { label: '設定報告', value: 'setting' },
                { label: '実施報告', value: 'implementation' },
                { label: '成約報告', value: 'contract' },
                { label: 'CFシート入力依頼', value: 'cf' },
                { label: '不採用報告', value: 'rejection' },
                { label: '失注報告', value: 'lost_sale' },
                { label: '返金報告', value: 'refund' }
            ],
            value: '',
            id: 'kuc-fmt-dropdown'
        });

        const sendBtn = new Kuc.Button({
            text: '再送',
            type: 'submit',
            id: 'kuc-fmt-send-btn'
        });

        sendBtn.addEventListener('click', async () => {
            const selectedType = dropdown.value;
            if (!selectedType) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'FMTを選択してください',
                    text: 'プルダウンから再送したいFMTを選択してください。',
                    confirmButtonText: 'OK'
                });
                return;
            }

            debugLog(`FMT再送開始: ${selectedType}`);

            let latestRecord;
            try {
                const resp = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                    app: kintone.app.getId(),
                    id: record.$id.value
                });
                latestRecord = resp.record;
                debugLog('FMT再送: 最新レコード取得完了');
            } catch (error) {
                console.error('最新レコード取得エラー:', error);
                await Swal.fire('エラー', 'レコード情報の取得に失敗しました。', 'error');
                return;
            }

            try {
                await showFmtResend(selectedType, latestRecord);
            } catch (error) {
                console.error('FMT再送エラー:', error);
                handleError(error);
            }

            dropdown.value = '';
        });

        container.appendChild(dropdown);
        container.appendChild(sendBtn);

        fmtSpace.innerHTML = '';
        fmtSpace.style.cssText = 'display: inline-block; padding: 4px 0;';
        fmtSpace.appendChild(container);

        debugLog('FMT再送プルダウン(KUC)をスペース「fmt」に作成しました');
    }

    function createFmtResendDropdownFallback(fmtSpace, record) {
        if (document.getElementById('fmt-resend-container-fallback')) return;

        const container = document.createElement('div');
        container.id = 'fmt-resend-container-fallback';
        container.style.cssText = 'display: inline-flex; align-items: center; gap: 8px; vertical-align: middle;';

        const label = document.createElement('span');
        label.textContent = 'FMT再送: ';
        label.style.cssText = 'font-weight: bold; font-size: 14px;';

        const select = document.createElement('select');
        select.id = 'fmt-resend-select-fallback';
        select.style.cssText = 'padding: 6px 10px; border: 1px solid #e3e3e3; border-radius: 4px; font-size: 14px; min-width: 180px;';

        const options = [
            { value: '', label: '----' },
            { value: 'meeting', label: '面談報告' },
            { value: 'setting', label: '設定報告' },
            { value: 'implementation', label: '実施報告' },
            { value: 'contract', label: '成約報告' },
            { value: 'cf', label: 'CFシート入力依頼' },
            { value: 'rejection', label: '不採用報告' },
            { value: 'lost_sale', label: '失注報告' },
            { value: 'refund', label: '返金報告' }
        ];

        options.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt.value;
            option.textContent = opt.label;
            select.appendChild(option);
        });

        const sendBtn = document.createElement('button');
        sendBtn.textContent = '再送';
        sendBtn.style.cssText = 'padding: 6px 16px; background-color: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;';

        sendBtn.addEventListener('click', async () => {
            const selectedType = select.value;
            if (!selectedType) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'FMTを選択してください',
                    text: 'プルダウンから再送したいFMTを選択してください。',
                    confirmButtonText: 'OK'
                });
                return;
            }

            let latestRecord;
            try {
                const resp = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
                    app: kintone.app.getId(),
                    id: record.$id.value
                });
                latestRecord = resp.record;
            } catch (error) {
                console.error('最新レコード取得エラー:', error);
                await Swal.fire('エラー', 'レコード情報の取得に失敗しました。', 'error');
                return;
            }

            try {
                await showFmtResend(selectedType, latestRecord);
            } catch (error) {
                console.error('FMT再送エラー:', error);
                handleError(error);
            }

            select.value = '';
        });

        container.appendChild(label);
        container.appendChild(select);
        container.appendChild(sendBtn);

        fmtSpace.innerHTML = '';
        fmtSpace.style.cssText = 'display: inline-block; padding: 4px 0;';
        fmtSpace.appendChild(container);

        debugLog('FMT再送プルダウン(フォールバック)をスペース「fmt」に作成しました');
    }

    async function showFmtResend(type, record) {
        switch (type) {
            case 'meeting':
                await showMeetingReportDialog(record, '', false);
                break;
            case 'setting': {
                let defCorp = '', defOffice = '', defDate = '', defRowIndex = -1;
                if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value.length > 0) {
                    const firstRow = record[FIELD_CODES.TABLE].value[0].value;
                    defCorp = firstRow[FIELD_CODES.CORPORATION] ? firstRow[FIELD_CODES.CORPORATION].value : '';
                    defOffice = firstRow[FIELD_CODES.OFFICE_NAME] ? firstRow[FIELD_CODES.OFFICE_NAME].value : '';
                    defDate = firstRow[FIELD_CODES.INTERVIEW_DATE_TABLE] ? firstRow[FIELD_CODES.INTERVIEW_DATE_TABLE].value : '';
                    defRowIndex = 0;
                }
                await showSettingReportDialog(record, defCorp, defOffice, defDate, defRowIndex, false);
                break;
            }
            case 'implementation': {
                let defCorp = '', defOffice = '', defRowIndex = -1, defContractUrl = '';
                if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value.length > 0) {
                    const firstRow = record[FIELD_CODES.TABLE].value[0].value;
                    defCorp = firstRow[FIELD_CODES.CORPORATION] ? firstRow[FIELD_CODES.CORPORATION].value : '';
                    defOffice = firstRow[FIELD_CODES.OFFICE_NAME] ? firstRow[FIELD_CODES.OFFICE_NAME].value : '';
                    defContractUrl = firstRow[FIELD_CODES.CONTRACT_URL] ? firstRow[FIELD_CODES.CONTRACT_URL].value : '';
                    defRowIndex = 0;
                }
                await showImplementationReportDialog(record, defCorp, defOffice, defRowIndex, defContractUrl, false);
                break;
            }
            case 'contract':
                await showContractReportDialog(record, '', false);
                break;
            case 'cf':
                await showCFRequestDialog(record, false);
                break;
            case 'rejection': {
                let defCorp = '', defOffice = '', defRowIndex = -1;
                if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value.length > 0) {
                    const firstRow = record[FIELD_CODES.TABLE].value[0].value;
                    defCorp = firstRow[FIELD_CODES.CORPORATION] ? firstRow[FIELD_CODES.CORPORATION].value : '';
                    defOffice = firstRow[FIELD_CODES.OFFICE_NAME] ? firstRow[FIELD_CODES.OFFICE_NAME].value : '';
                    defRowIndex = 0;
                }
                await showNotPassedReportDialog(record, defCorp, defOffice, defRowIndex, false);
                break;
            }
            case 'lost_sale':
                await showLostSaleReportDialog(record, false);
                break;
            case 'refund':
                await showRefundReportDialog(record, false);
                break;
            default:
                await Swal.fire('エラー', `不明なFMTタイプ: ${type}`, 'error');
        }
    }

    function createAdminPreviewButtons(headerSpace, record) {
        if (document.getElementById('admin-preview-container')) return;

        const container = document.createElement('div');
        container.id = 'admin-preview-container';
        container.style.cssText = 'display: flex; gap: 6px; flex-wrap: wrap; padding: 8px 0;';

        const fmtList = [
            { label: '面談報告', type: 'meeting', color: '#9b59b6' },
            { label: '設定報告', type: 'setting', color: '#3498db' },
            { label: '実施報告', type: 'implementation', color: '#2ecc71' },
            { label: '成約報告', type: 'contract', color: '#e67e22' },
            { label: 'CFシート', type: 'cf', color: '#1abc9c' },
            { label: '不採用報告', type: 'rejection', color: '#e74c3c' },
            { label: '失注報告', type: 'lost_sale', color: '#95a5a6' },
            { label: '返金報告', type: 'refund', color: '#c0392b' }
        ];

        fmtList.forEach(fmt => {
            const btn = document.createElement('button');
            btn.textContent = `📋 ${fmt.label}`;
            btn.style.cssText = `
                padding: 6px 14px;
                background-color: ${fmt.color};
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                font-weight: bold;
                transition: opacity 0.2s;
            `;
            btn.addEventListener('mouseenter', () => { btn.style.opacity = '0.8'; });
            btn.addEventListener('mouseleave', () => { btn.style.opacity = '1'; });
            btn.addEventListener('click', () => {
                showFmtPreview(fmt.type, fmt.label, record);
            });
            container.appendChild(btn);
        });

        headerSpace.appendChild(container);
    }

    // ==========================================
    // FMTプレビュー
    // ==========================================

    async function showFmtPreview(type, label, record) {
        try {
            debugLog(`プレビュー開始: ${label} (type=${type})`);

            switch (type) {
                case 'meeting':
                    await showMeetingReportDialog(record, '', true);
                    break;
                case 'setting':
                    await showSettingReportDialog(record, '', '', '', -1, true);
                    break;
                case 'implementation':
                    await showImplementationReportDialog(record, '', '', -1, '', true);
                    break;
                case 'contract':
                    await showContractReportDialog(record, '', true);
                    break;
                case 'cf':
                    await showCFRequestDialog(record, true);
                    break;
                case 'rejection':
                    await showNotPassedReportDialog(record, '', '', -1, true);
                    break;
                case 'lost_sale':
                    await showLostSaleReportDialog(record, true);
                    break;
                case 'refund':
                    await showRefundReportDialog(record, true);
                    break;
                default:
                    await Swal.fire('エラー', `不明なFMTタイプ: ${type}`, 'error');
            }

            debugLog(`プレビュー終了: ${label}`);
        } catch (error) {
            console.error('プレビュー処理エラー:', error);
            handleError(error);
        }
    }

    // ==========================================
    // イベントハンドラー: 架電状況変更
    // ==========================================

    kintone.events.on(['app.record.create.change.' + FIELD_CODES.CALL_STATUS, 
                       'app.record.edit.change.' + FIELD_CODES.CALL_STATUS], function(event) {
        var record = event.record;
        
        if (record[FIELD_CODES.CALL_STATUS].value === '通電') {
            debugLog('架電状況が「通電」に変更されました');
            
            record[FIELD_CODES.STATUS].value = '通電';
            
            var now = new Date();
            var formattedDate = now.getFullYear() + '-' + 
                              ('0' + (now.getMonth() + 1)).slice(-2) + '-' + 
                              ('0' + now.getDate()).slice(-2);
            record[FIELD_CODES.CALL_DATE].value = formattedDate;
            debugLog(`通電日に本日の日付(${formattedDate})を設定`);
            
            var formattedTime = ('0' + now.getHours()).slice(-2) + ':' + 
                              ('0' + now.getMinutes()).slice(-2);
            record[FIELD_CODES.CALL_TIME].value = formattedTime;
            debugLog(`架電時刻に現在時刻(${formattedTime})を設定`);
        }
        
        return event;
    });

    // ==========================================
    // イベントハンドラー: 日付計算
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.REFUND_OCCURRENCE_DATE,
                       'app.record.create.change.' + FIELD_CODES.REFUND_OCCURRENCE_DATE], function(event) {
        try {
            const record = event.record;
            const refundDate = record[FIELD_CODES.REFUND_OCCURRENCE_DATE].value;
            
            debugLog('返金発生日変更イベント', { refundDate });
            
            if (refundDate) {
                const date = new Date(refundDate);
                const nextMonth = date.getMonth() + 1;
                const year = date.getFullYear();
                const lastDayOfNextMonth = new Date(year, nextMonth + 1, 0);
                const formattedDate = lastDayOfNextMonth.toISOString().split('T')[0];
                
                record[FIELD_CODES.REFUND_DATE].value = formattedDate;
                debugLog(`返金日に翌月末(${formattedDate})を設定`);
            } else {
                record[FIELD_CODES.REFUND_DATE].value = '';
                debugLog('返金発生日が空のため、返金日をクリア');
            }
        } catch (error) {
            console.error('返金日設定エラー:', error);
            event.error = '返金日の計算中にエラーが発生しました。';
        }
        
        return event;
    });

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.ENTRY_DATE,
                       'app.record.create.change.' + FIELD_CODES.ENTRY_DATE], function(event) {
        try {
            const record = event.record;
            const entryDate = record[FIELD_CODES.ENTRY_DATE].value;
            
            debugLog('入職日変更イベント', { entryDate });
            
            if (entryDate) {
                const date = new Date(entryDate);
                const nextMonth = date.getMonth() + 1;
                const year = date.getFullYear();
                const lastDayOfNextMonth = new Date(year, nextMonth + 1, 0);
                const formattedDate = lastDayOfNextMonth.toISOString().split('T')[0];
                
                record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value = formattedDate;
                debugLog(`着金予定日に翌月末(${formattedDate})を設定`);
            } else {
                record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value = '';
                debugLog('入職日が空のため、着金予定日をクリア');
            }
        } catch (error) {
            console.error('着金予定日設定エラー:', error);
            event.error = '着金予定日の計算中にエラーが発生しました。';
        }
        
        return event;
    });

    // ==========================================
    // イベントハンドラー: 金額関連
    // ==========================================

    kintone.events.on(['app.record.create.change.' + FIELD_CODES.CONFIRMED_AMOUNT,
                       'app.record.edit.change.' + FIELD_CODES.CONFIRMED_AMOUNT], function(event) {
        var record = event.record;
        record[FIELD_CODES.PAYMENT_AMOUNT].value = record[FIELD_CODES.CONFIRMED_AMOUNT].value;
        debugLog(`確定金額(${record[FIELD_CODES.CONFIRMED_AMOUNT].value})を着金額にコピー`);
        return event;
    });

    // ==========================================
    // イベントハンドラー: 計上日・返金日変更
    // ==========================================

    kintone.events.on('app.record.edit.change.' + FIELD_CODES.POSTING_DATE, function(event) {
        try {
            var record = event.record;
            record[FIELD_CODES.CHANGE_SALES_DATE].value = record[FIELD_CODES.POSTING_DATE_BACKUP].value;
            debugLog(`計上日変更: 保存用の値(${record[FIELD_CODES.POSTING_DATE_BACKUP].value})を変更時売上日にセット`);
            return event;
        } catch (error) {
            console.error('計上日変更処理中のエラー:', error);
            return event;
        }
    });

    kintone.events.on('app.record.edit.change.' + FIELD_CODES.REFUND_DATE, function(event) {
        try {
            var record = event.record;
            record[FIELD_CODES.CHANGE_REFUND_DATE].value = record[FIELD_CODES.REFUND_DATE_BACKUP].value;
            debugLog(`返金日変更: 保存用の値(${record[FIELD_CODES.REFUND_DATE_BACKUP].value})を変更時返金日にセット`);
            return event;
        } catch (error) {
            console.error('返金日変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // システム初期化完了ログ
    // ==========================================

    debugLog('求職者管理システム - Chatwork自動通知カスタマイズ v4.10.0 (APP59遷移を保存成功後に変更・キャンセル時アラート): 初期化完了');

})();
