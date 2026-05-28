(function() {
    "use strict";
    
    // 祝日データをキャッシュする
    const holidayCache = new Map();
    
    // ローカルタイムで日付を 'YYYY-MM-DD' 形式にフォーマットする関数
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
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
    
    // 月全体の営業日数を計算（祝日考慮）
    async function getBusinessDaysInMonth(year, month) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const holidays = await fetchHolidays(year);
        
        let count = 0;
        const currentDate = new Date(firstDay);
        
        while (currentDate <= lastDay) {
            const dayOfWeek = currentDate.getDay();
            const dateString = formatDate(currentDate);
            
            // 平日（月〜金）で、かつ祝日でない日をカウント
            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidays[dateString]) {
                count++;
            }
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        return count;
    }
    
    // 残りの日数を計算（今日を含める、土日含む）
    function getRemainingDays(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        // 今日から月末までの日数を計算
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        
        // 今日が月末を過ぎている場合は0を返す
        if (start > end) {
            return 0;
        }
        
        const diffTime = end - start;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    }
    
    // 月の総日数を取得
    function getTotalDaysInMonth(year, month) {
        return new Date(year, month + 1, 0).getDate();
    }
    
    // 残り日数に応じた色を取得
    function getDaysColor(remainingDays, totalDays) {
        const ratio = remainingDays / totalDays;
        
        if (ratio > 2/3) {
            return '#0066CC'; // 青（残り日数が2/3以上）
        } else if (ratio > 1/3) {
            return '#FF8C00'; // オレンジ（残り日数が1/3〜2/3）
        } else {
            return '#FF0000'; // 赤（残り日数が1/3以下）
        }
    }
    
    // ヘッダー要素を作成する関数
    function createHeaderElement(month, remainingDays, totalBusinessDays, totalDays) {
        const container = document.createElement('div');
        
        // コンテナのスタイル
        const containerStyles = {
            fontSize: '24px',
            fontWeight: 'bold',
            padding: '10px',
            display: 'inline-block'
        };
        Object.assign(container.style, containerStyles);
        
        // 月の部分
        const monthText = document.createElement('span');
        monthText.textContent = `${month}月残り`;
        monthText.style.color = '#000000';
        
        // 日数の部分（色付き）
        const daysText = document.createElement('span');
        daysText.textContent = `${remainingDays}日`;
        daysText.style.color = getDaysColor(remainingDays, totalDays);
        
        // 残りの部分
        const suffixText = document.createElement('span');
        suffixText.textContent = `です。（今月の営業日数は${totalBusinessDays}日です。）`;
        suffixText.style.color = '#000000';
        
        // 要素を組み立て
        container.appendChild(monthText);
        container.appendChild(daysText);
        container.appendChild(suffixText);
        
        return container;
    }
    
    // メイン処理
    kintone.events.on('app.record.index.show', async function(event) {
        const headerSpace = kintone.app.getHeaderSpaceElement();
        
        if (!headerSpace) {
            console.error('ヘッダースペースが見つかりません');
            return event;
        }
        
        // 日付の取得と計算
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const lastDay = new Date(year, month + 1, 0);
        
        try {
            // 月の総営業日数を計算（祝日考慮）
            const totalBusinessDays = await getBusinessDaysInMonth(year, month);
            
            // 残りの日数を計算（今日を含める、土日含む）
            const remainingDays = getRemainingDays(today, lastDay);
            
            // 月の総日数を取得（色の判定用）
            const totalDays = getTotalDaysInMonth(year, month);
            
            // 既存の内容をクリア
            headerSpace.innerHTML = '';
            
            // 表示要素を作成して追加
            const infoElement = createHeaderElement(month + 1, remainingDays, totalBusinessDays, totalDays);
            headerSpace.appendChild(infoElement);
            
        } catch (error) {
            console.error('営業日数の計算に失敗しました:', error);
            
            // エラー時の表示
            headerSpace.innerHTML = '<div style="color: red; padding: 10px;">日数の計算でエラーが発生しました</div>';
        }
        
        return event;
    });
})();
