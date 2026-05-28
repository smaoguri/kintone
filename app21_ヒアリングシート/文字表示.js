(function() {
  // レコードの編集・作成・詳細画面で動作させる
  var events = [
    'app.record.create.show',
    'app.record.edit.show',
    'app.record.detail.show',
    'app.record.create.change.面談OK',
    'app.record.edit.change.面談OK'
  ];

  kintone.events.on(events, function(event) {
    var record = event.record;

    // フィールド「面談OK」の値が「OK」だった場合にスペースフィールド"mendan"に文字を表示する
    var mendanSpace = kintone.app.record.getSpaceElement('mendan');

    if (record['面談OK'].value === 'OK') {
      mendanSpace.innerText = '面談OK';
      // スタイルの設定: 文字を大きく、太く、赤く
      mendanSpace.style.fontSize = '40px';  // フォントサイズ
      mendanSpace.style.fontWeight = 'bold'; // 太字
      mendanSpace.style.color = 'red';      // 文字色を赤に
    } else {
      mendanSpace.innerText = ''; // 値が「OK」ではない場合は空にする
    }

    return event;
  });
})();
