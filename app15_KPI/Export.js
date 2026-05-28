(function() {
    'use strict';

    // 一覧画面の表示イベント
    kintone.events.on('app.record.index.show', function(event) {
        // 実行しないURLをチェック
        var currentUrl = window.location.href;
        if (currentUrl === 'https://jobcrea.cybozu.com/k/15/?view=8404795') {
            return;
        }

        // 既にボタンが作成済みの場合は何もしない
        if (document.getElementById('exportButton') !== null) {
            return;
        }

        // gaia-argoui-app-index-pager要素を取得
        var pagerSpace = document.querySelector('.gaia-argoui-app-index-pager');
        if (!pagerSpace) {
            console.error('ページャーのスペースが見つかりませんでした。');
            return;
        }

        // ボタンを作成
        var exportButton = document.createElement('button');
        exportButton.id = 'exportButton';
        exportButton.innerText = '書き出し画面へ';

        // kintoneっぽいデザインのためのCSSスタイルを適用
        exportButton.style.marginRight = '20px';  // 右に余白を追加
        exportButton.style.padding = '8px 16px'; // kintoneのボタンっぽいパディング
        exportButton.style.backgroundColor = '#3498db'; // kintoneっぽい青色
        exportButton.style.color = '#fff'; // テキストは白色
        exportButton.style.border = 'none'; // ボーダーをなくす
        exportButton.style.borderRadius = '4px'; // 角を少し丸める
        exportButton.style.cursor = 'pointer'; // カーソルをポインターに
        exportButton.style.fontSize = '14px'; // 文字サイズをkintoneっぽく
        exportButton.style.transition = 'background-color 0.3s'; // ホバー時の背景色変更のためのスムーズなトランジション

        // 高さをページャー要素と同じに設定
        exportButton.style.height = '100%'; // 高さを100%に設定
        exportButton.style.display = 'inline-flex'; // インラインフレックスに変更
        exportButton.style.alignItems = 'center';   // 縦方向の中央揃え
        exportButton.style.justifyContent = 'center'; // 水平方向の中央揃え

        // ホバー時の色変更
        exportButton.addEventListener('mouseover', function() {
            exportButton.style.backgroundColor = '#2980b9';
        });
        exportButton.addEventListener('mouseout', function() {
            exportButton.style.backgroundColor = '#3498db';
        });

        // ボタンがクリックされたときの処理
        exportButton.addEventListener('click', function() {
            // 現在のURLからviewパラメータを取得
            var currentUrlParams = new URLSearchParams(window.location.search);
            var viewId = currentUrlParams.get('view');

            if (!viewId) {
                alert('ビューIDが取得できませんでした。');
                return;
            }

            // 書き出しURLを構築
            var exportUrl = 'https://jobcrea.cybozu.com/k/15/exportRecord?view=' + viewId + '#q&sort_0=f8403000&order_0=DESC';
            
            // 書き出しURLに遷移
            window.location.href = exportUrl;
        });

        // ボタンをページャーの左に配置
        pagerSpace.style.display = 'flex';  // Flexboxで配置を調整
        pagerSpace.style.alignItems = 'center';  // コンテンツを縦方向に中央揃え

        // ボタンをページャーの一番左に追加
        pagerSpace.insertBefore(exportButton, pagerSpace.firstChild);
    });
})();
