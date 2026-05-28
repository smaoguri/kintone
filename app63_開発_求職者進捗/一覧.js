(function () {
  'use strict';

  /**********************************/
  // 共通検索UI（各ビュー向け）の処理
  /**********************************/
  kintone.events.on('app.record.index.show', function (event) {
    // 既に生成済みの場合は何もしない
    if (document.getElementById('searchContainer')) return;

    // ヘッダーメニューのスペースを取得
    var headerMenuSpace = document.querySelector('.kintone-app-headermenu-space');
    if (!headerMenuSpace) {
      console.error('ヘッダーメニューのスペースが見つかりませんでした。');
      return;
    }

    // 共通フィールドコード
    var YEAR_FIELD_CODE = 'f8403190';
    var MONTH_FIELD_CODE = 'f8403191';
    var USER_FIELD_CODE = 'f2984';

    // 現在の年月を取得する関数
    function getCurrentYearAndMonth() {
      var now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1 };
    }

    // ユーザー情報を取得（Administratorを除外）
    function fetchUsers() {
      return kintone.api(kintone.api.url('/v1/users', true), 'GET', {})
        .then(function (response) {
          return response.users.filter(function (user) {
            return user.name !== 'Administrator';
          });
        })
        .catch(function (error) {
          console.error('ユーザー情報の取得に失敗しました:', error);
        });
    }

    // URLパラメータから、指定のユーザーIDを抽出（queryパラメータ名を指定）
    function getCurrentUserFromQuery(queryParamName) {
      var params = new URLSearchParams(window.location.search);
      var q = params.get(queryParamName || 'query');
      if (q) {
        var re = new RegExp(USER_FIELD_CODE + '\\s+in\\s+\\("([^"]+)"\\)');
        var match = q.match(re);
        return match ? match[1] : null;
      }
      return null;
    }

    // 検索UI（入力フィールド・ドロップダウン・ボタン）を生成してヘッダーメニューに追加
    function createSearchUI(config, current) {
      var container = document.createElement('div');
      container.id = 'searchContainer';
      container.style.display = 'flex';
      container.style.alignItems = 'flex-end';
      container.style.marginBottom = '10px';

      var yearInput = new Kuc.Text({
        id: 'yearInput',
        placeholder: '例）' + current.year
      });
      yearInput.style.marginRight = '10px';

      var monthInput = new Kuc.Text({
        id: 'monthInput',
        placeholder: '例）' + current.month
      });
      monthInput.style.marginRight = '10px';

      var userDropdown = new Kuc.Dropdown({
        items: [
          { label: '-', value: '' },
          { label: 'すべて', value: 'all' }
        ],
        id: 'userDropdown'
      });
      userDropdown.style.marginRight = '10px';

      // 既存のクエリからユーザーIDを抽出
      var currentUserId = getCurrentUserFromQuery(config.queryParamName);
      fetchUsers().then(function (users) {
        var items = userDropdown.items;
        users.forEach(function (user) {
          items.push({ label: user.name, value: user.id });
        });
        userDropdown.items = items;
        if (currentUserId) {
          userDropdown.value = currentUserId;
        }
      });

      var searchButton = new Kuc.Button({
        text: '検索',
        type: 'submit',
        id: 'searchButton'
      });

      searchButton.addEventListener('click', function () {
        var yearValue = yearInput.value;
        var monthValue = monthInput.value;
        var selectedUser = userDropdown.value;
        var finalQuery;

        if (typeof config.customQueryBuilder === 'function') {
          finalQuery = config.customQueryBuilder(yearValue, monthValue, selectedUser);
        } else {
          var queryArray = [];
          if (config.statusQuery) queryArray.push(config.statusQuery);
          if (yearValue) queryArray.push(YEAR_FIELD_CODE + ' = "' + yearValue + '"');
          if (monthValue) queryArray.push(MONTH_FIELD_CODE + ' = "' + monthValue + '"');
          if (selectedUser && selectedUser !== 'all' && selectedUser !== '')
            queryArray.push(USER_FIELD_CODE + ' in ("' + selectedUser + '")');
          finalQuery = queryArray.join(' and ');
        }

        if (finalQuery) {
          var qStr = config.encodeQuery ? encodeURIComponent(finalQuery) : finalQuery;
          window.location.href = config.targetUrl + config.queryPrefix + qStr + config.additionalHashParams;
        } else if (selectedUser === 'all' && config.statusQuery) {
          var defQuery = config.encodeQuery ? encodeURIComponent(config.statusQuery) : config.statusQuery;
          window.location.href = config.targetUrl + config.queryPrefix + defQuery + config.additionalHashParams;
        } else {
          alert('検索条件を1つ以上入力してください。');
        }
      });

      container.appendChild(yearInput);
      container.appendChild(monthInput);
      container.appendChild(userDropdown);
      container.appendChild(searchButton);
      headerMenuSpace.appendChild(container);
    }

    // 各ビュー毎の設定オブジェクトをすべて記述
    var configs = [
      {
        // 全体一覧
        check: function () {
          return window.location.href === 'https://jobcrea.cybozu.com/k/13/';
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/',
        queryPrefix: '?view=8405098&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f8404978%20%3D%20"1"',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 全体一覧（VIEWIDが異なるパターン）
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8405098') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405098',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f8404978%20%3D%20"1"',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 掘り起こし一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8403694') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403694',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3115%20in%20("3099")%20and%20f3072%20not%20in%20("3058")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 担当一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8405077') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405077',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f8404165%20in%20("8404163")%20and%20f3115%20not%20in%20("3099")%20and%20f3072%20not%20in%20("3058")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 不通一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8405082') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405082',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3072%20in%20("3060")%20and%20f8404165%20in%20("8404163")%20and%20f3115%20not%20in%20("3099")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // リードタイム一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8404439') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8404439',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3103%20not%20in%20("3086")%20and%20f8404165%20in%20("8404163")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 返金一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8404924') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8404924',
        queryPrefix: '&q=',
        additionalHashParams: 'and%20f8404930%20>%3D%20FROM_TODAY(-1%2C%20MONTHS)#sort_0=f8404930&order_0=asc&size=20',
        statusQuery: 'f8404929%20in%20("8404925")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 面接設定以降一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8403281') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403281',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3103 in ("8404206","8404207","8404208") and f8404165 in ("8404163")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 面接調整一覧（重複している場合は1回のみ）
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8403316') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403316',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3103 in ("8404205") and f8404165 in ("8404163")',
        encodeQuery: false,
        queryParamName: 'query'
      },
      {
        // 案件だし一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8403318') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403318',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        encodeQuery: true,
        queryParamName: 'query',
        customQueryBuilder: function (year, month, user) {
          var STATUS_FIELD_CODE = 'f3103';
          var STATUS_VALUES = ['8404201', '8404202'];
          var ADDITIONAL_FIELD_CODE = 'f8404165';
          var ADDITIONAL_FIELD_VALUE = '8404163';
          var q = [];
          q.push(STATUS_FIELD_CODE + ' in ("' + STATUS_VALUES.join('","') + '")');
          q.push(ADDITIONAL_FIELD_CODE + ' in ("' + ADDITIONAL_FIELD_VALUE + '")');
          if (year) q.push(YEAR_FIELD_CODE + ' = "' + year + '"');
          if (month) q.push(MONTH_FIELD_CODE + ' = "' + month + '"');
          if (user && user !== 'all' && user !== '')
            q.push(USER_FIELD_CODE + ' in ("' + user + '")');
          return q.join(' and ');
        }
      },
      {
        // 新規登録一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8403320') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403320',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        encodeQuery: true,
        queryParamName: 'query',
        customQueryBuilder: function (year, month, user) {
          var STATUS_FIELD_CODE = 'f3103';
          var SUBFIELD_CODE = 'f8404165';
          var q = [];
          q.push(STATUS_FIELD_CODE + ' in ("8404203", "8404204") and ' + SUBFIELD_CODE + ' in ("8404163")');
          if (year) q.push(YEAR_FIELD_CODE + ' = "' + year + '"');
          if (month) q.push(MONTH_FIELD_CODE + ' = "' + month + '"');
          if (user && user !== 'all' && user !== '')
            q.push(USER_FIELD_CODE + ' in ("' + user + '")');
          return q.join(' and ');
        }
      },
      {
        // 成約一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8404294') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8404294',
        queryPrefix: '&q=',
        additionalHashParams: '%20and%20f8403296%20>%3D%20FROM_TODAY(-1%2C%20MONTHS)#sort_0=f8403296&order_0=asc&size=20',
        statusQuery: 'f3103 in ("3086")',
        encodeQuery: true,
        queryParamName: 'query'
      },
      {
        // NG一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8405222') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405222',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3072%20in%20("3058")',
        encodeQuery: false,
        queryParamName: 'q'
      },
      {
        // 追切一覧
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=8405321') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405321',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f3072%20not%20in%20(%223058%22)%20and%20f8402960%20not%20in%20(%228402958%22)%20and%20f3115%20not%20in%20(%223099%22)%20and%20f8404165%20in%20(%228404164%22)',
        encodeQuery: false,
        queryParamName: 'q'
      }
    ];

    var currentConfig = configs.find(function (cfg) {
      return cfg.check();
    });
    if (!currentConfig) return;

    var current = getCurrentYearAndMonth();
    createSearchUI(currentConfig, current);

    return event;
  });

  /**********************************/
  // iframe更新用UI（特定ビュー用）の処理
  /**********************************/
  kintone.events.on('app.record.index.show', function (event) {
    // 対象URL：完全一致で https://jobcrea.cybozu.com/k/13/?view=8404351
    const shouldRunScript = () => {
      const currentUrl = window.location.href;
      const validUrls = [
        'https://jobcrea.cybozu.com/k/13/?view=8404351'
      ];
      return validUrls.includes(currentUrl);
    };

    if (!shouldRunScript()) return;

    // 全ユーザー取得（Administrator除外）
    const fetchAllUsers = () => {
      return kintone.api(kintone.api.url('/v1/users.json', true), 'GET', {})
        .then((resp) => {
          if (resp && resp.users) {
            return resp.users.filter(user => user.code !== 'Administrator');
          }
          throw new Error("ユーザー情報が取得できませんでした。");
        })
        .catch((err) => {
          console.error("ユーザー情報の取得に失敗しました:", err);
          throw err;
        });
    };

    // ユーザードロップダウンを初期化し、iframe更新用のイベントリスナーを設定
    const initializeDropdown = (users) => {
      const dropdownContainer = document.createElement('div');
      const select = document.createElement('select');
      select.id = "userSelection";
      select.style.fontSize = '18px';
      select.style.padding = '0 24px';

      // ログインユーザー取得
      const loginUser = kintone.getLoginUser();

      // プレースホルダー用option（内部値はログインユーザーのID）
      const placeholderOption = document.createElement('option');
      placeholderOption.value = loginUser.id;
      placeholderOption.textContent = "ユーザーを選択";
      placeholderOption.selected = true;
      select.appendChild(placeholderOption);

      // その他ユーザーのoption追加（ログインユーザーは除外）
      users.forEach((user) => {
        if (user.id === loginUser.id) return;
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        select.appendChild(option);
      });

      dropdownContainer.appendChild(select);
      kintone.app.getHeaderMenuSpaceElement().appendChild(dropdownContainer);

      select.addEventListener('change', updateIframeSrc);

      // 初期表示用にiframeのsrcを更新
      updateIframeSrc();
    };

    // iframeのsrcを、選択されたユーザーIDに基づいて更新する関数
    const updateIframeSrc = () => {
      const selectedUserId = document.getElementById('userSelection').value;
      const iframes = document.querySelectorAll('iframe');
      const urls = {
        iframe1: `https://jobcrea.cybozu.com/k/13/?view=8403281&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404206"%2C%20"8404207"%2C%20"8404208")%20and%20f8404165%20in%20("8404163")%20#sort_0=f2970&order_0=desc&size=20`,
        iframe2: `https://jobcrea.cybozu.com/k/13/?view=8403316&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404205")%20and%20f8404165%20in%20("8404163")%20and%20f8404165%20in%20("8404163")#sort_0=f2970&order_0=desc&size=20`,
        iframe3: `https://jobcrea.cybozu.com/k/13/?view=8403318&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404202"%2C%20"8404201")%20and%20f8404165%20in%20("8404163")#sort_0=f8404515&order_0=asc&size=20`,
        iframe4: `https://jobcrea.cybozu.com/k/13/?view=8403320&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404204"%2C%20"8404203")%20and%20f8404165%20in%20("8404163")#sort_0=f2970&order_0=desc&size=20`,
        iframe5: `https://jobcrea.cybozu.com/k/13/?view=8404294&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20(%223086%22)%20and%20f8403296%20>%3D%20FROM_TODAY(-3%2C%20MONTHS)#sort_0=f8403296&order_0=asc&size=20`,
        iframe6: `https://jobcrea.cybozu.com/k/13/?view=8404924&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f8404929%20in%20("8404925")%20and%20f8404930%20>%3D%20FROM_TODAY(-1%2C%20MONTHS)#sort_0=f8404930&order_0=asc&size=20`,
      };

      iframes.forEach((iframe, index) => {
        const urlKey = `iframe${index + 1}`;
        iframe.src = urls[urlKey];
      });
    };

    // ユーザー情報取得後、ドロップダウンを初期化
    fetchAllUsers().then((users) => {
      initializeDropdown(users);
    }).catch((err) => {
      console.error("ユーザー情報の取得に失敗しました:", err);
    });
  });
})();
