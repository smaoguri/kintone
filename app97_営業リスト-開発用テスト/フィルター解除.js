(function() {
  'use strict';

  kintone.events.on('app.record.index.show', function(event) {
    // 0.5秒の遅延を追加
    setTimeout(function() {
      // ボタンがまだ存在しない場合のみ追加
      if (document.getElementById('my-custom-button') === null) {
        // ボタン要素の作成
        var button = document.createElement('button');
        button.id = 'my-custom-button';
        button.innerHTML = 'フィルター解除';
        button.className = 'gaia-ui-actionmenu-save'; // kintoneのデザインに合わせたクラス

        // ボタンのスタイルを変更
        button.style.marginRight = '10px';
        button.style.marginLeft = '50px';  // 左側に20pxの間隔を追加
        button.style.position = 'relative';
        button.style.top = '-9px';  // ボタンを9ピクセル上に移動

        // ボタンクリック時の動作を設定（同じタブで開く）
        button.onclick = function() {
          window.location.href = 'https://jobcrea.cybozu.com/k/31/?view=8404080&q=f8404406%20not%20in%20(%228404403%22)#sort_0=f8403984&order_0=desc&size=20';
        };

        // ツールバーにボタンを追加
        var toolbar = kintone.app.getHeaderMenuSpaceElement();
        if (toolbar) {
          toolbar.appendChild(button);
        }
      }
    }, 500); // 500ミリ秒 = 0.5秒
  });
})();
