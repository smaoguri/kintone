(function() {
    'use strict';

    // 埋め込むiframeの設定
    const iframeSrc = 'https://jobcrea.cybozu.com/k/60/report/portlet?report=8406134&chartType=table';

    // 一覧のヘッダーにiframeを追加
    kintone.events.on('app.record.index.show', function(event) {
        // 特定のビューID (8406131) の場合のみ実行
        if (event.viewId !== 8406131) {
            return;
        }

        // すでにiframeが存在している場合は追加しない
        if (document.getElementById('custom-iframe')) {
            return;
        }

        // ヘッダー要素を取得
        const headerSpace = kintone.app.getHeaderSpaceElement();
        if (headerSpace) {
            // iframe要素を作成
            const iframeElement = document.createElement('iframe');
            iframeElement.id = 'custom-iframe';
            iframeElement.src = iframeSrc;
            iframeElement.style.width = '100%'; // 幅を100%
            iframeElement.style.height = '200px'; // 高さを50px
            iframeElement.style.border = '0'; // 枠線を非表示

            // iframeをヘッダーに追加
            headerSpace.appendChild(iframeElement);
        }
    });
})();
