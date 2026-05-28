(function() {
    'use strict';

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

    // URLが対象でない場合は処理を中断
    if (!isTargetUrl) {
        return;
    }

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

    // 都道府県とそのIDのマッピング
    let prefectureIds = {
        '北海道' : '8404031',
        '青森県' : '8404032',
        '岩手県' : '8404033',
        '宮城県' : '8404034',
        '秋田県' : '8404035',
        '山形県' : '8404036',
        '福島県' : '8404037',
        '茨城県' : '8404038',
        '栃木県' : '8404039',
        '群馬県' : '8404040',
        '埼玉県' : '8404041',
        '千葉県' : '8404042',
        '東京都' : '8404043',
        '神奈川県' : '8404044',
        '新潟県' : '8404045',
        '富山県' : '8404046',
        '石川県' : '8404047',
        '福井県' : '8404048',
        '山梨県' : '8404049',
        '長野県' : '8404050',
        '岐阜県' : '8404051',
        '静岡県' : '8404052',
        '愛知県' : '8404053',
        '三重県' : '8404054',
        '滋賀県' : '8404055',
        '京都府' : '8404056',
        '大阪府' : '8403992',
        '兵庫県' : '8404059',
        '奈良県' : '8404057',
        '和歌山県' : '8404058',
        '鳥取県' : '8404063',
        '島根県' : '8404064',
        '岡山県' : '8404061',
        '広島県' : '8404060',
        '山口県' : '8404062',
        '徳島県' : '8404984',
        '香川県' : '8404065',
        '愛媛県' : '8404066',
        '高知県' : '8404067',
        '福岡県' : '8404068',
        '佐賀県' : '8404069',
        '長崎県' : '8404070',
        '熊本県' : '8404071',
        '大分県' : '8404072',
        '宮崎県' : '8404073',
        '鹿児島県' : '8404074',
        '沖縄県' : '8404075'
    };

    // IDから都道府県名を取得する関数
    function getPrefectureNameById(id) {
        for (let prefecture in prefectureIds) {
            if (prefectureIds[prefecture] === id) {
                return prefecture;
            }
        }
        return null;
    }

    // 共通コンテナを作成する関数
    function createCommonContainer() {
        let existingContainer = document.getElementById('commonSearchContainer');
        if (existingContainer) {
            return existingContainer;
        }
        
        let container = document.createElement('div');
        container.id = 'commonSearchContainer';
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.gap = '15px'; // 要素間の間隔を広げる
        container.style.marginBottom = '10px';
        container.style.marginTop = '10px';
        container.style.flexWrap = 'wrap'; // レスポンシブ対応
        
        // ドロップダウン用のコンテナとボタン用のコンテナを作成
        let dropdownContainer = document.createElement('div');
        dropdownContainer.id = 'dropdownContainer';
        dropdownContainer.style.display = 'flex';
        dropdownContainer.style.alignItems = 'center';
        dropdownContainer.style.gap = '10px';
        dropdownContainer.style.order = '1';
        
        let buttonContainer = document.createElement('div');
        buttonContainer.id = 'buttonContainer';
        buttonContainer.style.display = 'flex';
        buttonContainer.style.alignItems = 'center';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.order = '2';
        
        container.appendChild(dropdownContainer);
        container.appendChild(buttonContainer);
        
        let toolbar = document.querySelector('.kintone-app-header-space');
        if (toolbar) {
            toolbar.appendChild(container);
        }
        
        return container;
    }

    // ツールバーにボタンを追加
    function addToolbarButton() {
        // keywordパラメータがある場合はボタンを表示しない
        if (hasKeywordParam()) {
            return;
        }
        
        let container = createCommonContainer();
        let buttonContainer = document.getElementById('buttonContainer');
        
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

            buttonContainer.appendChild(button);
        }
    }

    // ウィジェットを表示/非表示にする関数
    function toggleWidget() {
        let searchContainer = document.getElementById('searchContainer');
        if (searchContainer) {
            searchContainer.style.display = widgetVisible ? 'none' : 'block';
            widgetVisible = !widgetVisible;
            let button = document.getElementById('toggleWidgetButton');
            button.textContent = widgetVisible ? '絞り込み非表示' : '絞り込み表示';
        }
    }

    // 検索条件をパースする関数（改良版）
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
                facilityTypes: [],
                prefecture: ''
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
            facilityTypes: [],
            prefecture: ''
        };
        
        try {
            // デコード
            let decodedQuery = decodeURIComponent(queryString);
            console.log('解析対象クエリ:', decodedQuery);
            
            // 基本的な分割（and で分割）
            let parts = decodedQuery.split(' and ');
            
            parts.forEach(function(part) {
                part = part.trim();
                console.log('解析中の部分:', part);
                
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
                        // 成約実績なし以外 = 通常の表示条件
                        // この場合は特別な設定は不要（デフォルト状態）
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
                
                // 都道府県
                else if (part.includes('f8404011 in')) {
                    let matches = part.match(/"([^"]*)"/g);
                    if (matches && matches.length > 0) {
                        let prefectureId = matches[0].replace(/"/g, '');
                        conditions.prefecture = getPrefectureNameById(prefectureId);
                    }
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
            
            console.log('解析結果:', conditions);
            return conditions;
            
        } catch (error) {
            console.error('クエリ解析エラー:', error);
            return conditions;
        }
    }
  
    // ウィジェットを作成する関数
    function createWidget() {
        // keywordパラメータがある場合はウィジェットを作成しない
        if (hasKeywordParam()) {
            return;
        }
        
        let searchContainer = document.createElement('div');
        searchContainer.id = 'searchContainer';
        searchContainer.style.position = 'fixed';
        searchContainer.style.top = '100px';
        searchContainer.style.right = '20px';
        searchContainer.style.width = '500px'; // 幅をさらに広げる
        searchContainer.style.maxHeight = '80vh'; // 最大高さを設定
        searchContainer.style.overflow = 'auto'; // スクロール可能にする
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
            container.style.gridTemplateColumns = '1fr 1fr'; // 2列のグリッド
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
            
            console.log('クエリ:', finalQuery || '(フィルターなし)');
            console.log('URL:', newUrl);
            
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
                console.log('検索条件を設定中:', conditions);
                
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
                            // 視覚的な更新もトリガー
                            checkbox.dispatchEvent(new Event('change'));
                        }
                    });
                }
                
                console.log('検索条件の設定完了');
                
            } catch (error) {
                console.error('検索条件設定エラー:', error);
                // エラーが発生した場合でも基本フィールドは追加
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
                facilityTypes: ['8404909', '8404913', '8404914'], // デフォルトで選択する施設形態
                prefecture: ''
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
                facilityTypes: ['8404909', '8404913', '8404914'], // 多機能型事業所、放課後等デイサービス、児童発達支援
                prefecture: ''
            };
        }

        // 初期表示時に検索条件を設定
        let queryString = getSearchConditionsFromUrl();
        let parsedConditions;
        
        console.log('現在のURL:', window.location.href);
        console.log('ViewID:', viewId);
        console.log('クエリ文字列:', queryString);
        console.log('keywordパラメータ:', hasKeywordParam());
        console.log('isView8404080():', isView8404080());
        console.log('isView8404853():', isView8404853());
        console.log('isBaseUrl():', isBaseUrl());
        
        // keywordパラメータがある場合はプラグイン検索なので、デフォルト条件を適用しない
        if (hasKeywordParam()) {
            console.log('プラグイン検索のため、クエリから条件を解析');
            parsedConditions = parseSearchConditions(queryString);
        }
        // view=8404853かつクエリがない場合は専用のデフォルト条件を適用
        else if (isView8404853()) {
            console.log('view=8404853のため、専用のデフォルト条件をウィジェットに設定');
            parsedConditions = createView8404853DefaultConditions();
        }
        // view=8404080かつクエリがない場合もデフォルト条件を適用
        else if (isView8404080()) {
            console.log('view=8404080のため、デフォルト条件をウィジェットに設定');
            parsedConditions = createDefaultConditions();
        }
        // 基本URLの場合はデフォルト条件を適用
        else if (isBaseUrl()) {
            console.log('基本URLのため、デフォルト条件をウィジェットに設定');
            parsedConditions = createDefaultConditions();
        } else {
            console.log('クエリから条件を解析');
            parsedConditions = parseSearchConditions(queryString);
        }
        
        setSearchConditions(parsedConditions);
    }

    // 都道府県検索UI用の関数
    function createPrefectureSearch() {
        // keywordパラメータがある場合は都道府県検索を表示しない
        if (hasKeywordParam()) {
            return;
        }
        
        // 既に作成済みの場合は何もしない
        if (document.getElementById('PrefectureButton') !== null) {
            return;
        }

        // 共通コンテナを取得または作成
        let container = createCommonContainer();
        let dropdownContainer = document.getElementById('dropdownContainer');

        // ドロップダウンリストを作成
        let prefectureDropdown = document.createElement('select');
        prefectureDropdown.id = 'prefectureDropdown';
        prefectureDropdown.style.marginRight = '10px';
        prefectureDropdown.style.padding = '8px 12px';
        prefectureDropdown.style.border = '1px solid #ced4da';
        prefectureDropdown.style.borderRadius = '4px';
        prefectureDropdown.style.fontSize = '14px';
        prefectureDropdown.style.backgroundColor = '#ffffff';
        prefectureDropdown.style.minWidth = '120px';

        // 初期値として選択なしを追加
        let defaultOption = document.createElement('option');
        defaultOption.text = '都道府県を選択';
        defaultOption.value = '';
        prefectureDropdown.appendChild(defaultOption);

        // 都道府県リストをドロップダウンに追加
        Object.keys(prefectureIds).forEach(function(prefecture) {
            let option = document.createElement('option');
            option.text = prefecture;
            option.value = prefecture;
            prefectureDropdown.appendChild(option);
        });

        // 現在のクエリから都道府県条件を取得して設定
        let queryString = getSearchConditionsFromUrl();
        let parsedConditions = parseSearchConditions(queryString);
        
        // 基本URL、view=8404080、view=8404853、かつkeywordパラメータがない場合のみクエリから都道府県を取得しない
        if (!isBaseUrl() && !isView8404080() && !isView8404853() && !hasKeywordParam() && parsedConditions.prefecture) {
            prefectureDropdown.value = parsedConditions.prefecture;
            console.log('都道府県ドロップダウンに設定:', parsedConditions.prefecture);
        } else {
            // 基本URL、view=8404080、view=8404853、keywordパラメータがある場合、または都道府県条件がない場合は、前回選択した都道府県を使用
            let savedPrefecture = localStorage.getItem('selectedPrefecture');
            if (savedPrefecture && prefectureIds[savedPrefecture] && !hasKeywordParam()) {
                prefectureDropdown.value = savedPrefecture;
            }
        }

        // 検索ボタンを作成
        let PrefectureButton = document.createElement('button');
        PrefectureButton.id = 'PrefectureButton';
        PrefectureButton.textContent = '都道府県検索';
        PrefectureButton.style.padding = '8px 16px';
        PrefectureButton.style.border = 'none';
        PrefectureButton.style.borderRadius = '4px';
        PrefectureButton.style.backgroundColor = '#28a745';
        PrefectureButton.style.color = '#ffffff';
        PrefectureButton.style.cursor = 'pointer';
        PrefectureButton.style.fontSize = '14px';
        PrefectureButton.style.fontWeight = '500';
        PrefectureButton.style.whiteSpace = 'nowrap';
        PrefectureButton.style.boxShadow = '0 2px 4px rgba(40,167,69,0.2)';
        PrefectureButton.style.transition = 'all 0.2s ease';

        PrefectureButton.addEventListener('mouseover', function() {
            PrefectureButton.style.backgroundColor = '#218838';
            PrefectureButton.style.transform = 'translateY(-1px)';
        });
        
        PrefectureButton.addEventListener('mouseout', function() {
            PrefectureButton.style.backgroundColor = '#28a745';
            PrefectureButton.style.transform = 'translateY(0)';
        });

        PrefectureButton.addEventListener('click', function() {
            // keywordパラメータがある場合は都道府県検索を無効化
            if (hasKeywordParam()) {
                alert('現在プラグイン検索中のため、都道府県検索はご利用いただけません。');
                return;
            }
            
            let selectedPrefecture = prefectureDropdown.value;

            if (!selectedPrefecture) {
                alert('都道府県を選択してください。');
                return;
            }

            // 選択された都道府県のIDを取得
            let prefectureId = prefectureIds[selectedPrefecture];

            // 成約実績ありのチェックボックス状態を取得
            let contractResultChecked = false;
            let contractResultCheckbox = document.getElementById('contractResultCheckbox');
            if (contractResultCheckbox) {
                contractResultChecked = contractResultCheckbox.checked;
            }

            // 基本クエリを構築
            let query = 'f8404011 in ("' + prefectureId + '")';
            
            // 成約実績ありでない場合は追加のフィルターを適用
            let finalQuery = query;
            if (!contractResultChecked) {
                // チェックされていない場合のみ追加条件を含める
                finalQuery = query + ' and f8404406 not in ("8404403")';
            }
            
            // クエリをエンコードしてURLを生成
            let encodedQuery = encodeURIComponent(finalQuery);
            let newUrl = window.location.origin + window.location.pathname + 
                         '?view=8404080&q=' + encodedQuery;
            
            // ローカルストレージに選択された都道府県を保存
            localStorage.setItem('selectedPrefecture', selectedPrefecture);

            // 一覧画面のクエリを更新
            window.location.href = newUrl;
        });

        // フィールドとボタンをドロップダウンコンテナに追加
        dropdownContainer.appendChild(prefectureDropdown);
        dropdownContainer.appendChild(PrefectureButton);
    }

    // ウィジェットを非表示にする関数
    function hideWidget() {
        let widget = document.getElementById('searchContainer');
        if (widget) {
            widget.style.display = 'none';
        }
    }

    // イベントハンドラの登録
    kintone.events.on('app.record.index.show', function(event) {
        // keywordパラメータがある場合は、JavaScriptによる処理を一切行わない
        if (hasKeywordParam()) {
            console.log('プラグイン検索中のため、JavaScriptカスタマイズをスキップします');
            return event;
        }
        
        // 順序を変更：先に都道府県検索、後に絞り込みボタンを追加
        createPrefectureSearch();
        addToolbarButton();
        createWidget();
        return event;
    });

    // レコード詳細画面表示時にウィジェットの表示制御を実行
    kintone.events.on('app.record.detail.show', function() {
        hideWidget();
    });
})();