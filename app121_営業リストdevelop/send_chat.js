(function() {
    'use strict';

    // ==========================================
    // 共通設定・定数定義
    // ==========================================
    const CHATWORK_ROOM_ID = '366063551';
    const CHATWORK_API_TOKEN = '887261d05302b4f15278843a6cec0989';
    const OFFICE_APP_ID = 31; // 事業所マスタのアプリID

    // フィールドコード定義
    const FIELD_CODES = {
        OFFICE_NAME: '事業所名',
        ADDRESS: '所在地',
        CORPORATION_NAME: '企業名'
    };

    // デバッグ設定
    const DEBUG = true;

    // ==========================================
    // ユーティリティ関数
    // ==========================================
    function debugLog(message, data) {
        if (DEBUG) {
            if (data) {
                console.log(`[DEBUG] ${message}`, data);
            } else {
                console.log(`[DEBUG] ${message}`);
            }
        }
    }

    function getLoginUserName() {
        const user = kintone.getLoginUser();
        return user.name || 'Unknown User';
    }

    // ==========================================
    // スタイル定義
    // ==========================================
    const BUTTON_STYLE = `
        -webkit-text-size-adjust: 100%;
        --ribbit-background: 0 0% 100%;
        font: inherit;
        margin: 0;
        overflow: visible;
        text-transform: none;
        -webkit-appearance: button;
        cursor: pointer;
        outline: 0;
        display: inline-block;
        box-sizing: border-box;
        padding: 0 16px;
        min-width: 163px;
        height: 48px;
        text-align: center;
        line-height: 48px;
        border: 1px solid #e3e7e8;
        background-color: #f7f9fa;
        box-shadow: 1px 1px 1px #fff inset;
        color: #3498db;
        font-size: 16px;
        user-select: none;
        border-radius: 4px;
        transition: all 0.2s ease;
    `;

    // ==========================================
    // ダイアログスタイル
    // ==========================================
    function getDialogStyles() {
        return `
            <style>
                .swal2-close {
                    position: absolute;
                    top: 0;
                    right: 0;
                    z-index: 2;
                    align-items: center;
                    justify-content: center;
                    width: 3rem;
                    height: 3rem;
                    padding: 0;
                    transition: color 0.1s, box-shadow 0.1s;
                    border: none;
                    border-radius: 0.25rem;
                    background: transparent;
                    color: #ccc;
                    font-family: serif;
                    font-size: 2.5rem;
                    line-height: 1.2;
                    cursor: pointer;
                }
                .swal2-close:hover {
                    transform: none;
                    background: transparent;
                    color: #f27474;
                }
                .swal2-close:focus {
                    outline: none;
                    box-shadow: inset 0 0 0 3px rgba(100, 150, 200, 0.5);
                }
                .swal-container-custom {
                    text-align: left;
                }
                .swal-input-group {
                    margin-bottom: 1em;
                }
                .swal-input-group label {
                    display: block;
                    margin-bottom: .3em;
                    font-weight: bold;
                }
                .swal-input-group input,
                .swal-input-group textarea {
                    width: 100%;
                    padding: 8px;
                    border: 1px solid #e3e3e3;
                    border-radius: 4px;
                    box-sizing: border-box;
                }
                .fee-input-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .fee-input-wrapper input {
                    padding-right: 30px;
                }
                .fee-unit {
                    position: absolute;
                    right: 10px;
                    color: #666;
                    pointer-events: none;
                    font-weight: normal;
                }
            </style>
        `;
    }

    // ==========================================
    // 事業所の所在地を取得
    // ==========================================
    async function getOfficeAddress(officeName) {
        try {
            const escapedOfficeName = officeName.replace(/"/g, '\\"');
            const query = `${FIELD_CODES.OFFICE_NAME} = "${escapedOfficeName}"`;

            debugLog('事業所検索クエリ:', query);

            const params = {
                app: OFFICE_APP_ID,
                query: query,
                fields: ['所在地', FIELD_CODES.OFFICE_NAME]
            };

            const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params);
            debugLog('事業所検索結果:', resp);

            if (resp.records && resp.records.length > 0) {
                const matchedRecord = resp.records.find(record => 
                    record[FIELD_CODES.OFFICE_NAME] && 
                    record[FIELD_CODES.OFFICE_NAME].value === officeName
                );

                if (matchedRecord && matchedRecord['所在地']) {
                    return matchedRecord['所在地'].value || '';
                }
            }

            debugLog('事業所が見つかりませんでした:', officeName);
            return '';
        } catch (error) {
            console.error('事業所住所の取得エラー:', error);
            return '';
        }
    }

    // ==========================================
    // Chatworkへの送信
    // ==========================================
    async function sendToChatwork(messageBody) {
        const CHATWORK_API_ENDPOINT = `https://api.chatwork.com/v2/rooms/${CHATWORK_ROOM_ID}/messages`;

        const [response, status] = await kintone.proxy(
            CHATWORK_API_ENDPOINT,
            'POST',
            {
                'X-ChatWorkToken': CHATWORK_API_TOKEN,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            `body=${encodeURIComponent(messageBody)}`
        );

        const responseBody = response ? JSON.parse(response) : null;

        if (status === 200 && responseBody && responseBody.message_id) {
            return responseBody;
        } else {
            throw { name: 'ChatworkAPIError', response: responseBody };
        }
    }

    // ==========================================
    // エラーハンドリング
    // ==========================================
    function handleError(error) {
        console.error(error);

        if (error.isDismissed) return;

        let title = '予期せぬエラー';
        let html = '<p>処理中に予期せぬエラーが発生しました。開発者コンソールをご確認ください。</p>';

        if (error.name === 'ChatworkAPIError') {
            title = 'Chatwork送信エラー';
            const detailedError = error.response ? JSON.stringify(error.response.errors, null, 2) : '不明なAPIエラー';
            html = `
                <p style="text-align: left;">Chatwork APIがエラーを返しました。<br>以下のエラー内容をご確認ください。</p>
                <pre class="swal-error-details">${detailedError}</pre>
                <p style="text-align: left; margin-top: 1em;"><b>APIトークンは正しいですか？<br>トークンに必要な権限(スコープ)はありますか？</b><br>設定を再度ご確認ください。</p>
            `;
        }

        Swal.fire({ icon: 'error', title: title, html: html });
    }

    // ==========================================
    // 手数料交渉相談ダイアログ
    // ==========================================
    async function showFeeNegotiationDialog(record) {
        // 詳細画面の場合、フィールドから初期値を取得
        let defaultCorporationName = '';
        let defaultOfficeName = '';
        let defaultAddress = '';
        
        if (record && record[FIELD_CODES.CORPORATION_NAME]) {
            defaultCorporationName = record[FIELD_CODES.CORPORATION_NAME].value || '';
        }
        if (record && record[FIELD_CODES.OFFICE_NAME]) {
            defaultOfficeName = record[FIELD_CODES.OFFICE_NAME].value || '';
        }
        if (record && record[FIELD_CODES.ADDRESS]) {
            defaultAddress = record[FIELD_CODES.ADDRESS].value || '';
        }

        const result = await Swal.fire({
            title: '手数料交渉相談',
            width: '700px',
            html: `
                ${getDialogStyles()}
                <div class="swal-container-custom">
                    <div class="swal-input-group">
                        <label>⚫︎法人名：</label>
                        <input type="text" id="swal-corporation-name" placeholder="株式会社〇〇" value="${defaultCorporationName}">
                    </div>
                    <div class="swal-input-group" style="margin-left: 20px;">
                        <label>└事業所名：</label>
                        <input type="text" id="swal-office-name" placeholder="事業所名を入力してください" value="${defaultOfficeName}">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎住所：</label>
                        <input type="text" id="swal-address" placeholder="住所を入力してください" value="${defaultAddress}">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎HP URL：</label>
                        <input type="text" id="swal-url" placeholder="https://example.com">
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎希望手数料：</label>
                        <div class="fee-input-wrapper">
                            <input type="number" id="swal-desired-fee" placeholder="20" min="0" max="100" step="0.1">
                            <span class="fee-unit">%</span>
                        </div>
                    </div>
                    <div class="swal-input-group">
                        <label>⚫︎交渉が必要な理由：</label>
                        <textarea id="swal-reason" rows="3" placeholder="交渉が必要な理由を記入してください"></textarea>
                    </div>
                </div>
            `,
            confirmButtonText: '送信',
            confirmButtonColor: '#3498db',
            showCancelButton: true,
            cancelButtonText: 'キャンセル',
            showCloseButton: true,
            focusConfirm: false,
            didOpen: () => {
                // 事業所名変更時に住所を自動取得
                const officeNameInput = document.getElementById('swal-office-name');
                const addressInput = document.getElementById('swal-address');
                
                officeNameInput.addEventListener('blur', async function() {
                    const officeName = this.value.trim();
                    if (officeName && !addressInput.value) {
                        try {
                            const address = await getOfficeAddress(officeName);
                            if (address) {
                                addressInput.value = address;
                            }
                        } catch (error) {
                            console.error('住所取得エラー:', error);
                        }
                    }
                });

                // 希望手数料の入力制限
                const feeInput = document.getElementById('swal-desired-fee');
                feeInput.addEventListener('input', function() {
                    let value = parseFloat(this.value);
                    if (value > 100) {
                        this.value = 100;
                    } else if (value < 0) {
                        this.value = 0;
                    }
                });
            },
            preConfirm: () => {
                const feeValue = document.getElementById('swal-desired-fee').value;
                return {
                    corporationName: document.getElementById('swal-corporation-name').value,
                    officeName: document.getElementById('swal-office-name').value,
                    address: document.getElementById('swal-address').value,
                    url: document.getElementById('swal-url').value,
                    desiredFee: feeValue ? feeValue + '%' : '', // %を自動で付加
                    reason: document.getElementById('swal-reason').value
                };
            }
        });

        if (!result.isConfirmed) return;

        const messageBody = createFeeNegotiationMessage(result.value);
        await sendToChatwork(messageBody);
        await Swal.fire('送信成功', 'Chatworkにメッセージを送信しました。', 'success');
    }

    // ==========================================
    // メッセージ作成関数
    // ==========================================
    function createFeeNegotiationMessage(data) {
        return [
            '[toall]',
            `担当者:${getLoginUserName()}`,
            '',
            `【手数料交渉相談】`,
            `⚫︎法人名:${data.corporationName}`,
            `└事業所名:${data.officeName}`,
            `⚫︎住所:${data.address}`,
            `⚫︎HP URL:${data.url}`,
            `⚫︎希望手数料:${data.desiredFee}`,
            `⚫︎交渉が必要な理由:${data.reason}`
        ].join('\n');
    }

    // ==========================================
    // ボタンを作成する関数
    // ==========================================
    function createButton(text, onClick) {
        const button = document.createElement('button');
        button.textContent = text;
        button.style.cssText = BUTTON_STYLE;
        button.onclick = onClick;
        
        // ホバー効果
        button.onmouseover = function() {
            this.style.backgroundColor = '#e8f4fc';
            this.style.borderColor = '#3498db';
        };
        button.onmouseout = function() {
            this.style.backgroundColor = '#f7f9fa';
            this.style.borderColor = '#e3e7e8';
        };
        
        return button;
    }

    // ==========================================
    // 一覧画面にボタンを表示（0.5秒遅延）
    // ==========================================
    kintone.events.on('app.record.index.show', function(event) {
        if (document.getElementById('fee_negotiation_button_index')) return event;

        const headerSpace = kintone.app.getHeaderMenuSpaceElement();
        if (!headerSpace) return event;

        // 0.5秒遅延してボタンを表示
        setTimeout(() => {
            const button = createButton('手数料交渉相談', async function() {
                try {
                    await showFeeNegotiationDialog(null);
                } catch (error) {
                    handleError(error);
                }
            });
            button.id = 'fee_negotiation_button_index';
            button.style.marginLeft = '10px';

            headerSpace.appendChild(button);
        }, 500);

        return event;
    });

    // ==========================================
    // 詳細画面にボタンを表示（0.5秒遅延）
    // ==========================================
    kintone.events.on('app.record.detail.show', function(event) {
        const headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
        if (!headerSpace) return event;

        const record = event.record;
        
        // 0.5秒遅延してボタンを表示
        setTimeout(() => {
            // 1. 手数料交渉相談ボタンの作成
            if (!document.getElementById('fee_negotiation_button_detail')) {
                const negotiationButton = createButton('手数料交渉相談', async function() {
                    try {
                        await showFeeNegotiationDialog(record);
                    } catch (error) {
                        handleError(error);
                    }
                });
                negotiationButton.id = 'fee_negotiation_button_detail';
                negotiationButton.style.marginLeft = '10px';
                headerSpace.appendChild(negotiationButton);
            }

            // 2. タブを閉じるボタンの作成（ここを追加）
            if (!document.getElementById('close_tab_button_detail')) {
                const closeButton = createButton('タブを閉じる', function() {
                    window.close();
                });
                closeButton.id = 'close_tab_button_detail';
                closeButton.style.marginLeft = '10px'; // ボタン同士の間隔を開ける
                headerSpace.appendChild(closeButton);
            }

        }, 500);

        return event;
    });

})();