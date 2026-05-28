(function() {
    'use strict';
    kintone.events.on('app.record.index.show', function(event) {
        const viewId = 5738098; // 一覧のID
        const field1 = '媒体'; // 1つ目のドロップダウンのフィールドコード
        const field2 = 'キャンペーン'; // 2つ目のドロップダウンのフィールドコード

        // 指定の一覧以外このJSを実行しない
        if (event.viewId !== viewId) {
            return;
        }

        // ボタンの増殖防止
        if (document.getElementById('media-select') || document.getElementById('campaign-select')) {
            return;
        }

        // ドロップダウン1（媒体）の生成
        let mediaSelect = document.createElement('select');
        mediaSelect.id = 'media-select';
        kintone.app.getHeaderMenuSpaceElement().appendChild(mediaSelect);

        // 媒体の選択肢を追加
        let mediaOptions = ['---媒体を選択---', 'Yahoo', 'Google'];
        mediaOptions.forEach(option => {
            let o = document.createElement('option');
            o.value = option === '---媒体を選択---' ? '' : option;
            o.innerText = option;
            mediaSelect.appendChild(o);
        });

        // ドロップダウン2（キャンペーン）の生成
        let campaignSelect = document.createElement('select');
        campaignSelect.id = 'campaign-select';
        kintone.app.getHeaderMenuSpaceElement().appendChild(campaignSelect);

        // キャンペーンの選択肢を追加
        let campaignOptions = ['---キャンペーンを選択---', '関東', '関西', '東海', '児発菅'];
        campaignOptions.forEach(option => {
            let o = document.createElement('option');
            o.value = option === '---キャンペーンを選択---' ? '' : option;
            o.innerText = option;
            campaignSelect.appendChild(o);
        });

        // ドロップダウン変更時の処理
        const filterRecords = () => {
            let mediaValue = mediaSelect.value;
            let campaignValue = campaignSelect.value;
            let query = [];

            if (mediaValue) {
                query.push(`${field1} = "${mediaValue}"`);
            }
            if (campaignValue) {
                query.push(`${field2} = "${campaignValue}"`);
            }

            if (query.length > 0) {
                query = query.join(' and ');
                kintone.app.getHeaderMenuSpaceElement().insertAdjacentHTML('beforeend', `<p>Query: ${query}</p>`);
                location.href = location.origin + location.pathname + `?view=${viewId}&query=` + encodeURIComponent(query);
            } else {
                location.href = location.origin + location.pathname + `?view=${viewId}`;
            }
        };

        mediaSelect.onchange = filterRecords;
        campaignSelect.onchange = filterRecords;
    });
})();
