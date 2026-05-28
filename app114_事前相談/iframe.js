(function() {
    "use strict";

    // 【設定箇所】入力先のルックアップフィールドコード
    const TARGET_FIELD_CODE = 'ID'; 

    kintone.events.on('app.record.create.show', function(event) {
        
        // セッションストレージからIDを取得
        var transferId = sessionStorage.getItem('kintone_transfer_id');

        if (transferId) {
            var record = event.record;
            
            // ルックアップフィールドに値をセット
            record[TARGET_FIELD_CODE].value = transferId;
            
            // 重要：自動ルックアップを実行させるためのフラグ（ルックアップの種類によっては自動取得ボタンを押す必要がある場合があります）
            record[TARGET_FIELD_CODE].lookup = true;

            // 使い終わったストレージをクリア（次回以降の誤作動防止）
            sessionStorage.removeItem('kintone_transfer_id');
            
            return event;
        }
    });
})();