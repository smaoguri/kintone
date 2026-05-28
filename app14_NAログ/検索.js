(function() {
    'use strict';

    // フィールドコードの変数を定義
    var YEAR_FIELD_CODE = '年';
    var MONTH_FIELD_CODE = '月';
    var USER_FIELD_CODE = 'f8402991'; // 営業担当のフィールドコード

    // 実行対象のURLの一部
    var targetUrl = 'https://jobcrea.cybozu.com/k/14/';
    var additionalHashParams = '#sort_0=f8404809&order_0=asc&size=20';

    // URLが一致しない場合は処理を中断
    if (window.location.href.indexOf(targetUrl) === -1) {
        return;
    }

    // kintoneのユーザー情報を取得する関数（ユーザーID（自動採番）を使用）
    function fetchUsers() {
        return kintone.api(kintone.api.url('/v1/users', true), 'GET', {}).then(function(response) {
            // "Administrator" を除外したユーザーを返す
            return response.users.filter(function(user) {
                return user.name !== 'Administrator';
            });
        }).catch(function(error) {
            console.error('ユーザー情報の取得に失敗しました:', error);
        });
    }

    function getCurrentUserFromQuery() {
        const params = new URLSearchParams(window.location.search);
        const query = params.get('query');
        if (query) {
            const match = query.match(new RegExp(USER_FIELD_CODE + '\\s+in\\s+\\("([^"]+)"\\)'));
            return match ? match[1] : null;
        }
        return null;
    }

    kintone.events.on('app.record.index.show', function(event) {
        // 既に作成済みの場合は何もしない
        if (document.getElementById('searchContainer') !== null) {
            return;
        }

        // kintone-app-headermenu-space要素を取得
        var headerMenuSpace = document.querySelector('.kintone-app-headermenu-space');
        if (!headerMenuSpace) {
            console.error('ヘッダーメニューのスペースが見つかりませんでした。');
            return;
        }

        // コンテナを作成してスタイルを設定
        var container = document.createElement('div');
        container.id = 'searchContainer';
        container.style.display = 'flex';
        container.style.alignItems = 'flex-end';
        container.style.marginBottom = '10px';

        // 年の入力フィールドを作成
        var yearInput = new Kuc.Text({
            id: 'yearInput',
            placeholder: '例: 2024'
        });
        yearInput.style.marginRight = '10px';

        // 月の入力フィールドを作成
        var monthInput = new Kuc.Text({
            id: 'monthInput',
            placeholder: '例: 9'
        });
        monthInput.style.marginRight = '10px';

        // ユーザー選択ドロップダウンリストを作成
        var userDropdown = new Kuc.Dropdown({
            items: [
                { label: '-', value: '' },
                { label: 'すべて', value: 'all' }
            ],
            id: 'userDropdown'
        });
        userDropdown.style.marginRight = '10px';

        // 現在のクエリからユーザーIDを取得
        var currentUserId = getCurrentUserFromQuery();

        // ユーザー情報を取得してドロップダウンに追加
        fetchUsers().then(function(users) {
            // 現在のアイテムにユーザーを追加する
            var dropdownItems = userDropdown.items;
            users.forEach(function(user) {
                dropdownItems.push({ label: user.name, value: user.id });  // クエリにはユーザーID (user.id) を使用
            });
            // ドロップダウンに新しいアイテムリストを設定
            userDropdown.items = dropdownItems;

            // 現在のクエリパラメータから選択値を設定
            if (currentUserId) {
                userDropdown.value = currentUserId;
            }
        });

        // 検索ボタンを作成
        var searchButton = new Kuc.Button({
            text: '検索',
            type: 'submit',
            id: 'searchButton'
        });

        searchButton.addEventListener('click', function() {
            var yearValue = yearInput.value;
            var monthValue = monthInput.value;
            var selectedUser = userDropdown.value;

            var query = [];

            if (yearValue) {
                query.push('f8405316' + ' = "' + yearValue + '"');
            }

            if (monthValue) {
                query.push('f8405317' + ' = "' + monthValue + '"');
            }

            if (selectedUser && selectedUser !== 'all' && selectedUser !== '') {
                query.push(USER_FIELD_CODE + ' in ("' + selectedUser + '")'); // クエリにユーザーIDを含める
            }

            var finalQuery = query.join(' and ');

            if (finalQuery) {
                var newUrl = targetUrl + '?view=8405099&q=f8404809%20>%3D%20FROM_TODAY(-5%2C%20DAYS)%20and%20f8405408%20not%20in%20("8405406")%20and%20' + encodeURIComponent(finalQuery) + additionalHashParams;
                window.location.href = newUrl;
            } else if (selectedUser === 'all') {
                // 「すべて」が選択された場合、targetUrlそのままで検索
                window.location.href = targetUrl + '?view=8405099&q=f8404809%20>%3D%20FROM_TODAY(-5%2C%20DAYS)%20and%20f8405408%20not%20in%20("8405406")%20' + additionalHashParams;
            } else {
                // 検索条件が指定されていない場合、アラートを表示
                alert('検索条件を1つ以上入力してください。');
            }
        });

        // フィールドとボタンをコンテナに追加
        container.appendChild(yearInput);
        container.appendChild(monthInput);
        container.appendChild(userDropdown);
        container.appendChild(searchButton);

        // コンテナを指定したヘッダーメニューのスペースに追加
        headerMenuSpace.appendChild(container);
    });
})();
