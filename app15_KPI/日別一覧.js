(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        // ▼▼▼ 追加部分：ページの読み込み完了時にヘッダーのテキストを書き換える処理 ▼▼▼
        const thElements = document.querySelectorAll('th');
        thElements.forEach(header => {
            if (header.textContent.trim() === '法人架電数合計') {
                header.textContent = '架電数合計';
            }
        });
        // ▲▲▲ 追加部分ここまで ▲▲▲


        const KPI_APP_ID = 15;
        const NIPPOU_APP_ID = 11;

        const KPI_FIELDS = {
            year: '年',
            month: '月',
            updateCode: '更新用コード',
            user: '担当者',
            houjinTotal: '法人架電数合計', // データ取得のため、ここは元のままにする
            assignTotal: '割当数合計',
            tsudenTotal: '通電数合計',
            meetingTotal: '面談数合計',
            proposalTotal: '本提案数合計',
            setupTotal: '設定数合計',
            executionTotal: '実施数合計',
            contractTotal: '成約数合計',
            houjinTarget: '法人架電数目標',
            assignTarget: '割当数目標',
            tsudenTarget: '通電数目標',
            meetingTarget: '面談数目標',
            proposalTarget: '本提案数目標',
            setupTarget: '設定数目標',
            executionTarget: '実施数目標',
            contractTarget: '成約数目標'
        };

        const NIPPOU_FIELDS = {
            user: 'ユーザー',
            houjinTotal: '法人架電件数', // データ取得のため、ここは元のままにする
            assignTotal: '割当数合計',
            tsudenTotal: '通電数合計',
            meetingTotal: '面談数合計',
            proposalTotal: '本提案数合計',
            setupTotal: '設定数合計',
            executionTotal: '実施数合計',
            contractTotal: '成約数合計',
            updateCode: '更新用コード',
            date: '日付'
        };
        
        const today = new Date();
        today.setDate(today.getDate() - 1); // 1日前に設定
        const todayStr = today.toISOString().split('T')[0];


        document.getElementById('start-date').value = todayStr;
        document.getElementById('end-date').value = todayStr;
        document.getElementById('filter-btn').addEventListener('click', fetchKpiData);

        function getBusinessDaysInMonth(year, month) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);
            let businessDays = 0;
            
            for (let date = startDate; date <= endDate; date.setDate(date.getDate() + 1)) {
                const day = date.getDay();
                if (day !== 0 && day !== 6) {
                    businessDays++;
                }
            }
            
            return businessDays;
        }

        function isBusinessDay(date) {
            const day = date.getDay();
            return day !== 0 && day !== 6;
        }

        function calculateDifference(totalValue, targetValue, year, month, date) {
            // 数値型に変換
            totalValue = Number(totalValue);
            targetValue = Number(targetValue);

            const currentDate = new Date(year, month - 1, date);
            const businessDaysInMonth = getBusinessDaysInMonth(year, month);

            if (isBusinessDay(currentDate)) {
                const dailyTarget = targetValue / businessDaysInMonth;
                const diff = totalValue - dailyTarget;
                return diff.toFixed(2);
            } else {
                return totalValue.toFixed(2);
            }
        }

        populateUserDropdown().then(() => {
            fetchKpiData();
        });

        async function fetchKpiData() {
            const startDate = document.getElementById('start-date').value;
            const endDate = document.getElementById('end-date').value;
            const selectedUser = document.getElementById('user-select').value;

            try {
                const nippoRecords = await getNippoRecords(startDate, endDate, selectedUser);
                const kpiRecords = await getKpiRecords();
                displayKpiTable(nippoRecords, kpiRecords);
            } catch (error) {
                console.error('データ取得エラー:', error);
            }
        }

        async function getNippoRecords(startDate, endDate, selectedUser) {
            let query = `${NIPPOU_FIELDS.date} >= "${startDate}" and ${NIPPOU_FIELDS.date} <= "${endDate}"`;
            if (selectedUser) {
                query += ` and ${NIPPOU_FIELDS.user} in ("${selectedUser}")`;
            }

            const params = {
                app: NIPPOU_APP_ID,
                query: query,
                fields: Object.values(NIPPOU_FIELDS)
            };

            return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
                .then((resp) => resp.records)
                .catch(() => {
                    throw new Error('日報リファレンスデータの取得に失敗しました。');
                });
        }

        async function getKpiRecords() {
            const params = {
                app: KPI_APP_ID,
                fields: Object.values(KPI_FIELDS)
            };

            return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
                .then((resp) => resp.records)
                .catch(() => {
                    throw new Error('KPIデータの取得に失敗しました。');
                });
        }

        async function populateUserDropdown() {
            try {
                const response = await kintone.api(kintone.api.url('/v1/users.json', true), 'GET', { code: null });
                const users = response.users;
                const userSelect = document.getElementById('user-select');
                const loginUser = kintone.getLoginUser();
                
                if (Array.isArray(users)) {
                    users.forEach(user => {
                        const option = document.createElement('option');
                        option.value = user.code;
                        option.text = user.name;
                        if (user.code === loginUser.code) {
                            option.selected = true;
                        }
                        userSelect.appendChild(option);
                    });
                } else {
                    console.error('ユーザーリストが取得できませんでした。');
                }
            } catch (error) {
                console.error('ユーザーの取得に失敗しました:', error);
            }
        }

        function displayKpiTable(nippoRecords, kpiRecords) {
            const tableBody = document.getElementById('kpi-table-body');
            tableBody.innerHTML = '';

            const style = document.createElement('style');
            style.textContent = `
                .positive-diff { color: blue; }
                .negative-diff { color: red; }
            `;
            document.head.appendChild(style);

            let totals = {
                houjinTotal: 0,
                assignTotal: 0,
                tsudenTotal: 0,
                meetingTotal: 0,
                proposalTotal: 0,
                setupTotal: 0,
                executionTotal: 0,
                contractTotal: 0,
                houjinDiff: 0,
                assignDiff: 0,
                tsudenDiff: 0,
                meetingDiff: 0,
                proposalDiff: 0,
                setupDiff: 0,
                executionDiff: 0,
                contractDiff: 0
            };

            nippoRecords.forEach(nippo => {
                const kpi = kpiRecords.find(kpi => kpi[KPI_FIELDS.updateCode].value === nippo[NIPPOU_FIELDS.updateCode].value);
                if (!kpi) return;

                const nippoDate = new Date(nippo[NIPPOU_FIELDS.date].value);
                const year = kpi[KPI_FIELDS.year].value;
                const month = kpi[KPI_FIELDS.month].value;
                const date = nippoDate.getDate();

                const houjinDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.houjinTotal].value,
                    kpi[KPI_FIELDS.houjinTarget].value,
                    year, month, date
                );
                const assignDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.assignTotal].value,
                    kpi[KPI_FIELDS.assignTarget].value,
                    year, month, date
                );
                const tsudenDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.tsudenTotal].value,
                    kpi[KPI_FIELDS.tsudenTarget].value,
                    year, month, date
                );
                const meetingDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.meetingTotal].value,
                    kpi[KPI_FIELDS.meetingTarget].value,
                    year, month, date
                );
                const proposalDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.proposalTotal].value,
                    kpi[KPI_FIELDS.proposalTarget].value,
                    year, month, date
                );
                const setupDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.setupTotal].value,
                    kpi[KPI_FIELDS.setupTarget].value,
                    year, month, date
                );
                const executionDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.executionTotal].value,
                    kpi[KPI_FIELDS.executionTarget].value,
                    year, month, date
                );
                const contractDiff = calculateDifference(
                    nippo[NIPPOU_FIELDS.contractTotal].value,
                    kpi[KPI_FIELDS.contractTarget].value,
                    year, month, date
                );

                totals.houjinTotal += Number(nippo[NIPPOU_FIELDS.houjinTotal].value);
                totals.assignTotal += Number(nippo[NIPPOU_FIELDS.assignTotal].value);
                totals.tsudenTotal += Number(nippo[NIPPOU_FIELDS.tsudenTotal].value);
                totals.meetingTotal += Number(nippo[NIPPOU_FIELDS.meetingTotal].value);
                totals.proposalTotal += Number(nippo[NIPPOU_FIELDS.proposalTotal].value);
                totals.setupTotal += Number(nippo[NIPPOU_FIELDS.setupTotal].value);
                totals.executionTotal += Number(nippo[NIPPOU_FIELDS.executionTotal].value);
                totals.contractTotal += Number(nippo[NIPPOU_FIELDS.contractTotal].value);

                totals.houjinDiff += Number(houjinDiff);
                totals.assignDiff += Number(assignDiff);
                totals.tsudenDiff += Number(tsudenDiff);
                totals.meetingDiff += Number(meetingDiff);
                totals.proposalDiff += Number(proposalDiff);
                totals.setupDiff += Number(setupDiff);
                totals.executionDiff += Number(executionDiff);
                totals.contractDiff += Number(contractDiff);

                const row = `
                    <tr>
                        <td>${nippo[NIPPOU_FIELDS.date].value}</td>
                        <td>${nippo[NIPPOU_FIELDS.user].value[0].name}</td>
                        <td>${nippo[NIPPOU_FIELDS.houjinTotal].value} ${formatDifference(houjinDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.assignTotal].value} ${formatDifference(assignDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.tsudenTotal].value} ${formatDifference(tsudenDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.meetingTotal].value} ${formatDifference(meetingDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.proposalTotal].value} ${formatDifference(proposalDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.setupTotal].value} ${formatDifference(setupDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.executionTotal].value} ${formatDifference(executionDiff)}</td>
                        <td>${nippo[NIPPOU_FIELDS.contractTotal].value} ${formatDifference(contractDiff)}</td>
                    </tr>
                `;
                tableBody.insertAdjacentHTML('beforeend', row);
            });

            const totalRow = `
                <tr>
                    <td colspan="2">合計</td>
                    <td>${totals.houjinTotal} ${formatDifference(totals.houjinDiff.toFixed(2))}</td>
                    <td>${totals.assignTotal} ${formatDifference(totals.assignDiff.toFixed(2))}</td>
                    <td>${totals.tsudenTotal} ${formatDifference(totals.tsudenDiff.toFixed(2))}</td>
                    <td>${totals.meetingTotal} ${formatDifference(totals.meetingDiff.toFixed(2))}</td>
                    <td>${totals.proposalTotal} ${formatDifference(totals.proposalDiff.toFixed(2))}</td>
                    <td>${totals.setupTotal} ${formatDifference(totals.setupDiff.toFixed(2))}</td>
                    <td>${totals.executionTotal} ${formatDifference(totals.executionDiff.toFixed(2))}</td>
                    <td>${totals.contractTotal} ${formatDifference(totals.contractDiff.toFixed(2))}</td>
                </tr>
            `;
            tableBody.insertAdjacentHTML('afterbegin', totalRow);
        }

        function formatDifference(diff) {
            const numDiff = parseFloat(diff);
            const className = numDiff >= 0 ? 'positive-diff' : 'negative-diff';
            return `<span class="${className}">(${numDiff.toFixed(2)})</span>`;
        }
    });
})();