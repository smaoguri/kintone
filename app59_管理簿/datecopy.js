(function() {
    'use strict';

    // フィールドコードを変数に定義
    var RECEPTION_DATE = '受付年月日';
    var EXPIRATION_DATE = '有効期限';
    var HIRING_DATE = '入職日';
    var RECOMMENDATION_BAN_PERIOD = '転職勧奨禁止期間';
    var RECOMMENDATION_BAN_PERIOD_0 = '転職勧奨禁止期間_0';
    var RECEPTION_DATE_0 = '受付年月日_0';
    var EXPIRATION_DATE_0 = '有効期限_0';

    // 日付フィールドの値変更イベントを監視
    kintone.events.on([
        'app.record.create.change.' + RECEPTION_DATE,
        'app.record.edit.change.' + RECEPTION_DATE,
        'app.record.create.change.' + HIRING_DATE,
        'app.record.edit.change.' + HIRING_DATE,
        'app.record.create.change.' + RECEPTION_DATE_0,
        'app.record.edit.change.' + RECEPTION_DATE_0
    ], function(event) {
        try {
            var record = event.record;

            console.log('イベントがトリガーされました:', event);

            // 受付年月日 → 有効期限
            if (event.type.includes(RECEPTION_DATE)) {
                var receptionDate = record[RECEPTION_DATE].value;
                if (receptionDate) {
                    var expirationDate = new Date(receptionDate);
                    expirationDate.setFullYear(expirationDate.getFullYear() + 1);
                    record[EXPIRATION_DATE].value = expirationDate.toISOString().split('T')[0];
                    console.log('有効期限にセット:', record[EXPIRATION_DATE].value);
                } else {
                    console.warn('受付年月日の値が無効です:', receptionDate);
                }
            }

            // 採用年月日 → 転職勧奨禁止期間（24ヶ月後の1日前）
            if (event.type.includes(HIRING_DATE)) {
                var hiringDate = record[HIRING_DATE].value;
                if (hiringDate) {
                    var banPeriodDate = new Date(hiringDate);
                    // 24ヶ月後に設定
                    banPeriodDate.setMonth(banPeriodDate.getMonth() + 24);
                    // 1日前に戻す
                    banPeriodDate.setDate(banPeriodDate.getDate() - 1);
                    
                    record[RECOMMENDATION_BAN_PERIOD].value = banPeriodDate.toISOString().split('T')[0];
                    record[RECOMMENDATION_BAN_PERIOD_0].value = banPeriodDate.toISOString().split('T')[0];
                    console.log('転職勧奨禁止期間にセット:', record[RECOMMENDATION_BAN_PERIOD].value);
                } else {
                    console.warn('採用年月日の値が無効です:', hiringDate);
                }
            }

            // 受付年月日_0 → 有効期限_0
            if (event.type.includes(RECEPTION_DATE_0)) {
                var receptionDate0 = record[RECEPTION_DATE_0].value;
                if (receptionDate0) {
                    var expirationDate0 = new Date(receptionDate0);
                    expirationDate0.setFullYear(expirationDate0.getFullYear() + 1);
                    record[EXPIRATION_DATE_0].value = expirationDate0.toISOString().split('T')[0];
                    console.log('有効期限_0にセット:', record[EXPIRATION_DATE_0].value);
                } else {
                    console.warn('受付年月日_0の値が無効です:', receptionDate0);
                }
            }

            return event;

        } catch (error) {
            console.error('エラーが発生しました:', error);
            event.error = 'フィールド値の更新に失敗しました。';
            return event;
        }
    });
})();
