(function() {
  'use strict';

  //===================================
  // 定数定義
  //===================================
  const RED_TEXT = '#FF0000';
  const RED_BACK = '#FFDDFF';

  //===================================
  // カスタムCSSクラスを作成してheadに追加
  //===================================
  var styleElement = document.createElement('style');
  styleElement.id = 'customBgStyle';
  styleElement.innerHTML = '.kintoneCustomBg { background-color: ' + RED_BACK + ' !important; }';
  document.head.appendChild(styleElement);

  //===================================
  // レコード一覧画面表示時の処理
  //===================================
  kintone.events.on('app.record.index.show', function(event) {
    // URLに「f8406275」が含まれている場合のみ処理する
    if (window.location.href.indexOf("f8406275") === -1) {
      console.log("URLに'f8406275'が含まれていません。");
      return event;
    }
    console.log("URLに'f8406275'が含まれているため、処理を続行します。");

    // 一覧表示の「事業所名」フィールド要素を取得（表示項目に含める必要があります）
    const officeNameElements = kintone.app.getFieldElements('事業所名');
    if (!officeNameElements) {
      console.log("事業所名フィールドの要素が取得できません。");
      return event;
    }

    // 各レコードについて、サブテーブル「架電ログ」における「架電結果」セルをチェック
    for (let i = 0; i < event.records.length; i++) {
      const record = event.records[i];
      
      if (record["架電ログ"] && record["架電ログ"].value && record["架電ログ"].value.length > 0) {
        const callLogRows = record["架電ログ"].value;
        let hasCall = false;
        
        // サブテーブル内の各行の「架電結果」をチェック
        for (let j = 0; j < callLogRows.length; j++) {
          const row = callLogRows[j];
          if (row.value["架電結果"] && row.value["架電結果"].value.indexOf("架電") !== -1) {
            hasCall = true;
            break;
          }
        }
        
        // 条件を満たすレコードの場合、一覧表示の「事業所名」フィールドの文字色と背景色を変更
        if (hasCall) {
          officeNameElements[i].style.color = RED_TEXT;
          officeNameElements[i].classList.add('kintoneCustomBg');
          // 必要に応じて、親要素（td）にもクラスを追加
          const parentCell = officeNameElements[i].closest('td');
          if (parentCell) {
            parentCell.classList.add('kintoneCustomBg');
          }
          console.log("レコード", i, "の事業所名フィールドにカスタム背景色クラスを適用しました。");
        } else {
          console.log("レコード", i, "には『架電』が含まれていません。");
        }
      } else {
        console.log("レコード", i, "には『架電ログ』が存在しないか、空です。");
      }
    }
    
    return event;
  });
})();
