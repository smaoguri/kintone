(function() {
    "use strict";

    // 一覧画面表示時のイベント
    kintone.events.on('app.record.index.show', function(event) {
        let currentUrl = window.location.href;

        /***** 対象URL（view=8404375）の場合：特定要素を非表示 *****/
        if (currentUrl === 'https://jobcrea.cybozu.com/k/13/?view=8404375') {
            let elementsToHide = [
                '.gaia-argoui-app-titlebar.gaia-argoui-app-titlebar-has-icon',
                '.gaia-argoui-app-infobar-breadcrumb-iconlist',
                'recordlist-header-cell-gaia',
                'recordlist-cell-gaia recordlist-action-gaia'
            ];
            elementsToHide.forEach(function(selector) {
                let elements = document.querySelectorAll(selector);
                elements.forEach(function(element) {
                    element.style.display = 'none';
                });
            });
        }

        /***** 対象URL（view=8404439）の場合：特定要素を非表示 *****/
        if (currentUrl === 'https://jobcrea.cybozu.com/k/13/?view=8404439') {
            let elementsToHide = document.querySelectorAll('.gaia-argoui-app-infobar-breadcrumb-iconlist');
            elementsToHide.forEach(function(element) {
                element.style.display = 'none';
            });
        }

        /***** 対象URL（view=8404351 およびベースURL）の場合：トップへ戻るボタンを追加 *****/
        let scrollTargetUrls = [
            'https://jobcrea.cybozu.com/k/13/?view=8404351',
            'https://jobcrea.cybozu.com/k/13/'
        ];
        if (scrollTargetUrls.includes(currentUrl)) {
            // 既にボタンが存在している場合は追加しない
            if (!document.getElementById('scroll-to-top')) {
                let button = document.createElement('button');
                button.id = 'scroll-to-top';
                button.innerText = 'トップへ戻る';
                button.style.position = 'fixed';
                button.style.bottom = '20px';
                button.style.right = '20px';
                button.style.padding = '10px 20px';
                button.style.backgroundColor = '#007bff';
                button.style.color = 'white';
                button.style.border = 'none';
                button.style.borderRadius = '5px';
                button.style.cursor = 'pointer';
                button.style.fontSize = '14px';
                button.style.zIndex = '1000';

                // ホバー時のスタイル変更
                button.onmouseover = function() {
                    this.style.backgroundColor = '#0056b3';
                };
                button.onmouseout = function() {
                    this.style.backgroundColor = '#007bff';
                };

                document.body.appendChild(button);
                button.addEventListener('click', function() {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            }
        }
        return event;
    });
})();
