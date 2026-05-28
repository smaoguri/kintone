(function() {

    'use strict';

    // ==========================================
    // APP59(管理簿) 自動ルックアップ実行カスタマイズ
    // ------------------------------------------
    // 概要:
    //   別アプリ(APP21: 求職者管理) の採用報告/不採用報告完了時に
    //   `/k/59/edit?ID=...&面接管理RN=...&autoLookup=1` のURLで
    //   このアプリ(APP59: 管理簿)の新規作成画面を開く。
    //   その際、URLパラメータで渡された値を:
    //     - フィールドコード「ID」(ルックアップフィールド) にセット → 自動ルックアップ実行
    //     - フィールドコード「面接管理RN」 にセット
    //   を行う。
    //
    // 想定フィールド:
    //   - 「ID」          : ルックアップフィールド (関連アプリ: APP21 など)
    //   - 「面接管理RN」  : 文字列1行 or 数値
    // ==========================================

    // ==========================================
    // 設定・定数
    // ==========================================
    const FIELD_CODES = {
        ID: 'ID',
        INTERVIEW_RN: '面接管理RN'
    };

    const DEBUG_MODE = true;

    function debugLog(message, data) {
        if (!DEBUG_MODE) return;
        if (data !== undefined) {
            console.log(`[APP59 AutoLookup] ${message}`, data);
        } else {
            console.log(`[APP59 AutoLookup] ${message}`);
        }
    }

    // ==========================================
    // URLパラメータ取得
    // ==========================================
    function getQueryParams() {
        const params = {};
        try {
            const search = window.location.search || '';
            if (!search) return params;
            const usp = new URLSearchParams(search);
            usp.forEach((value, key) => {
                params[key] = value;
            });
        } catch (error) {
            console.error('[APP59 AutoLookup] URLパラメータ解析エラー:', error);
        }
        return params;
    }

    // ==========================================
    // ルックアップ自動実行
    // ------------------------------------------
    // kintoneのルックアップフィールドは「取得」ボタンを押さないとルックアップが
    // 実行されないため、DOM上の「取得」ボタンを擬似クリックして発火させる。
    // ==========================================
    function triggerLookupClick(fieldCode) {
        return new Promise((resolve) => {
            let attempts = 0;
            const maxAttempts = 30; // 約3秒(100ms × 30)

            const timer = setInterval(() => {
                attempts++;

                // フィールド要素を探す
                let lookupButton = null;
                try {
                    // 1) data-field-code 属性で対象フィールドを特定
                    const fieldWrapper = document.querySelector(
                        `.control-gaia[data-field-code="${fieldCode}"], ` +
                        `[data-field-code="${fieldCode}"]`
                    );
                    if (fieldWrapper) {
                        lookupButton = fieldWrapper.querySelector('.lookup-lookup-gaia, button.lookup-lookup-gaia');
                    }

                    // 2) フォールバック: クラス名直指定で最初の取得ボタン
                    if (!lookupButton) {
                        const candidates = document.querySelectorAll('.lookup-lookup-gaia');
                        if (candidates.length > 0) {
                            lookupButton = candidates[0];
                        }
                    }
                } catch (error) {
                    console.error('[APP59 AutoLookup] ルックアップボタン検索エラー:', error);
                }

                if (lookupButton) {
                    clearInterval(timer);
                    try {
                        debugLog(`ルックアップボタンを検出。クリックを実行: ${fieldCode}`);
                        lookupButton.click();
                        resolve(true);
                    } catch (error) {
                        console.error('[APP59 AutoLookup] ルックアップボタンクリックエラー:', error);
                        resolve(false);
                    }
                    return;
                }

                if (attempts >= maxAttempts) {
                    clearInterval(timer);
                    debugLog(`ルックアップボタンが見つかりませんでした(タイムアウト): ${fieldCode}`);
                    resolve(false);
                }
            }, 100);
        });
    }

    // ==========================================
    // メイン: 新規作成画面表示イベント
    // ==========================================
    kintone.events.on('app.record.create.show', async function(event) {
        try {
            const params = getQueryParams();
            debugLog('URLパラメータ取得:', params);

            // autoLookup=1 のときだけ動作させる(通常の新規作成時には影響を出さない)
            if (params.autoLookup !== '1') {
                debugLog('autoLookup フラグなし。処理をスキップします。');
                return event;
            }

            const record = event.record;

            // 1) フィールドコード「ID」に値をセット
            if (params.ID !== undefined && params.ID !== '' && record[FIELD_CODES.ID]) {
                record[FIELD_CODES.ID].value = params.ID;
                debugLog(`フィールド「${FIELD_CODES.ID}」に値をセット: ${params.ID}`);
            } else {
                debugLog(`フィールド「${FIELD_CODES.ID}」のセットをスキップ`, {
                    paramExists: params.ID !== undefined,
                    fieldExists: !!record[FIELD_CODES.ID]
                });
            }

            // 2) フィールドコード「面接管理RN」に値をセット
            if (params['面接管理RN'] !== undefined && params['面接管理RN'] !== '' && record[FIELD_CODES.INTERVIEW_RN]) {
                record[FIELD_CODES.INTERVIEW_RN].value = params['面接管理RN'];
                debugLog(`フィールド「${FIELD_CODES.INTERVIEW_RN}」に値をセット: ${params['面接管理RN']}`);
            } else {
                debugLog(`フィールド「${FIELD_CODES.INTERVIEW_RN}」のセットをスキップ`, {
                    paramExists: params['面接管理RN'] !== undefined,
                    fieldExists: !!record[FIELD_CODES.INTERVIEW_RN]
                });
            }

            return event;
        } catch (error) {
            console.error('[APP59 AutoLookup] create.show ハンドラーエラー:', error);
            return event;
        }
    });

    // ==========================================
    // 画面描画後にルックアップを強制発火
    // ------------------------------------------
    // create.show 段階で record にセットしただけではルックアップは走らないため、
    // DOMがレンダリングされた直後に取得ボタンを擬似クリックして取得を確定させる。
    // ==========================================
    kintone.events.on('app.record.create.show', async function(event) {
        try {
            const params = getQueryParams();
            if (params.autoLookup !== '1') {
                return event;
            }
            if (!params.ID || params.ID === '') {
                debugLog('IDパラメータが空のためルックアップ自動実行をスキップ');
                return event;
            }

            // DOM の描画完了を待つために少し遅延させてから実行
            setTimeout(async () => {
                debugLog('ルックアップ自動実行を開始');
                const success = await triggerLookupClick(FIELD_CODES.ID);
                if (success) {
                    debugLog('ルックアップ自動実行に成功しました。');
                } else {
                    debugLog('ルックアップ自動実行に失敗しました(手動で「取得」を押してください)。');
                }
            }, 300);

            return event;
        } catch (error) {
            console.error('[APP59 AutoLookup] ルックアップ自動実行エラー:', error);
            return event;
        }
    });

    // ==========================================
    // 初期化完了ログ
    // ==========================================
    debugLog('APP59(管理簿) 自動ルックアップ実行カスタマイズ v1.0.0: 初期化完了');

})();
