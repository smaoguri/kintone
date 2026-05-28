(function() {
    'use strict';

    console.log('=== 労働条件明示書URL監視スクリプト（保存時実行版） ===');
    console.log('現在のAPP ID:', kintone.app.getId());

    // APP IDチェック
    if (Number(kintone.app.getId()) !== 13) {
        console.log('APP IDが13ではないため、スクリプトを終了します');
        return;
    }

    // Chatwork設定
    const CHATWORK_API_TOKEN = '887261d05302b4f15278843a6cec0989';
    const CHATWORK_ROOM_ID = '360414028';
    const CHATWORK_API_URL = `https://api.chatwork.com/v2/rooms/${CHATWORK_ROOM_ID}/messages`;

    // フィールドコード
    const TABLE_FIELD = 'テーブル';
    const URL_FIELD = '労働条件明示書URL';
    const COMPANY_FIELD = '法人';
    const NAME_FIELD = '氏名';
    const SALES_FIELD = '営業担当';

    // 画面表示時の初期値を保存
    let initialTableState = [];

    console.log('フィールドコード設定:', {
        TABLE_FIELD,
        URL_FIELD,
        COMPANY_FIELD,
        NAME_FIELD,
        SALES_FIELD
    });

    // SweetAlert2の読み込み
    function loadSweetAlert2() {
        return new Promise((resolve) => {
            if (typeof Swal !== 'undefined') {
                return resolve();
            }
            
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
            document.head.appendChild(link);
            
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
            script.onload = resolve;
            document.head.appendChild(script);
        });
    }

    // Chatwork送信
    async function sendToChatwork(message) {
        const headers = {
            'X-ChatWorkToken': CHATWORK_API_TOKEN,
            'Content-Type': 'application/x-www-form-urlencoded'
        };
        const body = 'body=' + encodeURIComponent(message);

        const response = await kintone.proxy(CHATWORK_API_URL, 'POST', headers, body);
        const [responseBody, status] = response;
        
        if (status !== 200) {
            throw new Error(`Chatwork API Error: ${status} - ${responseBody || ''}`);
        }
        
        console.log('Chatwork送信成功');
    }

    // ユーザー選択フィールドから表示名を取得
    function getUserDisplayName(userField) {
        if (!userField || !userField.value || userField.value.length === 0) {
            return '未設定';
        }
        
        // ユーザー選択フィールドは配列で、各要素にname（表示名）とcode（ログイン名）が含まれる
        const users = userField.value;
        const displayNames = users.map(user => user.name || user.code || '不明');
        
        // 複数人の場合はカンマ区切りで表示
        return displayNames.join(', ');
    }

    // 通知メッセージ作成
    function createNotificationMessage(recordId, jobSeekerName, companyName, salesPersonName, url) {
        return `[info][title]労働条件明示書URL更新通知[/title]` +
               `営業担当名：${salesPersonName || '未設定'}\n` +
               `\n` +
               `レコードID：${recordId || '未設定'}\n` +
               `求職者名：${jobSeekerName || '未設定'}\n` +
               `法人名：${companyName || '未設定'}\n` +
               `\n` +
               `労働条件明示書URL：${url}[/info]`;
    }

    // URLフィールドの値を取得（リンクフィールド対応）
    function getUrlValue(urlField) {
        if (!urlField) return '';
        
        // リンクフィールドの場合、valueが文字列として格納される
        if (typeof urlField.value === 'string') {
            return urlField.value.trim();
        }
        
        // 念のため他の形式もチェック
        if (urlField.value && typeof urlField.value === 'object') {
            return urlField.value.url || urlField.value.text || '';
        }
        
        return '';
    }

    // 変更されたURLを検出
    function detectUrlChanges(initialState, currentState) {
        const changes = [];
        
        // 現在の状態の各行をチェック
        for (let i = 0; i < currentState.length; i++) {
            const current = currentState[i];
            const initial = initialState[i] || { url: '', company: '' };
            
            console.log(`行${i} 比較: 初期値="${initial.url}" → 現在値="${current.url}"`);
            
            // URLが変更され、かつ空でない場合
            if (current.url !== initial.url && current.url !== '') {
                changes.push({
                    index: i,
                    previousUrl: initial.url,
                    newUrl: current.url,
                    company: current.company
                });
                console.log(`行${i}で変更を検出: "${initial.url}" → "${current.url}"`);
            }
        }
        
        return changes;
    }

    // 保存時の処理（非同期処理を含む）
    async function handleSubmitWithNotification(event) {
        console.log('===== レコード保存時処理開始 =====');
        
        const currentTableData = event.record[TABLE_FIELD].value;
        
        // 現在のテーブル状態を取得
        const currentState = currentTableData.map((row, index) => {
            const urlValue = getUrlValue(row.value[URL_FIELD]);
            return {
                index: index,
                url: urlValue,
                company: row.value[COMPANY_FIELD]?.value || ''
            };
        });
        
        // 変更を検出
        const changes = detectUrlChanges(initialTableState, currentState);
        
        if (changes.length === 0) {
            console.log('労働条件明示書URLの変更はありません');
            return event;
        }
        
        console.log(`★★★ ${changes.length}件の労働条件明示書URL変更を検出 ★★★`);
        
        try {
            await loadSweetAlert2();
            
            // 変更内容を表示
            const changesList = changes.map(c => 
                `行${c.index + 1}: ${c.newUrl}`
            ).join('<br>');
            
            const result = await Swal.fire({
                title: 'Chatwork通知',
                html: `労働条件明示書URLが更新されました。<br><br>` +
                      `<div style="text-align: left; max-height: 200px; overflow-y: auto;">${changesList}</div><br>` +
                      `Chatworkに通知を送信しますか？`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'はい、送信して保存',
                cancelButtonText: '送信せずに保存',
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#6c757d',
                allowOutsideClick: false,
                allowEscapeKey: false
            });

            if (result.isConfirmed) {
                console.log('Chatwork通知を送信します');
                
                // レコードID、求職者名、担当者名を取得
                const recordId = event.record.$id?.value || event.record.レコード番号?.value || '新規作成';
                const jobSeekerName = (event.record[NAME_FIELD]?.value || '').trim();
                const salesPersonName = getUserDisplayName(event.record[SALES_FIELD]);
                
                console.log('レコードID:', recordId);
                console.log('求職者名:', jobSeekerName);
                console.log('営業担当名:', salesPersonName);
                
                // 各変更についてChatwork通知を送信
                for (const change of changes) {
                    const message = createNotificationMessage(
                        recordId,
                        jobSeekerName,
                        change.company,
                        salesPersonName, 
                        change.newUrl
                    );
                    
                    try {
                        await sendToChatwork(message);
                        console.log(`行${change.index}の通知送信完了`);
                    } catch (error) {
                        console.error(`行${change.index}の通知送信失敗:`, error);
                        
                        // エラー時の処理
                        const errorResult = await Swal.fire({
                            title: 'エラー',
                            text: 'Chatworkへの送信に失敗しました。保存を続行しますか？',
                            icon: 'error',
                            showCancelButton: true,
                            confirmButtonText: 'はい、保存する',
                            cancelButtonText: 'いいえ、キャンセル'
                        });
                        
                        if (!errorResult.isConfirmed) {
                            event.error = '処理がキャンセルされました';
                            return event;
                        }
                    }
                }
                
                // 成功メッセージ（短時間表示）
                await Swal.fire({
                    title: '送信完了',
                    text: 'Chatworkへの通知が完了しました',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                console.log('Chatwork通知をスキップして保存します');
            }
            
        } catch (error) {
            console.error('処理中にエラーが発生:', error);
            event.error = 'エラーが発生しました: ' + error.message;
        }
        
        return event;
    }

    // 画面表示時に初期値を保存
    function saveInitialState(event) {
        console.log('===== 初期状態を保存 =====');
        
        initialTableState = [];
        
        if (event.record[TABLE_FIELD] && event.record[TABLE_FIELD].value) {
            initialTableState = event.record[TABLE_FIELD].value.map((row, index) => {
                const urlValue = getUrlValue(row.value[URL_FIELD]);
                console.log(`行${index} 初期URL:`, urlValue || '(空)');
                return {
                    index: index,
                    url: urlValue,
                    company: row.value[COMPANY_FIELD]?.value || ''
                };
            });
        }
        
        console.log('初期状態保存完了。行数:', initialTableState.length);
        return event;
    }

    // 保存時イベント（submit.successではなくsubmitを使用）
    kintone.events.on([
        'app.record.create.submit',
        'app.record.edit.submit'
    ], function(event) {
        console.log('===== submitイベント発火 =====');
        
        // 変更検出のみ行い、変更がある場合はPromiseを返す
        const currentTableData = event.record[TABLE_FIELD].value;
        const currentState = currentTableData.map((row, index) => {
            const urlValue = getUrlValue(row.value[URL_FIELD]);
            return {
                index: index,
                url: urlValue,
                company: row.value[COMPANY_FIELD]?.value || ''
            };
        });
        
        const changes = detectUrlChanges(initialTableState, currentState);
        
        if (changes.length > 0) {
            // 変更がある場合は非同期処理を実行
            return handleSubmitWithNotification(event);
        }
        
        // 変更がない場合はそのまま保存
        return event;
    });

    // 画面表示時のイベント
    kintone.events.on(['app.record.edit.show', 'app.record.create.show'], saveInitialState);
    
    console.log('=== 労働条件明示書URL監視スクリプト登録完了（保存時実行版） ===');

})();
