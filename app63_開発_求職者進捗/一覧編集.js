(function() {
    'use strict';

    // ユーザーIDのマッピング（営業担当DDの値に対応）
    const userMapping = {
        '肥田': 'hida',
        '眞野': 'mano',
        '石崎': 'ishizaki',
        '三浦': 'miura',
        '硲': 'hazama',
        '渡辺＆森田': 'watanabe'        
    };

    // ユーザーコード、割当日、現状ステータスを設定する共通関数
    function setUserAndDate(record) {
        try {
            // 営業担当DDの選択値に基づきユーザーコードを取得
            let selectedValue = record['営業担当DD'].value;
            let userCode = userMapping[selectedValue];

            // ユーザーコードが存在する場合は営業担当フィールドに設定、存在しない場合はクリア
            if (userCode) {
                record['営業担当'].value = [{ code: userCode }];
                // ここで「担当情報」にも userCode をセット
                record['担当情報'].value = userCode;
            } else {
                record['営業担当'].value = [];
                // 担当情報もクリア
                record['担当情報'].value = '';
            }

            // 割当日フィールドに本日の日付を設定
            let today = new Date();
            let formattedDate = today.getFullYear() + '-' + 
                                ('0' + (today.getMonth() + 1)).slice(-2) + '-' + 
                                ('0' + today.getDate()).slice(-2);
            record['割当日'].value = formattedDate;

            // 現状ステータスフィールドに「割当」を設定
            record['現状ステータス'].value = '割当';

        } catch (error) {
            console.error('エラーが発生しました:', error);
        }
        return record;
    }

    // 営業担当DD変更イベント
    kintone.events.on('app.record.index.edit.change.営業担当DD', function(event) {
        event.record = setUserAndDate(event.record);
        return event;
    });

    // レコード作成または編集画面表示時のイベント
    kintone.events.on('app.record.index.edit.submit', function(event) {
        event.record = setUserAndDate(event.record);
        return event;
    });

})();

(function() {
    'use strict';
    
    // レコード作成・編集時の「営業担当」フィールド変更イベント
    kintone.events.on(['app.record.create.change.営業担当', 'app.record.edit.change.営業担当'], function(event) {
        // 変更後の営業担当フィールドの値を取得
        const salesPerson = event.record['営業担当'].value;
        // 割当数フィールドの値を数値として取得
        const assignmentCount = Number(event.record['割当数'].value);
        
        // デバッグ用のログ出力
        console.log('営業担当:', salesPerson);
        console.log('割当数:', assignmentCount);
        console.log('現在の割当日:', event.record['割当日'].value);
        
        // 営業担当が設定されており、割当数が0の場合に当日の日付と「割当」を設定
        if (salesPerson && salesPerson.length > 0 && assignmentCount === 0) {
            // 当日の日付を取得
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');
            const formattedDate = `${yyyy}-${mm}-${dd}`;
            
            // 割当日フィールドに当日の日付をセット
            event.record['割当日'].value = formattedDate;
            console.log('設定した割当日:', formattedDate);
            
            // 現状ステータスフィールドに「割当」をセット
            event.record['現状ステータス'].value = '割当';
            console.log('設定した現状ステータス: 割当');
        }
        
        return event;
    });
})();
