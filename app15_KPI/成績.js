(function() {
    'use strict';

    const EXCLUDED_VIEW_ID = '8404795';
    const EXCLUDED_URL = 'https://jobcrea.cybozu.com/k/15/';  // 除外するURL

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

    function getCurrentQuery() {
        const params = new URLSearchParams(window.location.search);
        return params.get('q') || '';
    }

    function getCurrentViewId() {
        const params = new URLSearchParams(window.location.search);
        return params.get('view') || '';
    }

    function updateQuery(newQuery) {
        const currentUrl = new URL(window.location.href);
        if (newQuery) {
            currentUrl.searchParams.set('q', newQuery);
        } else {
            currentUrl.searchParams.delete('q');
        }
        // クエリを更新したURLにページ遷移
        location.href = currentUrl.toString();
    }

    function resetToViewUrl() {
        const currentUrl = new URL(window.location.href);
        const viewId = currentUrl.searchParams.get('view');
        const newUrl = `${currentUrl.origin}${currentUrl.pathname}?view=${viewId}`;
        // 初期状態のURLにページ遷移
        location.href = newUrl;
    }

    function parseQuery(query) {
        const userFilterPattern = /f8403010 in \(" USER", "(\d+)"\)/;
        const userMatch = query.match(userFilterPattern);
        const userId = userMatch ? userMatch[1] : null;
        const otherConditions = query.replace(userFilterPattern, '').trim();
        return { userId, otherConditions };
    }

    function buildQuery(userId, otherConditions) {
        let newQuery = '';
        if (userId) {
            newQuery = `f8403010 in (" USER", "${userId}")`;
        }
        if (otherConditions) {
            if (newQuery) {
                newQuery = `(${newQuery}) and (${otherConditions})`;
            } else {
                newQuery = otherConditions;
            }
        }
        return newQuery;
    }

    function getCurrentUserFromQuery(query) {
        const { userId } = parseQuery(query);
        return userId;
    }

    kintone.events.on('app.record.index.show', function(event) {
        // 除外するURLまたはビューIDの場合は処理を行わない
        if (window.location.href.startsWith(EXCLUDED_URL) || getCurrentViewId() === EXCLUDED_VIEW_ID) {
            return;
        }

        if (document.getElementById('userDropdown') !== null) {
            return;
        }

        var headerMenuSpace = document.querySelector('.kintone-app-headermenu-space');
        if (!headerMenuSpace) {
            console.error('ヘッダーメニューのスペースが見つかりませんでした。');
            return;
        }

        var container = document.createElement('div');
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.marginBottom = '10px';

        var userDropdown = document.createElement('select');
        userDropdown.id = 'userDropdown';
        userDropdown.style.marginRight = '10px';
        userDropdown.style.padding = '5px 10px';
        userDropdown.style.border = '1px solid #e1e1e1';
        userDropdown.style.borderRadius = '3px';

        var defaultOption = document.createElement('option');
        defaultOption.text = '-';
        defaultOption.value = '';
        userDropdown.appendChild(defaultOption);

        var currentQuery = getCurrentQuery();
        var currentUserId = getCurrentUserFromQuery(currentQuery);

        fetchUsers().then(function(users) {
            users.forEach(function(user) {
                var option = document.createElement('option');
                option.text = user.name;
                option.value = user.id;

                if (option.value === currentUserId) {
                    option.selected = true;
                }

                userDropdown.appendChild(option);
            });

            var allOption = document.createElement('option');
            allOption.text = 'すべて';
            allOption.value = 'all';
            userDropdown.appendChild(allOption);

            if (!currentUserId) {
                defaultOption.selected = true;
            }
        });

        userDropdown.addEventListener('change', function() {
            var selectedUser = userDropdown.value;
            var currentQuery = getCurrentQuery();
            var { otherConditions } = parseQuery(currentQuery);

            if (selectedUser && selectedUser !== 'all' && selectedUser !== '') {
                var newQuery = buildQuery(selectedUser, otherConditions);
                updateQuery(newQuery); // クエリを更新してページ遷移
            } else if (selectedUser === 'all') {
                updateQuery(otherConditions); // 他の条件だけでページ遷移
            } else if (selectedUser === '') {
                resetToViewUrl(); // 初期状態のビューURLに戻る
            }
        });

        var userLabel = document.createElement('span');
        userLabel.textContent = '営業担当';
        userLabel.style.marginRight = '10px';

        container.appendChild(userLabel);
        container.appendChild(userDropdown);

        headerMenuSpace.appendChild(container);
    });
})();
