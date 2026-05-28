/*
(function() {
    'use strict';

    // フィールドコードを変数に格納
    const STATUS_FIELD_CODE = '現状ステータス'; // 「現状ステータス」のフィールドコード
    const DATE_FIELD_CODE = '入職日';          // 「入職日」のフィールドコード

    // レコード保存前イベント
    kintone.events.on('app.record.edit.submit', function(event) {
        try {
            const record = event.record;

            // 「現状ステータス」と「入職日」の値を取得
            const statusValue = record[STATUS_FIELD_CODE].value;
            const dateValue = record[DATE_FIELD_CODE].value;

            // 条件を満たす場合はエラーを表示
            if (statusValue === '成約' && !dateValue) {
                event.error = '「現状ステータス」が「成約」の場合、「入職日」を入力してください。';
                return event;
            }

            return event; // 問題がなければそのまま保存
        } catch (error) {
            // 例外処理
            console.error('エラーが発生しました:', error);
            event.error = 'システムエラーが発生しました。管理者にお問い合わせください。';
            return event;
        }
    });
})();


(function() {
    'use strict';

    // フィールドコードを変数に設定
    const SALES_REP_FIELD = '営業担当'; // 「営業担当」
    const INFO_FIELD = '担当情報'; // 「担当情報」
    const PREVIOUS_INFO_FIELD = '変更前担当情報'; // 「変更前担当情報」
    const PREVIOUS_SALES_REP_FIELD = '変更前営業担当'; // 「変更前営業担当」ユーザー選択フィールド
    const ASSIGN_DATE_FIELD = '割当日'; // 「割当日」
    const PREVIOUS_ASSIGN_DATE_FIELD = '変更前割当日'; // 「変更前割当日」

    // 「営業担当」フィールドが変更されたときのイベント
    kintone.events.on(['app.record.edit.change.' + SALES_REP_FIELD], function(event) {
        try {
            const record = event.record;

            // 「担当情報」が空白の場合はコピーしない
            if (!record[INFO_FIELD].value) {
                console.log('「担当情報」が空白のため、コピー処理をスキップします。');
                return event; // 処理をそのまま終了
            }

            // 「担当情報」を「変更前担当情報」にコピー
            record[PREVIOUS_INFO_FIELD].value = record[INFO_FIELD].value;

            // 「変更前担当情報」からログイン名を取得して「変更前営業担当」にセット
            if (record[PREVIOUS_INFO_FIELD].value) {
                const userCodes = record[PREVIOUS_INFO_FIELD].value.split(',').map(code => code.trim());
                record[PREVIOUS_SALES_REP_FIELD].value = userCodes.map(code => ({
                    code: code, // ユーザーコードを設定
                }));
            }

            // 「割当日」を「変更前割当日」にセット
            if (record[ASSIGN_DATE_FIELD] && record[ASSIGN_DATE_FIELD].value) {
                record[PREVIOUS_ASSIGN_DATE_FIELD].value = record[ASSIGN_DATE_FIELD].value;
                console.log(`「割当日」の値を「変更前割当日」にコピーしました: ${record[ASSIGN_DATE_FIELD].value}`);
            } else {
                console.log('「割当日」が空白のため、コピー処理をスキップします。');
            }

            return event; // イベントを返すことで変更を適用
        } catch (error) {
            console.error('Error during field update:', error);
            return event; // エラーが発生しても変更は無視
        }
    });
})();


(function() {
    'use strict';

    // フィールドコードの定義
    const FIELD_CODE_SALES_PERSON = '変更前営業担当'; // 実際のフィールドコードに置き換えてください
    const FIELD_CODE_CONTACT_INFO = '変更前担当情報'; // 実際のフィールドコードに置き換えてください
    const FIELD_CODE_date = '変更前割当日'; // 実際のフィールドコードに置き換えてください


    // 編集画面を開いたときのイベント
    kintone.events.on('app.record.edit.show', function(event) {
        try {
            // ユーザー選択フィールド: 変更前営業担当の値をクリア
            event.record[FIELD_CODE_SALES_PERSON].value = [];

            // テキストフィールド: 変更前担当情報の値をクリア
            event.record[FIELD_CODE_CONTACT_INFO].value = '';
            
            // テキストフィールド: 変更前担当情報の値をクリア
            event.record[FIELD_CODE_date].value = '';            

            // 更新された値を返す
            return event;
        } catch (error) {
            console.error('値のクリア中にエラーが発生しました:', error);
            return event;
        }
    });
})();





//クリアする
(function() {
    'use strict';
    
    // フィールドコードの設定
    const SALES_REP_FIELD = '営業担当'; // ユーザー選択フィールドのフィールドコード
    const REP_INFO_FIELD = '担当情報'; // 文字列フィールドのフィールドコード
    
    // レコード編集画面が表示されたとき、および営業担当フィールドが変更されたときに処理を実行
    kintone.events.on(['app.record.edit.show', 'app.record.create.show', 'app.record.edit.change.' + SALES_REP_FIELD, 'app.record.create.change.' + SALES_REP_FIELD], function(event) {
        const record = event.record;
        
        // 営業担当フィールドの値を確認
        const salesRep = record[SALES_REP_FIELD].value;
        
        if (salesRep.length === 0) {
            // 営業担当が空の場合、担当情報も空にする
            record[REP_INFO_FIELD].value = '';
        } else {
            // 営業担当が選択されている場合、最初のユーザーのログイン名を取得
            const loginName = salesRep[0].code;
            record[REP_INFO_FIELD].value = loginName;
        }
        
        return event;
    });
})();


//ｾｯﾄ
(function() {
    'use strict';
    
    // フィールドコードの設定
    const SALES_REP_FIELD = '営業担当'; // ユーザー選択フィールドのフィールドコード
    const REP_INFO_FIELD = '担当情報'; // 文字列フィールドのフィールドコード
    
    // レコード編集画面が表示されたときに処理を実行
    kintone.events.on(['app.record.edit.show','app.record.edit.submit','app.record.index.edit.show','app.record.index.edit.submit'], function(event) {
        const record = event.record;
        
        // 担当情報フィールドが空かどうかを確認
        if (!record[REP_INFO_FIELD].value) {
            try {
                // 営業担当フィールドからログイン名を取得
                const salesRep = record[SALES_REP_FIELD].value;
                if (salesRep.length > 0) {
                    const loginName = salesRep[0].code; // 最初のユーザーのログイン名を取得
                    
                    // 担当情報フィールドにログイン名をセット
                    record[REP_INFO_FIELD].value = loginName;
                }
            } catch (error) {
                console.error('営業担当フィールドの値取得に失敗しました: ', error);
            }
        }
        
        return event;
    });
})();


//現状ステータスを「通電」に変更
(function() {
    "use strict";
    
    kintone.events.on(['app.record.create.change.架電状況', 'app.record.edit.change.架電状況'], function(event) {
        var record = event.record;
        
        // 架電状況フィールドが「通電」になった場合
        if (record.架電状況.value === '通電') {
            // 現状ステータスを「通電」に変更
            record.現状ステータス.value = '通電';
            
            // 現在の日時を取得
            var now = new Date();
            
            // 通電日に本日の日付を設定
            var formattedDate = now.getFullYear() + '-' + 
                                ('0' + (now.getMonth() + 1)).slice(-2) + '-' + 
                                ('0' + now.getDate()).slice(-2);
            record.通電日.value = formattedDate;
            
            // 架電時刻に現在の時間を設定
            var formattedTime = ('0' + now.getHours()).slice(-2) + ':' + 
                                ('0' + now.getMinutes()).slice(-2);
            record.架電時刻.value = formattedTime;
        }
        
        return event;
    });
})();


//現状ステータス　
(function() {
    "use strict";

    // フィールドコードの設定
    const STATUS_FIELD = '現状ステータス';
    const DATE_FIELDS = {
        '通電': '通電日',
        '面談': '面談日',
        '本提案': '本提案日',
        '面接': '面接日',        
        '設定': '設定日',
        '成約': '成約日'
    };

    kintone.events.on(['app.record.create.change.' + STATUS_FIELD, 'app.record.edit.change.' + STATUS_FIELD], function(event) {
        const record = event.record;
        const statusValue = record[STATUS_FIELD].value;
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD形式の日付

        // 現状ステータスの値に応じて該当フィールドが空白であれば日付を設定
        if (DATE_FIELDS[statusValue]) {
            const targetField = DATE_FIELDS[statusValue];
            if (!record[targetField].value) { // フィールドが空白であることを確認
                record[targetField].value = today;
            }
        }

        return event;
    });
})();




(function() {
    'use strict';

    // 面接日のフィールドコード
    var interviewDateField = '面接日'; // 面接日のフィールドコード
    var backupDateField = '変更前面接日'; // コピー先フィールドのコード

    // 編集画面表示時のイベント
    kintone.events.on('app.record.edit.show', function(event) {
        try {
            var record = event.record;

            // 面接日の値を取得
            var interviewDate = record[interviewDateField].value;

            // コピー先フィールドに値を設定
            if (interviewDate) {
                record[backupDateField].value = interviewDate;
            } else {
                console.warn('面接日の値が存在しません。');
            }

            return event;

        } catch (error) {
            console.error('エラーが発生しました:', error);
            // エラー時はそのまま処理を続ける
            return event;
        }
    });
})();



//返金期日

(function() {
    'use strict';

    // フィールドコードを変数として定義
    const REFUND_DATE_FIELD = '返金発生日'; // 返金発生日のフィールドコード
    const SETTLEMENT_DATE_FIELD = '返金日'; // 返金日のフィールドコード

    // レコード編集画面および詳細画面でのイベント
    kintone.events.on(['app.record.edit.change.' + REFUND_DATE_FIELD, 'app.record.create.change.' + REFUND_DATE_FIELD], function(event) {
        try {
            const record = event.record;
            const refundDate = record[REFUND_DATE_FIELD].value;

            if (refundDate) {
                // 返金発生日を元に翌月末を計算
                const date = new Date(refundDate);
                const nextMonth = date.getMonth() + 1; // 翌月
                const year = date.getFullYear();

                // 翌月末日を計算
                const lastDayOfNextMonth = new Date(year, nextMonth + 1, +1); // 翌月+1月の0日目＝翌月末日

                // フィールドに値をセット
                record[SETTLEMENT_DATE_FIELD].value = lastDayOfNextMonth.toISOString().split('T')[0]; // yyyy-mm-dd形式
            } else {
                // 返金発生日が空の場合、返金日もクリア
                record[SETTLEMENT_DATE_FIELD].value = '';
            }
        } catch (error) {
            console.error('返金日設定エラー:', error);
            event.error = '返金日の計算中にエラーが発生しました。';
        }

        return event;
    });
})();


//返金期日

(function() {
    'use strict';

    // フィールドコードを変数として定義
    const REFUND_DATE_FIELD = '入職日'; // 返金発生日のフィールドコード
    const SETTLEMENT_DATE_FIELD = '着金予定日_月'; // 返金日のフィールドコード

    // レコード編集画面および詳細画面でのイベント
    kintone.events.on(['app.record.edit.change.' + REFUND_DATE_FIELD, 'app.record.create.change.' + REFUND_DATE_FIELD], function(event) {
        try {
            const record = event.record;
            const refundDate = record[REFUND_DATE_FIELD].value;

            if (refundDate) {
                // 返金発生日を元に翌月末を計算
                const date = new Date(refundDate);
                const nextMonth = date.getMonth() + 1; // 翌月
                const year = date.getFullYear();

                // 翌月末日を計算
                const lastDayOfNextMonth = new Date(year, nextMonth + 1, +1); // 翌月+1月の0日目＝翌月末日

                // フィールドに値をセット
                record[SETTLEMENT_DATE_FIELD].value = lastDayOfNextMonth.toISOString().split('T')[0]; // yyyy-mm-dd形式
            } else {
                // 返金発生日が空の場合、返金日もクリア
                record[SETTLEMENT_DATE_FIELD].value = '';
            }
        } catch (error) {
            console.error('返金日設定エラー:', error);
            event.error = '返金日の計算中にエラーが発生しました。';
        }

        return event;
    });
})();

//着金額
(function () {
    "use strict";

    // イベントを登録（確定金額が変更されたとき）
    kintone.events.on(['app.record.create.change.確定金額', 'app.record.edit.change.確定金額'], function (event) {
        var record = event.record;

        // 確定金額の値を着金額にコピー
        record["着金額"].value = record["確定金額"].value;

        return event;
    });
})();


(function() {
    'use strict';

    // フィールドコードの変数定義
    const CANCEL_FIELD_CODE = '成約後キャンセル'; // チェックボックスフィールド
    const DATE_FIELD_CODE = '計上日'; // コピー元のフィールド
    const BACKUP_DATE_FIELD_CODE = '変更時売上日'; // コピー先のフィールド
    const FIELDS_TO_CLEAR = [
        '計上日',
        '入職日',
        '確定金額',
        '成約先',
        '賃金の額等',
        '手数料割合等',
        '着金予定日_月'
    ];

    // レコード編集・追加時のイベントに紐づけ
    kintone.events.on(['app.record.edit.change.' + CANCEL_FIELD_CODE, 'app.record.create.change.' + CANCEL_FIELD_CODE], function(event) {
        try {
            const record = event.record;

            // チェックがついている場合
            if (record[CANCEL_FIELD_CODE].value.includes('✔')) {
                // 「計上日」の値を「変更前計上日」にコピー
                if (record[DATE_FIELD_CODE] && record[DATE_FIELD_CODE].value) {
                    record[BACKUP_DATE_FIELD_CODE].value = record[DATE_FIELD_CODE].value;
                }

                // 指定フィールドを空白にする
                FIELDS_TO_CLEAR.forEach(fieldCode => {
                    if (record[fieldCode]) {
                        record[fieldCode].value = '';
                    }
                });
            }

            return event;
        } catch (error) {
            console.error('エラーが発生しました: ', error);
            throw error;
        }
    });
})();


(function() {
    'use strict';

    // フィールドコードを変数で定義
    var CHANGE_SALES_DATE = '変更時売上日'; // 変更時売上日のフィールドコード
    var CHANGE_REFUND_DATE = '変更時返金日'; // 変更時返金日のフィールドコード
    var SALES_DATE = '計上日'; // 計上日のフィールドコード
    var REFUND_DATE = '返金日'; // 返金日のフィールドコード
    var SALES_DATE_SAVE = '計上日保存用'; // 計上日保存用のフィールドコード
    var REFUND_DATE_SAVE = '返金日保存用'; // 返金日保存用のフィールドコード

    // レコード編集表示イベント
    kintone.events.on('app.record.edit.show', function(event) {
        try {
            var record = event.record;

            // 変更時売上日と変更時返金日をクリア
            record[CHANGE_SALES_DATE].value = '';
            record[CHANGE_REFUND_DATE].value = '';

            // 計上日と返金日の値を保存用フィールドにコピー
            record[SALES_DATE_SAVE].value = record[SALES_DATE].value;
            record[REFUND_DATE_SAVE].value = record[REFUND_DATE].value;

            return event;
        } catch (error) {
            console.error('エラーが発生しました:', error);
            return event;
        }
    });

    // 計上日が変更された場合のイベント
    kintone.events.on('app.record.edit.change.' + SALES_DATE, function(event) {
        try {
            var record = event.record;

            // 計上日保存用の値を変更時売上日にセット
            record[CHANGE_SALES_DATE].value = record[SALES_DATE_SAVE].value;

            return event;
        } catch (error) {
            console.error('エラーが発生しました:', error);
            return event;
        }
    });

    // 返金日が変更された場合のイベント
    kintone.events.on('app.record.edit.change.' + REFUND_DATE, function(event) {
        try {
            var record = event.record;

            // 返金日保存用の値を変更時返金日にセット
            record[CHANGE_REFUND_DATE].value = record[REFUND_DATE_SAVE].value;

            return event;
        } catch (error) {
            console.error('エラーが発生しました:', error);
            return event;
        }
    });

})();
*/