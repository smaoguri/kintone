//一覧カラー用
(function() {
  
  'use strict';
  
  //======================================================================
  // 定数定義
  //======================================================================
  // カラーコード
  const RED_TEXT = '#FF0000';
  const RED_BACK = '#FFDDFF';
  
  //======================================================================
  // レコード一覧画面表示時の処理
  //======================================================================
  kintone.events.on('app.record.index.show', function(event) {
    
    const elRegistDate = kintone.app.getFieldElements('登録日');
    
    if(elRegistDate){
      const today = new Date();
      today.setHours(0, 0, 0, 0); // 時刻を00:00:00に設定
      const twoDaysAgo = new Date(today.getTime() - (1 * 24 * 60 * 60 * 1000)); // 2日前の日付

      for (let i = 0; i < elRegistDate.length; i++) {
        const registDate = new Date(event.records[i].登録日.value);
        const assigneeValue = event.records[i].担当情報.value;

        if (registDate < twoDaysAgo && assigneeValue === '') {
          elRegistDate[i].style.backgroundColor = RED_BACK;
          elRegistDate[i].style.color = RED_TEXT;
        }
      }
    }
    
  });
  
})();


(function() {
  
  'use strict';

  //======================================================================
  // 定数定義
  //======================================================================
  // カラーコード
  const RED_TEXT = '#FF0000';
  const RED_BACK = '#FFDDFF';

  //======================================================================
  // レコード一覧画面表示時の処理
  //======================================================================
  kintone.events.on('app.record.index.show', function(event) {
    // 「着金予定日_月」のフィールド要素を取得
    const elPaymentDate = kintone.app.getFieldElements('着金予定日_月');

    if (elPaymentDate) {
      // 現在の年月の月初と月末を計算
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1); // 月初: YYYY-MM-01
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0); // 月末: YYYY-MM-DD

      for (let i = 0; i < elPaymentDate.length; i++) {
        const paymentDateStr = event.records[i].着金予定日_月.value; // 「着金予定日_月」の値
        const paymentDate = new Date(paymentDateStr); // 日付型に変換

        // 着金予定日が月初から月末の範囲内の場合
        if (paymentDate >= startOfMonth && paymentDate <= endOfMonth) {
          elPaymentDate[i].style.backgroundColor = RED_BACK;
          elPaymentDate[i].style.color = RED_TEXT;
        }
      }
    }
  });

})();
