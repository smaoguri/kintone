(function() {
    "use strict";

    // ---------------------------------------------------------------
    // 設定項目
    // ---------------------------------------------------------------
    const SOURCE_FIELD_CODE = 'ID'; // 現在のアプリのIDフィールドコード
    const TARGET_APP_URL = 'https://jobcrea.cybozu.com/k/114/edit'; // 遷移先URL

    // ---------------------------------------------------------------
    // モーダル用CSS
    // ---------------------------------------------------------------
    const modalCSS = `
        #custom-modal-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background-color: rgba(0,0,0,0.5); z-index: 10000;
            display: flex; justify-content: center; align-items: center;
        }
        #custom-modal-content {
            width: 80%; height: 80%; background: #fff; position: relative;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3); border-radius: 8px;
        }
        #custom-modal-close {
            position: absolute; top: -15px; right: -15px;
            width: 32px; height: 32px; line-height: 32px;
            background: #333; color: #fff; text-align: center;
            border-radius: 50%; cursor: pointer; font-weight: bold; font-size: 18px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.3);
            z-index: 10001;
        }
        #custom-modal-iframe {
            width: 100%; height: 100%; border: none; border-radius: 8px;
        }
    `;

    // スタイルをヘッダーに追加
    const style = document.createElement('style');
    style.innerHTML = modalCSS;
    document.head.appendChild(style);

    // ---------------------------------------------------------------
    // メイン処理
    // ---------------------------------------------------------------
    kintone.events.on('app.record.detail.show', function(event) {
        
        // ヘッダー要素が描画されるのを待つ
        const checkInterval = setInterval(function() {
            // 「+ 重複」ボタンを探す
            const buttons = document.getElementsByTagName('button');
            let targetButton = null;

            for (let i = 0; i < buttons.length; i++) {
                if (buttons[i].innerText.includes('+ 重複')) {
                    targetButton = buttons[i];
                    break;
                }
            }

            // ターゲットが見つかった場合
            if (targetButton) {
                clearInterval(checkInterval);
                
                // 親要素を取得
                const container = targetButton.parentElement;

                // 重複作成防止
                if (document.getElementById('custom-consult-btn')) return;

                // --- ボタン作成（指定のデザインを適用） ---
                const newBtn = document.createElement('span'); // display:inline-blockなのでspanで作成
                newBtn.id = 'custom-consult-btn';
                newBtn.innerText = '🚨トラブル等の事前相談はこちら🚨';
                
                // ご指定のスタイルを適用
                newBtn.style.whiteSpace = 'nowrap';
                newBtn.style.overflow = 'hidden';
                newBtn.style.textOverflow = 'ellipsis';
                newBtn.style.wordWrap = 'normal';
                newBtn.style.display = 'inline-block';
                newBtn.style.boxSizing = 'border-box';
                newBtn.style.padding = '0 16px';
                newBtn.style.textAlign = 'center';
                newBtn.style.border = '1px solid #e3e7e8';
                newBtn.style.backgroundColor = '#f7f9fa';
                newBtn.style.boxShadow = '1px 1px 1px #fff inset';
                newBtn.style.color = '#3498db';
                newBtn.style.minWidth = '80px';
                newBtn.style.maxWidth = '280px';
                newBtn.style.height = '40px';
                newBtn.style.lineHeight = '40px'; // 文字の上下中央揃え
                newBtn.style.fontSize = '14px';
                
                // 変数定義にあったradiusとUX用のcursorを追加
                newBtn.style.borderRadius = '4px'; 
                newBtn.style.cursor = 'pointer'; 
                newBtn.style.marginLeft = '10px'; // 隣のボタンとの隙間

                // ホバー時のアクション（少し色を濃くするなど標準ボタンの挙動に寄せる）
                newBtn.onmouseenter = function() {
                    newBtn.style.backgroundColor = '#e2e6e8';
                };
                newBtn.onmouseleave = function() {
                    newBtn.style.backgroundColor = '#f7f9fa';
                };

                // --- クリック時の動作 ---
                newBtn.onclick = function() {
                    const record = kintone.app.record.get().record;
                    const sourceId = record[SOURCE_FIELD_CODE].value;

                    if (sourceId) {
                        sessionStorage.setItem('kintone_transfer_id', sourceId);
                        showModal(TARGET_APP_URL);
                    } else {
                        alert('IDが取得できませんでした。');
                    }
                };

                // コンテナに追加
                container.appendChild(newBtn);
            }
        }, 500);

        // 10秒で見つからなければ停止
        setTimeout(function() { clearInterval(checkInterval); }, 10000);

        return event;
    });

    // モーダル表示関数
    function showModal(url) {
        if(document.getElementById('custom-modal-overlay')) {
            document.body.removeChild(document.getElementById('custom-modal-overlay'));
        }

        const overlay = document.createElement('div');
        overlay.id = 'custom-modal-overlay';

        const content = document.createElement('div');
        content.id = 'custom-modal-content';

        const closeBtn = document.createElement('div');
        closeBtn.id = 'custom-modal-close';
        closeBtn.innerText = '×';
        closeBtn.onclick = function() {
            document.body.removeChild(overlay);
        };

        const iframe = document.createElement('iframe');
        iframe.id = 'custom-modal-iframe';
        iframe.src = url;

        content.appendChild(closeBtn);
        content.appendChild(iframe);
        overlay.appendChild(content);
        document.body.appendChild(overlay);
    }

})();