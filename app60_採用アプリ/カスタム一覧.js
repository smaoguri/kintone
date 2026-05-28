(function () {
    'use strict';

    const { Dropdown, Button } = Kuc;

    // フィールドコードの定義
    const FIELDS = {
        applications: '応募数',
        interview1: '_1次面接数',
        interview2: '_2次面接数',
        finalInterview: '最終面接数',
        offerMeeting: 'オファー面談数',
        offer: '内定数',
        offerAccepted: '内定受諾数',
        hired: '採用数',
        jobDescription: '求人文章',
        channel: '人材紹介',
        agency: 'チャネル'
    };

    // カテゴリーの設定
    const CATEGORIES = [
        { label: '求人文章', value: FIELDS.jobDescription },
        { label: '人材紹介', value: FIELDS.channel },
        { label: 'チャネル', value: FIELDS.agency }
    ];

    // ドロップダウンの作成
    const mainCategoryDropdown = new Dropdown({
        items: [{ label: '大項目を選択', value: '' }, ...CATEGORIES],
        value: FIELDS.channel // 大項目の初期値を「人材紹介」に設定
    });

    const subCategoryDropdown = new Dropdown({
        items: [{ label: '中項目を選択', value: '' }, ...CATEGORIES],
        value: ''
    });

    const minorCategoryDropdown = new Dropdown({
        items: [{ label: '小項目を選択', value: '' }, ...CATEGORIES],
        value: ''
    });

    const aggregateButton = new Button({
        text: '集計',
        type: 'button'
    });

    // レコード取得関数
    async function fetchAllRecords(appId, fields) {
        const allRecords = [];
        let offset = 0;
        const limit = 500;

        while (true) {
            try {
                const response = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
                    app: appId,
                    fields: fields,
                    query: `limit ${limit} offset ${offset}`
                });
                allRecords.push(...response.records);
                if (response.records.length < limit) break;
                offset += limit;
            } catch (error) {
                console.error('Error fetching records:', error);
                alert('レコードの取得に失敗しました');
                break;
            }
        }

        return allRecords;
    }

    // 集計関数
    function calculateMetrics(records, categories) {
        const metrics = {};

        records.forEach(record => {
            const keys = categories.map(category => record[category]?.value || '未設定');
            const key = keys.join('_');

            if (!metrics[key]) {
                metrics[key] = {
                    mainCategory: keys[0] || '',
                    subCategory: keys[1] || '',
                    minorCategory: keys[2] || '',
                    applications: 0,
                    interview1: 0,
                    interview2: 0,
                    finalInterview: 0,
                    offerMeeting: 0,
                    offer: 0,
                    offerAccepted: 0,
                    hired: 0
                };
            }

            // 数値の集計
            metrics[key].applications += Number(record[FIELDS.applications]?.value || 0);
            metrics[key].interview1 += Number(record[FIELDS.interview1]?.value || 0);
            metrics[key].interview2 += Number(record[FIELDS.interview2]?.value || 0);
            metrics[key].finalInterview += Number(record[FIELDS.finalInterview]?.value || 0);
            metrics[key].offerMeeting += Number(record[FIELDS.offerMeeting]?.value || 0);
            metrics[key].offer += Number(record[FIELDS.offer]?.value || 0);
            metrics[key].offerAccepted += Number(record[FIELDS.offerAccepted]?.value || 0);
            metrics[key].hired += Number(record[FIELDS.hired]?.value || 0);
        });

        return metrics;
    }

    // 比率計算関数
    function calculateRate(numerator, denominator) {
        if (!denominator) return 0;
        return (numerator / denominator * 100).toFixed(1);
    }

    // テーブル描画関数
    function renderTable(metrics) {
        const table = document.getElementById('result-table');
        const thead = table.querySelector('thead');
        const tbody = table.querySelector('tbody');

        // ヘッダーを動的に更新
        thead.innerHTML = `
            <tr>
                <th>大項目</th>
                ${subCategoryDropdown.value ? '<th>中項目</th>' : ''}
                ${minorCategoryDropdown.value ? '<th>小項目</th>' : ''}
                <th>応募数</th>
                <th>1次面接数</th>
                <th>1次面接率</th>
                <th>2次面接数</th>
                <th>2次面接率</th>
                <th>最終面接数</th>
                <th>最終面接率</th>
                <th>オファー面談数</th>
                <th>オファー面談率</th>
                <th>内定数</th>
                <th>内定率</th>
                <th>内定受諾数</th>
                <th>内定受託率</th>
                <th>採用数</th>
                <th>採用率</th>
                <th>詳細</th>
            </tr>
        `;

        // データ行を動的に作成
        tbody.innerHTML = '';
        Object.values(metrics).forEach(data => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${data.mainCategory}</td>
                ${subCategoryDropdown.value ? `<td>${data.subCategory}</td>` : ''}
                ${minorCategoryDropdown.value ? `<td>${data.minorCategory}</td>` : ''}
                <td>${data.applications}</td>
                <td>${data.interview1}</td>
                <td class="rate-cell">${calculateRate(data.interview1, data.applications)}%</td>
                <td>${data.interview2}</td>
                <td class="rate-cell">${calculateRate(data.interview2, data.interview1)}%</td>
                <td>${data.finalInterview}</td>
                <td class="rate-cell">${calculateRate(data.finalInterview, data.interview2)}%</td>
                <td>${data.offerMeeting}</td>
                <td class="rate-cell">${calculateRate(data.offerMeeting, data.finalInterview)}%</td>
                <td>${data.offer}</td>
                <td class="rate-cell">${calculateRate(data.offer, data.offerMeeting)}%</td>
                <td>${data.offerAccepted}</td>
                <td class="rate-cell">${calculateRate(data.offerAccepted, data.offer)}%</td>
                <td>${data.hired}</td>
                <td class="rate-cell">${calculateRate(data.hired, data.offerAccepted)}%</td>
                <td><a href="${getListViewUrl(data)}" target="_blank">詳細</a></td>
            `;
            tbody.appendChild(row);
        });
    }

    // 一覧表示URL生成関数
    function getListViewUrl(data) {
        const conditions = [];
        const categoryFields = [
            mainCategoryDropdown.value,
            subCategoryDropdown.value,
            minorCategoryDropdown.value
        ];

        [data.mainCategory, data.subCategory, data.minorCategory].forEach((value, index) => {
            if (categoryFields[index] && value !== '未設定') {
                conditions.push(`${categoryFields[index]} in ("${value}")`);
            }
        });

        const query = encodeURIComponent(conditions.join(' and '));
        return `${location.origin}/k/${kintone.app.getId()}/?query=${query}`;
    }

    // メイン処理
    async function aggregate() {
        const mainCategory = mainCategoryDropdown.value;
        if (!mainCategory) {
            alert('大項目を選択してください');
            return;
        }

        const categories = [
            mainCategory,
            subCategoryDropdown.value,
            minorCategoryDropdown.value
        ].filter(Boolean);

        const fields = [
            ...categories,
            ...Object.values(FIELDS).filter(field => !categories.includes(field))
        ];

        const records = await fetchAllRecords(kintone.app.getId(), fields);
        const metrics = calculateMetrics(records, categories);
        renderTable(metrics);
    }

    // イベントリスナーの設定
    document.addEventListener('DOMContentLoaded', () => {
        const controls = document.getElementById('controls');
        controls.appendChild(mainCategoryDropdown);
        controls.appendChild(subCategoryDropdown);
        controls.appendChild(minorCategoryDropdown);
        controls.appendChild(aggregateButton);

        aggregateButton.addEventListener('click', aggregate);
    });

    // kintoneイベントの設定
    kintone.events.on('app.record.index.show', aggregate);
    
})();
