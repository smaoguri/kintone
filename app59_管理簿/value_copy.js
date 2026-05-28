(() => {
    'use strict';

    // フィールドコードのペア定義
    const fieldMappings = [
        { source: '採否結果', target: '採否結果_0' },
        { source: '無期雇用就職者か否か', target: '無期雇用就職者か否か_0' },
        { source: '転職勧奨禁止期間', target: '転職勧奨禁止期間_0' },
        { source: '紹介年月日', target: '紹介年月日_0' },
        { source: '求人者の氏名又は名称', target: '支払者氏名または事業所名称' },
        { source: '希望職種', target: '職種' },
        { source: '調査日', target: '調査日_0' },
        { source: '調査相手', target: '調査相手_0' },
        { source: '調査方法', target: '調査方法_0' },
        { source: '調査結果', target: '調査結果_0' }
    ];

    // 値をコピーする関数
    function copyValues(record) {
        fieldMappings.forEach(mapping => {
            const sourceValue = record[mapping.source]?.value;
            if (sourceValue !== undefined) {
                record[mapping.target].value = sourceValue;
            }
        });
    }

    // イベント登録
    const events = [
        'app.record.create.submit',
        'app.record.edit.submit',
    ];

    fieldMappings.forEach(mapping => {
        events.push(`app.record.create.change.${mapping.source}`);
        events.push(`app.record.edit.change.${mapping.source}`);
    });

    kintone.events.on(events, event => {
        try {
            const record = event.record;
            copyValues(record);
        } catch (error) {
            console.error('値のコピー中にエラーが発生しました:', error);
        }
        return event;
    });
})();

