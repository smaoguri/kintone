/* -----------------------------------------------------------------------------
 * tab.js 
 *
 * Code copyright (c) 2023 smile-up
 *
 * Code released under the MIT license
 * http://opensource.org/licenses/mit-license.php
 * -------------------------------------------------------------------------- */
(() => {
	const url = "https://smile-up.jp/kintone/tab/tab.mod.js";
	let mod = null;
	(async () => {
		mod = await import(url);
	})();
	kintone.events.on([
		'app.record.detail.show',
		'app.record.create.show',
		'app.record.edit.show'
	], async event => {
		if (mod === null) {
			mod = await import(url);
		}
		new mod.Tab(event.type);
		return event;
	});
})();


//アクティブSTATUS
(function () {
    'use strict';

    // フィールドコードを変数に設定
    var activeStatusFieldCode = 'ACT';

    // レコード詳細画面の表示イベント
    kintone.events.on('app.record.detail.show', function (event) {
        // ヘッダーエリアに「ACT: ○○」を表示
        var headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
        if (headerSpace) {
            var record = event.record;
            var currentStatus = record[activeStatusFieldCode].value;

            // ヘッダー用のステータステキストを作成
            var statusTextHeader = document.createElement('div');
            statusTextHeader.innerHTML = 'ACT: <strong>' + currentStatus + '</strong>';
            statusTextHeader.style.fontSize = '25px'; // 文字サイズを大きく
            statusTextHeader.style.fontWeight = 'bold'; // 文字を太くする
            statusTextHeader.style.color = currentStatus === 'ON' ? '#3498db' : '#c0392b'; // ONは青、OFFは赤
            statusTextHeader.style.marginTop = '10px'; // 上部に余白を追加
            statusTextHeader.style.whiteSpace = 'pre-line'; // 改行を反映させるためのスタイル

            // ヘッダーに追加
            headerSpace.appendChild(statusTextHeader);
        }

        // アクションメニューの親要素を取得
        var actionMenuWrapper = document.querySelector('.gaia-argoui-app-toolbar-statusmenu-wrapper');
        if (!actionMenuWrapper) {
            return;
        }

        // MutationObserverを使用して、アクションメニューの変更を監視
        var observer = new MutationObserver(function () {
            var actionMenu = document.querySelector('.gaia-argoui-app-toolbar-statusmenu');
            if (actionMenu) {
                observer.disconnect(); // 一度ボタンを追加したら監視を停止

                // 現在の「ACT」の値を取得
                var record = event.record;
                var currentStatus = record[activeStatusFieldCode].value;

                // ボタンのラベルを決定
                var buttonLabel =  (currentStatus === 'ON' ? 'OFF' : 'ON') + ' にする';

                // 新しいアクションボタンの作成
                var button = document.createElement('span');
                button.className = 'gaia-app-statusbar-action';
                
                var buttonLabelSpan = document.createElement('span');
                buttonLabelSpan.className = 'gaia-app-statusbar-action-label';
                buttonLabelSpan.textContent = buttonLabel;
                buttonLabelSpan.title = buttonLabel;

                // ボタンのデザインを指定されたスタイルに合わせる
                buttonLabelSpan.style.fontFamily = '"メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif';
                buttonLabelSpan.style.whiteSpace = 'nowrap';
                buttonLabelSpan.style.overflow = 'hidden';
                buttonLabelSpan.style.textOverflow = 'ellipsis';
                buttonLabelSpan.style.wordWrap = 'normal';
                buttonLabelSpan.style.display = 'inline-block';
                buttonLabelSpan.style.boxSizing = 'border-box';
                buttonLabelSpan.style.padding = '0 16px';
                buttonLabelSpan.style.textAlign = 'center';
                buttonLabelSpan.style.border = '2px solid transparent'; // ボーダーを設定
                buttonLabelSpan.style.borderRadius = '20px'; // 角を丸くする
                buttonLabelSpan.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)'; // ボタンに影を付ける
                buttonLabelSpan.style.minWidth = '80px';
                buttonLabelSpan.style.maxWidth = '280px';
                buttonLabelSpan.style.height = '40px';
                buttonLabelSpan.style.lineHeight = '40px';
                buttonLabelSpan.style.fontSize = '14px';
                buttonLabelSpan.style.backgroundColor = currentStatus === 'ON' ? '#c0392b' : '#3498db'; // ONは赤、OFFは青
                buttonLabelSpan.style.color = '#ffffff'; // 文字色

                // ホバー時のエフェクト
                buttonLabelSpan.onmouseover = function() {
                    buttonLabelSpan.style.backgroundColor = currentStatus === 'ON' ? '#a93226' : '#2980b9'; // ホバー時の背景色
                };
                buttonLabelSpan.onmouseout = function() {
                    buttonLabelSpan.style.backgroundColor = currentStatus === 'ON' ? '#c0392b' : '#3498db'; // ホバーアウト時の背景色
                };

                // ボタンクリック時の処理
                buttonLabelSpan.addEventListener('click', function () {
                    // 新しいステータスを決定
                    var newStatus = currentStatus === 'ON' ? 'OFF' : 'ON';

                    // レコードを更新
                    var updatedRecord = {
                        app: kintone.app.getId(),
                        id: kintone.app.record.getId(),
                        record: {}
                    };
                    updatedRecord.record[activeStatusFieldCode] = {
                        value: newStatus
                    };

                    kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updatedRecord, function (response) {
                        // 更新後にページをリロード
                        location.reload();
                    }, function (error) {
                        console.error(error);
                        alert('ステータスの更新に失敗しました。');
                    });
                });

                // 作成したラベルスパンをボタンに追加
                button.appendChild(buttonLabelSpan);

                // アクションメニューに新しいボタンを追加
                actionMenu.appendChild(button);
            }
        });

        // アクションメニューの変化を監視する
        observer.observe(actionMenuWrapper, { childList: true, subtree: true });

        return event;
    });
})();