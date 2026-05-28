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
    
    // 「氏名」フィールドの要素を取得
    const elName = kintone.app.getFieldElements('氏名');
    
    if(elName){
      // 現在の日付を取得
      const today = new Date();
      today.setHours(0, 0, 0, 0); // 時刻を00:00:00に設定
      
      // 6ヶ月前の日付を計算
      const sixMonthsAgo = new Date(today);
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      for (let i = 0; i < elName.length; i++) {
        // 入職日の値を取得
        const joinDateValue = event.records[i].入職日.value;
        // 調査日の値を取得
        const surveyDateValue = event.records[i].調査日.value;
        
        // 入職日が存在する場合
        if (joinDateValue) {
          const joinDate = new Date(joinDateValue);
          
          // 入職日から6ヶ月以上経過していて、かつ調査日が空の場合
          if (joinDate <= sixMonthsAgo && (!surveyDateValue || surveyDateValue === '')) {
            // 氏名フィールドを赤色にする
            elName[i].style.backgroundColor = RED_BACK;
            elName[i].style.color = RED_TEXT;
          }
        }
      }
    }
    
  });
  
})();
