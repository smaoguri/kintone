(function () {
    'use strict';

    /***** 成約関連フィールドの自動セット *****/
    // フィールドコードの設定
    const CHECKBOX_FIELD_CODE = '成約'; // テーブル内の「成約」フィールドのコード
    const CORPORATE_FIELD_CODE = '法人'; // テーブル内の「法人」フィールドのコード
    const INTERVIEW_DATE_FIELD_CODE = '面接日_0_0'; // テーブル内の「面接日」フィールドのコード
    const DESTINATION_FIELD_CODE = '成約先'; // 独立した「成約先」フィールドのコード
    const DESTINATION_INTERVIEW_DATE_FIELD_CODE = '成約先面接日'; // 独立した「成約先面接日」フィールドのコード
    const TABLE_FIRSTFEE_FIELD_CODE = '初回限定'; // テーブル内の「初回限定」フィールドのコード（チェックボックス）
    const RECORD_FIRSTFEE_FIELD_CODE = '初回限定_0'; // 独立した「初回限定_0」フィールドのコード（チェックボックス）
    const TABLE_FIELD_CODE = 'テーブル'; // テーブルフィールドのコード

    // レコード作成・編集画面で、成約フィールドが変更された際の処理
    kintone.events.on([
        'app.record.create.change.' + CHECKBOX_FIELD_CODE,
        'app.record.edit.change.' + CHECKBOX_FIELD_CODE
    ], function (event) {
        const record = event.record;
        const tableRecords = record[TABLE_FIELD_CODE].value;
        let destinationValue = '';
        let destinationInterviewDate = '';
        let firstfeeValue = []; // チェックボックスの値は配列として扱う

        // テーブル内の各行を確認
        for (let i = 0; i < tableRecords.length; i++) {
            const row = tableRecords[i].value;
            // 「成約」フィールドに「○」が含まれている場合
            if (row[CHECKBOX_FIELD_CODE].value.indexOf('○') !== -1) {
                destinationValue = row[CORPORATE_FIELD_CODE].value;
                destinationInterviewDate = row[INTERVIEW_DATE_FIELD_CODE].value;
                firstfeeValue = row[TABLE_FIRSTFEE_FIELD_CODE].value;
                break; // 最初に該当行を見つけたらループを終了
            }
        }

        // 独立フィールドへ値をセット（該当しない場合はクリア）
        record[DESTINATION_FIELD_CODE].value = destinationValue || '';
        record[DESTINATION_INTERVIEW_DATE_FIELD_CODE].value = destinationInterviewDate || '';
        record[RECORD_FIRSTFEE_FIELD_CODE].value = firstfeeValue || [];
        return event;
    });

    /***** 面接日の自動セット *****/
    // フィールドコードの設定
    const TABLE_DATE_FIELD_CODE = '面接日_0_0';
    const MAIN_DATE_FIELD_CODE = '面接予定日';
    // ※「現状ステータス」フィールドコードは今回使用していないため省略

    // 編集画面で、テーブル内の「面接日_0_0」が変更された際の処理
    kintone.events.on(['app.record.edit.change.' + TABLE_DATE_FIELD_CODE], function (event) {
        try {
            const record = event.record;
            // テーブルが存在し、少なくとも1行ある場合のみ処理を実行
            if (record[TABLE_FIELD_CODE].value.length > 0) {
                const tableDateValue = record[TABLE_FIELD_CODE].value[0].value[TABLE_DATE_FIELD_CODE].value;
                const mainDateValue = record[MAIN_DATE_FIELD_CODE].value;

                // テーブル側の日付が設定済みかつ、メインの日付が未設定の場合にメインに値をセット
                if (tableDateValue && !mainDateValue) {
                    record[MAIN_DATE_FIELD_CODE].value = tableDateValue;
                }
            }
        } catch (error) {
            console.error('エラーが発生しました:', error);
        }
        return event;
    });
})();
