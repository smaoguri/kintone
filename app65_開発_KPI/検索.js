(function() {
    'use strict';
    // フィールドコードの変数を定義
    var YEAR_FIELD_CODE = '年';
    var MONTH_FIELD_CODE = '月';
    var USER_FIELD_CODE = '担当者';

    // kintoneのユーザー情報を取得する関数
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

    // 現在のクエリからユーザーコードを取得する関数
    function getCurrentUserFromQuery() {
        const params = new URLSearchParams(window.location.search);
        const query = params.get('query');
        if (query) {
            const match = query.match(new RegExp(USER_FIELD_CODE + '\\s+in\\s+\\("([^"]+)"\\)'));
            return match ? match[1] : null;
        }
        return null;
    }

    // 現在のURLからViewIDを取得する関数
    function getCurrentViewId() {
        var url = window.location.href;
        var match = url.match(/view=(\d+)/);
        return match ? match[1] : null;
    }

    // 検索条件をクリアする関数
    function clearSearch(yearInput, monthInput, userDropdown) {
        yearInput.value = '';
        monthInput.value = '';
        userDropdown.value = '';

        // 現在のViewIDを取得
        var currentViewId = getCurrentViewId();
        if (!currentViewId) {
            console.error('ViewIDが取得できませんでした。');
            return;
        }

        // クエリを除外したURLに遷移
        var appId = kintone.app.getId();
        window.location.href = 'https://jobcrea.cybozu.com/k/' + appId + '/?view=' + currentViewId;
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
            placeholder: '例）2024'
        });
        yearInput.style.marginRight = '10px';

        // 月の入力フィールドを作成
        var monthInput = new Kuc.Text({
            id: 'monthInput',
            placeholder: '例）11'
        });
        monthInput.style.marginRight = '10px';

        // ユーザー選択ドロップダウンリストを作成
        var userDropdown = new Kuc.Dropdown({
            items: [
                { label: '担当者を選択', value: '' },
                { label: 'すべて', value: 'all' }
            ],
            id: 'userDropdown'
        });
        userDropdown.style.marginRight = '10px';

        // 現在のクエリからユーザーコードを取得
        var currentUserCode = getCurrentUserFromQuery();

        // ユーザー情報を取得してドロップダウンに追加
        fetchUsers().then(function(users) {
            var dropdownItems = userDropdown.items;
            users.forEach(function(user) {
                dropdownItems.push({ label: user.name, value: user.code });
            });
            userDropdown.items = dropdownItems;

            if (currentUserCode) {
                userDropdown.value = currentUserCode;
            }
        });

        // 検索ボタンを作成
        var searchButton = new Kuc.Button({
            text: '検索',
            type: 'submit',
            id: 'searchButton'
        });
        searchButton.style.marginRight = '10px';

        // クリアボタンを作成
        var clearButton = new Kuc.Button({
            text: 'クリア',
            type: 'normal',
            id: 'clearButton'
        });

        searchButton.addEventListener('click', function() {
            var yearValue = yearInput.value;
            var monthValue = monthInput.value;
            var selectedUser = userDropdown.value;

            // 少なくとも1つの検索条件が入力されているかチェック
            if (!yearValue && !monthValue && (!selectedUser || selectedUser === '')) {
                alert('年、月、担当者のいずれか1つ以上を入力してください。');
                return;
            }

            // 現在のURLからViewIDを取得
            var currentViewId = getCurrentViewId();
            if (!currentViewId) {
                console.error('ViewIDが取得できませんでした。');
                return;
            }

            // クエリパーツを配列で準備
            var queryParts = [];

            // 各条件が入力されている場合のみクエリに追加
            if (yearValue) {
                queryParts.push(YEAR_FIELD_CODE + ' = "' + yearValue + '"');
            }
            if (monthValue) {
                queryParts.push(MONTH_FIELD_CODE + ' = "' + monthValue + '"');
            }
            if (selectedUser && selectedUser !== 'all' && selectedUser !== '') {
                queryParts.push(USER_FIELD_CODE + ' in ("' + selectedUser + '")');
            }

            // クエリパーツが存在する場合はANDで結合
            var query = queryParts.length > 0 ? queryParts.join(' and ') : '';
            
            // 現在のアプリケーションIDを取得
            var appId = kintone.app.getId();
            
            // クエリパラメータを構築
            var queryParam = query ? '&query=' + encodeURIComponent(query) : '';
            
            // 指定されたURL + クエリで検索
            window.location.href = 'https://jobcrea.cybozu.com/k/' + appId + 
                                 '/?view=' + currentViewId + 
                                 queryParam;
        });

        // クリアボタンのクリックイベントを追加
        clearButton.addEventListener('click', function() {
            clearSearch(yearInput, monthInput, userDropdown);
        });

        // フィールドとボタンをコンテナに追加
        container.appendChild(yearInput);
        container.appendChild(monthInput);
        container.appendChild(userDropdown);
        container.appendChild(searchButton);
        container.appendChild(clearButton);

        // コンテナを指定したヘッダーメニューのスペースに追加
        headerMenuSpace.appendChild(container);
    });
})();