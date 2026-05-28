(function() {
    'use strict';

    // 都道府県コードのマッピング
    const prefectureCodeMap = {
        '北海道': '01', '青森県': '02', '岩手県': '03', '宮城県': '04', '秋田県': '05',
        '山形県': '06', '福島県': '07', '茨城県': '08', '栃木県': '09', '群馬県': '10',
        '埼玉県': '11', '千葉県': '12', '東京都': '13', '神奈川県': '14', '新潟県': '15',
        '富山県': '16', '石川県': '17', '福井県': '18', '山梨県': '19', '長野県': '20',
        '岐阜県': '21', '静岡県': '22', '愛知県': '23', '三重県': '24', '滋賀県': '25',
        '京都府': '26', '大阪府': '27', '兵庫県': '28', '奈良県': '29', '和歌山県': '30',
        '鳥取県': '31', '島根県': '32', '岡山県': '33', '広島県': '34', '山口県': '35',
        '徳島県': '36', '香川県': '37', '愛媛県': '38', '高知県': '39', '福岡県': '40',
        '佐賀県': '41', '長崎県': '42', '熊本県': '43', '大分県': '44', '宮崎県': '45',
        '鹿児島県': '46', '沖縄県': '47'
    };

    // カスタム一覧の表示イベント
    kintone.events.on('app.record.index.show', function(event) {
        // カスタム一覧の場合のみ処理
        if (event.viewType !== 'custom') {
            return;
        }

        // コンテナ要素の取得
        const container = document.getElementById('custom-view-container');
        if (!container) {
            return;
        }

        // ローディング表示
        container.innerHTML = '<div style="padding: 20px;">データを読み込んでいます...</div>';

        // アプリIDの取得
        const appId = kintone.app.getId();

        // クエリの作成（契約状況に「OK」を含むレコードのみ）
        const query = '契約状況 in ("OK") order by 都道府県 asc limit 500';

        // 全レコードを取得する関数
        function fetchAllRecords(appId, query, opt_offset, opt_records) {
            const offset = opt_offset || 0;
            let records = opt_records || [];
            const params = {
                app: appId,
                query: query + ' offset ' + offset
            };

            return kintone.api('/k/v1/records', 'GET', params).then(function(resp) {
                const allRecords = records.concat(resp.records);
                if (resp.records.length === 500) {
                    return fetchAllRecords(appId, query, offset + 500, allRecords);
                }
                return allRecords;
            });
        }

        // レコードの取得と集計
        fetchAllRecords(appId, query).then(function(records) {
            // 都道府県ごとの企業名を集計
            const prefectureData = {};
            // 全国の企業名を集計するためのSet
            const allCompanies = new Set();
            
            records.forEach(function(record) {
                const prefecture = record['都道府県'].value;
                const companyName = record['企業名'].value;
                const recordId = record['$id'].value;
                
                if (prefecture && companyName) {
                    if (!prefectureData[prefecture]) {
                        prefectureData[prefecture] = {
                            companies: new Map(),
                            records: []
                        };
                    }
                    // 企業名とレコードIDのマッピングを保存
                    if (!prefectureData[prefecture].companies.has(companyName)) {
                        prefectureData[prefecture].companies.set(companyName, []);
                    }
                    prefectureData[prefecture].companies.get(companyName).push({
                        id: recordId,
                        record: record
                    });
                    prefectureData[prefecture].records.push(record);
                    
                    // 全国の企業名を追加
                    allCompanies.add(companyName);
                }
            });

            // 表の作成
            let tableHTML = `
                <style>
                    #custom-view-table {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 20px 0;
                    }
                    #custom-view-table th,
                    #custom-view-table td {
                        border: 1px solid #ddd;
                        padding: 12px;
                        text-align: left;
                    }
                    #custom-view-table th {
                        background-color: #f5f5f5;
                        font-weight: bold;
                    }
                    #custom-view-table tr:nth-child(even) {
                        background-color: #fafafa;
                    }
                    #custom-view-table tr:hover {
                        background-color: #f0f0f0;
                    }
                    #custom-view-table tr.total-row {
                        background-color: #e8f4f8;
                        font-weight: bold;
                    }
                    #custom-view-table tr.total-row:hover {
                        background-color: #d0e8f0;
                    }
                    .company-count-link {
                        color: #3498db;
                        cursor: pointer;
                        text-decoration: underline;
                    }
                    .company-count-link:hover {
                        color: #2980b9;
                    }
                    .record-detail-modal {
                        display: none;
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        background: white;
                        border: 1px solid #ccc;
                        border-radius: 4px;
                        padding: 20px;
                        max-width: 80%;
                        max-height: 80%;
                        overflow: auto;
                        z-index: 10000;
                        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    }
                    .modal-overlay {
                        display: none;
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(0,0,0,0.5);
                        z-index: 9999;
                    }
                    .close-modal {
                        float: right;
                        font-size: 24px;
                        cursor: pointer;
                        color: #999;
                    }
                    .close-modal:hover {
                        color: #333;
                    }
                    .record-link {
                        color: #3498db;
                        text-decoration: none;
                    }
                    .record-link:hover {
                        text-decoration: underline;
                    }
                </style>
                <table id="custom-view-table">
                    <thead>
                        <tr>
                            <th>都道府県</th>
                            <th>企業数</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            // 全国合計行を最初に追加
            tableHTML += `
                <tr class="total-row">
                    <td>全国合計</td>
                    <td>
                        <span class="company-count-link" data-prefecture="全国">
                            ${allCompanies.size}
                        </span>
                    </td>
                </tr>
            `;

            // 都道府県を都道府県コードでソート
            const sortedPrefectures = Object.keys(prefectureData).sort(function(a, b) {
                const codeA = prefectureCodeMap[a] || '99';
                const codeB = prefectureCodeMap[b] || '99';
                return codeA.localeCompare(codeB);
            });
            
            sortedPrefectures.forEach(function(prefecture) {
                const companyCount = prefectureData[prefecture].companies.size;
                tableHTML += `
                    <tr>
                        <td>${prefecture}</td>
                        <td>
                            <span class="company-count-link" data-prefecture="${prefecture}">
                                ${companyCount}
                            </span>
                        </td>
                    </tr>
                `;
            });

            tableHTML += `
                    </tbody>
                </table>
                <div class="modal-overlay" id="modal-overlay"></div>
                <div class="record-detail-modal" id="record-detail-modal">
                    <span class="close-modal" id="close-modal">&times;</span>
                    <div id="modal-content"></div>
                </div>
            `;

            container.innerHTML = tableHTML;

            // クリックイベントの設定
            const companyCountLinks = container.querySelectorAll('.company-count-link');
            const modalOverlay = container.querySelector('#modal-overlay');
            const recordDetailModal = container.querySelector('#record-detail-modal');
            const closeModal = container.querySelector('#close-modal');
            const modalContent = container.querySelector('#modal-content');

            companyCountLinks.forEach(function(link) {
                link.addEventListener('click', function() {
                    const prefecture = this.getAttribute('data-prefecture');
                    
                    if (prefecture === '全国') {
                        // 全国の場合は全企業を表示
                        const allCompaniesMap = new Map();
                        
                        // 全レコードから企業情報を集計
                        records.forEach(function(record) {
                            const companyName = record['企業名'].value;
                            if (companyName) {
                                if (!allCompaniesMap.has(companyName)) {
                                    allCompaniesMap.set(companyName, []);
                                }
                                allCompaniesMap.get(companyName).push({
                                    id: record['$id'].value,
                                    record: record
                                });
                            }
                        });
                        
                        // モーダルの内容を作成
                        let modalHTML = `<h3>全国の企業一覧</h3>`;
                        modalHTML += '<table style="width: 100%; border-collapse: collapse;">';
                        modalHTML += '<tr><th style="border: 1px solid #ddd; padding: 8px;">企業名</th><th style="border: 1px solid #ddd; padding: 8px;">件数</th><th style="border: 1px solid #ddd; padding: 8px;">一覧</th></tr>';
                        
                        // 企業名でソート
                        const sortedCompanies = Array.from(allCompaniesMap.keys()).sort();
                        
                        sortedCompanies.forEach(function(companyName) {
                            const companyRecords = allCompaniesMap.get(companyName);
                            const recordCount = companyRecords.length;
                            
                            // 企業名での絞り込みクエリ
                            const companyQuery = `企業名 = "${companyName}" and 契約状況 in ("OK")`;
                            const companyListUrl = `/k/${appId}/?query=${encodeURIComponent(companyQuery)}`;
                            
                            modalHTML += `
                                <tr>
                                    <td style="border: 1px solid #ddd; padding: 8px;">${companyName}</td>
                                    <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${recordCount}</td>
                                    <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">
                                        <a href="${companyListUrl}" target="_blank" class="record-link">一覧表示</a>
                                    </td>
                                </tr>`;
                        });
                        
                        modalHTML += '</table>';
                        
                        // 全国の一覧表示ボタンを追加
                        const filterQuery = `契約状況 in ("OK")`;
                        modalHTML += `<div style="margin-top: 20px; text-align: center;">
                            <a href="/k/${appId}/?query=${encodeURIComponent(filterQuery)}" target="_blank" 
                               style="display: inline-block; padding: 10px 20px; background-color: #3498db; color: white; text-decoration: none; border-radius: 4px;">
                                全国の全レコードを表示
                            </a>
                        </div>`;
                        
                        modalContent.innerHTML = modalHTML;
                        
                    } else {
                        // 都道府県別の処理（既存のコード）
                        const data = prefectureData[prefecture];
                        
                        // モーダルの内容を作成
                        let modalHTML = `<h3>${prefecture}の企業一覧</h3>`;
                        modalHTML += '<table style="width: 100%; border-collapse: collapse;">';
                        modalHTML += '<tr><th style="border: 1px solid #ddd; padding: 8px;">企業名</th><th style="border: 1px solid #ddd; padding: 8px;">件数</th><th style="border: 1px solid #ddd; padding: 8px;">一覧</th></tr>';
                        
                        // 企業名でソート
                        const sortedCompanies = Array.from(data.companies.keys()).sort();
                        
                        sortedCompanies.forEach(function(companyName) {
                            const companyRecords = data.companies.get(companyName);
                            const recordCount = companyRecords.length;
                            
                            // 企業名での絞り込みクエリ
                            const companyQuery = `企業名 = "${companyName}" and 契約状況 in ("OK")`;
                            const companyListUrl = `/k/${appId}/?query=${encodeURIComponent(companyQuery)}`;
                            
                            modalHTML += `
                                <tr>
                                    <td style="border: 1px solid #ddd; padding: 8px;">${companyName}</td>
                                    <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${recordCount}</td>
                                    <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">
                                        <a href="${companyListUrl}" target="_blank" class="record-link">一覧表示</a>
                                    </td>
                                </tr>`;
                        });
                        
                        modalHTML += '</table>';
                        
                        // 都道府県での一覧表示ボタンを追加
                        const filterQuery = `都道府県 in ("${prefecture}") and 契約状況 in ("OK")`;
                        modalHTML += `<div style="margin-top: 20px; text-align: center;">
                            <a href="/k/${appId}/?query=${encodeURIComponent(filterQuery)}" target="_blank" 
                               style="display: inline-block; padding: 10px 20px; background-color: #3498db; color: white; text-decoration: none; border-radius: 4px;">
                                ${prefecture}の全レコードを表示
                            </a>
                        </div>`;
                        
                        modalContent.innerHTML = modalHTML;
                    }
                    
                    // モーダルを表示
                    modalOverlay.style.display = 'block';
                    recordDetailModal.style.display = 'block';
                });
            });

            // モーダルを閉じる処理
            function closeModalHandler() {
                modalOverlay.style.display = 'none';
                recordDetailModal.style.display = 'none';
            }

            closeModal.addEventListener('click', closeModalHandler);
            modalOverlay.addEventListener('click', closeModalHandler);

        }).catch(function(error) {
            console.error('Error:', error);
            container.innerHTML = '<div style="padding: 20px; color: red;">データの取得に失敗しました。</div>';
        });

        return event;
    });
})();
