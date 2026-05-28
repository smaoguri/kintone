(function() {
    'use strict';

    // ==========================================
    // 共通設定・定数定義
    // ==========================================
    
    // Chatwork設定
    const CHATWORK_ROOM_ID = '375025347';
    const CHATWORK_API_TOKEN = 'a0da73ca6ca05e14930fab379edba5ae';
    const OFFICE_APP_ID = 31; // 事業所マスタのアプリID

    // フィールドコード定義（統合）
    const FIELD_CODES = {
        // ステータス関連
        STATUS: '現状ステータス',
        CALL_STATUS: '架電状況',
        INTERVIEW_STATUS: '面接実施',
        
        // 個人情報
        NAME: '氏名',
        
        // テーブル関連
        TABLE: 'テーブル',
        CORPORATION: '法人',
        OFFICE_NAME: '事業所名',
        INTERVIEW_DATE_TABLE: '面接日_0_0',
        
        // 日付関連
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
        
        // 担当者関連
        SALES_REP: '営業担当',
        REP_INFO: '担当情報',
        PREV_SALES_REP: '変更前営業担当',
        PREV_REP_INFO: '変更前担当情報',
        ASSIGN_DATE: '割当日',
        PREV_ASSIGN_DATE: '変更前割当日',
        
        // 金額関連
        CONFIRMED_AMOUNT: '確定金額',
        PAYMENT_AMOUNT: '着金額',
        WAGE: '賃金の額等',
        EXPECTED_AMOUNT: '想定金額',
        FEE_PERCENTAGE: '手数料割合等',
        
        // その他
        CALL_TIME: '架電時刻',
        AFTER_CONTRACT_CANCEL: '成約後キャンセル',
        CONTRACT_DESTINATION: '成約先',
        
        // 送信済みメッセージ保存用
        SENT_MESSAGES: '送信済みメッセージ情報'
    };

    // ステータスと対応する日付フィールドのマッピング
    const STATUS_DATE_MAPPING = {
        '通電': FIELD_CODES.CALL_DATE,
        '面談': FIELD_CODES.MEETING_DATE,
        '本提案': FIELD_CODES.PROPOSAL_DATE,
        '面接': FIELD_CODES.INTERVIEW_DATE,
        '設定': FIELD_CODES.SETTING_DATE,
        '成約': FIELD_CODES.CONTRACT_DATE
    };

    // キャンセル時にクリアするフィールド
    const FIELDS_TO_CLEAR_ON_CANCEL = [
        FIELD_CODES.POSTING_DATE,
        FIELD_CODES.ENTRY_DATE,
        FIELD_CODES.CONFIRMED_AMOUNT,
        FIELD_CODES.CONTRACT_DESTINATION,
        FIELD_CODES.WAGE,
        FIELD_CODES.FEE_PERCENTAGE,
        FIELD_CODES.EXPECTED_PAYMENT_DATE
    ];

    // メッセージタイプの定義（送信順序を保持）
    const MESSAGE_TYPES = {
        'setting': '設定報告',
        'implementation': '実施報告',
        'contract': '成約報告',
        'cf_request': 'CFシート入力依頼',
        'rejection': '不採用/失注報告',
        'fee_negotiation': '手数料交渉相談'
    };

    // デバッグ設定
    const DEBUG = true;

    // 現在の送信済みメッセージ情報を一時保存
    let currentSentMessages = {};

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

    function getLoginUserName() {
        const user = kintone.getLoginUser();
        return user.name || 'Unknown User';
    }

    function setDateByStatus(record, statusValue) {
        const today = new Date().toISOString().split('T')[0];
        debugLog(`現状ステータス変更: ${statusValue}`);
        
        if (STATUS_DATE_MAPPING[statusValue]) {
            const targetField = STATUS_DATE_MAPPING[statusValue];
            debugLog(`対応する日付フィールド: ${targetField}`);
            
            if (!record[targetField] || !record[targetField].value) {
                debugLog(`日付フィールドが空のため、今日の日付(${today})を設定します`);
                record[targetField].value = today;
            } else {
                debugLog(`日付フィールドには既に値(${record[targetField].value})が設定されています`);
            }
        } else {
            debugLog(`${statusValue}に対応する日付フィールドはありません`);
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
        return [...new Set(values)]; // 重複を除去
    }

    // 送信済みメッセージの保存（編集画面で直接更新）
    function saveSentMessageToField(record, messageType, messageBody) {
        try {
            debugLog('送信済みメッセージの保存開始', { messageType });
            
            // 現在の送信済みメッセージ情報を取得
            let sentMessages = currentSentMessages;
            
            // 新しいメッセージを追加
            sentMessages[messageType] = {
                message: messageBody,
                timestamp: new Date().toISOString(),
                sender: getLoginUserName()
            };
            
            // フィールドに保存
            record[FIELD_CODES.SENT_MESSAGES].value = JSON.stringify(sentMessages);
            
            // 一時保存も更新
            currentSentMessages = sentMessages;
            
            debugLog('送信済みメッセージをフィールドに保存しました', sentMessages);
        } catch (error) {
            console.error('送信済みメッセージの保存に失敗しました:', error);
            debugLog('送信済みメッセージの保存エラー詳細', error);
        }
    }

    // 前回の送信メッセージを取得（修正版）
    function getPreviousMessage(record, currentType) {
        try {
            debugLog('前回メッセージの取得開始', { currentType });
            
            // 現在の送信済みメッセージ情報を取得
            let sentMessages = currentSentMessages;
            
            if (Object.keys(sentMessages).length === 0) {
                debugLog('送信済みメッセージ情報が存在しません');
                return null;
            }
            
            debugLog('送信済みメッセージ情報', sentMessages);
            
            const messageKeys = Object.keys(MESSAGE_TYPES);
            const currentIndex = messageKeys.indexOf(currentType);
            
            debugLog('メッセージタイプのインデックス', { currentType, currentIndex, messageKeys });
            
            // 現在のタイプより前のメッセージを探す
            for (let i = currentIndex - 1; i >= 0; i--) {
                const previousType = messageKeys[i];
                if (sentMessages[previousType]) {
                    debugLog('前回メッセージを発見', { previousType, message: sentMessages[previousType] });
                    return {
                        type: MESSAGE_TYPES[previousType],
                        message: sentMessages[previousType].message,
                        timestamp: sentMessages[previousType].timestamp,
                        sender: sentMessages[previousType].sender
                    };
                }
            }
            
            debugLog('前回メッセージが見つかりませんでした');
            return null;
        } catch (error) {
            debugLog('前回メッセージの取得に失敗', error);
            return null;
        }
    }

    // 引用メッセージの作成（Chatwork記法に準拠）
    function createQuotedMessage(previousMessage, newMessage) {
        if (!previousMessage) {
            debugLog('前回メッセージがないため、引用なしで送信');
            return newMessage;
        }
        
        debugLog('引用メッセージの作成', { previousMessage });
        
        // Chatworkの引用記法を使用
        // [qt]...[/qt]形式で引用
        return [
            `[qt]`,
            `[qtmeta aid=unknown time=unknown]`,
            previousMessage.message,
            `[/qt]`,
            '',
            newMessage
        ].join('\n');
    }

    // ==========================================
    // Chatwork関連のスタイル定義
    // ==========================================

    const DROPDOWN_STYLE = `
        position: relative;
        box-sizing: border-box;
        padding: 0 40px 0 12px;
        height: 40px;
        border: 1px solid #e3e7e8;
        background-color: #f7f9fa;
        box-shadow: 1px 1px 1px #fff inset;
        color: #3498db;
        line-height: 40px;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 14px;
        min-width: 100px;
        border-radius: 4px;
        cursor: pointer;
        user-select: none;
        display: inline-block;
        font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
    `;

    // ==========================================
    // ステータス変更時の統合処理（非同期処理を分離）
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.STATUS], function(event) {
        try {
            const record = event.record;
            const statusValue = record[FIELD_CODES.STATUS].value;
            
            debugLog('現状ステータス変更イベント', { statusValue });
            
            // 日付自動設定処理（同期処理）
            if (statusValue) {
                setDateByStatus(record, statusValue);
            }
            
            // Chatwork通知ダイアログ表示（非同期処理を分離）
            if (statusValue === '設定') {
                setTimeout(() => {
                    showSettingReportDialog(record).catch(error => {
                        console.error('設定報告ダイアログエラー:', error);
                    });
                }, 100);
            } else if (statusValue === '実施') {
                setTimeout(() => {
                    showImplementationReportDialog(record).catch(error => {
                        console.error('実施報告ダイアログエラー:', error);
                    });
                }, 100);
            } else if (statusValue === '成約') {
                // 成約時は成約報告とCFシート入力依頼を連続表示
                setTimeout(async () => {
                    try {
                        await showContractReportDialog(record);
                        await showCFRequestDialog(record);
                    } catch (error) {
                        console.error('成約報告ダイアログエラー:', error);
                    }
                }, 100);
            }
            
            return event;
        } catch (error) {
            console.error('ステータス変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // 成約時のバリデーション
    // ==========================================

    kintone.events.on('app.record.edit.submit', function(event) {
        try {
            const record = event.record;
            const statusValue = record[FIELD_CODES.STATUS].value;
            const dateValue = record[FIELD_CODES.ENTRY_DATE].value;
            
            debugLog('成約バリデーション処理開始', { statusValue, dateValue });
            
            if (statusValue === '成約' && !dateValue) {
                event.error = '「現状ステータス」が「成約」の場合、「入職日」を入力してください。';
                debugLog('入職日未入力エラー');
                return event;
            }
            
            return event;
        } catch (error) {
            console.error('エラーが発生しました:', error);
            event.error = 'システムエラーが発生しました。管理者にお問い合わせください。';
            return event;
        }
    });

    // ==========================================
    // 担当者情報関連の処理
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.SALES_REP], function(event) {
        try {
            const record = event.record;
            const salesRep = record[FIELD_CODES.SALES_REP].value;
            
            debugLog('営業担当変更イベント', {
                新しい営業担当: salesRep.length > 0 ? salesRep[0].name : '未選択',
                現在の担当情報: record[FIELD_CODES.REP_INFO].value
            });
            
            // 担当情報の保存処理
            if (record[FIELD_CODES.REP_INFO]) {
                record[FIELD_CODES.PREV_REP_INFO].value = record[FIELD_CODES.REP_INFO].value;
                debugLog('担当情報を変更前担当情報にコピー', record[FIELD_CODES.REP_INFO].value);
                
                if (record[FIELD_CODES.PREV_REP_INFO].value) {
                    const userCodes = record[FIELD_CODES.PREV_REP_INFO].value.split(',').map(code => code.trim());
                    record[FIELD_CODES.PREV_SALES_REP].value = userCodes.map(code => ({ code: code }));
                    debugLog('変更前営業担当にセット', userCodes);
                }
            }
            
            // 割当日の保存処理
            if (record[FIELD_CODES.ASSIGN_DATE]) {
                record[FIELD_CODES.PREV_ASSIGN_DATE].value = record[FIELD_CODES.ASSIGN_DATE].value;
                debugLog(`割当日の値(${record[FIELD_CODES.ASSIGN_DATE].value})を変更前割当日にコピー`);
            }
            
            // 営業担当の値に基づいて担当情報を更新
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
    // 編集画面表示時の処理
    // ==========================================

    kintone.events.on('app.record.edit.show', function(event) {
        try {
            debugLog('編集画面表示イベント - 変更前情報のクリア処理開始');
            
            // 送信済みメッセージ情報を読み込む
            if (event.record[FIELD_CODES.SENT_MESSAGES] && event.record[FIELD_CODES.SENT_MESSAGES].value) {
                try {
                    currentSentMessages = JSON.parse(event.record[FIELD_CODES.SENT_MESSAGES].value);
                    debugLog('送信済みメッセージ情報を読み込みました', currentSentMessages);
                } catch (e) {
                    debugLog('送信済みメッセージ情報のパースに失敗', e);
                    currentSentMessages = {};
                }
            } else {
                currentSentMessages = {};
            }
            
            // 変更前情報をクリア
            event.record[FIELD_CODES.PREV_SALES_REP].value = [];
            event.record[FIELD_CODES.PREV_REP_INFO].value = '';
            event.record[FIELD_CODES.PREV_ASSIGN_DATE].value = '';
            
            // 面接日の値を変更前面接日にコピー
            const interviewDate = event.record[FIELD_CODES.INTERVIEW_DATE].value;
            if (interviewDate) {
                event.record[FIELD_CODES.PREV_INTERVIEW_DATE].value = interviewDate;
                debugLog(`面接日(${interviewDate})を変更前面接日にコピー`);
            }
            
            // 変更時売上日と変更時返金日をクリア
            event.record[FIELD_CODES.CHANGE_SALES_DATE].value = '';
            event.record[FIELD_CODES.CHANGE_REFUND_DATE].value = '';
            
            // 計上日と返金日の値を保存用フィールドにコピー
            event.record[FIELD_CODES.POSTING_DATE_BACKUP].value = event.record[FIELD_CODES.POSTING_DATE].value;
            event.record[FIELD_CODES.REFUND_DATE_BACKUP].value = event.record[FIELD_CODES.REFUND_DATE].value;
            
            // 担当情報が空ならセット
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

    // ==========================================
    // 架電状況が「通電」になった場合の処理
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
    // 日付計算関連の処理
    // ==========================================

    // 返金発生日変更時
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

    // 入職日変更時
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
    // 金額関連の処理
    // ==========================================

    kintone.events.on(['app.record.create.change.' + FIELD_CODES.CONFIRMED_AMOUNT,
                       'app.record.edit.change.' + FIELD_CODES.CONFIRMED_AMOUNT], function(event) {
        var record = event.record;
        record[FIELD_CODES.PAYMENT_AMOUNT].value = record[FIELD_CODES.CONFIRMED_AMOUNT].value;
        debugLog(`確定金額(${record[FIELD_CODES.CONFIRMED_AMOUNT].value})を着金額にコピー`);
        return event;
    });

    // ==========================================
    // キャンセル処理
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.AFTER_CONTRACT_CANCEL,
                       'app.record.create.change.' + FIELD_CODES.AFTER_CONTRACT_CANCEL], function(event) {
        try {
            const record = event.record;
            const isChecked = record[FIELD_CODES.AFTER_CONTRACT_CANCEL].value.includes('✔');
            
            debugLog('成約後キャンセル変更イベント', { isChecked });
            
            if (isChecked) {
                debugLog('成約後キャンセルにチェックされました');
                
                if (record[FIELD_CODES.POSTING_DATE] && record[FIELD_CODES.POSTING_DATE].value) {
                    record[FIELD_CODES.CHANGE_SALES_DATE].value = record[FIELD_CODES.POSTING_DATE].value;
                    debugLog(`計上日(${record[FIELD_CODES.POSTING_DATE].value})を変更時売上日にコピー`);
                }
                
                FIELDS_TO_CLEAR_ON_CANCEL.forEach(fieldCode => {
                    if (record[fieldCode]) {
                        record[fieldCode].value = '';
                        debugLog(`キャンセルによるフィールドクリア: ${fieldCode}`);
                    }
                });
            }
            
            return event;
        } catch (error) {
            console.error('キャンセル処理中のエラー: ', error);
            throw error;
        }
    });

    // ==========================================
    // テーブル内の面接実施フィールド変更時（非同期処理を分離）
    // ==========================================

    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.INTERVIEW_STATUS], function(event) {
        const changes = event.changes;
        if (!changes || !changes.row) return event;
        
        const changedRow = changes.row;
        const interviewStatus = changedRow.value[FIELD_CODES.INTERVIEW_STATUS];
        
        if (interviewStatus && interviewStatus.value && interviewStatus.value.includes('済')) {
            const corporation = changedRow.value[FIELD_CODES.CORPORATION] ?
                              changedRow.value[FIELD_CODES.CORPORATION].value : '';
            
            // 非同期処理を分離
            setTimeout(() => {
                showImplementationReportDialog(event.record, corporation).catch(error => {
                    console.error('実施報告ダイアログエラー:', error);
                });
            }, 100);
        }
        
        return event;
    });

    // ==========================================
    // 詳細画面表示時（Chatworkドロップダウン）
    // ==========================================

    kintone.events.on('app.record.detail.show', function(event) {
        if (document.getElementById('custom_dropdown_chatwork_container') !== null) return event;
        
        const record = event.record;
        const headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
        if (!headerSpace) return event;
        
        // 送信済みメッセージ情報を読み込む
        if (record[FIELD_CODES.SENT_MESSAGES] && record[FIELD_CODES.SENT_MESSAGES].value) {
            try {
                currentSentMessages = JSON.parse(record[FIELD_CODES.SENT_MESSAGES].value);
                debugLog('詳細画面：送信済みメッセージ情報を読み込みました', currentSentMessages);
            } catch (e) {
                debugLog('詳細画面：送信済みメッセージ情報のパースに失敗', e);
                currentSentMessages = {};
            }
        } else {
            currentSentMessages = {};
        }
        
        // カスタムドロップダウンコンテナの作成
        const dropdownContainer = document.createElement('div');
        dropdownContainer.id = 'custom_dropdown_chatwork_container';
        dropdownContainer.style.cssText = 'display: inline-block; margin: 0 12px; position: relative; vertical-align: middle;';
        
        // カスタムドロップダウンの作成
        const customDropdown = document.createElement('div');
        customDropdown.id = 'custom_dropdown_chatwork';
        customDropdown.style.cssText = DROPDOWN_STYLE;
        customDropdown.innerHTML = `
            <span style="display: block; width: calc(100% - 40px); overflow: hidden; text-overflow: ellipsis;">Chatwork通知を選択</span>
            <span style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none;">▼</span>
        `;
        
        // ドロップダウンメニューの作成
        const dropdownMenu = document.createElement('div');
        dropdownMenu.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e3e7e8;
            border-radius: 4px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            display: none;
            z-index: 1000;
            margin-top: 4px;
            min-width: 200px;
        `;
        
        const menuItems = [
            { value: 'setting', text: '設定報告' },
            { value: 'implementation', text: '実施報告' },
            { value: 'contract', text: '成約報告' },
            { value: 'cf_request', text: 'CFシート入力依頼' },
            { value: 'rejection', text: '不採用/失注報告' },
            { value: 'fee_negotiation', text: '手数料交渉相談' }
        ];
        
        menuItems.forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.style.cssText = `
                padding: 8px 12px;
                cursor: pointer;
                transition: background-color 0.2s;
                color: #3498db;
                font-size: 14px;
                white-space: nowrap;
            `;
            menuItem.textContent = item.text;
            menuItem.dataset.value = item.value;
            
            menuItem.onmouseover = function() {
                this.style.backgroundColor = '#dfeefc';
            };
            
            menuItem.onmouseout = function() {
                this.style.backgroundColor = 'transparent';
            };
            
            menuItem.onclick = async function() {
                dropdownMenu.style.display = 'none';
                customDropdown.querySelector('span').textContent = this.textContent;
                
                try {
                    switch (this.dataset.value) {
                        case 'setting':
                            await showSettingReportDialog(record);
                            break;
                        case 'implementation':
                            await showImplementationReportDialog(record);
                            break;
                        case 'contract':
                            // ドロップダウンから選択した場合は成約報告のみ
                            await showContractReportDialog(record);
                            break;
                        case 'cf_request':
                            await showCFRequestDialog(record);
                            break;
                        case 'rejection':
                            await showRejectionReportDialog(record);
                            break;
                        case 'fee_negotiation':
                            await showFeeNegotiationDialog(record);
                            break;
                    }
                } catch (error) {
                    handleError(error);
                }
                
                // リセット
                setTimeout(() => {
                    customDropdown.querySelector('span').textContent = 'Chatwork通知を選択';
                }, 100);
            };
            
            dropdownMenu.appendChild(menuItem);
        });
        
        // ドロップダウンクリックイベント
        customDropdown.onclick = function(e) {
            e.stopPropagation();
            dropdownMenu.style.display = dropdownMenu.style.display === 'none' ? 'block' : 'none';
        };
        
        // 外側クリックで閉じる（改善版）
        const closeDropdown = function(e) {
            if (!dropdownContainer.contains(e.target)) {
                dropdownMenu.style.display = 'none';
            }
        };
        
        // イベントリスナーは一度だけ追加
        document.removeEventListener('click', closeDropdown);
        document.addEventListener('click', closeDropdown);
        
        dropdownContainer.appendChild(customDropdown);
        dropdownContainer.appendChild(dropdownMenu);
        headerSpace.appendChild(dropdownContainer);
        
        return event;
    });

    // ==========================================
    // 計上日・返金日変更時の処理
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
    // Chatwork関連の関数（ダイアログ、メッセージ作成等）
    // ==========================================

    // 共通のダイアログスタイル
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
            </style>
        `;
    }

    // サジェスト付きドロップダウンを作成する関数（改善版）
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

    // サジェストドロップダウンのイベントを設定する関数（改善版）
    function setupSuggestDropdown(inputId, options, onChangeCallback) {
        setTimeout(() => {
            const input = document.getElementById(inputId);
            if (!input) return;
            
            const container = input.parentElement;
            const suggestionsList = container.querySelector('.suggestions-list');
            let isSelecting = false;
            
            // 入力時のイベント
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
            
            // フォーカス時のイベント
            input.addEventListener('focus', function() {
                if (!isSelecting && this.value === '') {
                    suggestionsList.innerHTML = options.map(opt => `
                        <div class="suggestion-item" data-value="${opt}">${opt}</div>
                    `).join('');
                    suggestionsList.style.display = 'block';
                    setupSuggestionItems(suggestionsList, input, onChangeCallback);
                }
            });
            
            // changeイベント
            if (onChangeCallback) {
                input.addEventListener('change', onChangeCallback);
            }
            
            // 外側クリックで閉じる
            const closeSuggestions = function(e) {
                if (!container.contains(e.target)) {
                    suggestionsList.style.display = 'none';
                    isSelecting = false;
                }
            };
            
            document.removeEventListener('click', closeSuggestions);
            document.addEventListener('click', closeSuggestions);
            
            // サジェストアイテムのイベントを設定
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

    // 事業所の所在地を取得
    async function getOfficeAddress(officeName) {
        try {
            const escapedOfficeName = officeName.replace(/"/g, '\\"');
            const query = `${FIELD_CODES.OFFICE_NAME} = "${escapedOfficeName}"`;
            
            debugLog('事業所検索クエリ:', query);
            
            const params = {
                app: OFFICE_APP_ID,
                query: query,
                fields: ['所在地', FIELD_CODES.OFFICE_NAME]
            };
            
            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
            debugLog('事業所検索結果:', resp);
            
            if (resp.records && resp.records.length > 0) {
                const matchedRecord = resp.records.find(record =>
                    record[FIELD_CODES.OFFICE_NAME] &&
                    record[FIELD_CODES.OFFICE_NAME].value === officeName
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

    // Chatworkへの送信（メッセージ保存機能付き）
    async function sendToChatwork(messageBody, messageType, record) {
        const CHATWORK_API_ENDPOINT = `https://api.chatwork.com/v2/rooms/${CHATWORK_ROOM_ID}/messages`;
        
        debugLog('Chatwork送信開始', { messageType, messageBody });
        
        const [response, status] = await kintone.proxy(
            CHATWORK_API_ENDPOINT,
            'POST',
            {
                'X-ChatWorkToken': CHATWORK_API_TOKEN,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            `body=${encodeURIComponent(messageBody)}`
        );
        
        const responseBody = response ? JSON.parse(response) : null;
        
        if (status === 200 && responseBody && responseBody.message_id) {
            debugLog('Chatwork送信成功', { messageId: responseBody.message_id });
            // 送信成功時にメッセージを保存（編集画面の場合）
            if (record) {
                saveSentMessageToField(record, messageType, messageBody);
            }
            return responseBody;
        } else {
            throw { name: 'ChatworkAPIError', response: responseBody };
        }
    }

    // エラーハンドリング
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
                <p style="text-align: left; margin-top: 1em;"><b>APIトークンは正しいですか？<br>トークンに必要な権限(スコープ)はありますか？</b><br>設定を再度ご確認ください。</p>
            `;
        }
        
        Swal.fire({ icon: 'error', title: title, html: html });
    }

    // ==========================================
    // 各種ダイアログ関数
    // ==========================================

    // 設定報告ダイアログ
    async function showSettingReportDialog(record) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        
        // 法人と事業所名のマッピングを作成
        const corpOfficeMap = {};
        if (record[FIELD_CODES.TABLE] && record[FIELD_CODES.TABLE].value) {
            record[FIELD_CODES.TABLE].value.forEach(row => {
                const corp = row.value[FIELD_CODES.CORPORATION] ? row.value[FIELD_CODES.CORPORATION].value : '';
                const office = row.value[FIELD_CODES.OFFICE_NAME] ? row.value[FIELD_CODES.OFFICE_NAME].value : '';
                const interviewDate = row.value[FIELD_CODES.INTERVIEW_DATE_TABLE] ? row.value[FIELD_CODES.INTERVIEW_DATE_TABLE].value : '';
                
                if (corp) {
                    if (!corpOfficeMap[corp]) {
                        corpOfficeMap[corp] = [];
                    }
                    corpOfficeMap[corp].push({
                        office: office,
                        interviewDate: interviewDate
                    });
                }
            });
        }
        
        const result = await Swal.fire({
            title: '設定報告',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>求職者名：</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>法人：</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '選択または入力してください')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎実施日：</label>
                        <input type="date" id="swal-interview-date">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎同行有無：</label>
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
                    <div class="swal-input-group">
                        <label>⚫︎面接会場：</label>
                        ${createSuggestDropdown('swal-office-select', officeNames, '事業所名を選択または入力')}
                        <input type="text" id="swal-office-address" placeholder="住所" style="margin-top: 8px;">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎当日面接担当者：</label>
                        <input type="text" id="swal-interviewer-name" placeholder="氏名">
                        <input type="text" id="swal-interviewer-phone" placeholder="電話番号" style="margin-top: 8px;">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎面接現場へ周知してもらえているか：</label>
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
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                // 事業所選択時のイベント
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
                
                // 法人選択時のイベント
                setupSuggestDropdown('swal-corporation', corporations, function() {
                    const selectedCorp = this.value;
                    if (selectedCorp && corpOfficeMap[selectedCorp]) {
                        const corpData = corpOfficeMap[selectedCorp];
                        if (corpData.length > 0) {
                            const firstData = corpData[0];
                            // 面接日_0_0の値を実施日に設定
                            if (firstData.interviewDate) {
                                document.getElementById('swal-interview-date').value = firstData.interviewDate;
                                debugLog(`法人選択により面接日_0_0の値(${firstData.interviewDate})を実施日に設定`);
                            }
                            if (firstData.office) {
                                document.getElementById('swal-office-select').value = firstData.office;
                                getOfficeAddress(firstData.office).then(address => {
                                    document.getElementById('swal-office-address').value = address || '';
                                }).catch(error => {
                                    console.error('住所取得エラー:', error);
                                });
                            }
                        }
                    }
                });
            },
            preConfirm: () => {
                const accompanyRadio = document.querySelector('input[name="accompany"]:checked');
                const notifiedRadio = document.querySelector('input[name="notified"]:checked');
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    interviewDate: document.getElementById('swal-interview-date').value,
                    accompany: accompanyRadio ? accompanyRadio.value : '',
                    office: document.getElementById('swal-office-select').value,
                    officeAddress: document.getElementById('swal-office-address').value,
                    interviewerName: document.getElementById('swal-interviewer-name').value,
                    interviewerPhone: document.getElementById('swal-interviewer-phone').value,
                    notified: notifiedRadio ? notifiedRadio.value : ''
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const previousMessage = getPreviousMessage(record, 'setting');
        const baseMessage = createSettingReportMessage(result.value);
        const messageBody = createQuotedMessage(previousMessage, baseMessage);
        
        debugLog('設定報告送信', { previousMessage, messageBody });
        
        await sendToChatwork(messageBody, 'setting', record);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // 実施報告ダイアログ
    async function showImplementationReportDialog(record, defaultCorporation = '') {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        
        const result = await Swal.fire({
            title: '実施報告',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>求職者名：</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>法人：</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '選択または入力してください', defaultCorporation)}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎ヨミ：</label>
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
                        <label>⚫︎求職者：</label>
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
                        <label>※「内定もらったら入社したい」ですか？：</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-offer-yes" name="offer" value="はい">
                                <label for="swal-offer-yes">はい</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-offer-no" name="offer" value="いいえ">
                                <label for="swal-offer-no">いいえ</label>
                            </div>
                        </div>
                        <label style="margin-top: 8px;">└理由：</label>
                        <textarea id="swal-offer-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-note">
                        ※以下は記入時に見れるようにラベル表示：いいところ、懸念点具体的なトークも含めてきく。ハード面（給与、距離、勤務時間）も含めて問題ないか？
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎今受けている会社での優先度：</label>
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
                        <label style="margin-top: 8px;">└理由：</label>
                        <textarea id="swal-priority-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎事業所：</label>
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
                        <label>※「内定」ですか？：</label>
                        <div class="swal-radio-group">
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-pass-yes" name="pass" value="はい">
                                <label for="swal-pass-yes">はい</label>
                            </div>
                            <div class="swal-radio-item">
                                <input type="radio" id="swal-pass-no" name="pass" value="いいえ">
                                <label for="swal-pass-no">いいえ</label>
                            </div>
                        </div>
                        <label style="margin-top: 8px;">└理由：</label>
                        <textarea id="swal-pass-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label><strong>◾️面接内容</strong></label>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎面接官：</label>
                        <input type="text" id="swal-interviewer" placeholder="名前・役職">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎人数：</label>
                        <input type="text" id="swal-number" placeholder="人数">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎面接官の雰囲気：</label>
                        <input type="text" id="swal-atmosphere">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎面接の流れ：</label>
                        <textarea id="swal-flow" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎面接での質問事項：</label>
                        <textarea id="swal-questions" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎合否LTは？：</label>
                        <input type="text" id="swal-lt" placeholder="日数">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎給与いくらか：</label>
                        <input type="text" id="swal-salary" placeholder="¥">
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
            },
            preConfirm: () => {
                const yomiRadio = document.querySelector('input[name="yomi"]:checked');
                const seekerRadio = document.querySelector('input[name="seeker"]:checked');
                const offerRadio = document.querySelector('input[name="offer"]:checked');
                const priorityRadio = document.querySelector('input[name="priority"]:checked');
                const officeRadio = document.querySelector('input[name="office"]:checked');
                const passRadio = document.querySelector('input[name="pass"]:checked');
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    yomi: yomiRadio ? yomiRadio.value : '',
                    seeker: seekerRadio ? seekerRadio.value : '',
                    offer: offerRadio ? offerRadio.value : '',
                    offerReason: document.getElementById('swal-offer-reason').value,
                    priority: priorityRadio ? priorityRadio.value : '',
                    priorityReason: document.getElementById('swal-priority-reason').value,
                    office: officeRadio ? officeRadio.value : '',
                    pass: passRadio ? passRadio.value : '',
                    passReason: document.getElementById('swal-pass-reason').value,
                    interviewer: document.getElementById('swal-interviewer').value,
                    number: document.getElementById('swal-number').value,
                    atmosphere: document.getElementById('swal-atmosphere').value,
                    flow: document.getElementById('swal-flow').value,
                    questions: document.getElementById('swal-questions').value,
                    lt: document.getElementById('swal-lt').value,
                    salary: document.getElementById('swal-salary').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const previousMessage = getPreviousMessage(record, 'implementation');
        const baseMessage = createImplementationReportMessage(result.value);
        const messageBody = createQuotedMessage(previousMessage, baseMessage);
        
        debugLog('実施報告送信', { previousMessage, messageBody });
        
        await sendToChatwork(messageBody, 'implementation', record);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // 成約報告ダイアログ
    async function showContractReportDialog(record) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        
        const result = await Swal.fire({
            title: '成約報告',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>求職者名：</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>法人：</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '選択または入力してください')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎成約金額：</label>
                        <input type="text" id="swal-amount" placeholder="¥">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎入社日：</label>
                        <input type="date" id="swal-join-date">
                    </div>
                    <div class="swal-input-group">
                        <label><strong>--プロセスの中で--</strong></label>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎良かった点：</label>
                        <textarea id="swal-good-points" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎改善点：</label>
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
            },
            preConfirm: () => {
                const joinDate = document.getElementById('swal-join-date').value;
                let joinDateFormatted = '';
                if (joinDate) {
                    const date = new Date(joinDate);
                    joinDateFormatted = `${date.getMonth() + 1}月${date.getDate()}日`;
                }
                
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    amount: document.getElementById('swal-amount').value,
                    joinDate: joinDateFormatted,
                    goodPoints: document.getElementById('swal-good-points').value,
                    improvements: document.getElementById('swal-improvements').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const previousMessage = getPreviousMessage(record, 'contract');
        const baseMessage = createContractReportMessage(result.value);
        const messageBody = createQuotedMessage(previousMessage, baseMessage);
        
        debugLog('成約報告送信', { previousMessage, messageBody });
        
        await sendToChatwork(messageBody, 'contract', record);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // CFシート入力依頼ダイアログ
    async function showCFRequestDialog(record) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        const wage = record[FIELD_CODES.WAGE] ? record[FIELD_CODES.WAGE].value : '';
        const expectedAmount = record[FIELD_CODES.EXPECTED_AMOUNT] ? record[FIELD_CODES.EXPECTED_AMOUNT].value : '';
        let paymentMonth = '';
        
        if (record[FIELD_CODES.EXPECTED_PAYMENT_DATE] && record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value) {
            const date = new Date(record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value);
            paymentMonth = `${date.getMonth() + 1}月`;
        }
        
        const result = await Swal.fire({
            title: 'CFシート入力依頼',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>⚫︎求職者名：</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎法人名：</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '選択または入力してください')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎想定年収：</label>
                        <input type="text" id="swal-wage" value="${wage}">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎紹介Fee(%)：</label>
                        <input type="text" id="swal-fee">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎紹介料：</label>
                        <input type="text" id="swal-expected-amount" value="${expectedAmount}">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎着金月：</label>
                        <input type="text" id="swal-payment-month" value="${paymentMonth}">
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
            },
            preConfirm: () => {
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    wage: document.getElementById('swal-wage').value,
                    fee: document.getElementById('swal-fee').value,
                    expectedAmount: document.getElementById('swal-expected-amount').value,
                    paymentMonth: document.getElementById('swal-payment-month').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const previousMessage = getPreviousMessage(record, 'cf_request');
        const baseMessage = createCFRequestMessage(result.value);
        const messageBody = createQuotedMessage(previousMessage, baseMessage);
        
        debugLog('CFシート入力依頼送信', { previousMessage, messageBody });
        
        await sendToChatwork(messageBody, 'cf_request', record);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // 不採用/失注報告ダイアログ
    async function showRejectionReportDialog(record) {
        const corporations = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.CORPORATION);
        
        const result = await Swal.fire({
            title: '不採用/失注報告',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>求職者名：</label>
                        <input type="text" id="swal-name" value="${record[FIELD_CODES.NAME].value}" readonly>
                    </div>
                    <div class="swal-input-group">
                        <label>法人：</label>
                        ${createSuggestDropdown('swal-corporation', corporations, '選択または入力してください')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎不採用/失注理由：</label>
                        <textarea id="swal-reason" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎改善案(次回同じ失敗をしないため)：</label>
                        <textarea id="swal-improvement" rows="3"></textarea>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎NA：</label>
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
            },
            preConfirm: () => {
                return {
                    name: document.getElementById('swal-name').value,
                    corporation: document.getElementById('swal-corporation').value,
                    reason: document.getElementById('swal-reason').value,
                    improvement: document.getElementById('swal-improvement').value,
                    na: document.getElementById('swal-na').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const previousMessage = getPreviousMessage(record, 'rejection');
        const baseMessage = createRejectionReportMessage(result.value);
        const messageBody = createQuotedMessage(previousMessage, baseMessage);
        
        debugLog('不採用/失注報告送信', { previousMessage, messageBody });
        
        await sendToChatwork(messageBody, 'rejection', record);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // 手数料交渉相談ダイアログ
    async function showFeeNegotiationDialog(record) {
        const officeNames = getTableFieldValues(record, FIELD_CODES.TABLE, FIELD_CODES.OFFICE_NAME);
        
        const result = await Swal.fire({
            title: '手数料交渉相談',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>⚫︎事業所名：</label>
                        ${createSuggestDropdown('swal-office-name', officeNames, '選択または入力してください')}
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎住所：</label>
                        <input type="text" id="swal-address">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎HP URL：</label>
                        <input type="text" id="swal-url">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎希望手数料：</label>
                        <input type="text" id="swal-desired-fee">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎交渉が必要な理由：</label>
                        <textarea id="swal-reason" rows="3"></textarea>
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
                setupSuggestDropdown('swal-office-name', officeNames, async function() {
                    const selectedOffice = this.value;
                    if (selectedOffice && officeNames.includes(selectedOffice)) {
                        try {
                            const address = await getOfficeAddress(selectedOffice);
                            document.getElementById('swal-address').value = address || '';
                        } catch (error) {
                            console.error('住所取得エラー:', error);
                        }
                    }
                });
            },
            preConfirm: () => {
                return {
                    officeName: document.getElementById('swal-office-name').value,
                    address: document.getElementById('swal-address').value,
                    url: document.getElementById('swal-url').value,
                    desiredFee: document.getElementById('swal-desired-fee').value,
                    reason: document.getElementById('swal-reason').value
                };
            }
        });
        
        if (!result.isConfirmed) return;
        
        const previousMessage = getPreviousMessage(record, 'fee_negotiation');
        const baseMessage = createFeeNegotiationMessage(result.value);
        const messageBody = createQuotedMessage(previousMessage, baseMessage);
        
        debugLog('手数料交渉相談送信', { previousMessage, messageBody });
        
        await sendToChatwork(messageBody, 'fee_negotiation', record);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // ==========================================
    // メッセージ作成関数群
    // ==========================================

    function createSettingReportMessage(data) {
        const interviewDate = data.interviewDate ? new Date(data.interviewDate) : null;
        const interviewDateStr = interviewDate ? 
            `${interviewDate.getMonth() + 1}月${interviewDate.getDate()}日` : '';
        
        return [
            '[toall]',
            `担当者：${getLoginUserName()}`,
            `【設定報告】`,
            `${data.name}様×${data.corporation}様`,
            `⚫︎実施日：${interviewDateStr}`,
            `⚫︎同行有無：${data.accompany}`,
            `⚫︎面接会場：${data.office} / ${data.officeAddress}`,
            `⚫︎当日面接担当者：${data.interviewerName} ${data.interviewerPhone}`,
            `⚫︎面接現場へ周知してもらえているか：${data.notified}`
        ].join('\n');
    }

    function createImplementationReportMessage(data) {
        return [
            '[toall]',
            `担当者：${getLoginUserName()}`,
            `【実施報告】${data.name}様×${data.corporation}様`,
            `⚫︎ヨミ：${data.yomi}`,
            '',
            `⚫︎求職者：${data.seeker}`,
            `　※「内定もらったら入社したい」ですか？：${data.offer}`,
            `　　└理由：${data.offerReason}`,
            '',
            `⚫︎今受けている会社での優先度：${data.priority}`,
            `　　└理由：${data.priorityReason}`,
            '',
            `⚫︎事業所：${data.office}`,
            `　※「内定」ですか？：${data.pass}`,
            `　└理由：${data.passReason}`,
            '',
            `◾️面接内容`,
            `⚫︎面接官：${data.interviewer}`,
            `⚫︎人数：${data.number}人`,
            `⚫︎面接官の雰囲気：${data.atmosphere}`,
            `⚫︎面接の流れ：${data.flow}`,
            `⚫︎面接での質問事項：${data.questions}`,
            `⚫︎合否LTは？：${data.lt}日`,
            `⚫︎給与いくらか：¥${data.salary}`
        ].join('\n');
    }

    function createContractReportMessage(data) {
        return [
            '[toall]',
            `担当者：${getLoginUserName()}`,
            `【成約報告】${data.name}様×${data.corporation}様`,
            `⚫︎成約金額：¥${data.amount}`,
            `⚫︎入社日：${data.joinDate}`,
            `--プロセスの中で--`,
            `⚫︎良かった点：${data.goodPoints}`,
            `⚫︎改善点：${data.improvements}`
        ].join('\n');
    }

    function createCFRequestMessage(data) {
        return [
            '[toall]',
            `担当者：${getLoginUserName()}`,
            `【CFシート入力依頼】`,
            `⚫︎求職者名：${data.name}`,
            `⚫︎法人名：${data.corporation}`,
            `⚫︎想定年収：${data.wage}`,
            `⚫︎紹介Fee(%)：${data.fee}`,
            `⚫︎紹介料：${data.expectedAmount}`,
            `⚫︎着金月：${data.paymentMonth}`
        ].join('\n');
    }

    function createRejectionReportMessage(data) {
        return [
            '[toall]',
            `担当者：${getLoginUserName()}`,
            `【不採用/失注報告】${data.name}様×${data.corporation}様`,
            `⚫︎不採用/失注理由：${data.reason}`,
            `⚫︎改善案(次回同じ失敗をしないため)：${data.improvement}`,
            `⚫︎NA：${data.na}`
        ].join('\n');
    }

    function createFeeNegotiationMessage(data) {
        return [
            '[toall]',
            `担当者：${getLoginUserName()}`,
            `【手数料交渉相談】`,
            `⚫︎事業所名：${data.officeName}様`,
            `⚫︎住所：${data.address}`,
            `⚫︎HP URL：${data.url}`,
            `⚫︎希望手数料：${data.desiredFee}`,
            `⚫︎交渉が必要な理由：${data.reason}`
        ].join('\n');
    }

})();
