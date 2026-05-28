(function () {
  'use strict';

  /**********************************/
  // 共通検索UI（各ビュー向け）の処理
  /**********************************/
  kintone.events.on('app.record.index.show', function (event) {
    // 既に生成済みの場合は何もしない
    if (document.getElementById('searchContainer')) return;

    // ヘッダーメニューのスペースを取得
    let headerMenuSpace = document.querySelector('.kintone-app-headermenu-space');
    if (!headerMenuSpace) {
      console.error('ヘッダーメニューのスペースが見つかりませんでした。');
      return;
    }

    // 共通フィールドコード
    let YEAR_FIELD_CODE = 'f8403190';
    let MONTH_FIELD_CODE = 'f8403191';
    let USER_FIELD_CODE = 'f2984';

    // 現在の年月を取得する関数
    function getCurrentYearAndMonth() {
      let now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1 };
    }

    // ユーザー情報を取得（Administratorを除外、アクティブユーザーのみ）
    function fetchUsers() {
      // まず組織情報を取得して内容を確認
      return kintone.api(kintone.api.url('/v1/organizations', true), 'GET', {})
        .then(function(orgResp) {
          console.log('取得した組織情報:', orgResp.organizations);
          
          // 「ジョブクレア」組織を検索（大文字小文字やスペースの違いを無視）
          const jobCreaOrg = orgResp.organizations.find(org => 
            org.name.replace(/\s+/g, '').toLowerCase() === 'ジョブクレア'.replace(/\s+/g, '').toLowerCase()
          );
          
          if (!jobCreaOrg) {
            console.error('「ジョブクレア」組織が見つかりませんでした。全組織名:', 
              orgResp.organizations.map(org => org.name).join(', '));
          }
          
          if (jobCreaOrg) {
            console.log('「ジョブクレア」組織を特定しました:', jobCreaOrg);
          }
          
          // アクティブユーザーのみ取得するためのパラメータ
          const params = {
            'status': ['active']  // アクティブユーザーのみ
          };
          
          // ユーザー情報を取得
          return kintone.api(kintone.api.url('/v1/users', true), 'GET', params)
            .then(function(response) {
              if (!response || !response.users) {
                console.error('ユーザー情報が取得できませんでした');
                return [];
              }
              
              // まずAdministratorを除外
              let filteredUsers = response.users.filter(function(user) {
                return user.name !== 'Administrator';
              });
              
              // 組織が見つかった場合、組織の所属をチェック
              if (jobCreaOrg) {
                let jobCreaUsers = filteredUsers.filter(function(user) {
                  if (!user.organizations) {
                    console.log('organizations情報がないユーザー:', user.name);
                    return true; // 組織情報がなくても含める
                  }
                  
                  return user.organizations.some(org => org.id === jobCreaOrg.id);
                });
                
                console.log('ジョブクレア組織に所属するアクティブユーザー数:', jobCreaUsers.length);
                
                // 該当ユーザーがいる場合はそのユーザーを返す、いない場合は全アクティブユーザー
                return jobCreaUsers.length > 0 ? jobCreaUsers : filteredUsers;
              }
              
              // 組織が見つからなかった場合は全アクティブユーザーを返す
              return filteredUsers;
            });
        })
        .catch(function(error) {
          console.error('組織/ユーザー情報の取得に失敗しました:', error);
          return [];
        });
    }

    // URLパラメータから、指定のユーザーIDを抽出（queryパラメータ名を指定）
    function getCurrentUserFromQuery(queryParamName) {
      let params = new URLSearchParams(window.location.search);
      let q = params.get(queryParamName || 'query');
      if (q) {
        let re = new RegExp(USER_FIELD_CODE + '\\s+in\\s+\\("([^"]+)"\\)');
        let match = q.match(re);
        return match ? match : null;
      }
      return null;
    }

    // 検索UI（入力フィールド・ドロップダウン・ボタン）を生成してヘッダーメニューに追加
    function createSearchUI(config, current) {
      let container = document.createElement('div');
      container.id = 'searchContainer';
      container.style.display = 'flex';
      container.style.alignItems = 'flex-end';
      container.style.marginBottom = '10px';

      let yearInput = new Kuc.Text({
        id: 'yearInput',
        placeholder: '例）' + current.year
      });
      yearInput.style.marginRight = '10px';

      let monthInput = new Kuc.Text({
        id: 'monthInput',
        placeholder: '例）' + current.month
      });
      monthInput.style.marginRight = '10px';

      let userDropdown = new Kuc.Dropdown({
        items: [
          { label: '-', value: '' },
          { label: 'すべて', value: 'all' }
        ],
        id: 'userDropdown'
      });
      userDropdown.style.marginRight = '10px';

      // ログインユーザー取得
      let loginUser = kintone.getLoginUser();
      
      // 既存のクエリからユーザーIDを抽出
      let currentUserId = getCurrentUserFromQuery(config.queryParamName);
      
      // 掘り起こし一覧かどうかを判定
      let isHoriokoshi = window.location.href.indexOf('view=8403694') !== -1;
      
      fetchUsers().then(function (users) {
        let items = userDropdown.items;
        let loginUserFound = false;
        
        users.forEach(function (user) {
          items.push({ label: user.name, value: user.id });
          
          // ログインユーザーがリストに含まれているか確認
          if (user.id === loginUser.id) {
            loginUserFound = true;
          }
        });
        
        userDropdown.items = items;
        
        // 掘り起こし一覧の場合は「すべて」を初期値に設定
        if (isHoriokoshi) {
          userDropdown.value = 'all';
        } else {
          // それ以外のビューでは従来通りの優先順位
          // 優先順位: 1. URLからのユーザーID、2. ログインユーザー、3. デフォルト
          if (currentUserId) {
            userDropdown.value = currentUserId;
          } else if (loginUserFound) {
            userDropdown.value = loginUser.id;
          }
        }
        
        // ログインユーザーがリストにない場合は、最後に追加
        if (!loginUserFound && users.length > 0) {
          items.push({ label: loginUser.name, value: loginUser.id });
          userDropdown.items = items;
          
          // 掘り起こし一覧でない場合で、URLからのユーザーIDがない場合はログインユーザーを選択
          if (!isHoriokoshi && !currentUserId) {
            userDropdown.value = loginUser.id;
          }
        }
      });

      let searchButton = new Kuc.Button({
        text: '検索',
        type: 'submit',
        id: 'searchButton'
      });

      searchButton.addEventListener('click', function () {
        let yearValue = yearInput.value;
        let monthValue = monthInput.value;
        let selectedUser = userDropdown.value;
        let finalQuery;

        if (typeof config.customQueryBuilder === 'function') {
          finalQuery = config.customQueryBuilder(yearValue, monthValue, selectedUser);
        } else {
          let queryArray = [];
          if (config.statusQuery) queryArray.push(config.statusQuery);
          if (yearValue) queryArray.push(YEAR_FIELD_CODE + ' = "' + yearValue + '"');
          if (monthValue) queryArray.push(MONTH_FIELD_CODE + ' = "' + monthValue + '"');
          if (selectedUser && selectedUser !== 'all' && selectedUser !== '')
            queryArray.push(USER_FIELD_CODE + ' in ("' + selectedUser + '")');
          finalQuery = queryArray.join(' and ');
        }

        if (finalQuery) {
          let qStr = config.encodeQuery ? encodeURIComponent(finalQuery) : finalQuery;
          window.location.href = config.targetUrl + config.queryPrefix + qStr + config.additionalHashParams;
        } else if (selectedUser === 'all' && config.statusQuery) {
          let defQuery = config.encodeQuery ? encodeURIComponent(config.statusQuery) : config.statusQuery;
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
    let configs = [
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
        statusQuery: 'f8406655%20in%20("8406647")%20and%20f3072%20not%20in%20("3058")',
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
        additionalHashParams: '#sort_0=f8404930&order_0=asc&size=20',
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
          let STATUS_FIELD_CODE = 'f3103';
          let STATUS_VALUES = ['8404201', '8404202'];
          let ADDITIONAL_FIELD_CODE = 'f8404165';
          let ADDITIONAL_FIELD_VALUE = '8404163';
          let q = [];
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
          let STATUS_FIELD_CODE = 'f3103';
          let SUBFIELD_CODE = 'f8404165';
          let q = [];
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
        additionalHashParams: '%20and%20f8403296%20>%3D%20FROM_TODAY(-3%2C%20MONTHS)#sort_0=f8403296&order_0=asc&size=20',
        statusQuery: 'f3103 in ("3086")',
        encodeQuery: true,
        queryParamName: 'query'
      },
      {
        // 成約一覧（全期間）
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=13313492') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=13313492',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403296&order_0=asc&size=20',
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
          'f8406655%20in%20("8406648")%20',
        encodeQuery: false,
        queryParamName: 'q'
      },
      {
        // 新規追加一覧 (view=13314115)
        check: function () {
          return window.location.href.indexOf('https://jobcrea.cybozu.com/k/13/?view=13314115') !== -1;
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=13314115',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8406554&order_0=desc&size=20',
        statusQuery: 'f8406554 < TODAY() and f8404165 in ("8404163") and f8406554 != "" and f13314298 not in ("13314297")',
        encodeQuery: true,
        queryParamName: 'q'
      }
    ];

    let currentConfig = configs.find(function (cfg) {
      return cfg.check();
    });
    if (!currentConfig) return;

    let current = getCurrentYearAndMonth();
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

    // 全ユーザー取得（ジョブクレア組織のユーザーのみ、Administrator除外、アクティブユーザーのみ）
    const fetchAllUsers = () => {
      // まず組織情報を取得して内容を確認
      return kintone.api(kintone.api.url('/v1/organizations', true), 'GET', {})
        .then((orgResp) => {
          console.log('取得した組織情報:', orgResp.organizations);
          
          // 「ジョブクレア」組織を検索（大文字小文字やスペースの違いを無視）
          const jobCreaOrg = orgResp.organizations.find(org => 
            org.name.replace(/\s+/g, '').toLowerCase() === 'ジョブクレア'.replace(/\s+/g, '').toLowerCase()
          );
          
          if (!jobCreaOrg) {
            console.error('「ジョブクレア」組織が見つかりませんでした。全組織名:', 
              orgResp.organizations.map(org => org.name).join(', '));
          }
          
          if (jobCreaOrg) {
            console.log('「ジョブクレア」組織を特定しました:', jobCreaOrg);
          }
          
          // アクティブユーザーのみ取得するためのパラメータ
          const params = {
            'status': ['active']  // アクティブユーザーのみ
          };
          
          // ユーザー情報を取得
          return kintone.api(kintone.api.url('/v1/users.json', true), 'GET', params)
            .then((resp) => {
              if (resp && resp.users) {
                // まずAdministratorを除外
                let filteredUsers = resp.users.filter(user => user.code !== 'Administrator');
                
                // 組織が見つかった場合、組織の所属をチェック
                if (jobCreaOrg) {
                  let jobCreaUsers = filteredUsers.filter(user => {
                    if (!user.organizations) {
                      console.log('organizations情報がないユーザー:', user.name);
                      return true; // 組織情報がなくても含める
                    }
                    
                    return user.organizations.some(org => org.id === jobCreaOrg.id);
                  });
                  
                  console.log('ジョブクレア組織に所属するアクティブユーザー数:', jobCreaUsers.length);
                  
                  // 該当ユーザーがいる場合はそのユーザーを返す、いない場合は全アクティブユーザー
                  return jobCreaUsers.length > 0 ? jobCreaUsers : filteredUsers;
                }
                
                // 組織が見つからなかった場合は全アクティブユーザーを返す
                return filteredUsers;
              }
              throw new Error("ユーザー情報が取得できませんでした。");
            });
        })
        .catch((err) => {
          console.error("組織/ユーザー情報の取得に失敗しました:", err);
          return []; // エラー時は空配列を返す（例外をスローしない）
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
      let loginUserInList = false;

      // ユーザーをドロップダウンに追加
      users.forEach((user) => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        
        // ログインユーザーの場合はフラグを立てる
        if (user.id === loginUser.id) {
          loginUserInList = true;
        }
        
        select.appendChild(option);
      });

      // ログインユーザーがリストにない場合は追加
      if (!loginUserInList) {
        const option = document.createElement('option');
        option.value = loginUser.id;
        option.textContent = loginUser.name;
        select.appendChild(option);
      }

      // ユーザーリストが空の場合
      if (users.length === 0 && !loginUserInList) {
        const option = document.createElement('option');
        option.value = loginUser.id;
        option.textContent = loginUser.name;
        select.appendChild(option);
        console.warn('ユーザーリストが空のため、ログインユーザーのみを使用します');
      }

      // ログインユーザーを選択状態にする（他のユーザーが選択されていても上書き）
      Array.from(select.options).forEach(option => {
        if (option.value === loginUser.id) {
          option.selected = true;
        } else {
          option.selected = false;
        }
      });

      dropdownContainer.appendChild(select);
      kintone.app.getHeaderMenuSpaceElement().appendChild(dropdownContainer);

      select.addEventListener('change', updateIframeSrc);

      // 初期表示用にiframeのsrcを更新
      updateIframeSrc();
    };

    // iframeのsrcを、選択されたユーザーIDに基づいて更新する関数
    const updateIframeSrc = () => {
      const selectEl = document.getElementById('userSelection');
      // select要素が存在しない場合はログインユーザーのIDを使用
      const selectedUserId = selectEl ? selectEl.value : kintone.getLoginUser().id;
      
      const iframes = document.querySelectorAll('iframe');
      const urls = {
        iframe1: `https://jobcrea.cybozu.com/k/13/?view=8403281&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404206"%2C%20"8404207"%2C%20"8404208")%20and%20f8404165%20in%20("8404163")%20#sort_0=f2970&order_0=desc&size=20`,
        iframe2: `https://jobcrea.cybozu.com/k/13/?view=8403316&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404205")%20and%20f8404165%20in%20("8404163")%20and%20f8404165%20in%20("8404163")#sort_0=f2970&order_0=desc&size=20`,
        iframe3: `https://jobcrea.cybozu.com/k/13/?view=8403318&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404202"%2C%20"8404201")%20and%20f8404165%20in%20("8404163")#sort_0=f8404515&order_0=asc&size=20`,
        iframe4: `https://jobcrea.cybozu.com/k/13/?view=8403320&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20("8404204"%2C%20"8404203")%20and%20f8404165%20in%20("8404163")#sort_0=f2970&order_0=desc&size=20`,
        iframe5: `https://jobcrea.cybozu.com/k/13/?view=8404294&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f3103%20in%20(%223086%22)%20and%20f8403296%20>%3D%20FROM_TODAY(-3%2C%20MONTHS)#sort_0=f8403296&order_0=asc&size=20`,
        iframe6: `https://jobcrea.cybozu.com/k/13/?view=8404924&q=f2984%20in%20(%22${selectedUserId}%22)%20and%20f8404929%20in%20("8404925")%20and%20f8405754%20>%3D%20FROM_TODAY(-7%2C%20DAYS)#sort_0=f8404930&order_0=asc&size=20`,
      };

      iframes.forEach((iframe, index) => {
        const urlKey = `iframe${index + 1}`;
        if (urls[urlKey]) {
          iframe.src = urls[urlKey];
        }
      });
    };

    // ユーザー情報取得後、ドロップダウンを初期化
    fetchAllUsers().then((users) => {
      initializeDropdown(users);
    }).catch((err) => {
      console.error("ユーザー情報の取得に失敗しました:", err);
      // エラー時はログインユーザーのみでドロップダウンを初期化
      initializeDropdown([kintone.getLoginUser()]);
    });
  });
})();