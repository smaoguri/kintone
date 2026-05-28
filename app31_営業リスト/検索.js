(function() {
    'use strict';

    // ===================================
    // グローバル変数
    // ===================================
    let lastIndexShowEvent = null;

    // ===================================
    // 共通設定
    // ===================================
    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.has('keyword')) {
        console.log('プラグイン検索中のため、JavaScriptカスタマイズを無効化します');
        return;
    }

    const currentPath = window.location.origin + window.location.pathname;
    const currentView = urlParams.get('view');
    const currentQuery = urlParams.get('q');

    let isTargetUrl = false;
    if (currentPath === 'https://jobcrea.cybozu.com/k/31/') {
        if (!window.location.search || currentView === '8404080' || currentView === '8404853') {
            isTargetUrl = true;
        }
    }

    // ===================================
    // グローバル設定・定数定義
    // ===================================
    const CONFIG = {
        APP_ID: 13,
        TARGET_APP_ID: 98,
        TASK_APP_ID: 14,
        QUERY_BASE: 'ACT in ("ON")',
        STORAGE_KEY: 'selectedCandidatesCache',

        FIELD: {
            FACILITY_TYPE: 'f13313677',
            LOCATION: 'f8404030',
            OFFICE_NAME: 'f8404012',
            COMPANY_NAME: 'f8404013',
            FAX_STATUS: 'f8404406',
            FAX_STATUS_NG: '8404403',
            FAX_STATUS_OK: '8404402',
            CONTRACT_STATUS: 'f8404409',
            CONTRACT_STATUS_OK: '8404404',
            RECRUITMENT: 'f8404416',
            CONTRACT_RESULT: 'f8406448.f13314247',
            JOB_POSTING: 'f13314310',
            JOB_POSTING_VALUE: '13314308'
        },

        DEFAULT_FACILITY_TYPES: ['13313662', '13313663', '13313664'],

        FACILITY_CATEGORIES: [
            {
                title: '◼️障害児通所支援',
                facilities: [
                    { id: '13313662', label: '多機能型事業所' },
                    { id: '13313663', label: '放課後等デイサービス' },
                    { id: '13313664', label: '児童発達支援' },
                    { id: '13313668', label: '医療型児童発達支援' },
                    { id: '13313665', label: '居宅訪問型児童発達支援' },
                    { id: '13313667', label: '医療型障害児入所施設' },
                    { id: '13313666', label: '福祉型障害児入所施設' },
                    { id: '13313669', label: '保育所等訪問支援' }
                ]
            },
            {
                title: '◼️就労・訓練系',
                facilities: [
                    { id: '13313672', label: '就労継続支援Ａ型' },
                    { id: '13313671', label: '就労継続支援Ｂ型' },
                    { id: '13313670', label: '就労移行支援' },
                    { id: '13313673', label: '就労定着支援' },
                    { id: '13313676', label: '自立訓練（機能訓練）' },
                    { id: '13313675', label: '自立訓練（生活訓練）' },
                    { id: '13313674', label: '宿泊型自立訓練' }
                ]
            }
        ]
    };

    const ALL_FACILITY_TYPES = CONFIG.FACILITY_CATEGORIES.reduce((acc, cat) => acc.concat(cat.facilities), []);

    const FIELD_NAMES = {
        JOB: '募集職種_0',
        EMPLOYMENT: '雇用形態_0',
        TRANSPORT: '送迎業務_0',
        NUMBER: '募集人数_0',
        TABLE: '募集要項',
        CALC: '計算',
        MEMO: 'メモ_0',
        CALL_RESULT: '架電結果_0',
        PREV_MEMO: '前回メモ',
        CALL_LOG: '架電ログ',
        CASE: '案件',
        COMPANY: '企業名',
        OFFICE: '事業所名',
        LOCATION: '所在地'
    };

    const RED_TEXT = '#FF0000';
    const RED_BACK = '#FFDDFF';

    // ===================================
    // URL判定ヘルパー
    // ===================================
    const isBaseUrl = () => window.location.pathname === '/k/31/' && window.location.search === '';
    const hasKeywordParam = () => urlParams.has('keyword');
    const isView8404853 = () => currentView === '8404853' && !currentQuery && !hasKeywordParam();
    const isView8404080 = () => currentView === '8404080' && !currentQuery && !hasKeywordParam();

    const viewId = currentView || '8404080';
    if (!currentView) {
        console.warn('ViewIDがURLに含まれていないため、デフォルトのViewID 8404080を使用します。');
    }

    let widgetVisible = !hasKeywordParam() && (isBaseUrl() || isView8404080() || isView8404853());

    // ===================================
    // localStorage ヘルパー
    // ===================================
    const getSavedCandidates = () => {
        const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
        return cached ? JSON.parse(cached) : [];
    };

    const setSavedCandidates = (candidates) => {
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(candidates));
    };

    const clearSavedCandidates = () => {
        localStorage.removeItem(CONFIG.STORAGE_KEY);
    };

    // ===================================
    // ユーティリティ
    // ===================================
    const formatNow = () => {
        const now = new Date();
        return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    };

    const getRecordValue = (record, field) => (record[field] ? record[field].value : '');

    const fetchCandidatesByRestAPI = (query) => {
        return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
            app: CONFIG.APP_ID,
            query: query + ' order by ID asc',
            fields: ['ID', '氏名', '郵便番号']
        }).then((resp) => resp.records);
    };

    // ===================================
    // CSS一括挿入
    // ===================================
    const globalStyle = document.createElement('style');
    globalStyle.innerHTML = `
        .kintoneCustomBg { background-color: ${RED_BACK} !important; }

        .time-popup-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background-color: rgba(0, 0, 0, 0.5); z-index: 10000;
            display: flex; justify-content: center; align-items: center;
        }
        .time-popup-content {
            background-color: white; padding: 30px; border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3); min-width: 350px;
            text-align: center; font-family: "Segoe UI", sans-serif;
        }
        .time-popup-title { margin: 0 0 20px 0; font-size: 18px; font-weight: 600; color: #333; }
        .time-popup-input-group { display: flex; flex-direction: column; gap: 15px; margin-bottom: 25px; }
        .time-popup-input-row { display: flex; align-items: center; gap: 10px; justify-content: center; }
        .time-popup-label { font-size: 14px; font-weight: 500; color: #333; min-width: 60px; text-align: right; }
        .time-popup-input { padding: 10px; border: 2px solid #d1d5da; border-radius: 4px; font-size: 16px; width: 140px; }
        .time-popup-buttons { display: flex; gap: 10px; justify-content: center; }
        .time-popup-button { padding: 10px 20px; border: none; border-radius: 4px; font-size: 14px; cursor: pointer; font-weight: 500; }
        .time-popup-ok { background-color: #0366d6; color: white; }
        .time-popup-cancel { background-color: #6a737d; color: white; }
        .time-popup-button:hover { opacity: 0.9; }

        .search-widget {
            position: fixed; top: 100px; right: 20px; width: 500px; max-height: 80vh;
            overflow: auto; padding: 20px; background-color: #ffffff;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15); border-radius: 8px;
            border: 1px solid #e1e5e9; z-index: 1000;
        }
        .search-widget-title {
            margin-bottom: 20px; font-size: 18px; color: #333; font-weight: 600;
            border-bottom: 2px solid #007bff; padding-bottom: 8px;
        }
        .search-widget-close {
            position: absolute; top: 15px; right: 15px; background-color: transparent;
            border: none; font-size: 20px; cursor: pointer; color: #666;
            border-radius: 50%; width: 30px; height: 30px;
            display: flex; align-items: center; justify-content: center;
        }
        .search-widget-close:hover { background-color: #f5f5f5; }
        .search-section-title {
            margin-top: 25px; margin-bottom: 15px; font-size: 14px; font-weight: 600;
            color: #495057; border-bottom: 1px solid #dee2e6; padding-bottom: 5px;
        }
        .search-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
        .search-field-label { margin-bottom: 5px; font-size: 13px; color: #495057; font-weight: 500; }
        .search-input {
            padding: 8px 12px; border: 1px solid #ced4da; border-radius: 4px;
            font-size: 14px; transition: border-color 0.2s ease; width: 100%; box-sizing: border-box;
        }
        .search-input:focus { border-color: #007bff; box-shadow: 0 0 0 0.2rem rgba(0,123,255,0.25); outline: none; }
        .search-select {
            padding: 8px 12px; border: 1px solid #ced4da; border-radius: 4px;
            font-size: 14px; background-color: #ffffff; transition: border-color 0.2s ease; width: 100%; box-sizing: border-box;
        }
        .search-select:focus { border-color: #007bff; box-shadow: 0 0 0 0.2rem rgba(0,123,255,0.25); outline: none; }
        .search-checkbox-container {
            display: flex; align-items: center; padding: 10px;
            background-color: #f8f9fa; border-radius: 6px; border: 1px solid #e9ecef;
        }
        .search-checkbox-container input { margin-right: 8px; transform: scale(1.2); }
        .search-checkbox-container label { font-size: 14px; color: #495057; cursor: pointer; font-weight: 500; }
        .facility-category-title { font-size: 13px; font-weight: 600; color: #495057; margin-bottom: 8px; }
        .facility-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
        .facility-item {
            display: flex; align-items: center; padding: 6px 8px;
            background-color: #f8f9fa; border-radius: 4px; border: 1px solid #e9ecef;
            font-size: 13px; cursor: pointer; transition: all 0.2s ease;
        }
        .facility-item:hover { background-color: #e9ecef; border-color: #ced4da; }
        .facility-item.checked { background-color: #d4edda; border-color: #28a745; color: #155724; }
        .facility-item input { margin-right: 6px; transform: scale(1.1); }
        .facility-item label { font-size: 12px; cursor: pointer; flex: 1; line-height: 1.2; }
        .location-field { display: flex; flex-direction: column; margin-bottom: 15px; }
        .location-input-wrapper { display: flex; gap: 5px; }
        .location-input-wrapper input { flex: 1; }
        .btn-remove {
            padding: 8px 12px; border: none; border-radius: 4px;
            background-color: #dc3545; color: #ffffff; cursor: pointer;
            font-size: 12px; white-space: nowrap;
        }
        .btn-remove:hover { background-color: #c82333; }
        .btn-add-location {
            width: 100%; padding: 10px 15px; border: 2px dashed #28a745;
            border-radius: 6px; background-color: transparent; color: #28a745;
            cursor: pointer; margin-bottom: 15px; font-size: 14px; font-weight: 500;
            transition: all 0.2s ease;
        }
        .btn-add-location:hover { background-color: #28a745; color: #ffffff; }
        .btn-search {
            width: 100%; padding: 12px 20px; border: none; border-radius: 6px;
            background-color: #007bff; color: #ffffff; cursor: pointer;
            font-size: 16px; font-weight: 600; margin-top: 20px;
            box-shadow: 0 4px 8px rgba(0,123,255,0.3); transition: all 0.2s ease;
        }
        .btn-search:hover { background-color: #0056b3; transform: translateY(-2px); box-shadow: 0 6px 12px rgba(0,123,255,0.4); }
        .btn-toggle-widget {
            padding: 8px 16px; border: none; border-radius: 4px;
            background-color: #007bff; color: #ffffff; cursor: pointer;
            font-size: 14px; font-weight: 500; box-shadow: 0 2px 4px rgba(0,123,255,0.2);
            transition: all 0.2s ease; order: 1;
        }
        .btn-toggle-widget:hover { background-color: #0056b3; transform: translateY(-1px); }

        .candidate-widget {
            border: 1px solid #e3e7e8; border-radius: 8px; background-color: #ffffff;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1); font-family: "Segoe UI", sans-serif;
            flex: 1; min-width: 300px; max-width: 700px; order: 2;
        }
        .candidate-widget-header {
            padding: 12px 16px; display: flex; justify-content: space-between;
            align-items: center; cursor: pointer; border-bottom: 1px solid #e3e7e8;
            background-color: #f5f7fa; border-radius: 8px 8px 0 0;
        }
        .candidate-widget-header h3 { margin: 0; font-size: 16px; font-weight: 600; }
        .candidate-widget-content { padding: 16px; display: none; }
        .candidate-tab {
            padding: 8px 12px; cursor: pointer; border-radius: 4px 4px 0 0;
            border: 1px solid #e3e7e8; border-bottom: none;
        }
        .candidate-tab.active { background-color: #f5f7fa; }
        .candidate-tab.inactive { background-color: #ffffff; }
        .candidate-search-area { display: flex; gap: 12px; margin-bottom: 16px; }
        .candidate-result-container { margin-bottom: 16px; display: none; }
        .candidate-selector {
            display: flex; flex-wrap: wrap; gap: 12px; max-height: 200px;
            overflow-y: auto; margin-bottom: 12px; padding: 8px;
            border: 1px solid #d1d5da; border-radius: 4px; background-color: #fafbfc;
        }
        .candidate-label {
            display: flex; align-items: center; padding: 6px;
            cursor: pointer; border-radius: 4px; transition: background-color 0.2s; margin-right: 12px;
        }
        .candidate-label:hover { background-color: #f3f4f6; }
        .candidate-label input { margin-right: 6px; }
        .btn-candidate {
            padding: 8px 12px; border: none; border-radius: 4px; color: #fff; cursor: pointer;
        }
        .btn-candidate-search { background-color: #0366d6; }
        .btn-candidate-clear-all { background-color: #d73a49; }
        .btn-candidate-add { background-color: #28a745; }
        .btn-candidate-clear { background-color: #6a737d; }
        .saved-candidates-container {
            margin-top: 16px; padding: 8px; border: 1px solid #d1d5da;
            border-radius: 4px; background-color: #fafbfc; font-size: 14px; overflow-x: auto;
        }
        .saved-candidates-table { width: 100%; border-collapse: collapse; }
        .saved-candidates-table th, .saved-candidates-table td { padding: 8px; border: 1px solid #d1d5da; }
        .saved-candidates-table th { background-color: #f6f8fa; text-align: left; }
        .btn-delete-candidate {
            padding: 4px 8px; border: none; border-radius: 4px;
            background-color: #d73a49; color: #fff; cursor: pointer;
        }

        .map-button-container { margin-top: 8px; display: flex; flex-direction: column; gap: 5px; }
        .map-link {
            display: inline-block; padding: 4px 8px; font-size: 12px;
            color: #fff; background-color: #007bff; border: none; border-radius: 4px;
            text-decoration: none; text-align: center; width: 100%;
        }
        .map-link:hover { background-color: #0056b3; }

        .common-search-container {
            display: flex; align-items: flex-start; gap: 15px;
            margin-bottom: 10px; margin-top: 10px; flex-wrap: wrap;
        }

        .multi-select-container {
            position: relative;
            width: 100%;
            box-sizing: border-box;
        }
        .multi-select-display {
            padding: 8px 12px;
            border: 1px solid #ced4da;
            border-radius: 4px;
            font-size: 14px;
            background-color: #ffffff;
            cursor: pointer;
            min-height: 38px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            transition: border-color 0.2s ease;
            box-sizing: border-box;
        }
        .multi-select-display:hover {
            border-color: #007bff;
        }
        .multi-select-display .arrow {
            font-size: 10px;
            color: #666;
            margin-left: 8px;
        }
        .multi-select-dropdown {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background-color: #ffffff;
            border: 1px solid #ced4da;
            border-top: none;
            border-radius: 0 0 4px 4px;
            z-index: 1001;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            max-height: 200px;
            overflow-y: auto;
        }
        .multi-select-dropdown.open {
            display: block;
        }
        .multi-select-option {
            display: flex;
            align-items: center;
            padding: 8px 12px;
            cursor: pointer;
            font-size: 13px;
            transition: background-color 0.15s;
        }
        .multi-select-option:hover {
            background-color: #f0f0f0;
        }
        .multi-select-option input {
            margin-right: 8px;
            transform: scale(1.1);
        }
        .multi-select-option.checked {
            background-color: #e8f4fd;
        }
        .multi-select-tag {
            display: inline-block;
            padding: 2px 8px;
            margin: 1px 2px;
            background-color: #e8f4fd;
            border: 1px solid #b3d7ff;
            border-radius: 3px;
            font-size: 12px;
            color: #0366d6;
        }
    `;
    document.head.appendChild(globalStyle);

    // ===================================
    // 日時入力ポップアップ
    // ===================================
    function showDateTimeInputPopup() {
        return new Promise((resolve, reject) => {
            const existingPopup = document.querySelector('.time-popup-overlay');
            if (existingPopup) existingPopup.remove();

            const overlay = document.createElement('div');
            overlay.className = 'time-popup-overlay';

            const content = document.createElement('div');
            content.className = 'time-popup-content';

            const title = document.createElement('h3');
            title.className = 'time-popup-title';
            title.textContent = '折り返し日時を入力してください';
            content.appendChild(title);

            const inputGroup = document.createElement('div');
            inputGroup.className = 'time-popup-input-group';

            const dateRow = document.createElement('div');
            dateRow.className = 'time-popup-input-row';
            const dateLabel = document.createElement('label');
            dateLabel.className = 'time-popup-label';
            dateLabel.textContent = '日付:';
            const dateInput = document.createElement('input');
            dateInput.type = 'date';
            dateInput.className = 'time-popup-input';
            dateInput.required = true;
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            dateInput.value = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
            dateRow.appendChild(dateLabel);
            dateRow.appendChild(dateInput);
            inputGroup.appendChild(dateRow);

            const timeRow = document.createElement('div');
            timeRow.className = 'time-popup-input-row';
            const timeLabel = document.createElement('label');
            timeLabel.className = 'time-popup-label';
            timeLabel.textContent = '時刻:';
            const timeInput = document.createElement('input');
            timeInput.type = 'time';
            timeInput.className = 'time-popup-input';
            timeInput.required = true;
            const now = new Date();
            timeInput.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            timeRow.appendChild(timeLabel);
            timeRow.appendChild(timeInput);
            inputGroup.appendChild(timeRow);
            content.appendChild(inputGroup);

            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'time-popup-buttons';

            const okButton = document.createElement('button');
            okButton.className = 'time-popup-button time-popup-ok';
            okButton.textContent = 'OK';

            const cancelButton = document.createElement('button');
            cancelButton.className = 'time-popup-button time-popup-cancel';
            cancelButton.textContent = 'キャンセル';

            const cleanup = () => { if (document.body.contains(overlay)) overlay.remove(); };

            okButton.addEventListener('click', () => {
                if (dateInput.value && timeInput.value) {
                    cleanup();
                    resolve({ date: dateInput.value, time: timeInput.value });
                } else {
                    alert('日付と時刻を両方入力してください');
                }
            });

            cancelButton.addEventListener('click', () => { cleanup(); reject('cancelled'); });

            buttonContainer.appendChild(okButton);
            buttonContainer.appendChild(cancelButton);
            content.appendChild(buttonContainer);
            overlay.appendChild(content);
            document.body.appendChild(overlay);

            const handleEnter = (e) => { if (e.key === 'Enter') { e.preventDefault(); okButton.click(); } };
            dateInput.addEventListener('keypress', handleEnter);
            timeInput.addEventListener('keypress', handleEnter);
            overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); cancelButton.click(); } });
            overlay.addEventListener('click', (e) => { if (e.target === overlay) cancelButton.click(); });
            setTimeout(() => dateInput.focus(), 200);
            setTimeout(() => { if (document.body.contains(overlay)) cancelButton.click(); }, 300000);
        });
    }

    // ===================================
    // Googleマップ経路ボタン追加
    // ===================================
    function addMapButtonsToRows(event) {
        const savedCandidates = getSavedCandidates();

        if (savedCandidates.length === 0) {
            document.querySelectorAll('.map-button-container').forEach((c) => c.remove());
            return;
        }

        const locationCellElements = kintone.app.getFieldElements(FIELD_NAMES.LOCATION);
        if (!locationCellElements) return;

        for (let i = 0; i < event.records.length; i++) {
            const record = event.records[i];
            const originAddress = getRecordValue(record, FIELD_NAMES.LOCATION);
            const targetCell = locationCellElements[i];
            const innerDiv = targetCell ? targetCell.querySelector('.line-cell-gaia') : null;

            if (originAddress && innerDiv) {
                let buttonContainer = innerDiv.querySelector('.map-button-container');
                if (!buttonContainer) {
                    buttonContainer = document.createElement('div');
                    buttonContainer.className = 'map-button-container';
                    innerDiv.appendChild(buttonContainer);
                }
                buttonContainer.innerHTML = '';

                savedCandidates.forEach((candidate) => {
                    if (candidate.address) {
                        const mapUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(candidate.address)}&destination=${encodeURIComponent(originAddress)}`;
                        const mapLink = document.createElement('a');
                        mapLink.href = mapUrl;
                        mapLink.target = '_blank';
                        mapLink.rel = 'noopener noreferrer';
                        mapLink.textContent = `🗺️ ${candidate.name}さんへの経路`;
                        mapLink.className = 'map-link';
                        buttonContainer.appendChild(mapLink);
                    }
                });
            }
        }
    }

    // ===================================
    // 保存済み候補者一覧表示更新
    // ===================================
    function updateSavedCandidatesDisplay() {
        const tbody = document.getElementById('savedCandidatesTbody');
        if (!tbody) return;

        const candidates = getSavedCandidates();
        let html = '';

        if (candidates.length > 0) {
            candidates.forEach((candidate, index) => {
                html += `<tr>
                    <td style="padding:8px; border:1px solid #d1d5da;">${candidate.id}</td>
                    <td style="padding:8px; border:1px solid #d1d5da;">${candidate.name}</td>
                    <td style="padding:8px; border:1px solid #d1d5da;">${candidate.address || '---'}</td>
                    <td style="padding:8px; border:1px solid #d1d5da; text-align:center;">
                        <button data-index="${index}" class="btn-delete-candidate">削除</button>
                    </td>
                </tr>`;
            });
        } else {
            html = '<tr><td colspan="4" style="padding:8px; border:1px solid #d1d5da; text-align:center;">なし</td></tr>';
        }

        tbody.innerHTML = html;
        tbody.querySelectorAll('button[data-index]').forEach((btn) => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'), 10);
                const c = getSavedCandidates();
                c.splice(idx, 1);
                setSavedCandidates(c);
                updateSavedCandidatesDisplay();
                if (lastIndexShowEvent) addMapButtonsToRows(lastIndexShowEvent);
            });
        });
    }

    // ===================================
    // 共通コンテナ作成
    // ===================================
    function createCommonContainer() {
        const existing = document.getElementById('commonSearchContainer');
        if (existing) return existing;

        const container = document.createElement('div');
        container.id = 'commonSearchContainer';
        container.className = 'common-search-container';

        const toolbar = document.querySelector('.kintone-app-header-space');
        if (toolbar) toolbar.appendChild(container);
        return container;
    }

    // ===================================
    // ツールバーボタン
    // ===================================
    function toggleWidget() {
        const searchContainer = document.getElementById('searchContainer');
        if (searchContainer) {
            widgetVisible = !widgetVisible;
            searchContainer.style.display = widgetVisible ? 'block' : 'none';
            const button = document.getElementById('toggleWidgetButton');
            if (button) button.textContent = widgetVisible ? '絞り込み非表示' : '絞り込み表示';
        }
    }

    function addToolbarButton() {
        if (!isTargetUrl || hasKeywordParam()) return;

        const container = createCommonContainer();
        if (document.getElementById('toggleWidgetButton')) return;

        const button = document.createElement('button');
        button.id = 'toggleWidgetButton';
        button.textContent = widgetVisible ? '絞り込み非表示' : '絞り込み表示';
        button.className = 'btn-toggle-widget';
        button.addEventListener('click', toggleWidget);
        container.appendChild(button);
    }

    // ===================================
    // 検索条件パース
    // ===================================
    function parseSearchConditions(queryString) {
        const conditions = {
            locations: [], businessNames: [], companyNames: [],
            faxStatuses: [],
            contractStatuses: [],
            recruitmentType: false, contractResult: false,
            jobPostingNone: false,
            facilityTypes: []
        };

        if (hasKeywordParam() || !queryString) return conditions;

        try {
            const decodedQuery = decodeURIComponent(queryString);
            const parts = decodedQuery.split(' and ');
            const F = CONFIG.FIELD;

            parts.forEach((part) => {
                const trimmed = part.trim();
                let matches;

                if (trimmed.includes(F.LOCATION + ' like')) {
                    matches = trimmed.match(/"([^"]*)"/g);
                    if (matches) matches.forEach((m) => {
                        const v = m.replace(/"/g, '');
                        if (v && conditions.locations.indexOf(v) === -1) conditions.locations.push(v);
                    });
                } else if (trimmed.includes(F.OFFICE_NAME + ' like')) {
                    matches = trimmed.match(/"([^"]*)"/g);
                    if (matches) matches.forEach((m) => {
                        const v = m.replace(/"/g, '');
                        if (v && conditions.businessNames.indexOf(v) === -1) conditions.businessNames.push(v);
                    });
                } else if (trimmed.includes(F.COMPANY_NAME + ' like')) {
                    matches = trimmed.match(/"([^"]*)"/g);
                    if (matches) matches.forEach((m) => {
                        const v = m.replace(/"/g, '');
                        if (v && conditions.companyNames.indexOf(v) === -1) conditions.companyNames.push(v);
                    });
                } else if (trimmed.includes(F.FAX_STATUS + ' in')) {
                    matches = trimmed.match(/"([^"]*)"/g);
                    if (matches) matches.forEach((m) => {
                        const v = m.replace(/"/g, '');
                        if (v === F.FAX_STATUS_OK && conditions.faxStatuses.indexOf(F.FAX_STATUS_OK) === -1) {
                            conditions.faxStatuses.push(F.FAX_STATUS_OK);
                        } else if (v === F.FAX_STATUS_NG && conditions.faxStatuses.indexOf(F.FAX_STATUS_NG) === -1) {
                            conditions.faxStatuses.push(F.FAX_STATUS_NG);
                        } else if (v === '' && conditions.faxStatuses.indexOf('empty') === -1) {
                            conditions.faxStatuses.push('empty');
                        }
                    });
                } else if (trimmed.includes(F.FAX_STATUS + ' not in')) {
                    // パースでは特に設定しない
                } else if (trimmed.includes(F.CONTRACT_STATUS + ' in')) {
                    matches = trimmed.match(/"([^"]*)"/g);
                    if (matches) matches.forEach((m) => {
                        const v = m.replace(/"/g, '');
                        if (v === F.CONTRACT_STATUS_OK && conditions.contractStatuses.indexOf(F.CONTRACT_STATUS_OK) === -1) {
                            conditions.contractStatuses.push(F.CONTRACT_STATUS_OK);
                        } else if (v === '' && conditions.contractStatuses.indexOf('empty') === -1) {
                            conditions.contractStatuses.push('empty');
                        }
                    });
                } else if (trimmed.includes(F.RECRUITMENT + ' not in')) {
                    conditions.recruitmentType = true;
                } else if (trimmed.includes(F.CONTRACT_RESULT + ' >=')) {
                    conditions.contractResult = true;
                } else if (trimmed.includes(F.JOB_POSTING + ' not in')) {
                    conditions.jobPostingNone = true;
                } else if (trimmed.includes(F.FACILITY_TYPE + ' in')) {
                    matches = trimmed.match(/"([^"]*)"/g);
                    if (matches) matches.forEach((m) => {
                        const v = m.replace(/"/g, '');
                        if (v && conditions.facilityTypes.indexOf(v) === -1) conditions.facilityTypes.push(v);
                    });
                }
            });
        } catch (error) {
            console.error('クエリ解析エラー:', error);
        }
        return conditions;
    }

    // ===================================
    // デフォルト条件生成
    // ===================================
    function createDefaultConditions() {
        // ビュー8404853の場合のみFAX状況のデフォルトを「OK」と「未」にする（NGを除外）
        const defaultFaxStatuses = isView8404853() ? [CONFIG.FIELD.FAX_STATUS_OK, 'empty'] : [];

        return {
            locations: [], businessNames: [], companyNames: [],
            faxStatuses: defaultFaxStatuses,
            contractStatuses: [],
            recruitmentType: false, contractResult: false,
            jobPostingNone: false,
            facilityTypes: CONFIG.DEFAULT_FACILITY_TYPES.slice()
        };
    }

    // ===================================
    // 複数選択UIコンポーネント
    // ===================================
    function createMultiSelect(labelText, options, containerId) {
        const wrapper = document.createElement('div');
        wrapper.style.display = 'flex';
        wrapper.style.flexDirection = 'column';

        const label = document.createElement('label');
        label.className = 'search-field-label';
        label.textContent = labelText;
        wrapper.appendChild(label);

        const container = document.createElement('div');
        container.className = 'multi-select-container';
        container.id = containerId;

        const display = document.createElement('div');
        display.className = 'multi-select-display';

        const displayText = document.createElement('span');
        displayText.textContent = '選択してください';
        displayText.style.color = '#999';
        display.appendChild(displayText);

        const arrow = document.createElement('span');
        arrow.className = 'arrow';
        arrow.textContent = '▼';
        display.appendChild(arrow);

        container.appendChild(display);

        const dropdown = document.createElement('div');
        dropdown.className = 'multi-select-dropdown';

        const refreshDisplay = () => {
            const checkedOptions = dropdown.querySelectorAll('input[type="checkbox"]:checked');
            if (checkedOptions.length === 0) {
                displayText.innerHTML = '';
                displayText.textContent = '選択してください';
                displayText.style.color = '#999';
            } else {
                displayText.style.color = '#333';
                displayText.innerHTML = '';
                checkedOptions.forEach((cb) => {
                    const matchedOpt = options.find((o) => o.value === cb.value);
                    if (matchedOpt) {
                        const tag = document.createElement('span');
                        tag.className = 'multi-select-tag';
                        tag.textContent = matchedOpt.label;
                        displayText.appendChild(tag);
                    }
                });
            }
            dropdown.querySelectorAll('.multi-select-option').forEach((el) => {
                const cb = el.querySelector('input[type="checkbox"]');
                el.className = cb.checked ? 'multi-select-option checked' : 'multi-select-option';
            });
        };

        options.forEach((opt) => {
            const optionEl = document.createElement('div');
            optionEl.className = 'multi-select-option';
            optionEl.dataset.value = opt.value;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = opt.value;

            const optLabel = document.createElement('span');
            optLabel.textContent = opt.label;

            optionEl.appendChild(checkbox);
            optionEl.appendChild(optLabel);

            checkbox.addEventListener('change', refreshDisplay);

            optionEl.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    checkbox.checked = !checkbox.checked;
                    checkbox.dispatchEvent(new Event('change'));
                }
            });

            dropdown.appendChild(optionEl);
        });

        container.appendChild(dropdown);
        wrapper.appendChild(container);

        display.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('open');
            document.querySelectorAll('.multi-select-dropdown.open').forEach((d) => d.classList.remove('open'));
            if (!isOpen) {
                dropdown.classList.add('open');
            }
        });

        document.addEventListener('click', (e) => {
            if (!container.contains(e.target)) {
                dropdown.classList.remove('open');
            }
        });

        container.getSelectedValues = () => {
            const checked = dropdown.querySelectorAll('input[type="checkbox"]:checked');
            return Array.from(checked).map((cb) => cb.value);
        };

        container.setSelectedValues = (values) => {
            dropdown.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
                cb.checked = values.indexOf(cb.value) !== -1;
            });
            refreshDisplay();
        };

        return { wrapper, container };
    }

    // ===================================
    // 絞り込みウィジェット作成
    // ===================================
    function createWidget() {
        if (!isTargetUrl || hasKeywordParam()) return;

        const existing = document.getElementById('searchContainer');
        if (existing) existing.remove();

        const searchContainer = document.createElement('div');
        searchContainer.id = 'searchContainer';
        searchContainer.className = 'search-widget';
        searchContainer.style.display = widgetVisible ? 'block' : 'none';

        // --- DOM生成ヘルパー ---
        const createSectionEl = (text) => {
            const el = document.createElement('div');
            el.className = 'search-section-title';
            el.textContent = text;
            return el;
        };

        const createGridEl = () => {
            const el = document.createElement('div');
            el.className = 'search-grid';
            return el;
        };

        const createTextInput = (labelText, placeholder, id) => {
            const container = document.createElement('div');
            container.style.display = 'flex';
            container.style.flexDirection = 'column';

            const label = document.createElement('label');
            label.className = 'search-field-label';
            label.textContent = labelText;

            const input = document.createElement('input');
            input.type = 'text';
            input.id = id;
            input.placeholder = placeholder;
            input.className = 'search-input';

            container.appendChild(label);
            container.appendChild(input);
            return { container, input };
        };

        const createConditionCheckbox = (labelText, id) => {
            const container = document.createElement('div');
            container.className = 'search-checkbox-container';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = id;

            const label = document.createElement('label');
            label.textContent = labelText;
            label.setAttribute('for', id);

            container.appendChild(checkbox);
            container.appendChild(label);
            return { container, checkbox };
        };

        const addLocationField = (value) => {
            const fieldContainer = document.createElement('div');
            fieldContainer.className = 'location-field';
            fieldContainer.setAttribute('data-field-type', 'location');

            const fieldLabel = document.createElement('label');
            fieldLabel.className = 'search-field-label';
            fieldLabel.textContent = '所在地';

            const inputWrapper = document.createElement('div');
            inputWrapper.className = 'location-input-wrapper';

            const inputField = document.createElement('input');
            inputField.type = 'text';
            inputField.placeholder = '所在地を入力';
            inputField.value = value;
            inputField.className = 'search-input';

            inputField.addEventListener('paste', (e) => {
                const clipboardData = e.clipboardData || window.clipboardData;
                const pastedText = clipboardData.getData('text');
                const lines = pastedText.split(/\r?\n/).filter((line) => line.trim() !== '');
                if (lines.length > 1) {
                    e.preventDefault();
                    inputField.value = lines[0].trim();
                    for (let i = 1; i < lines.length; i++) {
                        addLocationField(lines[i].trim());
                    }
                }
            });

            const removeButton = document.createElement('button');
            removeButton.textContent = '削除';
            removeButton.className = 'btn-remove';
            removeButton.addEventListener('click', () => fieldContainer.remove());

            inputWrapper.appendChild(inputField);
            inputWrapper.appendChild(removeButton);
            fieldContainer.appendChild(fieldLabel);
            fieldContainer.appendChild(inputWrapper);

            const addBtn = searchContainer.querySelector('#addLocationButton');
            if (addBtn) {
                searchContainer.insertBefore(fieldContainer, addBtn);
            } else {
                searchContainer.appendChild(fieldContainer);
            }
        };

        // 複数選択UI用の変数
        let faxMultiSelect;
        let contractMultiSelect;

        // --- クエリ構築 ---
        const buildQuery = () => {
            const queryParts = [];
            const locationParts = [];
            const F = CONFIG.FIELD;

            searchContainer.querySelectorAll('div[data-field-type="location"]').forEach((fc) => {
                const input = fc.querySelector('input[type="text"]');
                const val = (input && input.value) ? input.value.trim() : '';
                if (val) locationParts.push(`${F.LOCATION} like "${val}"`);
            });

            const bName = businessNameInput.input.value.trim();
            if (bName) queryParts.push(`${F.OFFICE_NAME} like "${bName}"`);

            const cName = companyNameInput.input.value.trim();
            if (cName) queryParts.push(`${F.COMPANY_NAME} like "${cName}"`);

            // FAX状況 複数選択からクエリ構築
            const faxValues = faxMultiSelect.container.getSelectedValues();
            if (faxValues.length > 0) {
                const faxQueryValues = faxValues.map((v) => v === 'empty' ? '""' : `"${v}"`);
                queryParts.push(`${F.FAX_STATUS} in (${faxQueryValues.join(', ')})`);
            }

            // 契約書状況 複数選択からクエリ構築
            const contractValues = contractMultiSelect.container.getSelectedValues();
            if (contractValues.length > 0) {
                const contractQueryValues = contractValues.map((v) => v === 'empty' ? '""' : `"${v}"`);
                queryParts.push(`${F.CONTRACT_STATUS} in (${contractQueryValues.join(', ')})`);
            }

            if (locationParts.length > 0) queryParts.push('(' + locationParts.join(' or ') + ')');

            if (document.getElementById('recruitmentTypeCheckbox').checked) {
                queryParts.push(`${F.RECRUITMENT} not in ("")`);
            }
            if (document.getElementById('contractResultCheckbox').checked) {
                queryParts.push(`${F.CONTRACT_RESULT} >= "1"`);
            }
            if (document.getElementById('jobPostingNoneCheckbox').checked) {
                queryParts.push(`${F.JOB_POSTING} not in ("${F.JOB_POSTING_VALUE}")`);
            }

            const selectedFacilities = [];
            ALL_FACILITY_TYPES.forEach((ft) => {
                const cb = document.getElementById('facility_' + ft.id);
                if (cb && cb.checked) selectedFacilities.push(ft.id);
            });
            if (selectedFacilities.length > 0) {
                queryParts.push(`${F.FACILITY_TYPE} in ("${selectedFacilities.join('", "')}")`);
            }

            return queryParts.length === 0 ? '' : queryParts.join(' and ');
        };

        // --- 検索条件を画面に反映 ---
        const setSearchConditions = (conditions) => {
            if (!conditions) return;
            try {
                searchContainer.querySelectorAll('div[data-field-type="location"]').forEach((f) => f.remove());

                if (conditions.locations && conditions.locations.length > 0) {
                    conditions.locations.forEach((loc) => { if (loc) addLocationField(loc); });
                } else {
                    addLocationField('');
                }

                if (conditions.businessNames && conditions.businessNames.length > 0) {
                    businessNameInput.input.value = conditions.businessNames;
                }
                if (conditions.companyNames && conditions.companyNames.length > 0) {
                    companyNameInput.input.value = conditions.companyNames;
                }

                // 複数選択UIに値を設定
                faxMultiSelect.container.setSelectedValues(conditions.faxStatuses || []);
                contractMultiSelect.container.setSelectedValues(conditions.contractStatuses || []);

                const recCb = document.getElementById('recruitmentTypeCheckbox');
                if (recCb) recCb.checked = conditions.recruitmentType || false;

                const crCb = document.getElementById('contractResultCheckbox');
                if (crCb) crCb.checked = conditions.contractResult || false;

                const jpCb = document.getElementById('jobPostingNoneCheckbox');
                if (jpCb) jpCb.checked = conditions.jobPostingNone || false;

                if (conditions.facilityTypes && conditions.facilityTypes.length > 0) {
                    conditions.facilityTypes.forEach((fid) => {
                        const cb = document.getElementById('facility_' + fid);
                        if (cb) { cb.checked = true; cb.dispatchEvent(new Event('change')); }
                    });
                }
            } catch (error) {
                console.error('検索条件設定エラー:', error);
                addLocationField('');
            }
        };

        // --- ウィジェットDOM構築 ---
        const closeButton = document.createElement('button');
        closeButton.className = 'search-widget-close';
        closeButton.textContent = '×';
        closeButton.addEventListener('click', toggleWidget);

        const title = document.createElement('h4');
        title.className = 'search-widget-title';
        title.textContent = '絞り込み';

        searchContainer.appendChild(closeButton);
        searchContainer.appendChild(title);

        // 基本情報
        searchContainer.appendChild(createSectionEl('基本情報'));
        const basicContainer = createGridEl();
        const businessNameInput = createTextInput('事業所名', '事業所名を入力', 'businessNameInput');
        const companyNameInput = createTextInput('企業名', '企業名を入力', 'companyNameInput');
        basicContainer.appendChild(businessNameInput.container);
        basicContainer.appendChild(companyNameInput.container);
        searchContainer.appendChild(basicContainer);

        // ステータス
        searchContainer.appendChild(createSectionEl('ステータス'));
        const statusContainer = createGridEl();

        // FAX状況を複数選択UIに変更（NGも追加）
        faxMultiSelect = createMultiSelect('FAX状況', [
            { label: 'OK', value: CONFIG.FIELD.FAX_STATUS_OK },
            { label: 'NG', value: CONFIG.FIELD.FAX_STATUS_NG },
            { label: '未', value: 'empty' }
        ], 'faxStatusMultiSelect');

        // 契約書状況を複数選択UIに変更
        contractMultiSelect = createMultiSelect('契約書状況', [
            { label: 'OK', value: CONFIG.FIELD.CONTRACT_STATUS_OK },
            { label: '未', value: 'empty' }
        ], 'contractStatusMultiSelect');

        statusContainer.appendChild(faxMultiSelect.wrapper);
        statusContainer.appendChild(contractMultiSelect.wrapper);
        searchContainer.appendChild(statusContainer);

        // 条件
        searchContainer.appendChild(createSectionEl('条件'));
        const checkboxContainer = createGridEl();
        const recruitmentCheckbox = createConditionCheckbox('募集職種あり', 'recruitmentTypeCheckbox');
        const contractResultCheckbox = createConditionCheckbox('成約実績あり', 'contractResultCheckbox');
        const jobPostingNoneCheckbox = createConditionCheckbox('求人票無', 'jobPostingNoneCheckbox');
        checkboxContainer.appendChild(recruitmentCheckbox.container);
        checkboxContainer.appendChild(contractResultCheckbox.container);
        checkboxContainer.appendChild(jobPostingNoneCheckbox.container);
        searchContainer.appendChild(checkboxContainer);

        // 施設形態
        searchContainer.appendChild(createSectionEl('施設形態'));
        const facilityTypeContainer = document.createElement('div');
        facilityTypeContainer.style.marginBottom = '20px';

        CONFIG.FACILITY_CATEGORIES.forEach((category, catIndex) => {
            const categoryTitle = document.createElement('div');
            categoryTitle.className = 'facility-category-title';
            categoryTitle.textContent = category.title;
            if (catIndex > 0) categoryTitle.style.marginTop = '15px';
            facilityTypeContainer.appendChild(categoryTitle);

            const facilityGrid = document.createElement('div');
            facilityGrid.className = 'facility-grid';

            category.facilities.forEach((facility) => {
                const facilityItem = document.createElement('div');
                facilityItem.className = 'facility-item';

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.value = facility.id;
                checkbox.id = 'facility_' + facility.id;

                const label = document.createElement('label');
                label.textContent = facility.label;
                label.setAttribute('for', 'facility_' + facility.id);

                checkbox.addEventListener('change', () => {
                    facilityItem.className = checkbox.checked ? 'facility-item checked' : 'facility-item';
                });

                facilityItem.addEventListener('click', (e) => {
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

        // 所在地
        searchContainer.appendChild(createSectionEl('所在地'));

        const addLocationButton = document.createElement('button');
        addLocationButton.id = 'addLocationButton';
        addLocationButton.textContent = '+ 所在地フィールド追加';
        addLocationButton.className = 'btn-add-location';
        addLocationButton.addEventListener('click', () => addLocationField(''));
        searchContainer.appendChild(addLocationButton);

        // 検索ボタン
        const searchButton = document.createElement('button');
        searchButton.id = 'searchButton';
        searchButton.textContent = '🔍 検索実行';
        searchButton.className = 'btn-search';
        searchButton.addEventListener('click', () => {
            const query = buildQuery();

            let newUrl;
            if (query) {
                newUrl = `${window.location.origin}${window.location.pathname}?view=${viewId}&q=${encodeURIComponent(query)}#sort_0=f8404013&order_0=asc&size=20`;
            } else {
                newUrl = `${window.location.origin}${window.location.pathname}?view=${viewId}`;
            }
            window.location.href = newUrl;
        });
        searchContainer.appendChild(searchButton);
        document.body.appendChild(searchContainer);

        // 初期条件設定
        let parsedConditions;
        if (hasKeywordParam()) {
            parsedConditions = parseSearchConditions(currentQuery);
        } else if (isView8404853() || isView8404080() || isBaseUrl()) {
            parsedConditions = createDefaultConditions();
        } else {
            parsedConditions = parseSearchConditions(currentQuery);
        }
        setSearchConditions(parsedConditions);
    }

    function hideWidget() {
        const widget = document.getElementById('searchContainer');
        if (widget) widget.style.display = 'none';
    }

    // ===================================
    // submit ハンドラ
    // ===================================
    function handleRecruitmentTable(record) {
        const FN = FIELD_NAMES;
        const jobValue = getRecordValue(record, FN.JOB);
        const employmentValue = getRecordValue(record, FN.EMPLOYMENT);
        const transportValue = getRecordValue(record, FN.TRANSPORT);
        const numberValue = getRecordValue(record, FN.NUMBER);

        if (jobValue || employmentValue || transportValue || numberValue) {
            record[FN.TABLE].value.push({
                value: {
                    '募集職種': { type: 'SINGLE_LINE_TEXT', value: jobValue },
                    '雇用形態': { type: 'DROP_DOWN', value: employmentValue },
                    '送迎業務': { type: 'DROP_DOWN', value: transportValue },
                    '募集人数': { type: 'NUMBER', value: numberValue }
                }
            });
            record[FN.JOB].value = '';
            record[FN.EMPLOYMENT].value = '';
            record[FN.TRANSPORT].value = '';
            record[FN.NUMBER].value = '';
        }

        if (record[FN.TABLE] && record[FN.TABLE].value) {
            record[FN.TABLE].value.forEach((row) => {
                delete row.value[FN.CALC];
            });
        }
    }

    function handleCallLog(record) {
        const FN = FIELD_NAMES;
        const memoValue = getRecordValue(record, FN.MEMO);
        const resultValue = getRecordValue(record, FN.CALL_RESULT);

        if (memoValue || resultValue) {
            let memoContent = '';
            if (resultValue) memoContent += `[${resultValue}] `;
            if (memoValue) memoContent += memoValue;

            record[FN.PREV_MEMO] = { type: 'SINGLE_LINE_TEXT', value: `${formatNow()} ${memoContent}` };

            if (!record[FN.CALL_LOG].value) record[FN.CALL_LOG].value = [];
            record[FN.CALL_LOG].value.push({
                value: {
                    '架電結果': { type: 'DROP_DOWN', value: resultValue },
                    'メモ': { type: 'SINGLE_LINE_TEXT', value: memoValue }
                }
            });
            record[FN.MEMO].value = '';
            record[FN.CALL_RESULT].value = '';
        }
        return { memoValue, resultValue };
    }

    function handleCaseTable(record, resultValue) {
        if (!resultValue) return;

        const FN = FIELD_NAMES;
        const savedJobSeekers = getSavedCandidates();
        if (savedJobSeekers.length === 0) return;

        if (!record[FN.CASE].value) record[FN.CASE].value = [];

        savedJobSeekers.forEach((candidate) => {
            const existingIndex = record[FN.CASE].value.findIndex((row) => {
                return row.value['ID'] && row.value['ID'].value === candidate.id;
            });

            if (existingIndex !== -1) {
                if (resultValue === '架電') {
                    record[FN.CASE].value.splice(existingIndex, 1);
                } else {
                    record[FN.CASE].value[existingIndex].value['架電結果_案件'] = { type: 'DROP_DOWN', value: resultValue };
                    record[FN.CASE].value[existingIndex].value['ID'] = { type: 'SINGLE_LINE_TEXT', value: candidate.id };
                    record[FN.CASE].value[existingIndex].value['氏名'] = { type: 'SINGLE_LINE_TEXT', value: candidate.name };
                }
            } else if (resultValue !== '架電') {
                record[FN.CASE].value.push({
                    value: {
                        '架電結果_案件': { type: 'DROP_DOWN', value: resultValue },
                        'ID': { type: 'SINGLE_LINE_TEXT', value: candidate.id },
                        '氏名': { type: 'SINGLE_LINE_TEXT', value: candidate.name }
                    }
                });
            }
        });
    }

    async function handleProposal(record) {
        const FN = FIELD_NAMES;
        const candidatesForApi = getSavedCandidates();
        if (candidatesForApi.length === 0) return;

        const companyName = getRecordValue(record, FN.COMPANY);
        const officeName = getRecordValue(record, FN.OFFICE);
        const recordNumber = record['$id'] ? record['$id'].value : '';

        const recordsToCreate = candidatesForApi.map((candidate) => ({
            'ID': { value: candidate.id },
            '氏名': { value: candidate.name },
            '法人名': { value: companyName },
            '事業所名': { value: officeName },
            '事業所RN': { value: recordNumber }
        }));

        await kintone.api(kintone.api.url('/k/v1/records', true), 'POST', {
            app: CONFIG.TARGET_APP_ID,
            records: recordsToCreate
        });
        updateSavedCandidatesDisplay();
    }

    async function handleCallback(record) {
        const FN = FIELD_NAMES;
        const inputDateTime = await showDateTimeInputPopup();

        const officeName = getRecordValue(record, FN.OFFICE);
        const recordId = record['$id'] ? record['$id'].value : '';
        const currentAppId = kintone.app.getId();

        const localDateTime = new Date(`${inputDateTime.date}T${inputDateTime.time}:00`);
        const timezoneOffset = localDateTime.getTimezoneOffset();
        const offsetHours = Math.floor(Math.abs(timezoneOffset) / 60);
        const offsetMinutes = Math.abs(timezoneOffset) % 60;
        const offsetSign = timezoneOffset <= 0 ? '+' : '-';
        const offsetString = `${offsetSign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(2, '0')}`;

        const dueDateTimeString = `${localDateTime.getFullYear()}-${String(localDateTime.getMonth() + 1).padStart(2, '0')}-${String(localDateTime.getDate()).padStart(2, '0')}T${String(localDateTime.getHours()).padStart(2, '0')}:${String(localDateTime.getMinutes()).padStart(2, '0')}:${String(localDateTime.getSeconds()).padStart(2, '0')}${offsetString}`;

        const recordUrl = `${location.protocol}//${location.hostname}/k/${currentAppId}/show#record=${recordId}`;
        const naContent = `【折り返し確認】\n${officeName}\n${recordUrl}`;
        const loginUser = kintone.getLoginUser();

        await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
            app: CONFIG.TASK_APP_ID,
            record: {
                '担当者': { value: [{ code: loginUser.code, name: loginUser.name }] },
                '期日': { value: inputDateTime.date },
                '時刻_0': { value: inputDateTime.time },
                '期日日時': { value: dueDateTimeString },
                'NA内容': { value: naContent }
            }
        });
    }

    // ===================================
    // 求職者検索ウィジェット作成
    // ===================================
    function createCandidateWidget() {
        const existingWidget = document.getElementById('custom-candidate-selector');
        if (existingWidget) existingWidget.remove();

        const commonContainer = createCommonContainer();
        if (!commonContainer) return;

        const widgetContainer = document.createElement('div');
        widgetContainer.id = 'custom-candidate-selector';
        widgetContainer.className = 'candidate-widget';

        const widgetHeader = document.createElement('div');
        widgetHeader.className = 'candidate-widget-header';
        const headerTitle = document.createElement('h3');
        headerTitle.textContent = '求職者検索';
        widgetHeader.appendChild(headerTitle);
        const toggleIcon = document.createElement('span');
        toggleIcon.textContent = '▼';
        toggleIcon.style.transition = 'transform 0.3s';
        widgetHeader.appendChild(toggleIcon);
        widgetContainer.appendChild(widgetHeader);

        const widgetContent = document.createElement('div');
        widgetContent.className = 'candidate-widget-content';

        const tabContainer = document.createElement('div');
        tabContainer.style.cssText = 'display:flex; margin-bottom:12px; border-bottom:1px solid #e3e7e8;';
        const idTab = document.createElement('div');
        idTab.textContent = 'ID検索';
        idTab.className = 'candidate-tab active';
        idTab.style.marginRight = '4px';
        const nameTab = document.createElement('div');
        nameTab.textContent = '氏名検索';
        nameTab.className = 'candidate-tab inactive';
        tabContainer.appendChild(idTab);
        tabContainer.appendChild(nameTab);
        widgetContent.appendChild(tabContainer);

        const searchArea = document.createElement('div');
        searchArea.className = 'candidate-search-area';
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = 'IDを入力';
        searchInput.className = 'search-input';
        searchInput.style.flex = '1';
        const searchBtn = document.createElement('button');
        searchBtn.textContent = '検索';
        searchBtn.className = 'btn-candidate btn-candidate-search';
        const searchClearBtn = document.createElement('button');
        searchClearBtn.textContent = '保存済み候補者全削除';
        searchClearBtn.className = 'btn-candidate btn-candidate-clear-all';
        searchArea.appendChild(searchInput);
        searchArea.appendChild(searchBtn);
        searchArea.appendChild(searchClearBtn);
        widgetContent.appendChild(searchArea);

        let searchMode = 'id';
        const switchTab = (mode) => {
            searchMode = mode;
            if (mode === 'id') {
                idTab.className = 'candidate-tab active';
                nameTab.className = 'candidate-tab inactive';
                searchInput.placeholder = 'IDを入力';
            } else {
                idTab.className = 'candidate-tab inactive';
                nameTab.className = 'candidate-tab active';
                searchInput.placeholder = '氏名を入力';
            }
        };
        idTab.addEventListener('click', () => switchTab('id'));
        nameTab.addEventListener('click', () => switchTab('name'));

        const resultContainer = document.createElement('div');
        resultContainer.className = 'candidate-result-container';
        const selectorContainer = document.createElement('div');
        selectorContainer.className = 'candidate-selector';
        resultContainer.appendChild(selectorContainer);
        const resultMessage = document.createElement('div');
        resultMessage.style.cssText = 'margin-top:4px; font-size:14px;';
        resultContainer.appendChild(resultMessage);
        widgetContent.appendChild(resultContainer);

        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = 'display:none; gap:12px;';
        const addButton = document.createElement('button');
        addButton.textContent = '選択した求職者を追加';
        addButton.className = 'btn-candidate btn-candidate-add';
        addButton.disabled = true;
        const clearButton = document.createElement('button');
        clearButton.textContent = '選択をクリア';
        clearButton.className = 'btn-candidate btn-candidate-clear';
        clearButton.disabled = true;
        buttonContainer.appendChild(addButton);
        buttonContainer.appendChild(clearButton);
        widgetContent.appendChild(buttonContainer);

        const savedCandidatesContainer = document.createElement('div');
        savedCandidatesContainer.className = 'saved-candidates-container';
        savedCandidatesContainer.innerHTML =
            '<table class="saved-candidates-table"><thead><tr>' +
            '<th>ID</th><th>氏名</th><th>郵便番号</th><th style="text-align:center;">削除</th>' +
            '</tr></thead><tbody id="savedCandidatesTbody"></tbody></table>';
        widgetContent.appendChild(savedCandidatesContainer);
        widgetContainer.appendChild(widgetContent);
        commonContainer.appendChild(widgetContainer);
        updateSavedCandidatesDisplay();

        widgetHeader.addEventListener('click', () => {
            if (widgetContent.style.display === 'none' || widgetContent.style.display === '') {
                widgetContent.style.display = 'block';
                toggleIcon.textContent = '▲';
            } else {
                widgetContent.style.display = 'none';
                toggleIcon.textContent = '▼';
            }
        });

        const updateButtonState = () => {
            const checked = selectorContainer.querySelectorAll('input[type="checkbox"]:checked').length;
            addButton.disabled = checked === 0;
            clearButton.disabled = checked === 0;
        };

        searchBtn.addEventListener('click', () => {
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
            query += searchMode === 'id'
                ? ` and $id = "${searchText}"`
                : ` and 氏名 like "${searchText}"`;

            fetchCandidatesByRestAPI(query)
                .then((candidates) => {
                    if (candidates.length === 0) {
                        resultMessage.textContent = '該当する求職者が見つかりませんでした。';
                        return;
                    }
                    resultMessage.textContent = `${candidates.length}件の求職者が見つかりました。`;
                    candidates.forEach((candidate) => {
                        const cId = candidate.ID.value;
                        const cName = candidate.氏名.value || '名前なし';
                        const cAddr = candidate.郵便番号.value || '';

                        const label = document.createElement('label');
                        label.className = 'candidate-label';
                        const checkbox = document.createElement('input');
                        checkbox.type = 'checkbox';
                        checkbox.value = cId;
                        checkbox.dataset.name = cName;
                        checkbox.dataset.address = cAddr;
                        checkbox.addEventListener('change', updateButtonState);
                        label.appendChild(checkbox);
                        label.appendChild(document.createTextNode(`[${cId}] ${cName}`));
                        selectorContainer.appendChild(label);
                    });
                    buttonContainer.style.display = 'flex';
                })
                .catch((error) => {
                    console.error('求職者データの取得に失敗しました:', error);
                    resultMessage.textContent = `データの取得に失敗しました: ${error.message}`;
                });
        });

        searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchBtn.click(); });

        clearButton.addEventListener('click', () => {
            selectorContainer.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = false; });
            updateButtonState();
        });

        addButton.addEventListener('click', () => {
            const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]:checked');
            const newCandidates = Array.from(checkboxes).map((cb) => ({
                id: cb.value, name: cb.dataset.name, address: cb.dataset.address
            }));
            if (newCandidates.length === 0) return;

            const merged = getSavedCandidates();
            newCandidates.forEach((c) => {
                if (!merged.some((m) => m.id === c.id)) merged.push(c);
            });
            setSavedCandidates(merged);
            updateSavedCandidatesDisplay();
            if (lastIndexShowEvent) addMapButtonsToRows(lastIndexShowEvent);

            searchInput.value = '';
            selectorContainer.innerHTML = '';
            resultMessage.textContent = '';
            resultContainer.style.display = 'none';
            buttonContainer.style.display = 'none';
        });

        searchClearBtn.addEventListener('click', () => {
            clearSavedCandidates();
            updateSavedCandidatesDisplay();
            if (lastIndexShowEvent) addMapButtonsToRows(lastIndexShowEvent);
        });
    }

    // ===================================
    // レコード一覧画面表示時
    // ===================================
    kintone.events.on('app.record.index.show', (event) => {
        lastIndexShowEvent = event;

        if (hasKeywordParam()) {
            console.log('プラグイン検索中のため、JavaScriptカスタマイズをスキップします');
            return event;
        }

        if (window.location.href.indexOf('f8406275') !== -1) {
            const officeNameElements = kintone.app.getFieldElements('事業所名');
            if (officeNameElements) {
                for (let i = 0; i < event.records.length; i++) {
                    const record = event.records[i];
                    if (record['架電ログ'] && record['架電ログ'].value && record['架電ログ'].value.length > 0) {
                        const hasCall = record['架電ログ'].value.some((row) => {
                            return row.value['架電結果'] && row.value['架電結果'].value.indexOf('架電') !== -1;
                        });
                        if (hasCall) {
                            officeNameElements[i].style.color = RED_TEXT;
                            officeNameElements[i].classList.add('kintoneCustomBg');
                            const parentCell = officeNameElements[i].closest('td');
                            if (parentCell) parentCell.classList.add('kintoneCustomBg');
                        }
                    }
                }
            }
        }

        addToolbarButton();
        createWidget();
        createCandidateWidget();
        addMapButtonsToRows(event);

        return event;
    });

    // ===================================
    // 保存時のイベント
    // ===================================
    kintone.events.on(['app.record.index.edit.submit'], async (event) => {
        try {
            const record = event.record;

            handleRecruitmentTable(record);
            const logResult = handleCallLog(record);
            const { resultValue } = logResult;

            if (logResult.memoValue || resultValue) {
                handleCaseTable(record, resultValue);
            }

            if (event.type === 'app.record.index.edit.submit' && resultValue === '提案可能') {
                await handleProposal(record);
            }

            if (event.type === 'app.record.index.edit.submit' && resultValue === '折り返し') {
                try {
                    await handleCallback(record);
                } catch (error) {
                    if (error === 'cancelled') {
                        event.error = '日時入力がキャンセルされたため、保存を中断しました。';
                        return event;
                    }
                    throw error;
                }
            }
        } catch (error) {
            alert(`エラーが発生しました: ${error.message}`);
            event.error = `保存時にエラーが発生しました。 ${error.message}`;
            console.error(error);
        }
        return event;
    });

    // ===================================
    // 一覧編集画面表示時
    // ===================================
    kintone.events.on('app.record.index.edit.show', (event) => {
        setTimeout(() => {
            Array.from(document.querySelectorAll('input[name*="record-gaia-arg-app-record-"]'))
                .filter((el) => el.closest('.field-gaia')?.innerText.includes('前回メモ'))
                .forEach((field) => {
                    field.setAttribute('readonly', 'readonly');
                    field.style.backgroundColor = '#f5f5f5';
                    field.style.color = '#999';
                    field.style.cursor = 'not-allowed';
                });
        }, 500);
        return event;
    });

    // ===================================
    // レコード詳細画面表示時
    // ===================================
    kintone.events.on('app.record.detail.show', () => {
        hideWidget();
    });
})();
