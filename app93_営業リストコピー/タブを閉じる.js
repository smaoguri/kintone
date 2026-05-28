(function() {
    'use strict';

    // kintoneのUIコンポーネントの読み込み
    let loadScript = function(src, callback) {
        let script = document.createElement('script');
        script.src = src;
        script.onload = callback;
        document.head.appendChild(script);
    };

    loadScript('https://unpkg.com/kintone-ui-component/umd/kuc.min.js', function() {

        // レコード詳細画面が表示された時のイベント
        kintone.events.on('app.record.detail.show', function(event) {

            // gaia-argoui-app-toolbar-statusmenu要素を取得
            let toolbarMenu = document.querySelector('.gaia-argoui-app-toolbar-statusmenu');
            if (!toolbarMenu) {
                console.error('ツールバーが見つかりません。');
                return event;
            }

            // 「タブを閉じる」ボタンを作成
            let closeButton = new Kuc.Button({
                text: 'タブを閉じる',
                type: 'normal',
                className: 'kintone-custom-close-button'
            });

            // ボタンのクリックイベントを設定
            closeButton.addEventListener('click', function() {
                window.close(); // 現在のタブを閉じる
            });

            // ボタンをツールバーに追加
            toolbarMenu.appendChild(closeButton);

            return event;
        });
    });

})();
