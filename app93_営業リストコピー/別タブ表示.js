(function() {
    'use strict';
    
    kintone.events.on('app.record.index.show', function(event) {
        // レコード一覧の表示後に`recordlist-show-gaia`クラスの要素を取得
        let recordLinks = document.getElementsByClassName('recordlist-show-gaia');
        
        // 各リンクに対してクリックイベントを追加
        Array.prototype.forEach.call(recordLinks, function(link) {
            link.addEventListener('click', function(e) {
                // 元のクリックイベントをキャンセル
                e.preventDefault();

                // href属性の値（レコード詳細ページのURL）を取得
                let recordDetailUrl = link.getAttribute('href');
                
                // 新しいタブでレコード詳細画面を開く
                window.open(recordDetailUrl, '_blank');
            });
        });
        
        return event;
    });

})();
