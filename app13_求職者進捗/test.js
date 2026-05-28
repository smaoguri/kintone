(function() {
    'use strict';

    // モバイル一覧画面の表示イベント
    kintone.events.on('mobile.app.record.index.show', function(event) {
        
        // ヘッダー要素を取得（既存のカード表示があれば削除）
        const existingCards = document.getElementById('custom-card-container');
        if (existingCards) {
            existingCards.remove();
        }

        // カードコンテナを作成
        const cardContainer = document.createElement('div');
        cardContainer.id = 'custom-card-container';
        cardContainer.style.cssText = `
            padding: 10px;
            background-color: #f5f5f5;
            max-height: 400px;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
        `;

        // カードラッパー（縦並び用）
        const cardWrapper = document.createElement('div');
        cardWrapper.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;

        // 現在のページのレコードを取得
        const records = event.records;
        const appId = kintone.mobile.app.getId();
        
        // 各レコードをカード形式で表示
        records.forEach(function(record) {
            const recordId = record.$id.value;
            
            // カードをリンク要素として作成
            const cardLink = document.createElement('a');
            cardLink.href = `/k/m/${appId}/show?record=${recordId}`;
            cardLink.style.cssText = `
                text-decoration: none;
                color: inherit;
                display: block;
            `;

            const card = document.createElement('div');
            card.style.cssText = `
                background: white;
                border-radius: 8px;
                padding: 12px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                border: 1px solid #e0e0e0;
                transition: all 0.2s ease;
                cursor: pointer;
                display: flex;
                flex-direction: column;
            `;

            // ホバー/タッチ時のエフェクト
            card.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.98)';
                this.style.boxShadow = '0 1px 3px rgba(0,0,0,0.15)';
            });
            
            card.addEventListener('touchend', function() {
                this.style.transform = 'scale(1)';
                this.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
            });

            // 上部情報エリア（IDと登録日を横並び）
            const topInfoArea = document.createElement('div');
            topInfoArea.style.cssText = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
                padding-bottom: 8px;
                border-bottom: 1px solid #f0f0f0;
            `;

            // ID（リンクアイコン付き）
            const idElement = document.createElement('div');
            idElement.style.cssText = `
                font-size: 12px;
                color: #666;
                display: flex;
                align-items: center;
                gap: 4px;
            `;
            
            // リンクアイコンを追加
            const linkIcon = document.createElement('span');
            linkIcon.innerHTML = '🔗';
            linkIcon.style.cssText = `
                font-size: 10px;
                opacity: 0.6;
            `;
            
            idElement.innerHTML = `ID: ${recordId}`;
            idElement.appendChild(linkIcon);

            // 登録日
            const dateElement = document.createElement('div');
            dateElement.style.cssText = `
                font-size: 12px;
                color: #999;
            `;
            // フィールドコードに応じて変更してください
            const dateValue = record.登録日 ? record.登録日.value : '-';
            dateElement.textContent = dateValue;

            topInfoArea.appendChild(idElement);
            topInfoArea.appendChild(dateElement);

            // 氏名
            const nameElement = document.createElement('div');
            nameElement.style.cssText = `
                font-size: 16px;
                font-weight: bold;
                color: #333;
                margin-bottom: 8px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            `;
            // フィールドコードに応じて変更してください
            nameElement.textContent = record.氏名 ? record.氏名.value : '-';

            // 詳細を見るボタン風の表示
            const viewDetailElement = document.createElement('div');
            viewDetailElement.style.cssText = `
                font-size: 11px;
                color: #4b9ce2;
                text-align: right;
            `;
            viewDetailElement.textContent = 'タップして詳細を見る ›';

            // カードに要素を追加
            card.appendChild(topInfoArea);
            card.appendChild(nameElement);
            card.appendChild(viewDetailElement);
            
            cardLink.appendChild(card);
            cardWrapper.appendChild(cardLink);
        });

        // 現在のページ情報を表示
        const pageInfo = document.createElement('div');
        pageInfo.style.cssText = `
            padding: 8px 10px;
            font-size: 12px;
            color: #666;
            background-color: #fff;
            margin-bottom: 10px;
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 10;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        `;
        
        // URLからoffsetパラメータを取得
        const urlParams = new URLSearchParams(window.location.search);
        const offset = urlParams.get('offset') || '0';
        const limit = urlParams.get('limit') || '20';
        const currentPage = Math.floor(parseInt(offset) / parseInt(limit)) + 1;
        
        const pageText = document.createElement('span');
        pageText.textContent = `表示中: ${parseInt(offset) + 1}件目から（${records.length}件表示）`;
        
        // ページ番号表示
        const pageNumber = document.createElement('span');
        pageNumber.style.cssText = `
            background-color: #4b9ce2;
            color: white;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 11px;
        `;
        pageNumber.textContent = `ページ ${currentPage}`;
        
        pageInfo.appendChild(pageText);
        pageInfo.appendChild(pageNumber);

        cardContainer.appendChild(pageInfo);
        cardContainer.appendChild(cardWrapper);

        // ヘッダー領域に挿入
        const headerSpace = kintone.mobile.app.getHeaderSpaceElement();
        if (headerSpace) {
            headerSpace.appendChild(cardContainer);
        }

        return event;
    });

})();
