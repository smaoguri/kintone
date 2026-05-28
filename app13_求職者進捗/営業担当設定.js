(function() {
    'use strict';

    // デバッグモード
    const DEBUG = true;

    function debugLog(message, data) {
        if (DEBUG) {
            console.log(`[DEBUG] ${message}`, data || '');
        }
    }

    function getTodayFormatted() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    // 値が変更される場合のみ更新するヘルパー関数
    function updateValueIfChanged(record, fieldCode, newValue) {
        if (!record[fieldCode]) return false;

        const currentValue = record[fieldCode].value;
        const strCurrent = JSON.stringify(currentValue);
        const strNew = JSON.stringify(newValue);

        if (strCurrent !== strNew) {
            record[fieldCode].value = newValue;
            debugLog(`更新実行 [${fieldCode}]:`, newValue);
            return true;
        }
        return false;
    }

    // ■ 営業担当(ユーザー選択) 変更時の処理 ■
    // 適用画面：レコード追加・編集画面、および一覧画面での編集時
    const events = [
        'app.record.create.change.営業担当',
        'app.record.edit.change.営業担当',
        'app.record.index.edit.change.営業担当' // ← ここが一覧編集用のイベントです
    ];

    kintone.events.on(events, function(event) {
        debugLog('イベント発生: 営業担当(ユーザー選択)変更');
        const record = event.record;
        const salesPerson = record['営業担当'].value;
        const hasSalesPerson = salesPerson && salesPerson.length > 0;

        // ※もしアプリ内に「営業担当DD」フィールドがまだ残っていて、
        //   ユーザー選択変更時にDDを空にしたい場合は、以下のコメントアウト（//）を外してください。
        // updateValueIfChanged(record, '営業担当DD', '');

        if (hasSalesPerson) {
            const userCode = salesPerson[0].code;
            updateValueIfChanged(record, '担当情報', userCode);

            // 割当ロジック
            const assignmentCount = Number(record['割当数'] ? record['割当数'].value || 0 : 0);
            const isNewAssignment = assignmentCount === 0;
            const hasNoAssignmentDate = !record['割当日'] || !record['割当日'].value;

            // 新規割当の場合のみ、割当日とステータスを自動更新
            if (isNewAssignment || hasNoAssignmentDate) {
                const formattedDate = getTodayFormatted();
                updateValueIfChanged(record, '割当日', formattedDate);
                updateValueIfChanged(record, '現状ステータス', '割当');
            }
        } else {
            // 営業担当が空にされた場合は、担当情報もクリアする
            updateValueIfChanged(record, '担当情報', '');
        }

        return event;
    });

})();