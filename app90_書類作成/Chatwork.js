/**
 * Chatwork通知ボタン for kintone
 * 添付ファイルがないレコードでChatworkに通知を送信する機能
 * プレビュー機能とファイル選択機能付き
 * APP13のチェックボックス「送信済」更新機能付き
 */
(function() {
    'use strict';

    // ===========================
    // 設定値
    // ===========================
    const CONFIG = {
        // Chatwork API設定
        CHATWORK_API_TOKEN: '887261d05302b4f15278843a6cec0989',
        CHATWORK_ROOM_ID: '360414028',
        
        // kintoneフィールドコード
        FIELDS: {
            ID: 'ID',
            ATTACHMENT: '添付ファイル',
            INVOICE: '請求書',
            ESTIMATE: '見積書',
            REFUND: '返金通知書',
            // 見積書関連
            ESTIMATE_PAYMENT_DEADLINE: '支払期日',
            ESTIMATE_START_DATE: '入職予定日',
            // 請求書関連
            INVOICE_TRANSFER_DEADLINE: '振込期日',
            INVOICE_START_DATE: '入職日'
        },
        
        // 関連アプリ設定
        RELATED_APP: {
            ID: 13,
            FIELDS: {
                ID: 'ID',
                TABLE: 'テーブル',
                WORK_CONDITIONS_URL: '労働条件明示書URL',
                CORPORATION: '法人',
                CONTRACT: '成約',
                NAME: '氏名',
                SALES_PERSON: '営業担当',
                SENT_STATUS: '送信済'
            }
        },
        
        // ボタン設定
        BUTTON: {
            ID: 'chatwork-notify-button',
            CONTAINER_ID: 'chatwork-notify-button-container',
            TEXT: {
                DEFAULT: 'Chatworkに通知',
                SENDING: '送信中...',
                SUCCESS: '送信完了',
                ERROR: '送信失敗'
            }
        },
        
        // ポップアップ設定
        POPUP: {
            ID: 'chatwork-popup',
            OVERLAY_ID: 'chatwork-popup-overlay'
        },
        
        // ツールチップ設定
        TOOLTIP: {
            CHATWORK: {
                ID: 'tooltip-chatwork',
                TEXT: '①Chatworkに送信について',
                CONTENT: `ファイルを作成・アップロード後Chatworkに送信するときのボタンです。<br>
                         <span style="color: #e74c3c;">※作業管理ツールで作成したい場合、【返金通知書URL、見積書URL、請求書URL】欄に自身で格納してください。</span>`
            },
            PDF: {
                ID: 'tooltip-pdf',
                TEXT: '②PDFダウンロードについて',
                CONTENT: 'kintoneで書類作成してChatworkに送信するときのボタンです。'
            }
        },
        
        // 通知設定
        NOTIFICATION: {
            DURATION: 3000,
            SUCCESS_MESSAGE: 'Chatworkへの通知が送信されました',
            ERROR_MESSAGE: '通知の送信に失敗しました'
        }
    };

    // ===========================
    // スタイル定義
    // ===========================
    const STYLES = {
        button: {
            default: `
                display: inline-block;
                box-sizing: border-box;
                padding: 0 16px;
                min-width: 163px;
                height: 48px;
                text-align: center;
                line-height: 48px;
                border: 1px solid #e3e7e8;
                background-color: #3498db;
                color: #fff;
                font-size: 16px;
                position: relative;
                user-select: none;
                cursor: pointer;
                outline: 0;
                overflow: visible;
                text-transform: none;
                -webkit-appearance: button;
                font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
                border-radius: 4px;
                transition: all 0.3s ease;
                margin: 0;
                font-weight: normal;
                white-space: nowrap;
            `,
            hover: {
                backgroundColor: '#2980b9',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
            },
            disabled: {
                backgroundColor: '#95a5a6',
                borderColor: '#95a5a6',
                cursor: 'not-allowed',
                opacity: '0.7'
            },
            success: {
                backgroundColor: '#27ae60',
                borderColor: '#27ae60'
            },
            error: {
                backgroundColor: '#e74c3c',
                borderColor: '#e74c3c'
            }
        },
        container: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '20px',
            marginLeft: '16px',
            verticalAlign: 'middle',
            position: 'relative'
        },
        tooltipWrapper: {
            position: 'relative',
            display: 'inline-block'
        },
        tooltipText: {
            color: '#3498db',
            cursor: 'help',
            fontSize: '14px',
            fontFamily: '"メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif',
            textDecoration: 'underline',
            textDecorationStyle: 'dotted',
            textUnderlineOffset: '3px',
            transition: 'color 0.3s ease'
        },
        tooltipTextHover: {
            color: '#2980b9'
        },
        tooltipBox: {
            position: 'absolute',
            bottom: 'calc(100% + 10px)',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#333',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '13px',
            fontFamily: '"メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif',
            whiteSpace: 'normal',
            minWidth: '280px',
            maxWidth: '400px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
            zIndex: '10000',
            opacity: '0',
            visibility: 'hidden',
            transition: 'opacity 0.3s ease, visibility 0.3s ease',
            lineHeight: '1.5',
            pointerEvents: 'none'
        },
        tooltipBoxVisible: {
            opacity: '1',
            visibility: 'visible'
        },
        tooltipArrow: {
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '0',
            height: '0',
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderTop: '8px solid #333'
        },
        notification: {
            base: `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 24px;
                color: white;
                border-radius: 4px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                z-index: 10000;
                font-size: 14px;
                font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
                animation: slideIn 0.3s ease;
                max-width: 400px;
                word-wrap: break-word;
            `,
            success: 'background-color: #27ae60;',
            error: 'background-color: #e74c3c;',
            info: 'background-color: #3498db;'
        },
        popup: {
            overlay: `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.5);
                z-index: 9999;
                display: flex;
                justify-content: center;
                align-items: center;
                animation: fadeIn 0.3s ease;
            `,
            container: `
                background-color: white;
                border-radius: 8px;
                padding: 30px;
                max-width: 900px;
                width: 90%;
                max-height: 85vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                animation: slideUp 0.3s ease;
                font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
            `,
            title: `
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 20px;
                color: #333;
                border-bottom: 2px solid #3498db;
                padding-bottom: 10px;
            `,
            section: `
                margin-bottom: 25px;
            `,
            sectionTitle: `
                font-size: 16px;
                font-weight: bold;
                margin-bottom: 10px;
                color: #555;
            `,
            checkboxGroup: `
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 20px;
            `,
            checkboxLabel: `
                display: flex;
                align-items: center;
                font-size: 14px;
                cursor: pointer;
                padding: 5px;
                transition: background-color 0.2s ease;
            `,
            checkbox: `
                margin-right: 10px;
                width: 18px;
                height: 18px;
                cursor: pointer;
            `,
            previewSection: `
                margin-top: 15px;
                padding: 15px;
                background-color: #f8f9fa;
                border-radius: 4px;
                border: 1px solid #dee2e6;
            `,
            previewButton: `
                padding: 6px 12px;
                background-color: #6c757d;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                margin-left: 10px;
                transition: background-color 0.2s ease;
            `,
            previewFrame: `
                width: 100%;
                height: 400px;
                border: 1px solid #dee2e6;
                border-radius: 4px;
                margin-top: 10px;
                background-color: white;
            `,
            buttonGroup: `
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #dee2e6;
            `,
            submitButton: `
                padding: 10px 24px;
                background-color: #3498db;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 14px;
                font-weight: bold;
                transition: background-color 0.2s ease;
            `,
            cancelButton: `
                padding: 10px 24px;
                background-color: #95a5a6;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 14px;
                transition: background-color 0.2s ease;
            `,
            urlInfo: `
                font-size: 12px;
                color: #666;
                margin-top: 5px;
                word-break: break-all;
            `,
            errorText: `
                color: #e74c3c;
                font-size: 13px;
                margin-top: 10px;
            `,
            workConditionsSection: `
                margin-top: 10px;
                padding: 10px;
                background-color: #e8f4f8;
                border-left: 3px solid #3498db;
                border-radius: 4px;
            `,
            subLabel: `
                font-size: 12px;
                color: #666;
                margin-left: 10px;
            `,
            infoText: `
                font-size: 12px;
                color: #666;
                margin-top: 10px;
                padding: 10px;
                background-color: #f0f8ff;
                border-radius: 4px;
            `
        }
    };

    // ===========================
    // アニメーションスタイルの追加
    // ===========================
    function addAnimationStyles() {
        if (document.getElementById('chatwork-notification-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'chatwork-notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
            @keyframes fadeIn {
                from {
                    opacity: 0;
                }
                to {
                    opacity: 1;
                }
            }
            @keyframes slideUp {
                from {
                    transform: translateY(50px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // ===========================
    // メイン処理
    // ===========================
    
    // レコード詳細画面の表示イベント
    kintone.events.on('app.record.detail.show', function(event) {
        const record = event.record;
        
        // アニメーションスタイルを追加
        addAnimationStyles();
        
        // 既存のボタンを削除
        removeExistingButton();

        // 添付ファイルをチェック
        const attachments = record[CONFIG.FIELDS.ATTACHMENT] ? 
            record[CONFIG.FIELDS.ATTACHMENT].value : [];
        
        // 添付ファイルがない場合のみボタンを表示
        if (!attachments || attachments.length === 0) {
            addChatworkButton(record);
        }

        return event;
    });

    // レコード編集画面・作成画面ではボタンを表示しない
    kintone.events.on([
        'app.record.edit.show',
        'app.record.create.show',
        'app.record.index.show'
    ], function(event) {
        removeExistingButton();
        return event;
    });

    // ===========================
    // UI関連の関数
    // ===========================
    
    // 既存のボタンを削除
    function removeExistingButton() {
        const existingButton = document.getElementById(CONFIG.BUTTON.CONTAINER_ID);
        if (existingButton) {
            existingButton.remove();
        }
    }

    // Chatworkボタンを追加（ツールチップ付き）
    function addChatworkButton(record) {
        // ボタンコンテナを作成
        const container = document.createElement('div');
        container.id = CONFIG.BUTTON.CONTAINER_ID;
        Object.assign(container.style, STYLES.container);

        // ボタンを作成
        const button = document.createElement('button');
        button.id = CONFIG.BUTTON.ID;
        button.type = 'button';
        button.innerText = CONFIG.BUTTON.TEXT.DEFAULT;
        button.style.cssText = STYLES.button.default;

        // Chatworkツールチップを作成
        const chatworkTooltip = createTooltip(
            CONFIG.TOOLTIP.CHATWORK.ID,
            CONFIG.TOOLTIP.CHATWORK.TEXT,
            CONFIG.TOOLTIP.CHATWORK.CONTENT
        );

        // PDFツールチップを作成
        const pdfTooltip = createTooltip(
            CONFIG.TOOLTIP.PDF.ID,
            CONFIG.TOOLTIP.PDF.TEXT,
            CONFIG.TOOLTIP.PDF.CONTENT
        );

        // イベントリスナーを追加
        setupButtonEvents(button, record);

        // コンテナに追加
        container.appendChild(button);
        container.appendChild(chatworkTooltip);
        container.appendChild(pdfTooltip);

        // ヘッダーメニュースペースに追加
        const headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
        if (headerSpace) {
            headerSpace.appendChild(container);
        }
    }

    // ツールチップを作成
    function createTooltip(id, text, content) {
        // ラッパーを作成
        const wrapper = document.createElement('div');
        wrapper.style.cssText = Object.entries(STYLES.tooltipWrapper)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; ');

        // テキストを作成
        const textElement = document.createElement('span');
        textElement.id = id;
        textElement.innerText = text;
        textElement.style.cssText = Object.entries(STYLES.tooltipText)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; ');

        // ツールチップボックスを作成
        const tooltipBox = document.createElement('div');
        tooltipBox.innerHTML = content;
        tooltipBox.style.cssText = Object.entries(STYLES.tooltipBox)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; ');

        // 矢印を作成
        const arrow = document.createElement('div');
        arrow.style.cssText = Object.entries(STYLES.tooltipArrow)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; ');
        tooltipBox.appendChild(arrow);

        // イベントリスナーを設定
        textElement.addEventListener('mouseenter', function() {
            Object.assign(textElement.style, STYLES.tooltipTextHover);
            Object.assign(tooltipBox.style, STYLES.tooltipBoxVisible);
        });

        textElement.addEventListener('mouseleave', function() {
            textElement.style.color = '#3498db';
            tooltipBox.style.opacity = '0';
            tooltipBox.style.visibility = 'hidden';
        });

        wrapper.appendChild(textElement);
        wrapper.appendChild(tooltipBox);

        return wrapper;
    }

    // ボタンのイベントを設定
    function setupButtonEvents(button, record) {
        // ホバー効果
        button.addEventListener('mouseenter', function() {
            if (!button.disabled) {
                Object.assign(button.style, STYLES.button.hover);
            }
        });

        button.addEventListener('mouseleave', function() {
            if (!button.disabled) {
                button.style.backgroundColor = '#3498db';
                button.style.boxShadow = 'none';
            }
        });

        // クリックイベント（ポップアップを表示）
        button.addEventListener('click', async function() {
            if (!button.disabled) {
                // APP13からデータを取得してからポップアップを表示
                const idFieldValue = record[CONFIG.FIELDS.ID] ? record[CONFIG.FIELDS.ID].value : null;
                if (idFieldValue) {
                    const app13Data = await getDataFromApp13(idFieldValue);
                    showConfirmationPopup(record, button, app13Data);
                } else {
                    showConfirmationPopup(record, button, null);
                }
            }
        });
    }

    // Google DriveのURLをプレビュー用URLに変換
    function convertToPreviewUrl(url) {
        if (!url) return '';
        
        // Google DriveのファイルIDを抽出
        let fileId = '';
        
        // https://drive.google.com/file/d/FILE_ID/view 形式
        const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
        if (fileMatch) {
            fileId = fileMatch[1];
        }
        
        // https://drive.google.com/open?id=FILE_ID 形式
        const openMatch = url.match(/[?&]id=([a-zA-Z0-9-_]+)/);
        if (openMatch) {
            fileId = openMatch[1];
        }
        
        // ファイルIDが取得できた場合、プレビュー用URLを生成
        if (fileId) {
            return `https://drive.google.com/file/d/${fileId}/preview`;
        }
        
        return url;
    }

    // 確認ポップアップを表示
    function showConfirmationPopup(record, button, app13Data) {
        // オーバーレイを作成
        const overlay = document.createElement('div');
        overlay.id = CONFIG.POPUP.OVERLAY_ID;
        overlay.style.cssText = STYLES.popup.overlay;

        // ポップアップコンテナを作成
        const popup = document.createElement('div');
        popup.id = CONFIG.POPUP.ID;
        popup.style.cssText = STYLES.popup.container;

        // タイトル
        const title = document.createElement('div');
        title.style.cssText = STYLES.popup.title;
        title.textContent = 'Chatwork送信確認';
        popup.appendChild(title);

        // ファイル選択セクション
        const fileSection = document.createElement('div');
        fileSection.style.cssText = STYLES.popup.section;
        
        const fileSectionTitle = document.createElement('div');
        fileSectionTitle.style.cssText = STYLES.popup.sectionTitle;
        fileSectionTitle.textContent = '今回アップロードしたファイル（タイトル用）';
        fileSection.appendChild(fileSectionTitle);

        // 説明文を追加
        const infoText = document.createElement('div');
        infoText.style.cssText = STYLES.popup.infoText;
        infoText.textContent = '※チェックしたファイル名がChatworkメッセージのタイトルに使用されます。URLが登録されているファイルのみが送信されます。';
        fileSection.appendChild(infoText);

        const checkboxGroup = document.createElement('div');
        checkboxGroup.style.cssText = STYLES.popup.checkboxGroup;

        // チェックボックスの作成（労働条件明示書を追加）
        const fileTypes = [
            { id: 'work-conditions', label: '労働条件明示書', field: null, isFromApp13: true },
            { id: 'estimate', label: '見積書', field: CONFIG.FIELDS.ESTIMATE },
            { id: 'invoice', label: '請求書', field: CONFIG.FIELDS.INVOICE },
            { id: 'refund', label: '返金通知書', field: CONFIG.FIELDS.REFUND }
        ];

        const checkboxes = {};
        fileTypes.forEach(function(type) {
            const label = document.createElement('label');
            label.style.cssText = STYLES.popup.checkboxLabel;
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = 'checkbox-' + type.id;
            checkbox.style.cssText = STYLES.popup.checkbox;
            checkbox.value = type.label;
            
            checkboxes[type.id] = checkbox;
            
            const text = document.createElement('span');
            text.textContent = type.label;
            
            // URLの存在状態を表示（チェックボックスは無効化しない）
            if (type.isFromApp13) {
                // 労働条件明示書はAPP13から取得
                const hasUrl = app13Data && app13Data.workConditions && app13Data.workConditions.length > 0;
                if (!hasUrl) {
                    text.textContent += ' (APP13にURLが未登録)';
                }
            } else {
                // その他は現在のレコードから取得
                const url = record[type.field] ? record[type.field].value : '';
                if (!url) {
                    text.textContent += ' (URLが未登録)';
                }
            }
            
            label.appendChild(checkbox);
            label.appendChild(text);
            checkboxGroup.appendChild(label);
        });

        fileSection.appendChild(checkboxGroup);
        popup.appendChild(fileSection);

        // プレビューセクション
        const previewSection = document.createElement('div');
        previewSection.style.cssText = STYLES.popup.section;
        
        const previewTitle = document.createElement('div');
        previewTitle.style.cssText = STYLES.popup.sectionTitle;
        previewTitle.textContent = 'ファイルプレビュー';
        previewSection.appendChild(previewTitle);

        // 労働条件明示書のプレビューエリアを作成
        if (app13Data && app13Data.workConditions && app13Data.workConditions.length > 0) {
            const workConditionsArea = document.createElement('div');
            workConditionsArea.style.cssText = STYLES.popup.workConditionsSection;
            
            const workConditionsLabel = document.createElement('strong');
            workConditionsLabel.textContent = '労働条件明示書:';
            workConditionsArea.appendChild(workConditionsLabel);
            
            app13Data.workConditions.forEach(function(condition, index) {
                const conditionDiv = document.createElement('div');
                conditionDiv.style.cssText = 'margin-top: 10px; padding-left: 20px;';
                
                if (condition.corporation) {
                    const corpLabel = document.createElement('span');
                    corpLabel.style.cssText = STYLES.popup.subLabel;
                    corpLabel.textContent = '法人: ' + condition.corporation;
                    conditionDiv.appendChild(corpLabel);
                    conditionDiv.appendChild(document.createElement('br'));
                }
                
                const urlInfo = document.createElement('div');
                urlInfo.style.cssText = STYLES.popup.urlInfo;
                urlInfo.textContent = condition.url;
                conditionDiv.appendChild(urlInfo);
                
                const previewButton = document.createElement('button');
                previewButton.style.cssText = STYLES.popup.previewButton;
                previewButton.textContent = 'プレビューを表示';
                
                const previewFrame = document.createElement('iframe');
                previewFrame.style.cssText = STYLES.popup.previewFrame;
                previewFrame.style.display = 'none';
                
                previewButton.addEventListener('click', function() {
                    if (previewFrame.style.display === 'none') {
                        const previewUrl = convertToPreviewUrl(condition.url);
                        previewFrame.src = previewUrl;
                        previewFrame.style.display = 'block';
                        previewButton.textContent = 'プレビューを隠す';
                    } else {
                        previewFrame.style.display = 'none';
                        previewButton.textContent = 'プレビューを表示';
                    }
                });
                
                previewButton.addEventListener('mouseenter', function() {
                    previewButton.style.backgroundColor = '#5a6268';
                });
                
                previewButton.addEventListener('mouseleave', function() {
                    previewButton.style.backgroundColor = '#6c757d';
                });
                
                conditionDiv.appendChild(previewButton);
                conditionDiv.appendChild(previewFrame);
                workConditionsArea.appendChild(conditionDiv);
            });
            
            previewSection.appendChild(workConditionsArea);
        }

        // その他のファイルのプレビューエリアを作成
        fileTypes.forEach(function(type) {
            if (type.isFromApp13) return; // 労働条件明示書は既に処理済み
            
            const url = record[type.field] ? record[type.field].value : '';
            if (url) {
                const previewArea = document.createElement('div');
                previewArea.style.cssText = STYLES.popup.previewSection;
                
                const fileLabel = document.createElement('strong');
                fileLabel.textContent = type.label + ': ';
                previewArea.appendChild(fileLabel);
                
                const urlInfo = document.createElement('div');
                urlInfo.style.cssText = STYLES.popup.urlInfo;
                urlInfo.textContent = url;
                previewArea.appendChild(urlInfo);
                
                const previewButton = document.createElement('button');
                previewButton.style.cssText = STYLES.popup.previewButton;
                previewButton.textContent = 'プレビューを表示';
                
                const previewFrame = document.createElement('iframe');
                previewFrame.style.cssText = STYLES.popup.previewFrame;
                previewFrame.style.display = 'none';
                
                previewButton.addEventListener('click', function() {
                    if (previewFrame.style.display === 'none') {
                        const previewUrl = convertToPreviewUrl(url);
                        previewFrame.src = previewUrl;
                        previewFrame.style.display = 'block';
                        previewButton.textContent = 'プレビューを隠す';
                    } else {
                        previewFrame.style.display = 'none';
                        previewButton.textContent = 'プレビューを表示';
                    }
                });
                
                previewButton.addEventListener('mouseenter', function() {
                    previewButton.style.backgroundColor = '#5a6268';
                });
                
                previewButton.addEventListener('mouseleave', function() {
                    previewButton.style.backgroundColor = '#6c757d';
                });
                
                previewArea.appendChild(previewButton);
                previewArea.appendChild(previewFrame);
                previewSection.appendChild(previewArea);
            }
        });

        popup.appendChild(previewSection);

        // エラーメッセージエリア
        const errorArea = document.createElement('div');
        errorArea.id = 'popup-error-message';
        errorArea.style.cssText = STYLES.popup.errorText;
        errorArea.style.display = 'none';
        popup.appendChild(errorArea);

        // ボタングループ
        const buttonGroup = document.createElement('div');
        buttonGroup.style.cssText = STYLES.popup.buttonGroup;

        const cancelButton = document.createElement('button');
        cancelButton.style.cssText = STYLES.popup.cancelButton;
        cancelButton.textContent = 'キャンセル';
        cancelButton.addEventListener('click', function() {
            overlay.remove();
        });
        cancelButton.addEventListener('mouseenter', function() {
            cancelButton.style.backgroundColor = '#7f8c8d';
        });
        cancelButton.addEventListener('mouseleave', function() {
            cancelButton.style.backgroundColor = '#95a5a6';
        });

        const submitButton = document.createElement('button');
        submitButton.style.cssText = STYLES.popup.submitButton;
        submitButton.textContent = '送信';
        submitButton.addEventListener('click', function() {
            // 選択されたファイル（タイトル用）を取得
            const selectedFiles = [];
            Object.keys(checkboxes).forEach(function(key) {
                if (checkboxes[key].checked) {
                    selectedFiles.push(checkboxes[key].value);
                }
            });

            // バリデーション（タイトル用のファイル選択）
            if (selectedFiles.length === 0) {
                errorArea.textContent = '※ タイトルに使用するファイルを少なくとも1つ選択してください';
                errorArea.style.display = 'block';
                return;
            }

            errorArea.style.display = 'none';
            overlay.remove();
            handleSendMessage(button, record, selectedFiles, app13Data);
        });
        submitButton.addEventListener('mouseenter', function() {
            submitButton.style.backgroundColor = '#2980b9';
        });
        submitButton.addEventListener('mouseleave', function() {
            submitButton.style.backgroundColor = '#3498db';
        });

        buttonGroup.appendChild(cancelButton);
        buttonGroup.appendChild(submitButton);
        popup.appendChild(buttonGroup);

        overlay.appendChild(popup);
        document.body.appendChild(overlay);

        // オーバーレイクリックで閉じる
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                overlay.remove();
            }
        });
    }

    // メッセージ送信処理
    async function handleSendMessage(button, record, selectedFiles, app13Data) {
        // 二重送信防止
        if (button.disabled) return;
        
        // ボタンを無効化
        setButtonState(button, 'sending');

        try {
            // APP13データが未取得の場合は再取得
            if (!app13Data) {
                const idFieldValue = record[CONFIG.FIELDS.ID] ? record[CONFIG.FIELDS.ID].value : null;
                if (idFieldValue) {
                    app13Data = await getDataFromApp13(idFieldValue);
                }
            }
            
            console.log('Selected files for title:', selectedFiles);
            console.log('App 13 Data:', app13Data);
            
            // メッセージを送信
            await sendChatworkMessage(record, app13Data || {}, selectedFiles);
            
            // 成功時の処理
            setButtonState(button, 'success');
            showNotification(CONFIG.NOTIFICATION.SUCCESS_MESSAGE, 'success');
            
            // 3秒後にボタンを元に戻す
            setTimeout(function() {
                setButtonState(button, 'default');
            }, CONFIG.NOTIFICATION.DURATION);
            
        } catch (error) {
            // エラー時の処理
            setButtonState(button, 'error');
            showNotification(
                CONFIG.NOTIFICATION.ERROR_MESSAGE + ': ' + error.message, 
                'error'
            );
            
            // 3秒後にボタンを元に戻す
            setTimeout(function() {
                setButtonState(button, 'default');
            }, CONFIG.NOTIFICATION.DURATION);
            
            console.error('Chatwork notification error:', error);
        }
    }

    // ボタンの状態を設定
    function setButtonState(button, state) {
        switch(state) {
            case 'sending':
                button.disabled = true;
                button.innerText = CONFIG.BUTTON.TEXT.SENDING;
                Object.assign(button.style, STYLES.button.disabled);
                break;
            case 'success':
                button.disabled = true;
                button.innerText = CONFIG.BUTTON.TEXT.SUCCESS;
                Object.assign(button.style, STYLES.button.success);
                break;
            case 'error':
                button.disabled = false;
                button.innerText = CONFIG.BUTTON.TEXT.ERROR;
                Object.assign(button.style, STYLES.button.error);
                break;
            case 'default':
            default:
                button.disabled = false;
                button.innerText = CONFIG.BUTTON.TEXT.DEFAULT;
                button.style.backgroundColor = '#3498db';
                button.style.borderColor = '#e3e7e8';
                button.style.cursor = 'pointer';
                button.style.opacity = '1';
                break;
        }
    }

    // 通知を表示
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.style.cssText = STYLES.notification.base + STYLES.notification[type];
        notification.innerText = message;

        document.body.appendChild(notification);

        // 自動的に削除
        setTimeout(function() {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(function() {
                notification.remove();
            }, 300);
        }, CONFIG.NOTIFICATION.DURATION);
    }

    // ===========================
    // データ取得関連の関数
    // ===========================
    
    // APP ID 13から情報を取得
    function getDataFromApp13(idValue) {
        return new Promise(function(resolve, reject) {
            // IDフィールドの型に応じてクエリを構築
            let query;
            
            // 数値かどうかをチェック
            if (!isNaN(idValue) && !isNaN(parseFloat(idValue))) {
                // 数値の場合
                query = CONFIG.RELATED_APP.FIELDS.ID + ' = ' + idValue;
            } else {
                // 文字列の場合
                query = CONFIG.RELATED_APP.FIELDS.ID + ' = "' + idValue + '"';
            }
            
            console.log('Fetching from App 13 with ID value:', idValue);
            console.log('Query:', query);
            
            const params = {
                app: CONFIG.RELATED_APP.ID,
                query: query
            };
            
            kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
                .then(function(resp) {
                    console.log('Response from App 13:', resp);
                    const result = {
                        workConditions: [],
                        applicantName: '',
                        salesPersonName: '',
                        corporations: []
                    };
                    
                    if (resp.records && resp.records.length > 0) {
                        console.log('Found', resp.records.length, 'record(s)');
                        const record = resp.records[0];
                        console.log('Record data:', record);
                        
                        // 氏名を取得
                        if (record[CONFIG.RELATED_APP.FIELDS.NAME]) {
                            result.applicantName = record[CONFIG.RELATED_APP.FIELDS.NAME].value || '';
                            console.log('Applicant Name:', result.applicantName);
                        }
                        
                        // 営業担当を取得（ユーザー選択フィールドなので表示名を取得）
                        if (record[CONFIG.RELATED_APP.FIELDS.SALES_PERSON]) {
                            const salesPerson = record[CONFIG.RELATED_APP.FIELDS.SALES_PERSON].value;
                            if (salesPerson && salesPerson.length > 0) {
                                // 複数選択の場合は最初のユーザーの名前を取得
                                result.salesPersonName = salesPerson[0].name || '';
                                console.log('Sales Person Name:', result.salesPersonName);
                            }
                        }
                        
                        // テーブルから労働条件明示書情報を取得
                        const table = record[CONFIG.RELATED_APP.FIELDS.TABLE];
                        console.log('Table field:', table);
                        
                        if (table && table.value && table.value.length > 0) {
                            console.log('Table has', table.value.length, 'row(s)');
                            
                            table.value.forEach(function(row, index) {
                                console.log('Row', index + 1, ':', row);
                                
                                const url = row.value[CONFIG.RELATED_APP.FIELDS.WORK_CONDITIONS_URL];
                                const corporation = row.value[CONFIG.RELATED_APP.FIELDS.CORPORATION];
                                const contract = row.value[CONFIG.RELATED_APP.FIELDS.CONTRACT];
                                
                                console.log('URL field:', url);
                                console.log('Corporation field:', corporation);
                                console.log('Contract field:', contract);
                                
                                // 成約チェックボックスに「✓」が含まれているかチェック
                                const isContracted = contract && contract.value && 
                                                    Array.isArray(contract.value) && 
                                                    contract.value.includes('✓');
                                
                                console.log('Is contracted:', isContracted);
                                
                                // URLが存在し、かつ成約されている場合のみ追加
                                if (url && url.value && isContracted) {
                                    const data = {
                                        url: url.value,
                                        corporation: corporation ? corporation.value : ''
                                    };
                                    console.log('Adding work condition:', data);
                                    result.workConditions.push(data);
                                    
                                    // 法人名をリストに追加（重複を避ける）
                                    if (corporation && corporation.value && 
                                        !result.corporations.includes(corporation.value)) {
                                        result.corporations.push(corporation.value);
                                    }
                                } else if (url && url.value && !isContracted) {
                                    console.log('Skipping row - not contracted');
                                }
                            });
                        } else {
                            console.log('No table data found or table is empty');
                        }
                    } else {
                        console.log('No records found in App 13 for ID:', idValue);
                    }
                    
                    console.log('Final App 13 data:', result);
                    resolve(result);
                })
                .catch(function(error) {
                    console.error('Failed to fetch data from App 13:', error);
                    console.error('Error details:', {
                        message: error.message,
                        code: error.code,
                        id: error.id,
                        errors: error.errors
                    });
                    // エラーが発生しても処理を続行（データなしで送信）
                    resolve({
                        workConditions: [],
                        applicantName: '',
                        salesPersonName: '',
                        corporations: []
                    });
                });
        });
    }

    // ===========================
    // API通信関連の関数
    // ===========================
    
    // APP13のチェックボックス「送信済」を更新
    function updateApp13Checkbox(idValue, selectedFiles) {
        return new Promise(function(resolve, reject) {
            console.log('Updating App 13 checkbox for ID:', idValue);
            console.log('Selected files:', selectedFiles);
            
            // IDフィールドの型に応じてクエリを構築
            let query;
            if (!isNaN(idValue) && !isNaN(parseFloat(idValue))) {
                query = CONFIG.RELATED_APP.FIELDS.ID + ' = ' + idValue;
            } else {
                query = CONFIG.RELATED_APP.FIELDS.ID + ' = "' + idValue + '"';
            }
            
            // まずレコードを取得
            const getParams = {
                app: CONFIG.RELATED_APP.ID,
                query: query
            };
            
            kintone.api(kintone.api.url('/k/v1/records', true), 'GET', getParams)
                .then(function(resp) {
                    if (resp.records && resp.records.length > 0) {
                        const record = resp.records[0];
                        const recordId = record.$id.value;
                        
                        // 現在のチェックボックスの値を取得
                        const currentValues = record[CONFIG.RELATED_APP.FIELDS.SENT_STATUS] && 
                                            record[CONFIG.RELATED_APP.FIELDS.SENT_STATUS].value ? 
                            record[CONFIG.RELATED_APP.FIELDS.SENT_STATUS].value : [];
                        
                        // 新しく追加する値を決定
                        const newValues = [...currentValues];
                        
                        selectedFiles.forEach(function(file) {
                            let checkboxValue = '';
                            if (file === '見積書') {
                                checkboxValue = '見積書';
                            } else if (file === '請求書') {
                                checkboxValue = '請求書';
                            } else if (file === '返金通知書') {
                                checkboxValue = '返金通知書';
                            }
                            
                            // 重複チェック
                            if (checkboxValue && !newValues.includes(checkboxValue)) {
                                newValues.push(checkboxValue);
                            }
                        });
                        
                        console.log('Current checkbox values:', currentValues);
                        console.log('New checkbox values:', newValues);
                        
                        // 値に変更がない場合はスキップ
                        if (JSON.stringify(currentValues.sort()) === JSON.stringify(newValues.sort())) {
                            console.log('No changes needed for checkbox');
                            resolve();
                            return;
                        }
                        
                        // レコードを更新
                        const updateParams = {
                            app: CONFIG.RELATED_APP.ID,
                            id: recordId,
                            record: {}
                        };
                        updateParams.record[CONFIG.RELATED_APP.FIELDS.SENT_STATUS] = {
                            value: newValues
                        };
                        
                        kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateParams)
                            .then(function(updateResp) {
                                console.log('App 13 checkbox updated successfully:', updateResp);
                                resolve();
                            })
                            .catch(function(error) {
                                console.error('Failed to update App 13 checkbox:', error);
                                console.error('Error details:', {
                                    message: error.message,
                                    code: error.code,
                                    id: error.id,
                                    errors: error.errors
                                });
                                // エラーでも処理を続行（Chatwork送信は成功しているため）
                                resolve();
                            });
                    } else {
                        console.log('No matching record found in App 13');
                        resolve();
                    }
                })
                .catch(function(error) {
                    console.error('Failed to fetch App 13 record:', error);
                    console.error('Error details:', {
                        message: error.message,
                        code: error.code,
                        id: error.id,
                        errors: error.errors
                    });
                    // エラーでも処理を続行
                    resolve();
                });
        });
    }
    
    // Chatworkにメッセージを送信
    function sendChatworkMessage(record, app13Data, selectedFiles) {
        return new Promise(function(resolve, reject) {
            try {
                // メッセージを構築
                const message = buildChatworkMessage(record, app13Data, selectedFiles);
                console.log('Chatwork message:', message);
                
                // APIエンドポイント
                const url = 'https://api.chatwork.com/v2/rooms/' + 
                           CONFIG.CHATWORK_ROOM_ID + '/messages';
                
                // ヘッダー
                const headers = {
                    'X-ChatWorkToken': CONFIG.CHATWORK_API_TOKEN
                };
                
                // ボディ（URLエンコード形式）
                const body = 'body=' + encodeURIComponent(message);

                // kintone.proxyを使用してAPIを呼び出し
                kintone.proxy(url, 'POST', headers, body).then(
                    function(resp) {
                        const status = resp[1];
                        
                        if (status >= 200 && status < 300) {
                            console.log('Chatwork message sent successfully');
                            
                            // Chatwork送信成功後、APP13のチェックボックスを更新
                            const idValue = record[CONFIG.FIELDS.ID] ? record[CONFIG.FIELDS.ID].value : null;
                            if (idValue) {
                                updateApp13Checkbox(idValue, selectedFiles)
                                    .then(function() {
                                        resolve();
                                    })
                                    .catch(function(error) {
                                        console.error('Checkbox update error:', error);
                                        // チェックボックス更新失敗でもChatwork送信は成功しているのでresolve
                                        resolve();
                                    });
                            } else {
                                resolve();
                            }
                        } else {
                            const errorBody = resp[0];
                            console.error('Chatwork API error:', errorBody);
                            reject(new Error('APIエラー (ステータス: ' + status + ')'));
                        }
                    },
                    function(error) {
                        console.error('Proxy error:', error);
                        reject(new Error('通信エラー'));
                    }
                );
            } catch (error) {
                console.error('Unexpected error:', error);
                reject(error);
            }
        });
    }

    // ===========================
    // 日付フォーマット用ヘルパー関数
    // ===========================

    // 日付文字列を「○月○日」形式に変換
    function formatDateToMonthDay(dateStr) {
        if (!dateStr) return '';
        // kintoneの日付フィールドは "YYYY-MM-DD" 形式
        var parts = dateStr.split('-');
        if (parts.length >= 3) {
            var month = parseInt(parts[1], 10);
            var day = parseInt(parts[2], 10);
            return month + '月' + day + '日';
        }
        return dateStr;
    }

    // Chatworkメッセージを構築（タイトルは選択されたファイル、本文は値があるURLのみ）
    function buildChatworkMessage(record, app13Data, selectedFiles) {
        const recordId = record.$id.value;
        const workConditionsData = app13Data.workConditions || [];
        const applicantName = app13Data.applicantName || '';
        const salesPersonName = app13Data.salesPersonName || '';
        const corporations = app13Data.corporations || [];
        
        // 各フィールドのURL値を取得
        const estimateUrl = record[CONFIG.FIELDS.ESTIMATE] ? 
            record[CONFIG.FIELDS.ESTIMATE].value : '';
        const invoiceUrl = record[CONFIG.FIELDS.INVOICE] ? 
            record[CONFIG.FIELDS.INVOICE].value : '';
        const refundUrl = record[CONFIG.FIELDS.REFUND] ? 
            record[CONFIG.FIELDS.REFUND].value : '';
        
        // 見積書関連の日付情報
        const estimatePaymentDeadline = record[CONFIG.FIELDS.ESTIMATE_PAYMENT_DEADLINE] ? 
            record[CONFIG.FIELDS.ESTIMATE_PAYMENT_DEADLINE].value : '';
        const estimateStartDate = record[CONFIG.FIELDS.ESTIMATE_START_DATE] ? 
            record[CONFIG.FIELDS.ESTIMATE_START_DATE].value : '';

        // 請求書関連の日付情報
        const invoiceTransferDeadline = record[CONFIG.FIELDS.INVOICE_TRANSFER_DEADLINE] ? 
            record[CONFIG.FIELDS.INVOICE_TRANSFER_DEADLINE].value : '';
        const invoiceStartDate = record[CONFIG.FIELDS.INVOICE_START_DATE] ? 
            record[CONFIG.FIELDS.INVOICE_START_DATE].value : '';

        // 労働条件明示書URLを取得（複数ある場合は改行で区切って全て表示）
        let workConditionsUrl = '';
        if (workConditionsData && workConditionsData.length > 0) {
            workConditionsUrl = workConditionsData.map(function(data) {
                return data.url;
            }).join('\n                     ');
        }
        
        // 法人名を取得（複数ある場合はカンマ区切り）
        const corporationNames = corporations.length > 0 ? corporations.join('、') : '未設定';
        
        // タイトルを生成（選択されたファイルに基づく）
        let titleText = '';
        if (selectedFiles.length === 1) {
            titleText = selectedFiles[0] + 'をアップロードしました';
        } else if (selectedFiles.length > 1) {
            titleText = selectedFiles.join('・') + 'をアップロードしました';
        } else {
            titleText = 'ファイルがGoogle Driveにアップロードされました';
        }

        // 見積書と請求書の両方にURLがあるかを判定
        const bothEstimateAndInvoice = !!(estimateUrl && invoiceUrl);
        
        // メッセージを構築
        let message = '[To:3556307]肥田尚大さん[info][title]' + titleText + '[/title]\n';
        
        message += '\n営業担当名： ' + (salesPersonName || '未設定');
        message += '\n\nレコードID： ' + recordId;
        message += '\n求職者名： ' + (applicantName || '未設定');
        message += '\n法人名： ' + corporationNames;
        
        // 値があるURLのみを表示
        if (workConditionsUrl) {
            message += '\n\n労働条件明示書URL： ' + workConditionsUrl;
        }
        if (estimateUrl) {
            message += '\n見積書URL： ' + estimateUrl;
            // 両方ある場合は見積書側の日付情報を表示しない
            if (!bothEstimateAndInvoice) {
                var estDeadlineFormatted = formatDateToMonthDay(estimatePaymentDeadline);
                var estStartFormatted = formatDateToMonthDay(estimateStartDate);
                if (estDeadlineFormatted || estStartFormatted) {
                    message += '\n　　入金期限' + (estDeadlineFormatted || '未設定') 
                             + ' / 入職日:' + (estStartFormatted || '未設定');
                }
            }
        }
        if (invoiceUrl) {
            message += '\n請求書URL： ' + invoiceUrl;
            // 請求書の日付情報は常に表示
            var invDeadlineFormatted = formatDateToMonthDay(invoiceTransferDeadline);
            var invStartFormatted = formatDateToMonthDay(invoiceStartDate);
            if (invDeadlineFormatted || invStartFormatted) {
                message += '\n　　振込期日' + (invDeadlineFormatted || '未設定') 
                         + ' / 入職日:' + (invStartFormatted || '未設定');
            }
        }
        if (refundUrl) {
            message += '\n返金通知書URL： ' + refundUrl;
        }
        
        message += '\n[/info]';
        
        return message;
    }

})();
