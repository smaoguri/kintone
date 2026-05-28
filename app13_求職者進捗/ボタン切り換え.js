/*(function () {
    'use strict';

    // 詳細画面表示時のイベント
    kintone.events.on('app.record.detail.show', function (event) {
        var record = event.record;
        
        // デバッグ：利用可能なフィールドを確認
        console.log('利用可能なフィールド:', Object.keys(record));
        
        // 「関連ID」フィールドの値を取得（フィールドコードを確認してください）
        var relatedIdField = record['関連ID']; // フィールドコードを確認
        var relatedIdValue = relatedIdField ? relatedIdField.value : '';
        
        console.log('関連IDの値:', relatedIdValue);
        
        // 要素を非表示にする関数（改良版）
        function hideElementByText(targetText) {
            // 少し遅延して実行（DOMの描画完了を待つ）
            setTimeout(function() {
                // 複数の方法で要素を探す
                var found = false;
                
                // 方法1: titleで検索
                var elements = document.querySelectorAll('.gaia-app-statusbar-action-label[title="' + targetText + '"]');
                elements.forEach(function(element) {
                    var parentAction = element.closest('.gaia-app-statusbar-action');
                    if (parentAction) {
                        parentAction.style.display = 'none';
                        console.log('非表示にしました (title):', targetText);
                        found = true;
                    }
                });
                
                // 方法2: テキスト内容で検索
                if (!found) {
                    var allLabels = document.querySelectorAll('.gaia-app-statusbar-action-label');
                    allLabels.forEach(function(element) {
                        if (element.textContent.trim() === targetText) {
                            var parentAction = element.closest('.gaia-app-statusbar-action');
                            if (parentAction) {
                                parentAction.style.display = 'none';
                                console.log('非表示にしました (text):', targetText);
                                found = true;
                            }
                        }
                    });
                }
                
                if (!found) {
                    console.log('要素が見つかりませんでした:', targetText);
                }
            }, 500); // 500ms遅延
        }
        
        // 関連IDの値に応じて要素を非表示
        if (relatedIdValue && relatedIdValue.trim() !== '') {
            // 関連IDが空白でない場合：アンダースコアなしのボタンを非表示
            var buttonsToHide = [
                'ヒアリングシート作成',
                'NAログ作成',
                'ボイスFB登録',
                '管理簿登録'
            ];
            
            console.log('関連IDが入力済み - 以下のボタンを非表示にします:', buttonsToHide);
            buttonsToHide.forEach(function(buttonText) {
                hideElementByText(buttonText);
            });
        } else {
            // 関連IDが空白の場合：アンダースコア付きのボタンを非表示
            var buttonsToHide = [
                'ヒアリングシート作成_',
                'NAログ作成_',
                'ボイスFB登録_',
                '管理簿登録_'
            ];
            
            console.log('関連IDが空白 - 以下のボタンを非表示にします:', buttonsToHide);
            buttonsToHide.forEach(function(buttonText) {
                hideElementByText(buttonText);
            });
        }
        
        return event;
    });

})();
*/