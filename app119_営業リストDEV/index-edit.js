/*(function() {
    'use strict';

    // ===================================
    // グローバル設定・定数定義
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
    // 保存済み候補者一覧更新用の関数群（index-edit.js）
    // ===================================
    function updateSavedCandidatesDisplay() {
        const tbody = document.getElementById('savedCandidatesTbody');
        if (!tbody) return;
        let html = '';
        const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (cached) {
            const candidates = JSON.parse(cached);
            console.log('保存済み候補者情報:', candidates);
            candidates.forEach(function(candidate, index) {
                html += `<tr>
                    <td style="padding:8px; border:1px solid #d1d5da;">${candidate.id}</td>
                    <td style="padding:8px; border:1px solid #d1d5da;">${candidate.name}</td>
                    <td style="padding:8px; border:1px solid #d1d5da; text-align:center;">
                        <button data-index="${index}" style="padding:4px 8px; border:none; border-radius:4px; background-color:#d73a49; color:#fff; cursor:pointer;">削除</button>
                    </td>
                </tr>`;
            });
        } else {
            html = `<tr><td colspan="3" style="padding:8px; border:1px solid #d1d5da; text-align:center;">なし</td></tr>`;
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
            console.log('削除前の候補者情報:', candidates);
            candidates.splice(index, 1);
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(candidates));
            console.log('削除後の候補者情報:', candidates);
            updateSavedCandidatesDisplay();
        }
    }

    function fetchCandidatesByRestAPI(query) {
        const params = {
            app: CONFIG.APP_ID,
            query: query + ' order by ID asc',
            fields: ['ID', '氏名']
        };
        console.log('REST API呼び出しパラメータ:', params);
        return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
            .then(function(resp) {
                console.log('REST APIレスポンス:', resp);
                return resp.records;
            });
    }

    // ===================================
    // レコード一覧画面表示時の処理（color.js + index-edit.js統合）
    // ===================================
    kintone.events.on('app.record.index.show', function(event) {
        // color.jsの処理
        if (window.location.href.indexOf("f8406275") !== -1) {
            console.log("URLに'f8406275'が含まれているため、処理を続行します。");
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
                            console.log("レコード", i, "の事業所名フィールドにカスタム背景色クラスを適用しました。");
                        }
                    }
                }
            }
        }

        // index-edit.jsの候補者検索ウィジェット処理
        console.log('一覧画面表示イベント発火（候補者検索ウィジェット）');
        const existingWidget = document.getElementById('custom-candidate-selector');
        if (existingWidget) {
            existingWidget.remove();
        }
        const headerSpace = kintone.app.getHeaderSpaceElement();
        if (!headerSpace) return event;

        // ウィジェットコンテナ作成
        const widgetContainer = document.createElement('div');
        widgetContainer.id = 'custom-candidate-selector';
        widgetContainer.style.margin = '10px 0';
        widgetContainer.style.border = '1px solid #e3e7e8';
        widgetContainer.style.borderRadius = '8px';
        widgetContainer.style.backgroundColor = '#ffffff';
        widgetContainer.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
        widgetContainer.style.maxWidth = '700px';
        widgetContainer.style.fontFamily = '"Segoe UI", sans-serif';

        // ヘッダー（クリックで開閉）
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

        // コンテンツエリア
        const widgetContent = document.createElement('div');
        widgetContent.style.padding = '16px';
        widgetContent.style.display = 'none';

        // タブコンテナ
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

        // 検索エリア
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

        // 検索モード初期は "id"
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

        // 結果表示エリア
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

        // ボタンコンテナ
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

        // 保存済み候補者一覧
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
                        <th style="padding:8px; border:1px solid #d1d5da; text-align:center;">削除</th>
                    </tr>
                </thead>
                <tbody id="savedCandidatesTbody">
                </tbody>
            </table>`;
        widgetContent.appendChild(savedCandidatesContainer);

        widgetContainer.appendChild(widgetContent);
        headerSpace.appendChild(widgetContainer);
        updateSavedCandidatesDisplay();

        widgetHeader.addEventListener('click', function() {
            console.log('widgetHeader clicked');
            if (widgetContent.style.display === 'none' || widgetContent.style.display === '') {
                widgetContent.style.display = 'block';
                toggleIcon.textContent = '▲';
                console.log('Widget content open');
            } else {
                widgetContent.style.display = 'none';
                toggleIcon.textContent = '▼';
                console.log('Widget content closed');
            }
        });

        searchButton.addEventListener('click', function() {
            console.log('検索ボタンが押されました');
            const searchText = searchInput.value.trim();
            console.log('検索入力値:', searchText);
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
            console.log('組み立てたクエリ:', query);
            fetchCandidatesByRestAPI(query)
                .then(function(candidates) {
                    console.log('APIから取得した候補者:', candidates);
                    if (candidates.length === 0) {
                        resultMessage.textContent = '該当する求職者が見つかりませんでした。';
                        return;
                    }
                    resultMessage.textContent = candidates.length + '件の求職者が見つかりました。';
                    candidates.forEach(function(candidate) {
                        const candidateId = candidate.ID.value;
                        const candidateName = candidate.氏名.value || '名前なし';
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
                return { id: checkbox.value, name: checkbox.dataset.name };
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
            console.log('候補者情報が保存されました:', mergedCandidates);
            updateSavedCandidatesDisplay();
            searchInput.value = '';
            selectorContainer.innerHTML = '';
            resultMessage.textContent = '';
            resultContainer.style.display = 'none';
            buttonContainer.style.display = 'none';
        });
        searchClearButton.addEventListener('click', function() {
            console.log('保存済み候補者全削除ボタンが押されました');
            localStorage.removeItem(CONFIG.STORAGE_KEY);
            updateSavedCandidatesDisplay();
        });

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
                console.log('保存済み求職者:', savedJobSeekers);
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
                console.log('「提案可能」を検知。アプリ ' + CONFIG.TARGET_APP_ID + ' へのレコード作成処理を開始します。');
                const candidatesForApiStr = localStorage.getItem(CONFIG.STORAGE_KEY);

                if (candidatesForApiStr) {
                    const candidatesForApi = JSON.parse(candidatesForApiStr);
                    
                    if (candidatesForApi.length > 0) {
                        const companyName = record['企業名'] ? record['企業名'].value : '';
                        const officeName = record['事業所名'] ? record['事業所名'].value : '';
                        const recordNumber = record['$id'] ? record['$id'].value : '';

                        console.log('連携データ - 企業名:', companyName, '事業所名:', officeName, 'レコード番号:', recordNumber);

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
                        
                        console.log('アプリ' + CONFIG.TARGET_APP_ID + 'に作成するレコード:', postParams);
                        
                        await kintone.api(kintone.api.url('/k/v1/records', true), 'POST', postParams);
                        console.log('アプリ' + CONFIG.TARGET_APP_ID + 'に ' + recordsToCreate.length + ' 件のレコードを作成しました。');
                        
                        localStorage.removeItem(CONFIG.STORAGE_KEY);
                        console.log('提案レコード作成が完了したため、選択中の候補者キャッシュをクリアしました。');
                        updateSavedCandidatesDisplay();
                    } else {
                        console.log('提案可能な求職者が選択されていません。');
                    }
                } else {
                    console.log('提案可能な求職者が選択されていません。');
                }
            }

            // 【修正】折り返し処理 - 日時入力ポップアップ対応（タイムゾーン正確変換版）
            if (event.type === 'app.record.index.edit.submit' && resultValue === "折り返し") {
                console.log('「折り返し」を検知。日時入力ポップアップを表示します。');
                
                try {
                    // 日時入力ポップアップを表示
                    const inputDateTime = await showDateTimeInputPopup();
                    console.log('入力された日時:', inputDateTime);
                    
                    const officeName = record['事業所名'] ? record['事業所名'].value : '';
                    const recordId = record['$id'] ? record['$id'].value : '';
                    const currentAppId = kintone.app.getId();
                    
                    // 入力された日付と時刻
                    const inputDateString = inputDateTime.date; // YYYY-MM-DD
                    const inputTimeString = inputDateTime.time; // HH:mm
                    
                    // 【修正】kintoneの日時フィールド仕様に合わせた正確な時刻設定
                    // 入力された時刻をローカル時刻として扱い、適切にUTC時刻に変換
                    const localDateTime = new Date(inputDateTime.date + 'T' + inputDateTime.time + ':00');
                    
                    // 方法1: タイムゾーンオフセットを明示的に付与（推奨）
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
                    
                    // タイムゾーンオフセット付きのISO文字列を作成
                    let dueDateTimeString = year + '-' + month + '-' + day + 'T' + hours + ':' + minutes + ':' + seconds + offsetString;
                    
                    // 方法2: それでも解決しない場合は、逆算でUTC時刻を送信
                    // コメントアウトして上記が効かない場合に使用
                    /*
                    // ローカル時刻から9時間を引いてUTC時刻として送信（日本時刻の場合）
                    const utcDateTime = new Date(localDateTime.getTime() + (timezoneOffset * 60000));
                    dueDateTimeString = utcDateTime.toISOString();
                    console.log('UTC変換後（逆算）:', utcDateTime);
                    
                    
                    console.log('入力ローカル日時:', localDateTime);
                    console.log('タイムゾーンオフセット:', offsetString);
                    console.log('kintone送信用文字列（オフセット付き）:', dueDateTimeString);
                    
                    // レコードURL
                    const recordUrl = location.protocol + '//' + location.hostname + '/k/' + currentAppId + '/show#record=' + recordId;
                    
                    // NA内容
                    const naContent = '【折り返し確認】\n' + officeName + '\n' + recordUrl;
                    
                    // ユーザー情報
                    const loginUser = kintone.getLoginUser();
                    
                    // タスクレコード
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
                    
                    console.log('アプリ' + CONFIG.TASK_APP_ID + 'に作成するタスクレコード:', taskParams);
                    
                    await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', taskParams);
                    console.log('アプリ' + CONFIG.TASK_APP_ID + 'に折り返しタスクレコードを作成しました。');
                    
                } catch (error) {
                    if (error === 'cancelled') {
                        console.log('日時入力がキャンセルされました。');
                        // キャンセルされた場合は保存処理も中断
                        event.error = '日時入力がキャンセルされたため、保存を中断しました。';
                        return event;
                    } else {
                        throw error; // その他のエラーは再スロー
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
        console.log('一覧編集画面表示イベント発火（前回メモ編集不可）');
        
        setTimeout(function() {
            const memoFields = Array.from(document.querySelectorAll('input[name*="record-gaia-arg-app-record-"]')).filter(function(el) {
                return el.closest('.field-gaia')?.innerText.includes('前回メモ');
            });
            console.log('前回メモフィールド数:', memoFields.length);
            
            memoFields.forEach(function(field) {
                field.setAttribute('readonly', 'readonly');
                field.style.backgroundColor = '#f5f5f5';
                field.style.color = '#999';
                field.style.cursor = 'not-allowed';
            });
        }, 500);
        
        return event;
    });
})();*/