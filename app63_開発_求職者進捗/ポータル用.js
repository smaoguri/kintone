/*(function() {
    'use strict';

    // 編集ボタンのクラス名を定義
    const editButtonClass = 'recordlist-edit-gaia';
    
    // 実行したい特定のURL
    const targetUrl = 'https://jobcrea.cybozu.com/k/13/?view=8404439';

    // kintoneのレコード一覧画面のイベント
    kintone.events.on('app.record.index.show', function(event) {
        // 現在のページURLを取得
        const currentUrl = window.location.href;

        // 現在のURLが指定したURLと一致するか確認
        if (currentUrl === targetUrl) {
            // 編集ボタンを取得
            const editButtons = document.getElementsByClassName(editButtonClass);

            // 編集ボタンを非表示にする
            for (let i = 0; i < editButtons.length; i++) {
                editButtons[i].style.display = 'none';
            }

            // DOMが完全に読み込まれた後に実行
            setTimeout(function() {
                // クラス名が 'gaia-argoui-app-titlebar-content' の <a> 要素を取得
                const element = document.querySelector('a.gaia-argoui-app-titlebar-content');
                if (element) {
                    // 要素のテキストを変更
                    element.textContent = '求職者進捗　※アクティブのみ表示しています。';
                }
            }, 100); // 適切な遅延を設定（必要に応じて調整）
        }

        return event;
    });
})();

//iframeヘッダー非表示
(function() {
    "use strict";

    // 一覧表示画面が表示された時に実行する処理
    kintone.events.on('app.record.index.show', function(event) {
        // iframeを取得する方法（適切なセレクタで指定）
        var iframes = document.querySelectorAll('iframe'); // 複数のiframeがある場合の対策

        iframes.forEach(function(iframe) {
            // iframeの読み込み完了を待つ
            iframe.addEventListener('load', function() {
                var iframeDocument = iframe.contentDocument || iframe.contentWindow.document;
                if (iframeDocument) {
                    // 非表示にしたい要素のクラス名を指定
                    var elementsToHide = iframeDocument.querySelectorAll('.gaia-argoui-app-titlebar, .gaia-argoui-app-titlebar-has-icon,.gaia-argoui-app-index-breadcrumb');
                    elementsToHide.forEach(function(element) {
                        element.style.display = 'none';
                    });
                }
            });
        });
    });
})();

*/
