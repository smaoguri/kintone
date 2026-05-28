(function() {
    'use strict';

    // レコード詳細画面、編集画面、作成画面でのイベント
    var events = ['app.record.index.show','app.record.detail.show', 'app.record.edit.show', 'app.record.create.show'];

    // 指定されたイベントに応じて実行
    kintone.events.on(events, function(event) {

        // ボタンが既に存在する場合は再度追加しない
        if (document.getElementById('scroll-to-top')) {
            return;
        }

        // ボタンの作成
        var button = document.createElement('button');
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
        button.style.zIndex = '1000'; // ボタンを最前面にする

        // ボタンのホバー時のスタイル
        button.onmouseover = function() {
            this.style.backgroundColor = '#0056b3';
        };
        button.onmouseout = function() {
            this.style.backgroundColor = '#007bff';
        };

        // ボタンをbodyに追加
        document.body.appendChild(button);

        // ボタンがクリックされたときにトップに戻る処理
        button.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        return event;
    });

})();
