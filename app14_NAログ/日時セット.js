(function() {
    'use strict';

    // 期日と時刻_0を組み合わせて期日日時にセットする関数
    function setCombinedDateTime(record) {
        const dateValue = record['期日'].value;
        const timeValue = record['時刻_0'].value;
        
        if (dateValue && timeValue) {
            // 時刻_0を24時間形式（HH:MM）に正規化
            let formattedTime = timeValue;
            
            // 時刻_0が「H:MM」形式の場合（例：1:30）を「HH:MM」形式に変換
            if (formattedTime.length === 4 && formattedTime.indexOf(':') === 1) {
                formattedTime = '0' + formattedTime;
            }
            
            // 日本時間として明示的に指定（+09:00を付ける）
            record['期日日時'].value = dateValue + 'T' + formattedTime + ':00+09:00';
        } else {
            record['期日日時'].value = '';
        }
        
        return record;
    }

    // 実行する関数
    function handleEvent(event) {
        setCombinedDateTime(event.record);
        return event;
    }

    // すべてのイベントを配列で定義
    const events = [
        // 画面表示時
        'app.record.create.show',
        'app.record.edit.show',
        
        // フィールド変更時
        'app.record.create.change.期日',
        'app.record.create.change.時刻_0',
        'app.record.edit.change.期日',
        'app.record.edit.change.時刻_0',
        'app.record.index.edit.change.期日',
        'app.record.index.edit.change.時刻_0',
        
        // 保存前・保存後（個別レコード）
        'app.record.create.submit',
        'app.record.edit.submit',
        'app.record.create.submit.success',
        'app.record.edit.submit.success',
        
        // 一覧編集保存前・保存後
        'app.record.index.edit.submit',
        'app.record.index.edit.submit.success'
    ];

    // 全イベントに同じハンドラーを登録
    events.forEach(function(eventName) {
        kintone.events.on(eventName, handleEvent);
    });

})();