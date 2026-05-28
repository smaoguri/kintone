(function() {
    'use strict';

    // フィールドコードの定義
    const TABLE_FIELD_CODE = 'テーブル';
    const CHECKBOX_FIELD_CODE = '完了';
    const DATE_FIELD_CODE = '次回アクション日_0';
    const CONTENT_FIELD_CODE = '次回アクション内容_0';
    const USER_FIELD_CODE = '次回アクション担当者_0';
    const INDEPENDENT_DATE_FIELD_CODE = '次回アクション日';
    const INDEPENDENT_CONTENT_FIELD_CODE = '次回アクション内容';
    const INDEPENDENT_USER_FIELD_CODE = '次回アクション担当者';

    // 編集不可にするフィールドを設定する関数
    const setFieldsDisabled = (record) => {
        record[INDEPENDENT_DATE_FIELD_CODE].disabled = true;
        record[INDEPENDENT_CONTENT_FIELD_CODE].disabled = true;
        record[INDEPENDENT_USER_FIELD_CODE].disabled = true;
    };

    kintone.events.on([
        'app.record.edit.change.' + CHECKBOX_FIELD_CODE,
        'app.record.edit.change.' + DATE_FIELD_CODE,
        'app.record.edit.change.' + CONTENT_FIELD_CODE,
        'app.record.edit.change.' + USER_FIELD_CODE,
        'app.record.create.change.' + CHECKBOX_FIELD_CODE,
        'app.record.create.change.' + DATE_FIELD_CODE,
        'app.record.create.change.' + CONTENT_FIELD_CODE,
        'app.record.create.change.' + USER_FIELD_CODE
    ], function(event) {
        const record = event.record;
        const table = record[TABLE_FIELD_CODE].value;

        // 「完了」にチェックが入っていない行を抽出
        const uncompletedRows = table.filter(row => {
            return !row.value[CHECKBOX_FIELD_CODE].value.includes('✓');
        });

        // 値が空の行を除外し、日付でソート（昇順：最も古い日付が先頭）
        const validRows = uncompletedRows.filter(row => {
            return row.value[DATE_FIELD_CODE].value &&
                   row.value[CONTENT_FIELD_CODE].value &&
                   row.value[USER_FIELD_CODE].value;
        }).sort((a, b) => {
            return new Date(a.value[DATE_FIELD_CODE].value) - new Date(b.value[DATE_FIELD_CODE].value);
        });

        // ✓がついていない行がない場合はフィールドをクリア
        if (validRows.length === 0) {
            record[INDEPENDENT_DATE_FIELD_CODE].value = '';
            record[INDEPENDENT_CONTENT_FIELD_CODE].value = '';
            record[INDEPENDENT_USER_FIELD_CODE].value = []; // 空配列を設定
            setFieldsDisabled(record); // フィールドを編集不可に設定
            return event; // 処理終了
        }

        // 最も古い行（ソート済みリストの先頭）を取得
        const targetRow = validRows[0];
        const targetDate = targetRow.value[DATE_FIELD_CODE].value;
        const targetContent = targetRow.value[CONTENT_FIELD_CODE].value;
        const targetUser = targetRow.value[USER_FIELD_CODE].value;

        // 独立したフィールドに値を設定
        record[INDEPENDENT_DATE_FIELD_CODE].value = targetDate;
        record[INDEPENDENT_CONTENT_FIELD_CODE].value = targetContent;
        record[INDEPENDENT_USER_FIELD_CODE].value = targetUser;

        // フィールドを編集不可に設定
        setFieldsDisabled(record);

        return event;
    });

    kintone.events.on(['app.record.create.show', 'app.record.edit.show'], function(event) {
        const record = event.record;
        // フィールドを編集不可に設定
        setFieldsDisabled(record);

        return event;
    });

    kintone.events.on('app.record.index.show', function(event) {
        // レコードを「次回アクション日」で降順に並び替え
        const query = `${INDEPENDENT_DATE_FIELD_CODE} desc`;
        kintone.app.getQueryCondition = query;

        return event;
    });
})();
