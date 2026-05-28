(function() {
    'use strict';

    // フィールドコードの変数を定義
    var USER_FIELD_CODE = 'f13314169'; // 営業担当のフィールドコード

    // 実行対象のURLの一部
    var targetUrl = 'https://jobcrea.cybozu.com/k/123/';
    var viewParam = '13314239';
    var additionalHashParams = '#sort_0=f13314160&order_0=desc&size=20';

    // URLが一致しない場合は処理を中断
    if (window.location.href.indexOf(targetUrl) === -1) {
        return;
    }

    // kintoneのユーザー情報を取得する関数
    function fetchUsers() {
        return kintone.api(kintone.api.url('/v1/users', true), 'GET', {}).then(function(response) {
            return response.users.filter(function(user) {
                return user.name !== 'Administrator';
            });
        }).catch(function(error) {
            console.error('ユーザー情報の取得に失敗しました:', error);
        });
    }

    // 現在のクエリからユーザーIDを取得
    function getCurrentUserFromQuery() {
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q') || params.get('query');
        if (query) {
            var match = query.match(new RegExp(USER_FIELD_CODE + '\\s+in\\s+\\(([^)]+)\\)'));
            if (match) {
                // カンマ区切りの値から最初のユーザーIDを取得（" USER"以外）
                var values = match[1].split(',').map(function(v) {
                    return v.trim().replace(/"/g, '').trim();
                }).filter(function(v) {
                    return v !== '' && v !== 'USER' && v.trim() !== 'USER';
                });
                return values.length > 0 ? values[0] : null;
            }
        }
        return null;
    }

    kintone.events.on('app.record.index.show', function(event) {
        // 既に作成済みの場合は何もしない
        if (document.getElementById('searchContainer') !== null) {
            return;
        }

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
            var dropdownItems = userDropdown.items;
            users.forEach(function(user) {
                dropdownItems.push({ label: user.name, value: String(user.id) });
            });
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
            var selectedUser = userDropdown.value;

            if (selectedUser && selectedUser !== 'all' && selectedUser !== '') {
                // ユーザーで絞り込み
                var query = USER_FIELD_CODE + ' in (" USER", "' + selectedUser + '")';
                var newUrl = targetUrl + '?view=' + viewParam + '&q=' + encodeURIComponent(query) + additionalHashParams;
                window.location.href = newUrl;
            } else if (selectedUser === 'all') {
                // 「すべて」が選択された場合、絞り込みなし
                window.location.href = targetUrl + '?view=' + viewParam + additionalHashParams;
            } else {
                alert('ユーザーを選択してください。');
            }
        });

        // ドロップダウンとボタンをコンテナに追加
        container.appendChild(userDropdown);
        container.appendChild(searchButton);

        headerMenuSpace.appendChild(container);
    });
})();
