(function() {
    'use strict';

    // ==========================================
    // 共通で使用するフィールドコードの定義
    // ==========================================
    const FIELD_CODES = {
        // ステータス関連
        STATUS: '現状ステータス',
        CALL_STATUS: '架電状況',
        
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

        // その他
        CALL_TIME: '架電時刻',
        AFTER_CONTRACT_CANCEL: '成約後キャンセル',
        CONTRACT_DESTINATION: '成約先',
        WAGE_AMOUNT: '賃金の額等',
        FEE_PERCENTAGE: '手数料割合等'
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
        FIELD_CODES.WAGE_AMOUNT,
        FIELD_CODES.FEE_PERCENTAGE,
        FIELD_CODES.EXPECTED_PAYMENT_DATE
    ];

    // ==========================================
    // デバッグ用ユーティリティ関数
    // ==========================================
    
    // デバッグログ（本番環境では無効化可能）
    const DEBUG = true;
    function debugLog(message, data) {
        if (DEBUG) {
            if (data) {
                console.log(`[DEBUG] ${message}`, data);
            } else {
                console.log(`[DEBUG] ${message}`);
            }
        }
    }

    // 日付設定ユーティリティ関数
    function setDateByStatus(record, statusValue) {
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD形式の日付
        
        debugLog(`現状ステータス変更: ${statusValue}`);
        
        // 現状ステータスの値に応じて該当フィールドが空白であれば日付を設定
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

    // ==========================================
    // 1. 成約時のバリデーション（入職日が必須）
    // ==========================================
    kintone.events.on('app.record.edit.submit', function(event) {
        try {
            const record = event.record;
            const statusValue = record[FIELD_CODES.STATUS].value;
            const dateValue = record[FIELD_CODES.ENTRY_DATE].value;

            debugLog('成約バリデーション処理開始', { statusValue, dateValue });

            // 「現状ステータス」が「成約」の場合、「入職日」を入力必須にする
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
    // 2. 担当者情報関連の処理
    // ==========================================
    
    // 2.1 営業担当変更時に前の情報を保存
    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.SALES_REP], function(event) {
        try {
            const record = event.record;
            const salesRep = record[FIELD_CODES.SALES_REP].value;
            
            debugLog('営業担当変更イベント', { 
                新しい営業担当: salesRep.length > 0 ? salesRep[0].name : '未選択',
                現在の担当情報: record[FIELD_CODES.REP_INFO].value 
            });

            // 担当情報の保存処理（空白でもコピー処理を実施）
            if (record[FIELD_CODES.REP_INFO]) {
                record[FIELD_CODES.PREV_REP_INFO].value = record[FIELD_CODES.REP_INFO].value;
                debugLog('担当情報を変更前担当情報にコピー', record[FIELD_CODES.REP_INFO].value);
                
                // 「変更前担当情報」からログイン名を取得して「変更前営業担当」にセット
                if (record[FIELD_CODES.PREV_REP_INFO].value) {
                    const userCodes = record[FIELD_CODES.PREV_REP_INFO].value.split(',').map(code => code.trim());
                    record[FIELD_CODES.PREV_SALES_REP].value = userCodes.map(code => ({
                        code: code,
                    }));
                    debugLog('変更前営業担当にセット', userCodes);
                }
            }

            // 割当日の保存処理（担当情報の有無に関わらず独立して処理）
            if (record[FIELD_CODES.ASSIGN_DATE]) {
                record[FIELD_CODES.PREV_ASSIGN_DATE].value = record[FIELD_CODES.ASSIGN_DATE].value;
                debugLog(`割当日の値(${record[FIELD_CODES.ASSIGN_DATE].value})を変更前割当日にコピー`);
            } else {
                debugLog('割当日フィールドが存在しないため、コピー処理をスキップします');
            }

            // 営業担当の値に基づいて担当情報を更新
            if (salesRep.length === 0) {
                // 営業担当が空の場合、担当情報も空にする
                record[FIELD_CODES.REP_INFO].value = '';
                debugLog('営業担当が空のため、担当情報をクリア');
            } else {
                // 営業担当が選択されている場合、最初のユーザーのログイン名を取得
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

    // 2.2 編集画面表示時に変更前情報をクリア
    kintone.events.on('app.record.edit.show', function(event) {
        try {
            debugLog('編集画面表示イベント - 変更前情報のクリア処理開始');
            
            // ユーザー選択フィールド: 変更前営業担当の値をクリア
            event.record[FIELD_CODES.PREV_SALES_REP].value = [];

            // テキストフィールド: 変更前担当情報の値をクリア
            event.record[FIELD_CODES.PREV_REP_INFO].value = '';
            
            // 日付フィールド: 変更前割当日の値をクリア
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
            
            debugLog('編集画面表示イベント - 変更前情報のクリア処理完了');
            return event;
        } catch (error) {
            console.error('値のクリア中にエラーが発生しました:', error);
            return event;
        }
    });

    // 2.3 営業担当が空の場合、担当情報もクリア（この関数は2.1に統合）
    // この処理は2.1の営業担当変更イベントに統合したため削除

    // 2.4 編集画面表示時に担当情報が空ならセット
    kintone.events.on(['app.record.edit.show', 'app.record.edit.submit', 'app.record.index.edit.show', 
                      'app.record.index.edit.submit'], function(event) {
        const record = event.record;
        
        // 担当情報フィールドが空かどうかを確認
        if (!record[FIELD_CODES.REP_INFO].value) {
            try {
                // 営業担当フィールドからログイン名を取得
                const salesRep = record[FIELD_CODES.SALES_REP].value;
                if (salesRep.length > 0) {
                    const loginName = salesRep[0].code; // 最初のユーザーのログイン名を取得
                    
                    // 担当情報フィールドにログイン名をセット
                    record[FIELD_CODES.REP_INFO].value = loginName;
                    debugLog(`編集画面表示時: 担当情報が空のため、営業担当のログイン名(${loginName})をセット`);
                }
            } catch (error) {
                console.error('営業担当フィールドの値取得に失敗しました: ', error);
            }
        }
        
        return event;
    });

    // ==========================================
    // 3. ステータス変更時の処理
    // ==========================================
    
    // 3.1 架電状況が「通電」になった場合の処理
    kintone.events.on(['app.record.create.change.' + FIELD_CODES.CALL_STATUS, 
                      'app.record.edit.change.' + FIELD_CODES.CALL_STATUS], function(event) {
        var record = event.record;
        
        // 架電状況フィールドが「通電」になった場合
        if (record[FIELD_CODES.CALL_STATUS].value === '通電') {
            debugLog('架電状況が「通電」に変更されました');
            
            // 現状ステータスを「通電」に変更
            record[FIELD_CODES.STATUS].value = '通電';
            
            // 現在の日時を取得
            var now = new Date();
            
            // 通電日に本日の日付を設定
            var formattedDate = now.getFullYear() + '-' + 
                                ('0' + (now.getMonth() + 1)).slice(-2) + '-' + 
                                ('0' + now.getDate()).slice(-2);
            record[FIELD_CODES.CALL_DATE].value = formattedDate;
            debugLog(`通電日に本日の日付(${formattedDate})を設定`);
            
            // 架電時刻に現在の時間を設定
            var formattedTime = ('0' + now.getHours()).slice(-2) + ':' + 
                                ('0' + now.getMinutes()).slice(-2);
            record[FIELD_CODES.CALL_TIME].value = formattedTime;
            debugLog(`架電時刻に現在時刻(${formattedTime})を設定`);
        }
        
        return event;
    });

    // 3.2 現状ステータス変更時の日付設定（高優先度で処理）
    kintone.events.on(['app.record.create.change.' + FIELD_CODES.STATUS, 
                       'app.record.edit.change.' + FIELD_CODES.STATUS,
                       'app.record.create.show',
                       'app.record.edit.show'], function(event) {
        try {
            const record = event.record;
            const statusValue = record[FIELD_CODES.STATUS].value;
            
            debugLog('現状ステータス変更/表示イベント', { statusValue });
            
            // 現状ステータスが設定されていれば日付自動設定処理を実行
            if (statusValue) {
                setDateByStatus(record, statusValue);
            }
            
            return event;
        } catch (error) {
            console.error('現状ステータス変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // 4. 日付計算関連の処理
    // ==========================================
    
    // 4.1 返金発生日変更時の処理
    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.REFUND_OCCURRENCE_DATE, 
                      'app.record.create.change.' + FIELD_CODES.REFUND_OCCURRENCE_DATE], function(event) {
        try {
            const record = event.record;
            const refundDate = record[FIELD_CODES.REFUND_OCCURRENCE_DATE].value;

            debugLog('返金発生日変更イベント', { refundDate });

            if (refundDate) {
                // 返金発生日を元に翌月末を計算
                const date = new Date(refundDate);
                const nextMonth = date.getMonth() + 1; // 翌月
                const year = date.getFullYear();

                // 翌月末日を計算
                const lastDayOfNextMonth = new Date(year, nextMonth + 1, 0); // 翌月+1月の0日目＝翌月末日
                const formattedDate = lastDayOfNextMonth.toISOString().split('T')[0];

                // フィールドに値をセット
                record[FIELD_CODES.REFUND_DATE].value = formattedDate; // yyyy-mm-dd形式
                debugLog(`返金日に翌月末(${formattedDate})を設定`);
            } else {
                // 返金発生日が空の場合、返金日もクリア
                record[FIELD_CODES.REFUND_DATE].value = '';
                debugLog('返金発生日が空のため、返金日をクリア');
            }
        } catch (error) {
            console.error('返金日設定エラー:', error);
            event.error = '返金日の計算中にエラーが発生しました。';
        }

        return event;
    });

    // 4.2 入職日変更時の処理（着金予定日を翌月末に設定）
    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.ENTRY_DATE, 
                      'app.record.create.change.' + FIELD_CODES.ENTRY_DATE], function(event) {
        try {
            const record = event.record;
            const entryDate = record[FIELD_CODES.ENTRY_DATE].value;

            debugLog('入職日変更イベント', { entryDate });

            if (entryDate) {
                // 入職日を元に翌月末を計算
                const date = new Date(entryDate);
                const nextMonth = date.getMonth() + 1; // 翌月
                const year = date.getFullYear();

                // 翌月末日を計算
                const lastDayOfNextMonth = new Date(year, nextMonth + 1, 0); // 翌月+1月の0日目＝翌月末日
                const formattedDate = lastDayOfNextMonth.toISOString().split('T')[0];

                // フィールドに値をセット
                record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value = formattedDate; // yyyy-mm-dd形式
                debugLog(`着金予定日に翌月末(${formattedDate})を設定`);
            } else {
                // 入職日が空の場合、着金予定日もクリア
                record[FIELD_CODES.EXPECTED_PAYMENT_DATE].value = '';
                debugLog('入職日が空のため、着金予定日をクリア');
            }
        } catch (error) {
            console.error('着金予定日設定エラー:', error);
            event.error = '着金予定日の計算中にエラーが発生しました。';
        }

        return event;
    });

    // 4.3 計上日変更時の処理
    kintone.events.on('app.record.edit.change.' + FIELD_CODES.POSTING_DATE, function(event) {
        try {
            var record = event.record;

            // 計上日保存用の値を変更時売上日にセット
            record[FIELD_CODES.CHANGE_SALES_DATE].value = record[FIELD_CODES.POSTING_DATE_BACKUP].value;
            debugLog(`計上日変更: 保存用の値(${record[FIELD_CODES.POSTING_DATE_BACKUP].value})を変更時売上日にセット`);

            return event;
        } catch (error) {
            console.error('計上日変更処理中のエラー:', error);
            return event;
        }
    });

    // 4.4 返金日変更時の処理
    kintone.events.on('app.record.edit.change.' + FIELD_CODES.REFUND_DATE, function(event) {
        try {
            var record = event.record;

            // 返金日保存用の値を変更時返金日にセット
            record[FIELD_CODES.CHANGE_REFUND_DATE].value = record[FIELD_CODES.REFUND_DATE_BACKUP].value;
            debugLog(`返金日変更: 保存用の値(${record[FIELD_CODES.REFUND_DATE_BACKUP].value})を変更時返金日にセット`);

            return event;
        } catch (error) {
            console.error('返金日変更処理中のエラー:', error);
            return event;
        }
    });

    // ==========================================
    // 5. 金額関連の処理
    // ==========================================
    
    // 5.1 確定金額変更時に着金額にコピー
    kintone.events.on(['app.record.create.change.' + FIELD_CODES.CONFIRMED_AMOUNT, 
                      'app.record.edit.change.' + FIELD_CODES.CONFIRMED_AMOUNT], function(event) {
        var record = event.record;

        // 確定金額の値を着金額にコピー
        record[FIELD_CODES.PAYMENT_AMOUNT].value = record[FIELD_CODES.CONFIRMED_AMOUNT].value;
        debugLog(`確定金額(${record[FIELD_CODES.CONFIRMED_AMOUNT].value})を着金額にコピー`);

        return event;
    });

    // ==========================================
    // 6. キャンセル処理
    // ==========================================
    
    // 6.1 成約後キャンセルチェック時の処理
    kintone.events.on(['app.record.edit.change.' + FIELD_CODES.AFTER_CONTRACT_CANCEL, 
                      'app.record.create.change.' + FIELD_CODES.AFTER_CONTRACT_CANCEL], function(event) {
        try {
            const record = event.record;
            const isChecked = record[FIELD_CODES.AFTER_CONTRACT_CANCEL].value.includes('✔');
            
            debugLog('成約後キャンセル変更イベント', { isChecked });

            // チェックがついている場合
            if (isChecked) {
                debugLog('成約後キャンセルにチェックされました');
                
                // 「計上日」の値を「変更時売上日」にコピー
                if (record[FIELD_CODES.POSTING_DATE] && record[FIELD_CODES.POSTING_DATE].value) {
                    record[FIELD_CODES.CHANGE_SALES_DATE].value = record[FIELD_CODES.POSTING_DATE].value;
                    debugLog(`計上日(${record[FIELD_CODES.POSTING_DATE].value})を変更時売上日にコピー`);
                }

                // 指定フィールドを空白にする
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

})();