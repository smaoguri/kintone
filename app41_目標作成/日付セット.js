(function() {
    'use strict';
    
    // レコード作成・編集画面の表示時に実行されるイベント
    kintone.events.on(['app.record.create.show'], function(event) {
        // 日付フィールドのフィールドコードを指定
        var dateFieldCode = '日付';  // 実際のフィールドコードに置き換えてください
        
        // 現在の日付を取得
        var today = new Date();
        
        // 翌月の初日を計算
        var nextMonth = today.getMonth() + 1;  // 翌月
        var nextYear = today.getFullYear();
        if (nextMonth > 11) {
            nextMonth = 0;  // 月が12を超えた場合は1月に戻る
            nextYear++;
        }
        var firstDayOfNextMonth = new Date(nextYear, nextMonth, 1);
        
        // フォーマットを"YYYY-MM-DD"にする
        var formattedDate = [
            firstDayOfNextMonth.getFullYear(),
            ('0' + (firstDayOfNextMonth.getMonth() + 1)).slice(-2),
            ('0' + firstDayOfNextMonth.getDate()).slice(-2)
        ].join('-');
        
        // レコードのフィールドに値を設定
        event.record[dateFieldCode].value = formattedDate;
        
        return event;
    });
})();
