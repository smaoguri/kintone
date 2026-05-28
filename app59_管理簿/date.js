(function() {
    'use strict';

    // 入職日6か月後と時刻を組み合わせて日時にセットする関数
    function setCombinedDateTime(record) {
        console.log('=== setCombinedDateTime 関数開始 ===');
        
        const dateValue = record['入職日6か月後'].value;
        const timeValue = record['時刻'].value;
        
        console.log('入職日6か月後の値:', dateValue);
        console.log('時刻の値:', timeValue);
        console.log('日時フィールドの現在値:', record['日時'].value);
        
        if (dateValue && timeValue) {
            // 時刻を24時間形式（HH:MM）に正規化
            let formattedTime = timeValue;
            
            // 時刻が「H:MM」形式の場合（例：1:30）を「HH:MM」形式に変換
            if (formattedTime.length === 4 && formattedTime.indexOf(':') === 1) {
                console.log('時刻を正規化: ' + formattedTime + ' → 0' + formattedTime);
                formattedTime = '0' + formattedTime;
            }
            
            // 日本時間として明示的に指定（+09:00を付ける）
            const combinedDateTime = dateValue + 'T' + formattedTime + ':00+09:00';
            console.log('生成された日時文字列:', combinedDateTime);
            
            record['日時'].value = combinedDateTime;
            console.log('日時フィールドに設定完了');
        } else {
            console.log('日付または時刻が空のため、日時フィールドをクリア');
            record['日時'].value = '';
        }
        
        console.log('日時フィールドの最終値:', record['日時'].value);
        console.log('=== setCombinedDateTime 関数終了 ===');
        
        return record;
    }

    // 実行する関数
    function handleEvent(event) {
        console.log('イベント発生:', event.type);
        console.log('レコード情報:', event.record);
        
        try {
            setCombinedDateTime(event.record);
            return event;
        } catch (error) {
            console.error('エラーが発生しました:', error);
            console.error('エラースタック:', error.stack);
            return event;
        }
    }

    // すべてのイベントを配列で定義
    const events = [
        // 画面表示時
        'app.record.create.show',
        'app.record.edit.show',
        
        // フィールド変更時
        'app.record.create.change.入職日6か月後',
        'app.record.create.change.時刻',
        'app.record.edit.change.入職日6か月後',
        'app.record.edit.change.時刻',
        'app.record.index.edit.change.入職日6か月後',
        'app.record.index.edit.change.時刻',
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
    console.log('イベントハンドラー登録開始');
    events.forEach(function(eventName) {
        console.log('登録するイベント:', eventName);
        kintone.events.on(eventName, handleEvent);
    });
    console.log('イベントハンドラー登録完了');

})();
