(function() {
    'use strict';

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

})();
