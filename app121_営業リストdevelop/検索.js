(function() {
    'use strict';

    // ===================================
    // グローバル変数
    // ===================================
    let lastIndexShowEvent = null; // 一覧画面のイベントオブジェクトを保持する変数

    // ===================================
    // 共通設定
    // ===================================
    
    // keywordパラメータがある場合は、JavaScriptカスタマイズを一切実行しない
    let urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('keyword')) {
        console.log('プラグイン検索中のため、JavaScriptカスタマイズを無効化します');
        return;
    }

    // 特定のURLでのみ実行する（keywordパラメータがない場合のみ）
    let targetUrls = ['https://jobcrea.cybozu.com/k/31/?view=8404080', 'https://jobcrea.cybozu.com/k/31/?view=8404853', 'https://jobcrea.cybozu.com/k/31/'];
    let currentPath = window.location.origin + window.location.pathname;
    let currentView = urlParams.get('view');
    
    let isTargetUrl = false;
    if (currentPath === 'https://jobcrea.cybozu.com/k/31/') {
        // パラメータなし、またはview=8404080、view=8404853の場合のみ対象
        if (!window.location.search || currentView === '8404080' || currentView === '8404853') {
            isTargetUrl = true;
        }
    }

    // ===================================
    // グローバル設定・定数定義（求職者検索用）
    // ===================================
    const CONFIG = {
        APP_ID: 13, // 求職者情報取得先のアプリID
        TARGET_APP_ID: 98, // 提案レコード作成先のアプリID
        TASK_APP_ID: 14, // 折り返しタスク作成先のアプリID
        QUERY_BASE: 'ACT in ("ON")',
        STORAGE_KEY: 'selectedCandidatesCache'
    };

    // フィールドコードの変数定義（一覧編集.js）
    const jobField = '募集職種_0';
    const employmentField = '雇用形態_0';
    const transportField = '送迎業務_0';
    const numberField = '募集人数_0';
    const tableField = '募集要項';

    // 色定義（color.js）
    const RED_TEXT = '#FF0000';
    const RED_BACK = '#FFDDFF';

    // ===================================
    // カスタムCSSクラスを作成してheadに追加（color.js）
    // ===================================
    var styleElement = document.createElement('style');
    styleElement.id = 'customBgStyle';
    styleElement.innerHTML = '.kintoneCustomBg { background-color: ' + RED_BACK + ' !important; }';
    document.head.appendChild(styleElement);

    // ===================================
    // 日時入力ポップアップ用のCSS追加
    // ===================================
    var timePopupStyle = document.createElement('style');
    timePopupStyle.innerHTML = `
        .time-popup-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 10000;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        .time-popup-content {
            background-color: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            min-width: 350px;
            text-align: center;
            font-family: "Segoe UI", sans-serif;
        }
        .time-popup-title {
            margin: 0 0 20px 0;
            font-size: 18px;
            font-weight: 600;
            color: #333;
        }
        .time-popup-input-group {
            display: flex;
            flex-direction: column;
            gap: 15px;
            margin-bottom: 25px;
        }
        .time-popup-input-row {
            display: flex;
            align-items: center;
            gap: 10px;
            justify-content: center;
        }
        .time-popup-label {
            font-size: 14px;
            font-weight: 500;
            color: #333;
            min-width: 60px;
            text-align: right;
        }
        .time-popup-input {
            padding: 10px;
            border: 2px solid #d1d5da;
            border-radius: 4px;
            font-size: 16px;
            width: 140px;
        }
        .time-popup-buttons {
            display: flex;
            gap: 10px;
            justify-content: center;
        }
        .time-popup-button {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            font-size: 14px;
            cursor: pointer;
            font-weight: 500;
        }
        .time-popup-ok {
            background-color: #0366d6;
            color: white;
        }
        .time-popup-cancel {
            background-color: #6a737d;
            color: white;
        }
        .time-popup-button:hover {
            opacity: 0.9;
        }
    `;
    document.head.appendChild(timePopupStyle);

    // ===================================
    // 絞り込み検索関連の関数定義
    // ===================================
    
    // 現在のURLからViewIDを取得する関数
    function getViewIdFromUrl() {
        let urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('view');
    }
    
    // 現在のURLにクエリが存在するか確認し、ウィジェットを非表示にする
    function hasQueryParam() {
        return window.location.search.includes('&');
    }

    // URLから検索条件を取得する関数
    function getSearchConditionsFromUrl() {
        let urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('q');
    }

    // デフォルトクエリを定義
    function getDefaultQuery() {
        return 'f8404406 not in ("8404403") and f8404911 in ("8404909", "8404913", "8404914")';
    }

    // 基本URLかどうかを判定する関数
    function isBaseUrl() {
        return window.location.pathname === '/k/31/' && window.location.search === '';
    }

    // URLにkeywordパラメータがあるかどうかを判定する関数
    function hasKeywordParam() {
        let urlParams = new URLSearchParams(window.location.search);
        return urlParams.has('keyword');
    }

    // view=8404853の場合かどうかを判定する関数
    function isView8404853() {
        let viewId = getViewIdFromUrl();
        let queryString = getSearchConditionsFromUrl();
        // view=8404853で、かつ検索クエリ(q=)がなく、keywordパラメータもない場合
        return viewId === '8404853' && !queryString && !hasKeywordParam();
    }

    // view=8404080の場合かどうかを判定する関数
    function isView8404080() {
        let viewId = getViewIdFromUrl();
        let queryString = getSearchConditionsFromUrl();
        // view=8404080で、かつ検索クエリ(q=)がなく、keywordパラメータもない場合
        return viewId === '8404080' && !queryString && !hasKeywordParam();
    }

    let viewId = getViewIdFromUrl();

    // ViewIDがない場合、デフォルトのViewID 8404080を使用
    if (!viewId) {
        console.warn('ViewIDがURLに含まれていないため、デフォルトのViewID 8404080を使用します。');
        viewId = '8404080';
    }
    
    // ウィジェット表示条件を更新：keywordパラメータがない場合のみ表示
    let widgetVisible = !hasKeywordParam() && (isBaseUrl() || isView8404080() || isView8404853());

    // ===================================
    // 日時入力ポップアップ表示関数
    // ===================================
    function showDateTimeInputPopup() {
        return new Promise(function(resolve, reject) {
            console.log('ポップアップ作成開始...');
            
            // 既存のポップアップがあれば削除
            const existingPopup = document.querySelector('.time-popup-overlay');
            if (existingPopup) {
                document.body.removeChild(existingPopup);
            }
            
            // オーバーレイ作成
            const overlay = document.createElement('div');
            overlay.className = 'time-popup-overlay';
            
            // ポップアップコンテンツ作成
            const content = document.createElement('div');
            content.className = 'time-popup-content';
            
            // タイトル
            const title = document.createElement('h3');
            title.className = 'time-popup-title';
            title.textContent = '折り返し日時を入力してください';
            content.appendChild(title);
            
            // 入力グループ
            const inputGroup = document.createElement('div');
            inputGroup.className = 'time-popup-input-group';
            
            // 日付入力行
            const dateRow = document.createElement('div');
            dateRow.className = 'time-popup-input-row';
            const dateLabel = document.createElement('label');
            dateLabel.className = 'time-popup-label';
            dateLabel.textContent = '日付:';
            const dateInput = document.createElement('input');
            dateInput.type = 'date';
            dateInput.className = 'time-popup-input';
            dateInput.required = true;
            
            // デフォルト値を翌日に設定
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const tomorrowString = tomorrow.getFullYear() + '-' +
                String(tomorrow.getMonth() + 1).padStart(2, '0') + '-' +
                String(tomorrow.getDate()).padStart(2, '0');
            dateInput.value = tomorrowString;
            
            dateRow.appendChild(dateLabel);
            dateRow.appendChild(dateInput);
            inputGroup.appendChild(dateRow);
            
            // 時刻入力行
            const timeRow = document.createElement('div');
            timeRow.className = 'time-popup-input-row';
            const timeLabel = document.createElement('label');
            timeLabel.className = 'time-popup-label';
            timeLabel.textContent = '時刻:';
            const timeInput = document.createElement('input');
            timeInput.type = 'time';
            timeInput.className = 'time-popup-input';
            timeInput.required = true;
            
            // デフォルト値を現在時刻に設定
            const now = new Date();
            const currentTime = String(now.getHours()).padStart(2, '0') + ':' + 
                               String(now.getMinutes()).padStart(2, '0');
            timeInput.value = currentTime;
            
            timeRow.appendChild(timeLabel);
            timeRow.appendChild(timeInput);
            inputGroup.appendChild(timeRow);
            
            content.appendChild(inputGroup);
            
            // ボタンコンテナ
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'time-popup-buttons';
            
            // OKボタン
            const okButton = document.createElement('button');
            okButton.className = 'time-popup-button time-popup-ok';
            okButton.textContent = 'OK';
            okButton.addEventListener('click', function() {
                console.log('OKボタンがクリックされました');
                console.log('日付:', dateInput.value, '時刻:', timeInput.value);
                
                if (dateInput.value && timeInput.value) {
                    try {
                        document.body.removeChild(overlay);
                    } catch (e) {
                        console.warn('ポップアップの削除に失敗:', e);
                    }
                    resolve({
                        date: dateInput.value,
                        time: timeInput.value
                    });
                } else {
                    alert('日付と時刻を両方入力してください');
                }
            });
            
            // キャンセルボタン
            const cancelButton = document.createElement('button');
            cancelButton.className = 'time-popup-button time-popup-cancel';
            cancelButton.textContent = 'キャンセル';
            cancelButton.addEventListener('click', function() {
                console.log('キャンセルボタンがクリックされました');
                try {
                    document.body.removeChild(overlay);
                } catch (e) {
                    console.warn('ポップアップの削除に失敗:', e);
                }
                reject('cancelled');
            });
            
            buttonContainer.appendChild(okButton);
            buttonContainer.appendChild(cancelButton);
            content.appendChild(buttonContainer);
            
            overlay.appendChild(content);
            
            // DOMに追加
            try {
                document.body.appendChild(overlay);
                console.log('ポップアップがDOMに追加されました');
            } catch (e) {
                console.error('ポップアップの追加に失敗:', e);
                reject('popup_creation_failed');
                return;
            }
            
            // Enter キーでOK
            const handleEnter = function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    okButton.click();
                }
            };
            dateInput.addEventListener('keypress', handleEnter);
            timeInput.addEventListener('keypress', handleEnter);
            
            // Escape キーでキャンセル
            overlay.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    cancelButton.click();
                }
            });
            
            // 外側をクリックしてもキャンセル
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) {
                    cancelButton.click();
                }
            });
            
            // フォーカスを日付入力に設定
            setTimeout(function() {
                try {
                    dateInput.focus();
                    console.log('日付入力にフォーカスを設定しました');
                } catch (e) {
                    console.warn('フォーカス設定に失敗:', e);
                }
            }, 200);
            
            // タイムアウト設定（5分後に自動キャンセル）
            setTimeout(function() {
                if (document.body.contains(overlay)) {
                    console.log('タイムアウトによりポップアップをキャンセルします');
                    cancelButton.click();
                }
            }, 300000); // 5分
        });
    }

    // ===================================
    // Googleマップ経路ボタンを追加する関数【修正版】
    // ===================================
    function addMapButtonsToRows(event) {
        const LOCATION_FIELD_CODE = '所在地';

        const savedCandidatesStr = localStorage.getItem(CONFIG.STORAGE_KEY);
        // 保存された求職者がいない場合は、既存のボタンコンテナを削除して終了
        if (!savedCandidatesStr || JSON.parse(savedCandidatesStr).length === 0) {
            const allButtonContainers = document.querySelectorAll('.map-button-container');
            allButtonContainers.forEach(container => container.remove());
            return;
        }
        
        const savedCandidates = JSON.parse(savedCandidatesStr);

        const locationCellElements = kintone.app.getFieldElements(LOCATION_FIELD_CODE);
        if (!locationCellElements) return;

        for (let i = 0; i < event.records.length; i++) {
            const record = event.records[i];
            const originAddress = record[LOCATION_FIELD_CODE] ? record[LOCATION_FIELD_CODE].value : null;
            const targetCell = locationCellElements[i];

            // ボタンを追加する対象のdiv(line-cell-gaia)を特定
            const innerDiv = targetCell ? targetCell.querySelector('.line-cell-gaia') : null;

            if (originAddress && innerDiv) {
                let buttonContainer = innerDiv.querySelector('.map-button-container');
                if (!buttonContainer) {
                    buttonContainer = document.createElement('div');
                    buttonContainer.className = 'map-button-container';
                    buttonContainer.style.marginTop = '8px';
                    buttonContainer.style.display = 'flex';
                    buttonContainer.style.flexDirection = 'column';
                    buttonContainer.style.gap = '5px';
                    innerDiv.appendChild(buttonContainer);
                }
                buttonContainer.innerHTML = ''; // 毎回コンテナの中身をクリアして再描画

                savedCandidates.forEach(function(candidate) {
                    const destinationAddress = candidate.address;
                    if (destinationAddress) {
                        // 正しいGoogleマップのURL形式に修正
                        const mapUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(destinationAddress)}&destination=${encodeURIComponent(originAddress)}`;
                        
                        const mapLink = document.createElement('a');
                        mapLink.href = mapUrl;
                        mapLink.target = '_blank';
                        mapLink.rel = 'noopener noreferrer';
                        mapLink.textContent = `🗺️ ${candidate.name}さんへの経路`;
                        mapLink.style.display = 'inline-block';
                        mapLink.style.padding = '4px 8px';
                        mapLink.style.fontSize = '12px';
                        mapLink.style.color = '#fff';
                        mapLink.style.backgroundColor = '#007bff';
                        mapLink.style.border = 'none';
                        mapLink.style.borderRadius = '4px';
                        mapLink.style.textDecoration = 'none';
                        mapLink.style.textAlign = 'center';
                        mapLink.style.width = '100%';

                        mapLink.addEventListener('mouseover', function() { mapLink.style.backgroundColor = '#0056b3'; });
                        mapLink.addEventListener('mouseout', function() { mapLink.style.backgroundColor = '#007bff'; });

                        buttonContainer.appendChild(mapLink);
                    }
                });
            }
        }
    }


    // ===================================
    // 保存済み候補者一覧更新用の関数群（index-edit.js）
    // ===================================
    function updateSavedCandidatesDisplay() {
        const tbody = document.getElementById('savedCandidatesTbody');
        if (!tbody) return;
        let html = '';
        const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (cached) {
            const candidates = JSON.parse(cached);
            if (candidates.length > 0) {
                candidates.forEach(function(candidate, index) {
                    const addressDisplay = candidate.address || '---';
                    html += `<tr>
                        <td style="padding:8px; border:1px solid #d1d5da;">${candidate.id}</td>
                        <td style="padding:8px; border:1px solid #d1d5da;">${candidate.name}</td>
                        <td style="padding:8px; border:1px solid #d1d5da;">${addressDisplay}</td>
                        <td style="padding:8px; border:1px solid #d1d5da; text-align:center;">
                            <button data-index="${index}" style="padding:4px 8px; border:none; border-radius:4px; background-color:#d73a49; color:#fff; cursor:pointer;">削除</button>
                        </td>
                    </tr>`;
                });
            } else {
                 html = `<tr><td colspan="4" style="padding:8px; border:1px solid #d1d5da; text-align:center;">なし</td></tr>`;
            }
        } else {
            html = `<tr><td colspan="4" style="padding:8px; border:1px solid #d1d5da; text-align:center;">なし</td></tr>`;
        }
        tbody.innerHTML = html;
        const deleteButtons = tbody.querySelectorAll('button[data-index]');
        deleteButtons.forEach(function(btn) {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'), 10);
                deleteCandidate(idx);
            });
        });
    }

    function deleteCandidate(index) {
        const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (cached) {
            let candidates = JSON.parse(cached);
            candidates.splice(index, 1);
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(candidates));
            updateSavedCandidatesDisplay();
            
            if (lastIndexShowEvent) {
                addMapButtonsToRows(lastIndexShowEvent);
            }
        }
    }

    function fetchCandidatesByRestAPI(query) {
        const params = {
            app: CONFIG.APP_ID,
            query: query + ' order by ID asc',
            fields: ['ID', '氏名', '郵便番号']
        };
        return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
            .then(function(resp) {
                return resp.records;
            });
    }

    // ===================================
    // 共通コンテナを作成する関数（横並び表示用）
    // ===================================
    function createCommonContainer() {
        let existingContainer = document.getElementById('commonSearchContainer');
        if (existingContainer) {
            return existingContainer;
        }
        
        let container = document.createElement('div');
        container.id = 'commonSearchContainer';
        container.style.display = 'flex';
        container.style.alignItems = 'flex-start';
        container.style.gap = '15px';
        container.style.marginBottom = '10px';
        container.style.marginTop = '10px';
        container.style.flexWrap = 'wrap';
        
        let toolbar = document.querySelector('.kintone-app-header-space');
        if (toolbar) {
            toolbar.appendChild(container);
        }
        
        return container;
    }

    // ===================================
    // ツールバーにボタンを追加（絞り込み検索用）
    // ===================================
    function addToolbarButton() {
        // URLが対象でない場合は処理しない
        if (!isTargetUrl) {
            return;
        }
        
        // keywordパラメータがある場合はボタンを表示しない
        if (hasKeywordParam()) {
            return;
        }
        
        let container = createCommonContainer();
        
        if (!document.getElementById('toggleWidgetButton')) {
            let button = document.createElement('button');
            button.id = 'toggleWidgetButton';
            button.textContent = widgetVisible ? '絞り込み非表示' : '絞り込み表示';
            button.style.padding = '8px 16px';
            button.style.border = 'none';
            button.style.borderRadius = '4px';
            button.style.backgroundColor = '#007bff';
            button.style.color = '#ffffff';
            button.style.cursor = 'pointer';
            button.style.fontSize = '14px';
            button.style.fontWeight = '500';
            button.style.boxShadow = '0 2px 4px rgba(0,123,255,0.2)';
            button.style.transition = 'all 0.2s ease';
            button.style.order = '1'; // 左側に配置

            button.addEventListener('mouseover', function() {
                button.style.backgroundColor = '#0056b3';
                button.style.transform = 'translateY(-1px)';
            });
            
            button.addEventListener('mouseout', function() {
                button.style.backgroundColor = '#007bff';
                button.style.transform = 'translateY(0)';
            });

            button.addEventListener('click', function() {
                toggleWidget();
            });

            container.appendChild(button);
        }
    }

    // ===================================
    // ウィジェットを表示/非表示にする関数
    // ===================================
    function toggleWidget() {
        let searchContainer = document.getElementById('searchContainer');
        if (searchContainer) {
            searchContainer.style.display = widgetVisible ? 'none' : 'block';
            widgetVisible = !widgetVisible;
            let button = document.getElementById('toggleWidgetButton');
            button.textContent = widgetVisible ? '絞り込み非表示' : '絞り込み表示';
        }
    }

    // ===================================
    // 検索条件をパースする関数（改良版）
    // ===================================
    function parseSearchConditions(queryString) {
        // keywordパラメータがある場合は、JSの条件解析を行わない
        if (hasKeywordParam()) {
            return {
                locations: [],
                businessNames: [],
                companyNames: [],
                faxStatus: '',
                contractStatus: '',
                recruitmentType: false,
                contractResult: false,
                facilityTypes: []
            };
        }
        
        if (!queryString) return {};
        
        let conditions = {
            locations: [],
            businessNames: [],
            companyNames: [],
            faxStatus: '',
            contractStatus: '',
            recruitmentType: false,
            contractResult: false,
            facilityTypes: []
        };
        
        try {
            // デコード
            let decodedQuery = decodeURIComponent(queryString);
            
            // 基本的な分割（and で分割）
            let parts = decodedQuery.split(' and ');
            
            parts.forEach(function(part) {
                part = part.trim();
                
                // 所在地条件（複数の like を含む場合に対応）
                if (part.includes('f8404030 like')) {
                    let matches = part.match(/"([^"]*)"/g);
                    if (matches) {
                        matches.forEach(function(match) {
                            let value = match.replace(/"/g, '');
                            if (value && !conditions.locations.includes(value)) {
                                conditions.locations.push(value);
                            }
                        });
                    }
                }
                
                // 事業所名条件
                else if (part.includes('f8404012 like')) {
                    let matches = part.match(/"([^"]*)"/g);
                    if (matches) {
                        matches.forEach(function(match) {
                            let value = match.replace(/"/g, '');
                            if (value && !conditions.businessNames.includes(value)) {
                                conditions.businessNames.push(value);
                            }
                        });
                    }
                }
                
                // 企業名条件
                else if (part.includes('f8404013 like')) {
                    let matches = part.match(/"([^"]*)"/g);
                    if (matches) {
                        matches.forEach(function(match) {
                            let value = match.replace(/"/g, '');
                            if (value && !conditions.companyNames.includes(value)) {
                                conditions.companyNames.push(value);
                            }
                        });
                    }
                }
                
                // FAX状況
                else if (part.includes('f8404406 in')) {
                    if (part.includes('"8404402"')) {
                        conditions.faxStatus = '8404402';
                    } else if (part.includes('""')) {
                        conditions.faxStatus = 'empty';
                    }
                }
                
                // FAX状況 - not in の場合（デフォルトクエリ対応）
                else if (part.includes('f8404406 not in')) {
                    if (part.includes('"8404403"')) {
                        conditions.faxStatus = '';
                    }
                }
                
                // 契約書状況
                else if (part.includes('f8404409 in')) {
                    if (part.includes('"8404404"')) {
                        conditions.contractStatus = '8404404';
                    } else if (part.includes('""')) {
                        conditions.contractStatus = 'empty';
                    }
                }
                
                // 募集職種あり
                else if (part.includes('f8404416 not in')) {
                    conditions.recruitmentType = true;
                }
                
                // 成約実績あり
                else if (part.includes('f8406448.f8403176 in')) {
                    conditions.contractResult = true;
                }
                
                // 施設形態
                else if (part.includes('f8404911 in')) {
                    let matches = part.match(/"([^"]*)"/g);
                    if (matches) {
                        matches.forEach(function(match) {
                            let value = match.replace(/"/g, '');
                            if (value && !conditions.facilityTypes.includes(value)) {
                                conditions.facilityTypes.push(value);
                            }
                        });
                    }
                }
            });
            
            return conditions;
            
        } catch (error) {
            console.error('クエリ解析エラー:', error);
            return conditions;
        }
    }
  
    // ===================================
    // ウィジェットを作成する関数（絞り込み検索用）
    // ===================================
    function createWidget() {
        // URLが対象でない場合は処理しない
        if (!isTargetUrl) {
            return;
        }
        
        // keywordパラメータがある場合はウィジェットを作成しない
        if (hasKeywordParam()) {
            return;
        }
        
        let searchContainer = document.createElement('div');
        searchContainer.id = 'searchContainer';
        searchContainer.style.position = 'fixed';
        searchContainer.style.top = '100px';
        searchContainer.style.right = '20px';
        searchContainer.style.width = '500px';
        searchContainer.style.maxHeight = '80vh';
        searchContainer.style.overflow = 'auto';
        searchContainer.style.padding = '20px';
        searchContainer.style.backgroundColor = '#ffffff';
        searchContainer.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
        searchContainer.style.borderRadius = '8px';
        searchContainer.style.border = '1px solid #e1e5e9';
        searchContainer.style.zIndex = '1000';
        searchContainer.style.display = widgetVisible ? 'block' : 'none';

        let title = document.createElement('h4');
        title.textContent = '絞り込み';
        title.style.marginBottom = '20px';
        title.style.fontSize = '18px';
        title.style.color = '#333';
        title.style.fontWeight = '600';
        title.style.borderBottom = '2px solid #007bff';
        title.style.paddingBottom = '8px';

        let closeButton = document.createElement('button');
        closeButton.textContent = '×';
        closeButton.style.position = 'absolute';
        closeButton.style.top = '15px';
        closeButton.style.right = '15px';
        closeButton.style.backgroundColor = 'transparent';
        closeButton.style.border = 'none';
        closeButton.style.fontSize = '20px';
        closeButton.style.cursor = 'pointer';
        closeButton.style.color = '#666';
        closeButton.style.borderRadius = '50%';
        closeButton.style.width = '30px';
        closeButton.style.height = '30px';
        closeButton.style.display = 'flex';
        closeButton.style.alignItems = 'center';
        closeButton.style.justifyContent = 'center';

        closeButton.addEventListener('mouseover', function() {
            closeButton.style.backgroundColor = '#f5f5f5';
        });
        
        closeButton.addEventListener('mouseout', function() {
            closeButton.style.backgroundColor = 'transparent';
        });

        closeButton.addEventListener('click', toggleWidget);

        searchContainer.appendChild(closeButton);
        searchContainer.appendChild(title);
        
        // 横並び用のフィールドコンテナを作成する関数
        function createHorizontalFieldContainer() {
            let container = document.createElement('div');
            container.style.display = 'grid';
            container.style.gridTemplateColumns = '1fr 1fr';
            container.style.gap = '15px';
            container.style.marginBottom = '20px';
            return container;
        }
        
        // セクション見出しを作成する関数
        function createSectionTitle(text) {
            let section = document.createElement('div');
            section.style.marginTop = '25px';
            section.style.marginBottom = '15px';
            section.style.fontSize = '14px';
            section.style.fontWeight = '600';
            section.style.color = '#495057';
            section.style.borderBottom = '1px solid #dee2e6';
            section.style.paddingBottom = '5px';
            section.textContent = text;
            return section;
        }

    function addField(label, placeholder, value = '', container = null) {
        let fieldContainer = document.createElement('div');
        fieldContainer.style.display = 'flex';
        fieldContainer.style.flexDirection = 'column';
        fieldContainer.style.marginBottom = '15px';
        fieldContainer.setAttribute('data-field-type', 'location');
    
        let fieldLabel = document.createElement('label');
        fieldLabel.textContent = label;
        fieldLabel.style.marginBottom = '5px';
        fieldLabel.style.fontSize = '13px';
        fieldLabel.style.color = '#495057';
        fieldLabel.style.fontWeight = '500';
    
        let inputWrapper = document.createElement('div');
        inputWrapper.style.display = 'flex';
        inputWrapper.style.gap = '5px';
    
        let inputField = document.createElement('input');
        inputField.type = 'text';
        inputField.placeholder = placeholder;
        inputField.value = value;
        inputField.style.flex = '1';
        inputField.style.padding = '8px 12px';
        inputField.style.border = '1px solid #ced4da';
        inputField.style.borderRadius = '4px';
        inputField.style.fontSize = '14px';
        inputField.style.transition = 'border-color 0.2s ease';
    
        inputField.addEventListener('focus', function() {
            inputField.style.borderColor = '#007bff';
            inputField.style.boxShadow = '0 0 0 0.2rem rgba(0,123,255,0.25)';
        });
        
        inputField.addEventListener('blur', function() {
            inputField.style.borderColor = '#ced4da';
            inputField.style.boxShadow = 'none';
        });
    
        // ★ 複数行ペースト対応の修正版
        inputField.addEventListener('paste', function(e) {
            // クリップボードからデータを取得
            const clipboardData = e.clipboardData || window.clipboardData;
            const pastedText = clipboardData.getData('text');
            
            // 改行コードで分割（\r\n, \n, \r に対応）
            const lines = pastedText.split(/\r?\n/).filter(function(line) {
                return line.trim() !== ''; // 空行を除外
            });
            
            // 複数行の場合のみ処理
            if (lines.length > 1) {
                // デフォルトのペースト動作をキャンセル
                e.preventDefault();
                
                // 最初の行は現在のフィールドに設定
                inputField.value = lines[0].trim();
                
                // 2行目以降は新しいフィールドを追加
                for (let i = 1; i < lines.length; i++) {
                    addField('所在地', '所在地を入力', lines[i].trim());
                }
                
                // ボタン位置を調整
                adjustButtonPosition();
            }
            // 1行の場合は通常のペースト動作を実行
        });
    
        let removeButton = document.createElement('button');
        removeButton.textContent = '削除';
        removeButton.style.padding = '8px 12px';
        removeButton.style.border = 'none';
        removeButton.style.borderRadius = '4px';
        removeButton.style.backgroundColor = '#dc3545';
        removeButton.style.color = '#ffffff';
        removeButton.style.cursor = 'pointer';
        removeButton.style.fontSize = '12px';
        removeButton.style.whiteSpace = 'nowrap';
    
        removeButton.addEventListener('mouseover', function() {
            removeButton.style.backgroundColor = '#c82333';
        });
        
        removeButton.addEventListener('mouseout', function() {
            removeButton.style.backgroundColor = '#dc3545';
        });
    
        removeButton.addEventListener('click', function() {
            fieldContainer.remove();
            adjustButtonPosition();
        });
    
        inputWrapper.appendChild(inputField);
        inputWrapper.appendChild(removeButton);
        fieldContainer.appendChild(fieldLabel);
        fieldContainer.appendChild(inputWrapper);
        
        // 所在地追加ボタンの前に挿入
        let addLocationBtn = searchContainer.querySelector('#addLocationButton');
        if (addLocationBtn) {
            searchContainer.insertBefore(fieldContainer, addLocationBtn);
        } else {
            searchContainer.appendChild(fieldContainer);
        }
    }

        function createSelectField(labelText, options, gridColumn = '') {
            let container = document.createElement('div');
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.marginBottom = '15px';
            if (gridColumn) {
                container.style.gridColumn = gridColumn;
            }

            let label = document.createElement('label');
            label.textContent = labelText;
            label.style.marginBottom = '5px';
            label.style.fontSize = '13px';
            label.style.color = '#495057';
            label.style.fontWeight = '500';

            let select = document.createElement('select');
            select.style.padding = '8px 12px';
            select.style.border = '1px solid #ced4da';
            select.style.borderRadius = '4px';
            select.style.fontSize = '14px';
            select.style.backgroundColor = '#ffffff';
            select.style.transition = 'border-color 0.2s ease';

            select.addEventListener('focus', function() {
                select.style.borderColor = '#007bff';
                select.style.boxShadow = '0 0 0 0.2rem rgba(0,123,255,0.25)';
            });
            
            select.addEventListener('blur', function() {
                select.style.borderColor = '#ced4da';
                select.style.boxShadow = 'none';
            });

            options.forEach(function(option) {
                let optionElement = document.createElement('option');
                optionElement.value = option.value;
                optionElement.textContent = option.label;
                select.appendChild(optionElement);
            });

            container.appendChild(label);
            container.appendChild(select);

            return select;
        }
        
        // 基本情報セクション
        let basicSection = createSectionTitle('基本情報');
        searchContainer.appendChild(basicSection);
        
        let basicContainer = createHorizontalFieldContainer();
        searchContainer.appendChild(basicContainer);
        
        // 事業所名と企業名を横並びで配置
        function createTextInputField(labelText, placeholder, id) {
            let container = document.createElement('div');
            container.style.display = 'flex';
            container.style.flexDirection = 'column';

            let label = document.createElement('label');
            label.textContent = labelText;
            label.style.marginBottom = '5px';
            label.style.fontSize = '13px';
            label.style.color = '#495057';
            label.style.fontWeight = '500';

            let input = document.createElement('input');
            input.type = 'text';
            input.id = id;
            input.placeholder = placeholder;
            input.style.padding = '8px 12px';
            input.style.border = '1px solid #ced4da';
            input.style.borderRadius = '4px';
            input.style.fontSize = '14px';
            input.style.transition = 'border-color 0.2s ease';

            input.addEventListener('focus', function() {
                input.style.borderColor = '#007bff';
                input.style.boxShadow = '0 0 0 0.2rem rgba(0,123,255,0.25)';
            });
            
            input.addEventListener('blur', function() {
                input.style.borderColor = '#ced4da';
                input.style.boxShadow = 'none';
            });

            container.appendChild(label);
            container.appendChild(input);
            basicContainer.appendChild(container);

            return input;
        }

        let businessNameInput = createTextInputField('事業所名', '事業所名を入力', 'businessNameInput');
        let companyNameInput = createTextInputField('企業名', '企業名を入力', 'companyNameInput');

        // ステータスセクション
        let statusSection = createSectionTitle('ステータス');
        searchContainer.appendChild(statusSection);
        
        let statusContainer = createHorizontalFieldContainer();
        searchContainer.appendChild(statusContainer);

        let faxStatusSelect = createSelectField('FAX状況', [
            { label: '選択してください', value: '' },
            { label: 'OK', value: '8404402' },
            { label: '未', value: 'empty' }
        ]);
        statusContainer.appendChild(faxStatusSelect.parentElement);

        let contractStatusSelect = createSelectField('契約書状況', [
            { label: '選択してください', value: '' },
            { label: 'OK', value: '8404404' },
            { label: '未', value: 'empty' }
        ]);
        statusContainer.appendChild(contractStatusSelect.parentElement);
        
        // チェックボックスセクション
        let checkboxSection = createSectionTitle('条件');
        searchContainer.appendChild(checkboxSection);
        
        let checkboxContainer = createHorizontalFieldContainer();
        searchContainer.appendChild(checkboxContainer);
        
        // チェックボックスを作成する関数
        function createCheckboxField(labelText, id) {
            let container = document.createElement('div');
            container.style.display = 'flex';
            container.style.alignItems = 'center';
            container.style.padding = '10px';
            container.style.backgroundColor = '#f8f9fa';
            container.style.borderRadius = '6px';
            container.style.border = '1px solid #e9ecef';
            
            let checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = id;
            checkbox.style.marginRight = '8px';
            checkbox.style.transform = 'scale(1.2)';
            
            let label = document.createElement('label');
            label.textContent = labelText;
            label.setAttribute('for', id);
            label.style.fontSize = '14px';
            label.style.color = '#495057';
            label.style.cursor = 'pointer';
            label.style.fontWeight = '500';
            
            container.appendChild(checkbox);
            container.appendChild(label);
            checkboxContainer.appendChild(container);
            
            return checkbox;
        }

        let recruitmentCheckbox = createCheckboxField('募集職種あり', 'recruitmentTypeCheckbox');
        let contractResultCheckbox = createCheckboxField('成約実績あり', 'contractResultCheckbox');

        // 施設形態セクション
        let facilitySection = createSectionTitle('施設形態');
        searchContainer.appendChild(facilitySection);
        
        // 施設形態の選択肢をカテゴリ別に定義
        let facilityCategories = [
            {
                title: '◼️障害児通所支援',
                facilities: [
                    { id: '8404909', label: '多機能型事業所' },
                    { id: '8404913', label: '放課後等デイサービス' },
                    { id: '8404914', label: '児童発達支援' },
                    { id: '8406465', label: '医療型児童発達支援' },
                    { id: '8406463', label: '居宅訪問型児童発達支援' }, 
                    { id: '8406464', label: '医療型障害児入所施設' },
                    { id: '8406460', label: '福祉型障害児入所施設' },
                    { id: '8406454', label: '保育所等訪問支援' }
                ]
            },
            {
                title: '◼️就労・訓練系',
                facilities: [
                    { id: '8406457', label: '就労継続支援Ａ型' },
                    { id: '8406456', label: '就労継続支援Ｂ型' },
                    { id: '8406455', label: '就労移行支援' },
                    { id: '8406461', label: '就労定着支援' },           
                    { id: '8406483', label: '自立訓練(機能訓練)' },
                    { id: '8406482', label: '自立訓練(生活訓練)' },
                    { id: '8406462', label: '宿泊型自立訓練' }
                ]
            }
        ];
        
        // すべての施設タイプをフラットリストに展開（後続の処理で使用）
        let facilityTypes = [];
        facilityCategories.forEach(function(category) {
            facilityTypes = facilityTypes.concat(category.facilities);
        });
        
        // 施設形態コンテナを作成
        let facilityTypeContainer = document.createElement('div');
        facilityTypeContainer.style.marginBottom = '20px';
        
        // カテゴリ別にチェックボックスを表示
        facilityCategories.forEach(function(category) {
            // カテゴリタイトル
            let categoryTitle = document.createElement('div');
            categoryTitle.textContent = category.title;
            categoryTitle.style.fontSize = '13px';
            categoryTitle.style.fontWeight = '600';
            categoryTitle.style.color = '#495057';
            categoryTitle.style.marginBottom = '8px';
            categoryTitle.style.marginTop = category === facilityCategories[0] ? '0' : '15px';
            facilityTypeContainer.appendChild(categoryTitle);
            
            // チェックボックスのグリッドコンテナ
            let facilityGrid = document.createElement('div');
            facilityGrid.style.display = 'grid';
            facilityGrid.style.gridTemplateColumns = '1fr 1fr';
            facilityGrid.style.gap = '8px';
            facilityGrid.style.marginBottom = '10px';
            
            // 各施設のチェックボックスを作成
            category.facilities.forEach(function(facility) {
                let facilityItem = document.createElement('div');
                facilityItem.style.display = 'flex';
                facilityItem.style.alignItems = 'center';
                facilityItem.style.padding = '6px 8px';
                facilityItem.style.backgroundColor = '#f8f9fa';
                facilityItem.style.borderRadius = '4px';
                facilityItem.style.border = '1px solid #e9ecef';
                facilityItem.style.fontSize = '13px';
                facilityItem.style.cursor = 'pointer';
                facilityItem.style.transition = 'all 0.2s ease';
                
                facilityItem.addEventListener('mouseenter', function() {
                    facilityItem.style.backgroundColor = '#e9ecef';
                    facilityItem.style.borderColor = '#ced4da';
                });
                
                facilityItem.addEventListener('mouseleave', function() {
                    facilityItem.style.backgroundColor = '#f8f9fa';
                    facilityItem.style.borderColor = '#e9ecef';
                });
                
                let checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.value = facility.id;
                checkbox.id = 'facility_' + facility.id;
                checkbox.style.marginRight = '6px';
                checkbox.style.transform = 'scale(1.1)';
                
                let label = document.createElement('label');
                label.textContent = facility.label;
                label.setAttribute('for', 'facility_' + facility.id);
                label.style.fontSize = '12px';
                label.style.cursor = 'pointer';
                label.style.flex = '1';
                label.style.lineHeight = '1.2';
                
                // チェックボックスの状態変更時の処理
                checkbox.addEventListener('change', function() {
                    if (checkbox.checked) {
                        facilityItem.style.backgroundColor = '#d4edda';
                        facilityItem.style.borderColor = '#28a745';
                        facilityItem.style.color = '#155724';
                    } else {
                        facilityItem.style.backgroundColor = '#f8f9fa';
                        facilityItem.style.borderColor = '#e9ecef';
                        facilityItem.style.color = '#495057';
                    }
                });
                
                // クリックでチェックボックスの状態を切り替え
                facilityItem.addEventListener('click', function(e) {
                    if (e.target.type !== 'checkbox') {
                        checkbox.checked = !checkbox.checked;
                        checkbox.dispatchEvent(new Event('change'));
                    }
                });
                
                facilityItem.appendChild(checkbox);
                facilityItem.appendChild(label);
                facilityGrid.appendChild(facilityItem);
            });
            
            facilityTypeContainer.appendChild(facilityGrid);
        });
        
        searchContainer.appendChild(facilityTypeContainer);

        // 所在地セクション
        let locationSection = createSectionTitle('所在地');
        searchContainer.appendChild(locationSection);
        
        // 所在地追加ボタンの作成
        let addLocationButton = document.createElement('button');
        addLocationButton.id = 'addLocationButton';
        addLocationButton.textContent = '+ 所在地フィールド追加';
        addLocationButton.style.width = '100%';
        addLocationButton.style.padding = '10px 15px';
        addLocationButton.style.border = '2px dashed #28a745';
        addLocationButton.style.borderRadius = '6px';
        addLocationButton.style.backgroundColor = 'transparent';
        addLocationButton.style.color = '#28a745';
        addLocationButton.style.cursor = 'pointer';
        addLocationButton.style.marginBottom = '15px';
        addLocationButton.style.fontSize = '14px';
        addLocationButton.style.fontWeight = '500';
        addLocationButton.style.transition = 'all 0.2s ease';

        addLocationButton.addEventListener('mouseover', function() {
            addLocationButton.style.backgroundColor = '#28a745';
            addLocationButton.style.color = '#ffffff';
        });
        
        addLocationButton.addEventListener('mouseout', function() {
            addLocationButton.style.backgroundColor = 'transparent';
            addLocationButton.style.color = '#28a745';
        });

        addLocationButton.addEventListener('click', function() {
            addField('所在地', '所在地を入力', '');
        });

        searchContainer.appendChild(addLocationButton);

        // 検索ボタン
        let searchButton = document.createElement('button');
        searchButton.id = 'searchButton';
        searchButton.textContent = '🔍 検索実行';
        searchButton.style.width = '100%';
        searchButton.style.padding = '12px 20px';
        searchButton.style.border = 'none';
        searchButton.style.borderRadius = '6px';
        searchButton.style.backgroundColor = '#007bff';
        searchButton.style.color = '#ffffff';
        searchButton.style.cursor = 'pointer';
        searchButton.style.fontSize = '16px';
        searchButton.style.fontWeight = '600';
        searchButton.style.marginTop = '20px';
        searchButton.style.boxShadow = '0 4px 8px rgba(0,123,255,0.3)';
        searchButton.style.transition = 'all 0.2s ease';

        searchButton.addEventListener('mouseover', function() {
            searchButton.style.backgroundColor = '#0056b3';
            searchButton.style.transform = 'translateY(-2px)';
            searchButton.style.boxShadow = '0 6px 12px rgba(0,123,255,0.4)';
        });
        
        searchButton.addEventListener('mouseout', function() {
            searchButton.style.backgroundColor = '#007bff';
            searchButton.style.transform = 'translateY(0)';
            searchButton.style.boxShadow = '0 4px 8px rgba(0,123,255,0.3)';
        });

        searchButton.addEventListener('click', function() {
            // 基本クエリを構築
            let query = buildQuery();
            
            // 成約実績ありのチェックボックス状態を取得
            let contractResultChecked = document.getElementById('contractResultCheckbox').checked;
            
            let finalQuery = '';
            
            // クエリが存在する場合
            if (query) {
                finalQuery = query;
                // 成約実績ありでない場合は追加のフィルターを適用
                if (!contractResultChecked) {
                    finalQuery = query + ' and f8404406 not in ("8404403")';
                }
            } else {
                // クエリが存在しない場合（すべての条件が未選択）
                if (!contractResultChecked) {
                    // 成約実績ありがチェックされていない場合のみ基本フィルターを適用
                    finalQuery = 'f8404406 not in ("8404403")';
                }
                // 成約実績ありがチェックされている場合は、完全にフィルターなしで検索
            }
            
            // URLを構築
            let newUrl;
            if (finalQuery) {
                let encodedQuery = encodeURIComponent(finalQuery);
                newUrl = window.location.origin + window.location.pathname + 
                         '?view=' + viewId + '&q=' + encodedQuery + 
                         '#sort_0=f8404013&order_0=asc&size=20';
            } else {
                // クエリがない場合はviewIDのみのURLを生成
                newUrl = window.location.origin + window.location.pathname + 
                         '?view=' + viewId;
            }
            
            window.location.href = newUrl;
        });

        searchContainer.appendChild(searchButton);

        document.body.appendChild(searchContainer);

        function adjustButtonPosition() {
            let fields = searchContainer.querySelectorAll('div > div');
            let lastField = fields[fields.length - 1];
            let buttons = searchContainer.querySelectorAll('button');
            if (lastField && buttons.length > 0) {
                buttons[0].style.marginTop = '10px';
                lastField.style.marginBottom = '10px';
            }
        }

        function buildQuery() {
            let queryParts = [];

            let locationParts = [];
            
            // 所在地フィールドの処理（複数対応）
            searchContainer.querySelectorAll('div[data-field-type="location"]').forEach(function(fieldContainer) {
                let inputField = fieldContainer.querySelector('input[type="text"]');
                let inputValue = (inputField && inputField.value) ? inputField.value.trim() : '';
                
                if (inputValue) {
                    locationParts.push('f8404030 like "' + inputValue + '"');
                }
            });

            // 事業所名の処理（単一フィールド）
            let businessNameValue = businessNameInput.value.trim();
            if (businessNameValue) {
                queryParts.push('f8404012 like "' + businessNameValue + '"');
            }

            // 企業名の処理（単一フィールド）
            let companyNameValue = companyNameInput.value.trim();
            if (companyNameValue) {
                queryParts.push('f8404013 like "' + companyNameValue + '"');
            }

            let faxStatusValue = faxStatusSelect.value;
            let contractStatusValue = contractStatusSelect.value;

            if (faxStatusValue === '8404402') {
                queryParts.push('f8404406 in ("8404402")');
            } else if (faxStatusValue === 'empty') {
                queryParts.push('f8404406 in ("")');
            }

            if (contractStatusValue === '8404404') {
                queryParts.push('f8404409 in ("8404404")');
            } else if (contractStatusValue === 'empty') {
                queryParts.push('f8404409 in ("")');
            }

            if (locationParts.length > 0) {
                queryParts.push('(' + locationParts.join(' or ') + ')');
            }

            let recruitmentTypeCheckbox = document.getElementById('recruitmentTypeCheckbox');
            if (recruitmentTypeCheckbox && recruitmentTypeCheckbox.checked) {
                queryParts.push('f8404416 not in ("")');
            }

            // 成約実績ありのチェックボックスが選択されているか確認
            let contractResultCheckbox = document.getElementById('contractResultCheckbox');
            if (contractResultCheckbox && contractResultCheckbox.checked) {
                queryParts.push('f8406448.f8403176 in ("1")');
            }

            // 施設形態のドロップダウンで選択されている項目を取得してクエリに追加
            let selectedFacilityTypes = [];
            facilityTypes.forEach(function(facilityType) {
                let checkbox = document.getElementById('facility_' + facilityType.id);
                if (checkbox && checkbox.checked) {
                    selectedFacilityTypes.push(facilityType.id);
                }
            });
            
            if (selectedFacilityTypes.length > 0) {
                let facilityTypeQuery = 'f8404911 in ("' + selectedFacilityTypes.join('", "') + '")';
                queryParts.push(facilityTypeQuery);
            }

            if (queryParts.length === 0) {
                return '';
            }

            return queryParts.join(' and ');
        }

        // 検索条件を設定する関数（改良版）
        function setSearchConditions(conditions) {
            if (!conditions) return;

            try {
                // 既存の所在地フィールドを削除
                let existingLocationFields = searchContainer.querySelectorAll('div[data-field-type="location"]');
                existingLocationFields.forEach(function(field) {
                    field.remove();
                });
                
                // 所在地条件を設定
                if (conditions.locations && conditions.locations.length > 0) {
                    conditions.locations.forEach(function(location) {
                        if (location) {
                            addField('所在地', '所在地を入力', location);
                        }
                    });
                } else {
                    // 条件がない場合でも1つフィールドを追加
                    addField('所在地', '所在地を入力', '');
                }
                
                // 事業所名条件を設定（単一フィールド）
                if (conditions.businessNames && conditions.businessNames.length > 0) {
                    businessNameInput.value = conditions.businessNames[0];
                }
                
                // 企業名条件を設定（単一フィールド）
                if (conditions.companyNames && conditions.companyNames.length > 0) {
                    companyNameInput.value = conditions.companyNames[0];
                }
                
                // FAX状況を設定
                if (conditions.faxStatus === '8404402') {
                    faxStatusSelect.value = '8404402';
                } else if (conditions.faxStatus === 'empty') {
                    faxStatusSelect.value = 'empty';
                } else {
                    faxStatusSelect.value = '';
                }
                
                // 契約書状況を設定
                if (conditions.contractStatus === '8404404') {
                    contractStatusSelect.value = '8404404';
                } else if (conditions.contractStatus === 'empty') {
                    contractStatusSelect.value = 'empty';
                } else {
                    contractStatusSelect.value = '';
                }
                
                // 募集職種ありを設定
                let recruitmentCheckbox = document.getElementById('recruitmentTypeCheckbox');
                if (recruitmentCheckbox) {
                    recruitmentCheckbox.checked = conditions.recruitmentType || false;
                }
                
                // 成約実績ありを設定
                let contractResultCheckbox = document.getElementById('contractResultCheckbox');
                if (contractResultCheckbox) {
                    contractResultCheckbox.checked = conditions.contractResult || false;
                }
                
                // 施設形態を設定
                if (conditions.facilityTypes && conditions.facilityTypes.length > 0) {
                    conditions.facilityTypes.forEach(function(facilityId) {
                        let checkbox = document.getElementById('facility_' + facilityId);
                        if (checkbox) {
                            checkbox.checked = true;
                            checkbox.dispatchEvent(new Event('change'));
                        }
                    });
                }
                
            } catch (error) {
                console.error('検索条件設定エラー:', error);
                addField('所在地', '所在地を入力', '');
            }
        }

        // デフォルト条件を作成する関数
        function createDefaultConditions() {
            return {
                locations: [],
                businessNames: [],
                companyNames: [],
                faxStatus: '',
                contractStatus: '',
                recruitmentType: false,
                contractResult: false,
                facilityTypes: ['8404909', '8404913', '8404914'] // デフォルトで選択する施設形態
            };
        }

        // view=8404853用のデフォルト条件を作成する関数
        function createView8404853DefaultConditions() {
            return {
                locations: [],
                businessNames: [],
                companyNames: [],
                faxStatus: '',
                contractStatus: '',
                recruitmentType: false,
                contractResult: false,
                facilityTypes: ['8404909', '8404913', '8404914'] // 多機能型事業所、放課後等デイサービス、児童発達支援
            };
        }

        // 初期表示時に検索条件を設定
        let queryString = getSearchConditionsFromUrl();
        let parsedConditions;
        
        if (hasKeywordParam()) {
            parsedConditions = parseSearchConditions(queryString);
        }
        else if (isView8404853()) {
            parsedConditions = createView8404853DefaultConditions();
        }
        else if (isView8404080()) {
            parsedConditions = createDefaultConditions();
        }
        else if (isBaseUrl()) {
            parsedConditions = createDefaultConditions();
        } else {
            parsedConditions = parseSearchConditions(queryString);
        }
        
        setSearchConditions(parsedConditions);
    }

    // ===================================
    // ウィジェットを非表示にする関数
    // ===================================
    function hideWidget() {
        let widget = document.getElementById('searchContainer');
        if (widget) {
            widget.style.display = 'none';
        }
    }

    // ===================================
    // レコード一覧画面表示時の処理（統合版）
    // ===================================
    kintone.events.on('app.record.index.show', function(event) {
        lastIndexShowEvent = event;
        
        if (hasKeywordParam()) {
            console.log('プラグイン検索中のため、JavaScriptカスタマイズをスキップします');
            return event;
        }
        
        if (window.location.href.indexOf("f8406275") !== -1) {
            const officeNameElements = kintone.app.getFieldElements('事業所名');
            if (officeNameElements) {
                for (let i = 0; i < event.records.length; i++) {
                    const record = event.records[i];
                    if (record["架電ログ"] && record["架電ログ"].value && record["架電ログ"].value.length > 0) {
                        const callLogRows = record["架電ログ"].value;
                        let hasCall = false;
                        for (let j = 0; j < callLogRows.length; j++) {
                            const row = callLogRows[j];
                            if (row.value["架電結果"] && row.value["架電結果"].value.indexOf("架電") !== -1) {
                                hasCall = true;
                                break;
                            }
                        }
                        if (hasCall) {
                            officeNameElements[i].style.color = RED_TEXT;
                            officeNameElements[i].classList.add('kintoneCustomBg');
                            const parentCell = officeNameElements[i].closest('td');
                            if (parentCell) {
                                parentCell.classList.add('kintoneCustomBg');
                            }
                        }
                    }
                }
            }
        }

        addToolbarButton();
        createWidget();

        const existingWidget = document.getElementById('custom-candidate-selector');
        if (existingWidget) {
            existingWidget.remove();
        }
        
        const commonContainer = createCommonContainer();
        if (!commonContainer) return event;

        const widgetContainer = document.createElement('div');
        widgetContainer.id = 'custom-candidate-selector';
        widgetContainer.style.border = '1px solid #e3e7e8';
        widgetContainer.style.borderRadius = '8px';
        widgetContainer.style.backgroundColor = '#ffffff';
        widgetContainer.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
        widgetContainer.style.fontFamily = '"Segoe UI", sans-serif';
        widgetContainer.style.flex = '1';
        widgetContainer.style.minWidth = '300px';
        widgetContainer.style.maxWidth = '700px';
        widgetContainer.style.order = '2';

        const widgetHeader = document.createElement('div');
        widgetHeader.style.padding = '12px 16px';
        widgetHeader.style.display = 'flex';
        widgetHeader.style.justifyContent = 'space-between';
        widgetHeader.style.alignItems = 'center';
        widgetHeader.style.cursor = 'pointer';
        widgetHeader.style.borderBottom = '1px solid #e3e7e8';
        widgetHeader.style.backgroundColor = '#f5f7fa';
        widgetHeader.style.borderRadius = '8px 8px 0 0';
        const headerTitle = document.createElement('h3');
        headerTitle.textContent = '求職者検索';
        headerTitle.style.margin = '0';
        headerTitle.style.fontSize = '16px';
        headerTitle.style.fontWeight = '600';
        widgetHeader.appendChild(headerTitle);
        const toggleIcon = document.createElement('span');
        toggleIcon.textContent = '▼';
        toggleIcon.style.transition = 'transform 0.3s';
        widgetHeader.appendChild(toggleIcon);
        widgetContainer.appendChild(widgetHeader);

        const widgetContent = document.createElement('div');
        widgetContent.style.padding = '16px';
        widgetContent.style.display = 'none';

        const tabContainer = document.createElement('div');
        tabContainer.style.display = 'flex';
        tabContainer.style.marginBottom = '12px';
        tabContainer.style.borderBottom = '1px solid #e3e7e8';
        const idTab = document.createElement('div');
        idTab.textContent = 'ID検索';
        idTab.style.padding = '8px 12px';
        idTab.style.cursor = 'pointer';
        idTab.style.borderRadius = '4px 4px 0 0';
        idTab.style.backgroundColor = '#f5f7fa';
        idTab.style.border = '1px solid #e3e7e8';
        idTab.style.borderBottom = 'none';
        idTab.style.marginRight = '4px';
        const nameTab = document.createElement('div');
        nameTab.textContent = '氏名検索';
        nameTab.style.padding = '8px 12px';
        nameTab.style.cursor = 'pointer';
        nameTab.style.borderRadius = '4px 4px 0 0';
        nameTab.style.backgroundColor = '#ffffff';
        nameTab.style.border = '1px solid #e3e7e8';
        nameTab.style.borderBottom = 'none';
        tabContainer.appendChild(idTab);
        tabContainer.appendChild(nameTab);
        widgetContent.appendChild(tabContainer);

        const searchArea = document.createElement('div');
        searchArea.style.display = 'flex';
        searchArea.style.gap = '12px';
        searchArea.style.marginBottom = '16px';
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = 'IDを入力';
        searchInput.className = 'kintoneplugin-input-text';
        searchInput.style.flex = '1';
        searchInput.style.padding = '8px';
        searchInput.style.border = '1px solid #d1d5da';
        searchInput.style.borderRadius = '4px';
        const searchButton = document.createElement('button');
        searchButton.textContent = '検索';
        searchButton.className = 'kintoneplugin-button-normal';
        searchButton.style.padding = '8px 12px';
        searchButton.style.border = 'none';
        searchButton.style.borderRadius = '4px';
        searchButton.style.backgroundColor = '#0366d6';
        searchButton.style.color = '#fff';
        searchButton.style.cursor = 'pointer';
        const searchClearButton = document.createElement('button');
        searchClearButton.textContent = '保存済み候補者全削除';
        searchClearButton.className = 'kintoneplugin-button-normal';
        searchClearButton.style.padding = '8px 12px';
        searchClearButton.style.border = 'none';
        searchClearButton.style.borderRadius = '4px';
        searchClearButton.style.backgroundColor = '#d73a49';
        searchClearButton.style.color = '#fff';
        searchClearButton.style.cursor = 'pointer';
        searchArea.appendChild(searchInput);
        searchArea.appendChild(searchButton);
        searchArea.appendChild(searchClearButton);
        widgetContent.appendChild(searchArea);

        let searchMode = 'id';
        function switchTab(mode) {
            if (mode === 'id') {
                idTab.style.backgroundColor = '#f5f7fa';
                nameTab.style.backgroundColor = '#ffffff';
                searchInput.placeholder = 'IDを入力';
                searchMode = 'id';
            } else {
                idTab.style.backgroundColor = '#ffffff';
                nameTab.style.backgroundColor = '#f5f7fa';
                searchInput.placeholder = '氏名を入力';
                searchMode = 'name';
            }
        }
        idTab.addEventListener('click', function() { switchTab('id'); });
        nameTab.addEventListener('click', function() { switchTab('name'); });

        const resultContainer = document.createElement('div');
        resultContainer.style.marginBottom = '16px';
        resultContainer.style.display = 'none';
        const selectorContainer = document.createElement('div');
        selectorContainer.style.display = 'flex';
        selectorContainer.style.flexWrap = 'wrap';
        selectorContainer.style.gap = '12px';
        selectorContainer.style.maxHeight = '200px';
        selectorContainer.style.overflowY = 'auto';
        selectorContainer.style.marginBottom = '12px';
        selectorContainer.style.padding = '8px';
        selectorContainer.style.border = '1px solid #d1d5da';
        selectorContainer.style.borderRadius = '4px';
        selectorContainer.style.backgroundColor = '#fafbfc';
        resultContainer.appendChild(selectorContainer);
        const resultMessage = document.createElement('div');
        resultMessage.style.marginTop = '4px';
        resultMessage.style.fontSize = '14px';
        resultContainer.appendChild(resultMessage);
        widgetContent.appendChild(resultContainer);

        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '12px';
        buttonContainer.style.display = 'none';
        widgetContent.appendChild(buttonContainer);
        const addButton = document.createElement('button');
        addButton.textContent = '選択した求職者を追加';
        addButton.className = 'kintoneplugin-button-normal';
        addButton.disabled = true;
        addButton.style.padding = '8px 12px';
        addButton.style.border = 'none';
        addButton.style.borderRadius = '4px';
        addButton.style.backgroundColor = '#28a745';
        addButton.style.color = '#fff';
        addButton.style.cursor = 'pointer';
        buttonContainer.appendChild(addButton);
        const clearButton = document.createElement('button');
        clearButton.textContent = '選択をクリア';
        clearButton.className = 'kintoneplugin-button-normal';
        clearButton.disabled = true;
        clearButton.style.padding = '8px 12px';
        clearButton.style.border = 'none';
        clearButton.style.borderRadius = '4px';
        clearButton.style.backgroundColor = '#6a737d';
        clearButton.style.color = '#fff';
        clearButton.style.cursor = 'pointer';
        buttonContainer.appendChild(clearButton);

        const savedCandidatesContainer = document.createElement('div');
        savedCandidatesContainer.style.marginTop = '16px';
        savedCandidatesContainer.style.padding = '8px';
        savedCandidatesContainer.style.border = '1px solid #d1d5da';
        savedCandidatesContainer.style.borderRadius = '4px';
        savedCandidatesContainer.style.backgroundColor = '#fafbfc';
        savedCandidatesContainer.style.fontSize = '14px';
        savedCandidatesContainer.style.overflowX = 'auto';
        savedCandidatesContainer.innerHTML = `
            <table style="width:100%; border-collapse:collapse;">
                <thead>
                    <tr style="background-color:#f6f8fa;">
                        <th style="padding:8px; border:1px solid #d1d5da; text-align:left;">ID</th>
                        <th style="padding:8px; border:1px solid #d1d5da; text-align:left;">氏名</th>
                        <th style="padding:8px; border:1px solid #d1d5da; text-align:left;">郵便番号</th>
                        <th style="padding:8px; border:1px solid #d1d5da; text-align:center;">削除</th>
                    </tr>
                </thead>
                <tbody id="savedCandidatesTbody">
                </tbody>
            </table>`;
        widgetContent.appendChild(savedCandidatesContainer);

        widgetContainer.appendChild(widgetContent);
        
        commonContainer.appendChild(widgetContainer);
        updateSavedCandidatesDisplay();

        widgetHeader.addEventListener('click', function() {
            if (widgetContent.style.display === 'none' || widgetContent.style.display === '') {
                widgetContent.style.display = 'block';
                toggleIcon.textContent = '▲';
            } else {
                widgetContent.style.display = 'none';
                toggleIcon.textContent = '▼';
            }
        });

        searchButton.addEventListener('click', function() {
            const searchText = searchInput.value.trim();
            if (!searchText) {
                alert(searchMode === 'id' ? 'IDを入力してください' : '氏名を入力してください');
                return;
            }
            selectorContainer.innerHTML = '';
            resultMessage.textContent = '検索中...';
            resultContainer.style.display = 'block';
            buttonContainer.style.display = 'none';
            let query = CONFIG.QUERY_BASE;
            if (searchMode === 'id') {
                query += ' and $id = "' + searchText + '"';
            } else {
                query += ' and 氏名 like "' + searchText + '"';
            }
            fetchCandidatesByRestAPI(query)
                .then(function(candidates) {
                    if (candidates.length === 0) {
                        resultMessage.textContent = '該当する求職者が見つかりませんでした。';
                        return;
                    }
                    resultMessage.textContent = candidates.length + '件の求職者が見つかりました。';
                    candidates.forEach(function(candidate) {
                        const candidateId = candidate.ID.value;
                        const candidateName = candidate.氏名.value || '名前なし';
                        const candidateAddress = candidate.郵便番号.value || '';
                        
                        const label = document.createElement('label');
                        label.style.display = 'flex';
                        label.style.alignItems = 'center';
                        label.style.padding = '6px';
                        label.style.cursor = 'pointer';
                        label.style.borderRadius = '4px';
                        label.style.transition = 'background-color 0.2s';
                        label.style.marginRight = '12px';
                        label.onmouseover = function() { this.style.backgroundColor = '#f3f4f6'; };
                        label.onmouseout = function() { this.style.backgroundColor = 'transparent'; };
                        
                        const checkbox = document.createElement('input');
                        checkbox.type = 'checkbox';
                        checkbox.value = candidateId;
                        checkbox.dataset.name = candidateName;
                        checkbox.dataset.address = candidateAddress;
                        checkbox.style.marginRight = '6px';
                        checkbox.addEventListener('change', updateButtonState);
                        
                        label.appendChild(checkbox);
                        label.appendChild(document.createTextNode('[' + candidateId + '] ' + candidateName));
                        selectorContainer.appendChild(label);
                    });
                    buttonContainer.style.display = 'flex';
                })
                .catch(function(error) {
                    console.error('求職者データの取得に失敗しました:', error);
                    resultMessage.textContent = 'データの取得に失敗しました: ' + error.message;
                });
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchButton.click();
            }
        });

        function updateButtonState() {
            const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]');
            const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
            addButton.disabled = checkedCount === 0;
            clearButton.disabled = checkedCount === 0;
        }
        clearButton.addEventListener('click', function() {
            const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(function(checkbox) {
                checkbox.checked = false;
            });
            updateButtonState();
        });
        addButton.addEventListener('click', function() {
            const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]:checked');
            const newCandidates = Array.from(checkboxes).map(function(checkbox) {
                return {
                    id: checkbox.value,
                    name: checkbox.dataset.name,
                    address: checkbox.dataset.address
                };
            });
            if (newCandidates.length === 0) return;
            const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
            let mergedCandidates = [];
            if (cached) {
                mergedCandidates = JSON.parse(cached);
            }
            newCandidates.forEach(function(candidate) {
                if (!mergedCandidates.some(function(c) { return c.id === candidate.id; })) {
                    mergedCandidates.push(candidate);
                }
            });
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(mergedCandidates));
            updateSavedCandidatesDisplay();
            
            if (lastIndexShowEvent) {
                addMapButtonsToRows(lastIndexShowEvent);
            }
            
            searchInput.value = '';
            selectorContainer.innerHTML = '';
            resultMessage.textContent = '';
            resultContainer.style.display = 'none';
            buttonContainer.style.display = 'none';
        });
        searchClearButton.addEventListener('click', function() {
            localStorage.removeItem(CONFIG.STORAGE_KEY);
            updateSavedCandidatesDisplay();

            if (lastIndexShowEvent) {
                addMapButtonsToRows(lastIndexShowEvent);
            }
        });
        
        addMapButtonsToRows(event);

        return event;
    });

    // ===================================
    // 保存時のイベント（全ファイル統合）
    // ===================================
    kintone.events.on(['app.record.edit.submit','app.record.index.edit.submit'], async function(event) {
        try {
            const record = event.record;

            // 一覧編集.jsの処理
            const jobValue = record[jobField] ? record[jobField].value : '';
            const employmentValue = record[employmentField] ? record[employmentField].value : '';
            const transportValue = record[transportField] ? record[transportField].value : '';
            const numberValue = record[numberField] ? record[numberField].value : '';

            if (jobValue || employmentValue || transportValue || numberValue) {
                const newRow = {
                    'value': {
                        '募集職種': {
                            'type': 'SINGLE_LINE_TEXT',
                            'value': jobValue
                        },
                        '雇用形態': {
                            'type': 'DROP_DOWN',
                            'value': employmentValue
                        },
                        '送迎業務': {
                            'type': 'DROP_DOWN',
                            'value': transportValue
                        },
                        '募集人数': {
                            'type': 'NUMBER',
                            'value': numberValue
                        }
                    }
                };
                record[tableField].value.push(newRow);
                record[jobField].value = '';
                record[employmentField].value = '';
                record[transportField].value = '';
                record[numberField].value = '';
            }

            // index-edit.jsの処理
            const memoValue = record['メモ_0'] ? record['メモ_0'].value : '';
            const resultValue = record['架電結果_0'] ? record['架電結果_0'].value : '';

            // 前回メモ更新処理
            if (memoValue || resultValue) {
                const now = new Date();
                const formattedDate = now.getFullYear() + '/' +
                    String(now.getMonth() + 1).padStart(2, '0') + '/' +
                    String(now.getDate()).padStart(2, '0') + ' ' +
                    String(now.getHours()).padStart(2, '0') + ':' +
                    String(now.getMinutes()).padStart(2, '0');

                let memoContent = '';
                if (resultValue) {
                    memoContent += '[' + resultValue + '] ';
                }
                if (memoValue) {
                    memoContent += memoValue;
                }
                
                record['前回メモ'] = {
                    type: 'SINGLE_LINE_TEXT',
                    value: formattedDate + ' ' + memoContent
                };
            }

            // 架電ログテーブル更新
            if (memoValue || resultValue) {
                if (!record['架電ログ'].value) {
                    record['架電ログ'].value = [];
                }
                const newRow = {
                    value: {
                        '架電結果': { type: 'DROP_DOWN', value: resultValue },
                        'メモ': { type: 'SINGLE_LINE_TEXT', value: memoValue }
                    }
                };
                record['架電ログ'].value.push(newRow);
                record['メモ_0'].value = '';
                record['架電結果_0'].value = '';
            }

            // テーブル「案件」更新
            const savedJobSeekersStr = localStorage.getItem(CONFIG.STORAGE_KEY);
            if (savedJobSeekersStr) {
                const savedJobSeekers = JSON.parse(savedJobSeekersStr);
                if (!record['案件'].value) {
                    record['案件'].value = [];
                }
                savedJobSeekers.forEach(function(candidate) {
                    const existingIndex = record['案件'].value.findIndex(function(row) {
                        return row.value['ID'] && row.value['ID'].value === candidate.id;
                    });
                    if (existingIndex !== -1) {
                        if (resultValue === "架電") {
                            record['案件'].value.splice(existingIndex, 1);
                        } else {
                            record['案件'].value[existingIndex].value['架電結果_案件'] = { type: 'DROP_DOWN', value: resultValue };
                            record['案件'].value[existingIndex].value['ID'] = { type: 'SINGLE_LINE_TEXT', value: candidate.id };
                            record['案件'].value[existingIndex].value['氏名'] = { type: 'SINGLE_LINE_TEXT', value: candidate.name };
                        }
                    } else {
                        if (resultValue !== "架電") {
                            const newRow2 = {
                                value: {
                                    '架電結果_案件': { type: 'DROP_DOWN', value: resultValue },
                                    'ID': { type: 'SINGLE_LINE_TEXT', value: candidate.id },
                                    '氏名': { type: 'SINGLE_LINE_TEXT', value: candidate.name }
                                }
                            };
                            record['案件'].value.push(newRow2);
                        }
                    }
                });
            }

            // 事業所RN連携対応（提案可能）
            if (event.type === 'app.record.index.edit.submit' && resultValue === "提案可能") {
                const candidatesForApiStr = localStorage.getItem(CONFIG.STORAGE_KEY);

                if (candidatesForApiStr) {
                    const candidatesForApi = JSON.parse(candidatesForApiStr);
                    
                    if (candidatesForApi.length > 0) {
                        const companyName = record['企業名'] ? record['企業名'].value : '';
                        const officeName = record['事業所名'] ? record['事業所名'].value : '';
                        const recordNumber = record['$id'] ? record['$id'].value : '';

                        const recordsToCreate = candidatesForApi.map(function(candidate) {
                            return {
                                'ID': { 'value': candidate.id },
                                '氏名': { 'value': candidate.name },
                                '法人名': { 'value': companyName },
                                '事業所名': { 'value': officeName },
                                '事業所RN': { 'value': recordNumber }
                            };
                        });

                        const postParams = {
                            app: CONFIG.TARGET_APP_ID,
                            records: recordsToCreate
                        };
                        
                        await kintone.api(kintone.api.url('/k/v1/records', true), 'POST', postParams);
                        
                        updateSavedCandidatesDisplay();
                    }
                }
            }

            // 折り返し処理
            if (event.type === 'app.record.index.edit.submit' && resultValue === "折り返し") {
                try {
                    const inputDateTime = await showDateTimeInputPopup();
                    
                    const officeName = record['事業所名'] ? record['事業所名'].value : '';
                    const recordId = record['$id'] ? record['$id'].value : '';
                    const currentAppId = kintone.app.getId();
                    
                    const inputDateString = inputDateTime.date;
                    const inputTimeString = inputDateTime.time;
                    
                    const localDateTime = new Date(inputDateTime.date + 'T' + inputDateTime.time + ':00');
                    
                    const timezoneOffset = localDateTime.getTimezoneOffset();
                    const offsetHours = Math.floor(Math.abs(timezoneOffset) / 60);
                    const offsetMinutes = Math.abs(timezoneOffset) % 60;
                    const offsetSign = timezoneOffset <= 0 ? '+' : '-';
                    const offsetString = offsetSign + String(offsetHours).padStart(2, '0') + ':' + String(offsetMinutes).padStart(2, '0');
                    
                    const year = localDateTime.getFullYear();
                    const month = String(localDateTime.getMonth() + 1).padStart(2, '0');
                    const day = String(localDateTime.getDate()).padStart(2, '0');
                    const hours = String(localDateTime.getHours()).padStart(2, '0');
                    const minutes = String(localDateTime.getMinutes()).padStart(2, '0');
                    const seconds = String(localDateTime.getSeconds()).padStart(2, '0');
                    
                    let dueDateTimeString = year + '-' + month + '-' + day + 'T' + hours + ':' + minutes + ':' + seconds + offsetString;
                    
                    const recordUrl = location.protocol + '//' + location.hostname + '/k/' + currentAppId + '/show#record=' + recordId;
                    
                    const naContent = '【折り返し確認】\n' + officeName + '\n' + recordUrl;
                    
                    const loginUser = kintone.getLoginUser();
                    
                    const taskRecord = {
                        '担当者': { 
                            'value': [
                                {
                                    'code': loginUser.code,
                                    'name': loginUser.name
                                }
                            ]
                        },
                        '期日': { 'value': inputDateString },
                        '時刻_0': { 'value': inputTimeString },
                        '期日日時': { 'value': dueDateTimeString },
                        'NA内容': { 'value': naContent }
                    };
                    
                    const taskParams = {
                        app: CONFIG.TASK_APP_ID,
                        record: taskRecord
                    };
                    
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', taskParams);
                    
                } catch (error) {
                    if (error === 'cancelled') {
                        event.error = '日時入力がキャンセルされたため、保存を中断しました。';
                        return event;
                    } else {
                        throw error;
                    }
                }
            }

        } catch (error) {
            alert('エラーが発生しました: ' + error.message);
            event.error = '保存時にエラーが発生しました。 ' + error.message;
            console.error(error);
        }
        return event;
    });
  
    // ===================================
    // 一覧編集画面表示時のイベント処理（index-edit.js）
    // ===================================
    kintone.events.on('app.record.index.edit.show', function(event) {
        setTimeout(function() {
            const memoFields = Array.from(document.querySelectorAll('input[name*="record-gaia-arg-app-record-"]')).filter(function(el) {
                return el.closest('.field-gaia')?.innerText.includes('前回メモ');
            });
            
            memoFields.forEach(function(field) {
                field.setAttribute('readonly', 'readonly');
                field.style.backgroundColor = '#f5f5f5';
                field.style.color = '#999';
                field.style.cursor = 'not-allowed';
            });
        }, 500);
        
        return event;
    });

    // ===================================
    // レコード詳細画面表示時にウィジェットの表示制御を実行
    // ===================================
    kintone.events.on('app.record.detail.show', function() {
        hideWidget();
    });
})();