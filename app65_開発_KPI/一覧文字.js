(function() {
    "use strict";
    
    // 祝日データをキャッシュする
    let holidayCache = new Map();
    
    // ローカルタイムで日付を 'YYYY-MM-DD' 形式にフォーマットする関数
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // 月は0ベースなので+1
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // 祝日を取得して判定する関数
    async function fetchHolidays(year) {
        if (holidayCache.has(year)) {
            return holidayCache.get(year);
        }

        try {
            const response = await fetch(`https://holidays-jp.github.io/api/v1/${year}/date.json`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const holidays = await response.json();
            holidayCache.set(year, holidays);
            return holidays;
        } catch (error) {
            console.error('祝日の取得に失敗しました:', error);
            return {};
        }
    }
    
    // 月全体の営業日数を計算（祝日考慮、土曜の祝日を無視）
    async function getBusinessDaysInMonth(year, month) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const holidays = await fetchHolidays(year);
        let count = 0;
        const currentDate = new Date(firstDay);
        
        while (currentDate <= lastDay) {
            const dayOfWeek = currentDate.getDay();
            const dateString = formatDate(currentDate);
            
            // 平日で、かつ祝日でない日をカウント
            // 土曜の祝日は無視し、他の祝日はカウントから除外
            if (dayOfWeek !== 0 && dayOfWeek !== 6) { // 平日のみ
                if (!(dayOfWeek === 6 && holidays[dateString]) && !holidays[dateString]) {
                    count++;
                }
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return count;
    }
    
    // 残りの日数を計算（土日含む）
    function getRemainingDays(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        const diffTime = end - start;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // 今日を含む
        return diffDays;
    }
    
    kintone.events.on('app.record.index.show', async function(event) {
        // 日付の取得と計算
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        
        var year = today.getFullYear();
        var month = today.getMonth();
        var lastDay = new Date(year, month + 1, 0);
        lastDay.setHours(23, 59, 59, 999);
        
        try {
            // 月の総営業日数を計算（祝日考慮）
            var totalBusinessDays = await getBusinessDaysInMonth(year, month);
            
            // 残りの日数を計算（土日含む）
            var remainingDays = getRemainingDays(today, lastDay);
            
            var headerSpace = kintone.app.getHeaderSpaceElement();
            if (headerSpace) {
                // 既存の内容をクリア
                headerSpace.innerHTML = '';
                
                // 表示要素を作成
                var infoElement = document.createElement('div');
                infoElement.innerHTML = (month + 1) + '月残り' + remainingDays + '日です。' + 
                                      '（今月の法人営業日数は' + totalBusinessDays + '日です。）';
                infoElement.style.color = '#000000';
                infoElement.style.fontSize = '24px';
                infoElement.style.fontWeight = 'bold';
                infoElement.style.padding = '10px';
                
                // ヘッダースペースに追加
                headerSpace.appendChild(infoElement);
            }
        } catch (error) {
            console.error('営業日数の計算に失敗しました:', error);
        }
    });
})();
