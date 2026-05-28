(function() {
  'use strict';

  kintone.events.on('app.record.index.show', function(event) {
    // 現在の URL が完全一致するときだけ処理を行う
    var currentUrl = window.location.href;
    if (currentUrl === 'https://jobcrea.cybozu.com/k/13/?view=8404375') {
      // GAIA の描画完了を待ってから非表示に
      setTimeout(function() {
        var elems = document.getElementsByClassName('contents-actionmenu-gaia');
        Array.prototype.forEach.call(elems, function(el) {
          el.style.display = 'none';
        });
      }, 100);
    }
    return event;
  });

})();
