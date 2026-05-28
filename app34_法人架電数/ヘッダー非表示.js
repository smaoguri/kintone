(function() {
    "use strict";

    // 一覧画面での表示時に実行されるイベント
    kintone.events.on('app.record.create.show', function(event) {
        // 現在のURLを取得
        var currentUrl = window.location.href;
        
        // 対象のURL
        var targetUrl = 'https://jobcrea.cybozu.com/k/34/edit';
        
        // 対象のURLと現在のURLが一致するか確認
        if (currentUrl === targetUrl) {
            // 非表示にしたい要素のクラスを取得して非表示にする
            var elementsToHide = [
                '.gaia-argoui-app-titlebar.gaia-argoui-app-titlebar-has-icon',
                '.gaia-argoui-app-infobar-breadcrumb-iconlist'
            ];
            
            elementsToHide.forEach(function(selector) {
                var elements = document.querySelectorAll(selector);
                elements.forEach(function(element) {
                    element.style.display = 'none';
                });
            });
        }
    });
})();
