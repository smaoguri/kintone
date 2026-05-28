(function() {
    'use strict';

    // フィールドコードの変数定義
    const jobField = '募集職種_0';
    const employmentField = '雇用形態_0';
    const transportField = '送迎業務_0';
    const numberField = '募集人数_0';
    const tableField = '募集要項';

    // 保存時のイベントを監視
    kintone.events.on(['app.record.edit.submit','app.record.index.edit.submit'], function(event) {
        try {
            // 取得したレコードの値
            const record = event.record;
            const jobValue = record[jobField] ? record[jobField].value : '';
            const employmentValue = record[employmentField] ? record[employmentField].value : '';
            const transportValue = record[transportField] ? record[transportField].value : '';
            const numberValue = record[numberField] ? record[numberField].value : '';

            // すべてのフィールドが空白の場合、処理をスキップ
            if (!jobValue && !employmentValue && !transportValue && !numberValue) {
                return event;
            }

            // 募集要項テーブルに新しい行を追加
            const newRow = {
                'value': {
                    '募集職種': {
                        'type': 'SINGLE_LINE_TEXT',  // 1行テキストフィールドのタイプ
                        'value': jobValue
                    },
                    '雇用形態': {
                        'type': 'DROP_DOWN',  // 1行テキストフィールドのタイプ
                        'value': employmentValue
                    },
                    '送迎業務': {
                        'type': 'DROP_DOWN',  // 1行テキストフィールドのタイプ
                        'value': transportValue
                    },
                    '募集人数': {
                        'type': 'NUMBER',  // 1行テキストフィールドのタイプ
                        'value': numberValue
                    }
                }
            };

            // テーブルに新しい行を追加
            record[tableField].value.push(newRow);

            // データ取得元のフィールドの値をクリア
            record[jobField].value = '';
            record[employmentField].value = '';
            record[transportField].value = '';
            record[numberField].value = '';

        } catch (error) {
            // エラーが発生した場合は、アラートを表示し、保存処理をキャンセル
            alert('エラーが発生しました: ' + error.message);
            event.error = '保存時にエラーが発生しました。';
        }

        // 値が設定された状態で戻り値を返す
        return event;
    });

})();
