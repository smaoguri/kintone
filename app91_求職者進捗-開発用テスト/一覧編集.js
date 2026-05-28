(function() {
    'use strict';

    // デバッグモードフラグ
    const DEBUG = true;

    // デバッグログ関数
    function debugLog(message, data) {
        if (DEBUG) {
            if (data !== undefined) {
                // オブジェクトや配列を整形して出力
                if (typeof data === 'object' && data !== null) {
                    try {
                        console.log(`[DEBUG] ${message}`, JSON.parse(JSON.stringify(data)));
                    } catch (e) {
                        console.log(`[DEBUG] ${message} (ログ出力エラー)`, data); // 循環参照などがある場合
                    }
                } else {
                    console.log(`[DEBUG] ${message}`, data);
                }
            } else {
                console.log(`[DEBUG] ${message}`);
            }
        }
    }

    // ユーザーIDのマッピング（営業担当DDの値に対応）
    const userMapping = {
        '肥田': 'hida',
        '眞野': 'mano',
        '石崎': 'ishizaki',
        '三浦': 'miura',
        '西嶋': 'nishijima',
        '渡辺＆森田': 'watanabe'
    };

    // 今日の日付をYYYY-MM-DD形式で取得する関数
    function getTodayFormatted() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    // 値が実際にセットされたかを検証する関数 (デバッグ用)
    function verifyFieldValue(record, fieldName, expectedValue) {
        if (!record[fieldName]) {
            debugLog(`検証エラー: フィールド "${fieldName}" が存在しません`);
            return false;
        }
        // ユーザー選択フィールドなどは配列なのでJSON比較が有効
        const actualValue = record[fieldName].value;
        const isEqual = JSON.stringify(actualValue) === JSON.stringify(expectedValue);

        debugLog(`検証結果 [${fieldName}]: 期待値=${JSON.stringify(expectedValue)}, 実際値=${JSON.stringify(actualValue)}, 一致=${isEqual}`);

        return isEqual;
    }

    // ユーザーコード、割当日、現状ステータスを設定する共通関数 (主に一覧画面用)
    function setUserAndDate(record, eventType) {
        try {
            debugLog(`イベント "${eventType}" で setUserAndDate 関数が呼び出されました`, {
                // ログ出力用に現在の値を複製
                営業担当DD: record['営業担当DD'] ? record['営業担当DD'].value : '未設定',
                営業担当: record['営業担当'] ? JSON.parse(JSON.stringify(record['営業担当'].value)) : '未設定',
                担当情報: record['担当情報'] ? record['担当情報'].value : '未設定',
                割当数: record['割当数'] ? record['割当数'].value : '未設定',
                割当日: record['割当日'] ? record['割当日'].value : '未設定',
                現状ステータス: record['現状ステータス'] ? record['現状ステータス'].value : '未設定'
            });

            let userCode = null;
            let userSetByDD = false; // 営業担当DDによってユーザーが設定されたか

            // 営業担当DDが変更された、またはSubmit時に値がある場合
            if (record['営業担当DD'] && record['営業担当DD'].value) {
                let selectedValue = record['営業担当DD'].value;
                userCode = userMapping[selectedValue];
                debugLog(`営業担当DD "${selectedValue}" に対応するユーザーコード: ${userCode}`);

                if (userCode) {
                    record['営業担当'].value = [{ code: userCode }];
                    record['担当情報'].value = userCode;
                    userSetByDD = true; // 営業担当DDからユーザーが設定された

                    // 検証ログ
                    verifyFieldValue(record, '営業担当', [{ code: userCode }]);
                    verifyFieldValue(record, '担当情報', userCode);

                } else {
                    // マッピングにない値が選択された場合クリア
                    record['営業担当'].value = [];
                    record['担当情報'].value = '';
                    userSetByDD = false; // クリアされた

                    // 検証ログ
                    verifyFieldValue(record, '営業担当', []);
                    verifyFieldValue(record, '担当情報', '');
                }
            } else if (eventType.includes('submit')) {
                // Submit時、DDが空でも既存の営業担当を尊重する (ただし、DDからの設定が優先)
                // setUserAndDateがDD由来の変更をトリガーしない場合は何もしない
                debugLog('営業担当DDが空のため、ユーザー情報の更新は行いません (submit時)');
            }


            // --- 共通の割当日・ステータス設定ロジック ---
            // 営業担当が最終的に設定されているか確認 (DD由来 or 元々設定されていた)
            const salesPerson = record['営業担当'].value;
            const hasSalesPerson = salesPerson && salesPerson.length > 0;

            // 割当数が0または未設定か
            const assignmentCount = Number(record['割当数'] ? record['割当数'].value || 0 : 0);
            const isNewAssignment = assignmentCount === 0;

            // 割当日が未設定か
            const hasNoAssignmentDate = !record['割当日'] || !record['割当日'].value;

            debugLog('割当条件チェック (setUserAndDate内)', {
                営業担当設定あり: hasSalesPerson,
                割当数ゼロ: isNewAssignment,
                割当日未設定: hasNoAssignmentDate,
                営業担当DDから設定: userSetByDD
            });

            // 営業担当が設定されており、(新規割当 または 割当日未設定) の場合に日付とステータスを設定
            if (hasSalesPerson && (isNewAssignment || hasNoAssignmentDate)) {
                debugLog('条件を満たすため、割当日と現状ステータスを設定します (setUserAndDate)');

                const formattedDate = getTodayFormatted();
                record['割当日'].value = formattedDate;
                record['現状ステータス'].value = '割当';

                // 検証ログ
                verifyFieldValue(record, '割当日', formattedDate);
                verifyFieldValue(record, '現状ステータス', '割当');
            } else {
                debugLog('条件を満たさないため、割当日と現状ステータスの設定をスキップします (setUserAndDate)');
            }

            debugLog('setUserAndDate 関数 完了後のレコード状態', {
                営業担当DD: record['営業担当DD'] ? record['営業担当DD'].value : '未設定',
                営業担当: record['営業担当'] ? JSON.parse(JSON.stringify(record['営業担当'].value)) : '未設定',
                担当情報: record['担当情報'] ? record['担当情報'].value : '未設定',
                割当数: record['割当数'] ? record['割当数'].value : '未設定',
                割当日: record['割当日'] ? record['割当日'].value : '未設定',
                現状ステータス: record['現状ステータス'] ? record['現状ステータス'].value : '未設定'
            });

        } catch (error) {
            console.error(`setUserAndDate関数 (${eventType}) でエラーが発生しました:`, error);
            debugLog('例外が発生しました', error);
        }

        return record;
    }

    // --- イベント登録 ---

    // 営業担当DD変更イベント (一覧編集)
    kintone.events.on('app.record.index.edit.change.営業担当DD', function(event) {
        debugLog('営業担当DD変更イベント発生 (一覧編集)');
        try {
            // setUserAndDate で関連フィールドを更新
            event.record = setUserAndDate(event.record, 'app.record.index.edit.change.営業担当DD');
            // ★★★ 冗長な直接更新コードは削除 ★★★
            debugLog('setUserAndDate関数による更新が完了しました (一覧編集 変更時)');
        } catch (error) {
            console.error('営業担当DD変更イベント (一覧編集) 処理中のエラー:', error);
            debugLog('例外の詳細', error);
        }
        return event;
    });

    // レコード編集送信イベント (一覧編集)
    kintone.events.on('app.record.index.edit.submit', function(event) {
        debugLog('レコード編集送信イベント発生 (一覧編集)');
        try {
            // 送信前に setUserAndDate で最終状態を確定
            // (ユーザーがDDを変更せずに他のフィールドだけ変更して保存した場合などに対応)
            event.record = setUserAndDate(event.record, 'app.record.index.edit.submit');
            debugLog('setUserAndDate関数による更新が完了しました (一覧編集 送信時)');
        } catch (error) {
            console.error('レコード編集送信イベント (一覧編集) 処理中のエラー:', error);
            debugLog('例外の詳細', error);
        }
        return event;
    });

    // レコード作成・編集時の「営業担当」フィールド変更イベント ★★★ 修正箇所 ★★★
    kintone.events.on(['app.record.create.change.営業担当', 'app.record.edit.change.営業担当'], function(event) {
        const eventType = event.type;
        debugLog(`営業担当変更イベント発生 (${eventType})`);
        const record = event.record; // event.record を直接操作

        try {
            // 変更後の営業担当フィールドの値を取得
            const salesPerson = record['営業担当'].value;
            const hasSalesPerson = salesPerson && salesPerson.length > 0;

            debugLog('営業担当の変更を検知', { 営業担当: JSON.parse(JSON.stringify(salesPerson)) });

            // 1. 営業担当DD をクリア (営業担当フィールドが主の場合)
            if (record['営業担当DD']) { // フィールドが存在するか確認
                 record['営業担当DD'].value = '';
                 debugLog('営業担当DD をクリアしました');
                 verifyFieldValue(record, '営業担当DD', '');
            } else {
                 debugLog('営業担当DD フィールドが存在しないためクリア処理をスキップ');
            }


            if (hasSalesPerson) {
                // 2. 担当情報にユーザーコードを設定
                const userCode = salesPerson[0].code;
                if (record['担当情報']) { // フィールドが存在するか確認
                    record['担当情報'].value = userCode;
                    debugLog(`担当情報を設定しました: ${userCode}`);
                    verifyFieldValue(record, '担当情報', userCode);
                } else {
                    debugLog('担当情報 フィールドが存在しないため設定処理をスキップ');
                }


                // 3. 割当数と割当日の条件をチェック (event.recordの最新状態で判断)
                const assignmentCount = Number(record['割当数'] ? record['割当数'].value || 0 : 0);
                const isNewAssignment = assignmentCount === 0;
                const hasNoAssignmentDate = !record['割当日'] || !record['割当日'].value;

                debugLog('割当条件チェック (営業担当変更イベント内)', {
                    営業担当設定あり: true,
                    割当数ゼロ: isNewAssignment,
                    割当日未設定: hasNoAssignmentDate
                });

                // 4. 条件を満たせば割当日と現状ステータスを設定
                if (isNewAssignment || hasNoAssignmentDate) {
                    const formattedDate = getTodayFormatted();
                    if(record['割当日']){
                        record['割当日'].value = formattedDate;
                        verifyFieldValue(record, '割当日', formattedDate);
                    } else {
                         debugLog('割当日 フィールドが存在しないため設定処理をスキップ');
                    }
                    if(record['現状ステータス']){
                        record['現状ステータス'].value = '割当';
                         verifyFieldValue(record, '現状ステータス', '割当');
                    } else {
                         debugLog('現状ステータス フィールドが存在しないため設定処理をスキップ');
                    }
                    debugLog('割当情報を設定しました (営業担当変更イベント)', {
                        割当日: record['割当日'] ? record['割当日'].value : '未設定',
                        現状ステータス: record['現状ステータス'] ? record['現状ステータス'].value : '未設定'
                    });
                } else {
                    debugLog('割当条件を満たさないため、割当日と現状ステータスは更新しません (営業担当変更イベント)');
                }
            } else {
                // 営業担当がクリアされた場合
                 if (record['担当情報']) {
                    record['担当情報'].value = '';
                    debugLog('営業担当がクリアされたため、担当情報をクリアしました');
                    verifyFieldValue(record, '担当情報', '');
                } else {
                    debugLog('担当情報 フィールドが存在しないためクリア処理をスキップ');
                }
                // 必要であれば、割当日や現状ステータスもここでクリアするロジックを追加
                // 例: record['割当日'].value = null; record['現状ステータス'].value = '未割当'; など
            }

        } catch (error) {
            console.error(`営業担当変更イベント (${eventType}) 処理中のエラー:`, error);
            debugLog('例外の詳細', error);
        }

        // setUserAndDateは呼び出さない (このイベント専用のロジックを適用)
        return event; // 更新された event.record を返す
    });

    // 画面表示イベント (ログ出力用)
    kintone.events.on(['app.record.create.show', 'app.record.edit.show', 'app.record.index.edit.show'], function(event) {
        debugLog(`画面表示イベント発生: ${event.type}`, {
            record: {
                営業担当DD: event.record['営業担当DD'] ? event.record['営業担当DD'].value : '未設定',
                営業担当: event.record['営業担当'] ? JSON.parse(JSON.stringify(event.record['営業担当'].value)) : '未設定',
                担当情報: event.record['担当情報'] ? event.record['担当情報'].value : '未設定',
                割当数: event.record['割当数'] ? event.record['割当数'].value : '未設定',
                割当日: event.record['割当日'] ? event.record['割当日'].value : '未設定',
                現状ステータス: event.record['現状ステータス'] ? event.record['現状ステータス'].value : '未設定'
            }
        });
        return event;
    });

})();