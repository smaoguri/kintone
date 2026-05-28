(function() {
    'use strict';

    // 現状ステータスの値変更イベント
    kintone.events.on([
        'app.record.create.change.現状ステータス',
        'app.record.edit.change.現状ステータス'
    ], function(event) {
        var record = event.record;
        
        // 現状ステータスが「成約」に変更された場合のみ処理を実行
        if (record['現状ステータス'].value === '成約') {
            
            // テーブル内のチェックボックスを確認
            var tableRecords = record['テーブル'].value;
            var hasCheckedRow = false;
            
            // 各行をチェック
            for (var i = 0; i < tableRecords.length; i++) {
                // チェックボックス「成約」がチェックされている（空白でない）行があるか確認
                if (tableRecords[i].value['成約'].value.length > 0) {
                    hasCheckedRow = true;
                    break;
                }
            }
            
            // チェックされた行が1つもない場合、アラートを表示
            if (!hasCheckedRow && tableRecords.length > 0) {
                // SweetAlert2でポップアップを表示
                Swal.fire({
                    icon: 'warning',
                    title: '確認が必要です',
                    text: '見込管理タブ内の成約案件の「成約」チェックボックスに✔してください。',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#3085d6',
                    allowOutsideClick: false,  // 外側クリックで閉じない
                    allowEscapeKey: false,      // ESCキーで閉じない
                    allowEnterKey: true,        // Enterキーでの確定は許可
                    showCloseButton: false,     // 閉じるボタンを表示しない
                    timer: undefined            // タイマーによる自動クローズを無効化
                }).then(function() {
                    // 必要に応じて、現状ステータスを元に戻す処理を追加できます
                    // record['現状ステータス'].value = '';
                    // return event;
                });
            }
        }
        
        return event;
    });
})();
