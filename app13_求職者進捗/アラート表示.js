// kintone一覧編集保存成功時の連動処理とメッセージ表示
(function() {
    'use strict';

    console.log('スクリプトが読み込まれました');

    // チェックボックスペアとメッセージの定義（優先度順：下位ほど優先度高）
    const CHECKBOX_PAIRS = [
        { 
            source: '入社1週間前', 
            target: '入社1週間前PU確認',
            checkMessage: '初出勤日/シフト/駐車場有無(自己契約有無)/書類提出準備/配属先の確認はお済みですか？',
            uncheckMessage: '入社1週間前の処理がリセットされました。',
            priority: 1
        },
        { 
            source: '入社前日', 
            target: '入社前日PU確認',
            checkMessage: '初出勤後の感想連絡をいただく約束はできてますか？',
            uncheckMessage: '入社前日の処理がリセットされました。',
            priority: 2
        },
        { 
            source: '入社初日', 
            target: '入社初日PU確認',
            checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
            uncheckMessage: '入社初日の処理がリセットされました。',
            priority: 3
        },
        { 
            source: '*1ヶ月', 
            target: '*1ヶ月PU確認',
            checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
            uncheckMessage: '1ヶ月後の処理がリセットされました。',
            priority: 4
        },
        { 
            source: '*2ヶ月', 
            target: '*2ヶ月PU確認',
            checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
            uncheckMessage: '2ヶ月後の処理がリセットされました。',
            priority: 5
        },
        { 
            source: '*3ヶ月', 
            target: '*3ヶ月PU確認',
            checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
            uncheckMessage: '3ヶ月後の処理がリセットされました。',
            priority: 6
        }
    ];

    // ドロップダウン「現状ステータス」の処理定義
    const STATUS_DROPDOWN_FIELD = '現状ステータス';
    const STATUS_PROCESSES = [
        {
            statusValue: 'フェードアウト(7日間未接触)',
            targetField: 'フェードアウトPU確認',
            message: '本当に7日間未接触ですか？',
            priority: 7
        }
    ];

    // 「状況」チェックボックスの処理定義
    const SITUATION_FIELD = '状況';
    const SITUATION_MESSAGES = {
        '見積書の送付OK': '【業務チャット】にアップロード・上司のチェックOKはもらえましたか？',
        '請求書の送付OK': '【業務チャット】にアップロード・上司のチェックOKはもらえましたか？',
        '振込あり': '代表肥田からの振込確認メッセージは確認できておりますでしょうか？'
    };

    // 「返金通知書の社内確認」チェックボックスの処理定義
    const REFUND_FIELD = '返金通知書の社内確認';
    const REFUND_MESSAGE = '上司のチェックOKはもらえましたか？';

    // 前回の値を保存する変数（詳細画面用）
    let previousSituationValues = [];
    let previousRefundValues = [];
    
    // 一覧編集時の前回値を保存するオブジェクト
    let indexPreviousValues = {};
    let indexPreviousRefundValues = {};

    // 詳細画面の表示時に現在の値を保存
    kintone.events.on(['app.record.detail.show', 'app.record.edit.show', 'app.record.create.show'], function(event) {
        if (event.record[SITUATION_FIELD]) {
            previousSituationValues = event.record[SITUATION_FIELD].value || [];
            console.log('初期状況値を保存:', previousSituationValues);
        }
        if (event.record[REFUND_FIELD]) {
            previousRefundValues = event.record[REFUND_FIELD].value || [];
            console.log('初期返金通知書値を保存:', previousRefundValues);
        }
        return event;
    });

    // 一覧画面の表示時に現在の値を保存
    kintone.events.on('app.record.index.show', function(event) {
        indexPreviousValues = {};
        indexPreviousRefundValues = {};
        if (event.records) {
            for (let i = 0; i < event.records.length; i++) {
                const record = event.records[i];
                if (record[SITUATION_FIELD]) {
                    indexPreviousValues[record.$id.value] = record[SITUATION_FIELD].value || [];
                }
                if (record[REFUND_FIELD]) {
                    indexPreviousRefundValues[record.$id.value] = record[REFUND_FIELD].value || [];
                }
            }
        }
        console.log('一覧画面の初期値を保存:', indexPreviousValues);
        console.log('一覧画面の返金通知書初期値を保存:', indexPreviousRefundValues);
        return event;
    });

    // 一覧編集開始時に値を保存し、変更を監視
    kintone.events.on('app.record.index.edit.show', function(event) {
        const recordId = event.recordId;
        if (event.record[SITUATION_FIELD]) {
            indexPreviousValues[recordId] = event.record[SITUATION_FIELD].value || [];
            console.log('一覧編集開始時の値を保存 (ID: ' + recordId + '):', indexPreviousValues[recordId]);
        }
        if (event.record[REFUND_FIELD]) {
            indexPreviousRefundValues[recordId] = event.record[REFUND_FIELD].value || [];
            console.log('一覧編集開始時の返金通知書値を保存 (ID: ' + recordId + '):', indexPreviousRefundValues[recordId]);
        }
        
        // 少し遅延させてからイベントリスナーを設定
        setTimeout(function() {
            attachCheckboxListeners(recordId);
        }, 300);
        
        return event;
    });

    // 一覧編集時の「状況」フィールド変更イベント
    kintone.events.on('app.record.index.edit.change.' + SITUATION_FIELD, function(event) {
        console.log('一覧編集時の状況チェックボックス変更');
        
        const recordId = event.recordId;
        const currentValues = event.record[SITUATION_FIELD].value || [];
        const previousValues = indexPreviousValues[recordId] || [];
        
        console.log('前回の値:', previousValues);
        console.log('現在の値:', currentValues);
        
        // 新規に追加された値を検出
        const newValues = currentValues.filter(value => !previousValues.includes(value));
        console.log('新規追加された値:', newValues);
        
        // 新規追加された値に対してメッセージを表示
        for (let i = 0; i < newValues.length; i++) {
            const value = newValues[i];
            if (SITUATION_MESSAGES[value]) {
                showSituationMessageImmediate(value, SITUATION_MESSAGES[value]);
                break; // 最初の1つだけ表示
            }
        }
        
        // 現在の値を保存
        indexPreviousValues[recordId] = currentValues.slice();
        
        return event;
    });

    // 一覧編集時の「返金通知書の社内確認」フィールド変更イベント
    kintone.events.on('app.record.index.edit.change.' + REFUND_FIELD, function(event) {
        console.log('一覧編集時の返金通知書チェックボックス変更');
        
        const recordId = event.recordId;
        const currentValues = event.record[REFUND_FIELD].value || [];
        const previousValues = indexPreviousRefundValues[recordId] || [];
        
        console.log('返金通知書 前回の値:', previousValues);
        console.log('返金通知書 現在の値:', currentValues);
        
        // 新規に追加された値を検出（どの値でも）
        const newValues = currentValues.filter(value => !previousValues.includes(value));
        console.log('返金通知書 新規追加された値:', newValues);
        
        // 新規に値が追加された場合（空白から何かがチェックされた、または追加でチェックされた）
        if (newValues.length > 0) {
            console.log('返金通知書に新規チェックがありました');
            showRefundMessageImmediate();
        }
        
        // 現在の値を保存
        indexPreviousRefundValues[recordId] = currentValues.slice();
        
        return event;
    });

    // チェックボックスの変更を監視する関数（DOM操作版）
    function attachCheckboxListeners(recordId) {
        try {
            // 編集中のセルを探す
            const editingCell = document.querySelector('.recordlist-cell-gaia.recordlist-cell-gaia-edit');
            if (!editingCell) {
                console.log('編集中のセルが見つかりません');
                return;
            }

            // チェックボックスの入力要素を取得
            const checkboxes = editingCell.querySelectorAll('input[type="checkbox"]');
            console.log('チェックボックス数:', checkboxes.length);

            if (checkboxes.length === 0) {
                // チェックボックスが見つからない場合は少し待ってリトライ
                setTimeout(function() {
                    const retryCheckboxes = editingCell.querySelectorAll('input[type="checkbox"]');
                    if (retryCheckboxes.length > 0) {
                        addListenersToCheckboxes(retryCheckboxes, recordId);
                    }
                }, 200);
            } else {
                addListenersToCheckboxes(checkboxes, recordId);
            }
        } catch (e) {
            console.log('チェックボックスリスナー設定エラー:', e);
        }
    }

    // チェックボックスにリスナーを追加
    function addListenersToCheckboxes(checkboxes, recordId) {
        checkboxes.forEach(function(checkbox) {
            // 既存のリスナーを削除（重複防止）
            const newCheckbox = checkbox.cloneNode(true);
            checkbox.parentNode.replaceChild(newCheckbox, checkbox);

            // 新しいリスナーを追加
            newCheckbox.addEventListener('change', function(e) {
                console.log('チェックボックスが変更されました（DOM）');
                
                // ラベルテキストを取得
                let value = '';
                const label = e.target.closest('label');
                if (label) {
                    const span = label.querySelector('span.recordlist-edit-label-gaia');
                    if (span) {
                        value = span.textContent.trim();
                    }
                }

                console.log('変更された値:', value);
                console.log('チェック状態:', e.target.checked);

                // チェックされた場合のみメッセージを表示
                if (e.target.checked) {
                    // 状況フィールドの値の場合
                    if (value && SITUATION_MESSAGES[value]) {
                        // 前回の値に含まれていない場合（新規追加）
                        if (!indexPreviousValues[recordId] || !indexPreviousValues[recordId].includes(value)) {
                            console.log('新規チェック（DOM）:', value);
                            showSituationMessageImmediate(value, SITUATION_MESSAGES[value]);
                            
                            // 値を更新
                            if (!indexPreviousValues[recordId]) {
                                indexPreviousValues[recordId] = [];
                            }
                            indexPreviousValues[recordId].push(value);
                        }
                    }
                    
                    // 返金通知書フィールドの値の場合（どの値でもメッセージ表示）
                    // フィールド名で判定する必要があるため、親要素から判定
                    const fieldContainer = e.target.closest('.recordlist-cell-gaia');
                    if (fieldContainer) {
                        // 返金通知書フィールドかどうかを判定（より確実な方法が必要な場合は調整）
                        if (!indexPreviousRefundValues[recordId] || !indexPreviousRefundValues[recordId].includes(value)) {
                            // 値が返金通知書関連の可能性がある場合
                            if (value && !SITUATION_MESSAGES[value]) {
                                console.log('返金通知書の新規チェック（DOM）:', value);
                                showRefundMessageImmediate();
                                
                                // 値を更新
                                if (!indexPreviousRefundValues[recordId]) {
                                    indexPreviousRefundValues[recordId] = [];
                                }
                                indexPreviousRefundValues[recordId].push(value);
                            }
                        }
                    }
                }
            });
        });
    }

    // 詳細画面での「状況」チェックボックス変更時のイベント
    kintone.events.on(['app.record.edit.change.' + SITUATION_FIELD, 'app.record.create.change.' + SITUATION_FIELD], function(event) {
        console.log('状況チェックボックス変更イベント発火（詳細画面）');
        
        const currentValues = event.record[SITUATION_FIELD].value || [];
        console.log('前回の値:', previousSituationValues);
        console.log('現在の値:', currentValues);
        
        // 新規に追加された値を検出
        const newValues = currentValues.filter(value => !previousSituationValues.includes(value));
        console.log('新規追加された値:', newValues);
        
        // 新規追加された値に対してメッセージを表示
        for (let i = 0; i < newValues.length; i++) {
            const value = newValues[i];
            if (SITUATION_MESSAGES[value]) {
                showSituationMessageImmediate(value, SITUATION_MESSAGES[value]);
            }
        }
        
        // 現在の値を保存
        previousSituationValues = currentValues.slice();
        
        return event;
    });

    // 詳細画面での「返金通知書の社内確認」チェックボックス変更時のイベント
    kintone.events.on(['app.record.edit.change.' + REFUND_FIELD, 'app.record.create.change.' + REFUND_FIELD], function(event) {
        console.log('返金通知書チェックボックス変更イベント発火（詳細画面）');
        
        const currentValues = event.record[REFUND_FIELD].value || [];
        console.log('返金通知書 前回の値:', previousRefundValues);
        console.log('返金通知書 現在の値:', currentValues);
        
        // 新規に追加された値を検出（どの値でも）
        const newValues = currentValues.filter(value => !previousRefundValues.includes(value));
        console.log('返金通知書 新規追加された値:', newValues);
        
        // 新規に値が追加された場合
        if (newValues.length > 0) {
            console.log('返金通知書に新規チェックがありました（詳細画面）');
            showRefundMessageImmediate();
        }
        
        // 現在の値を保存
        previousRefundValues = currentValues.slice();
        
        return event;
    });

    // 一覧編集保存成功時のイベント
    kintone.events.on('app.record.index.edit.submit.success', function(event) {
        console.log('イベント発火:', event);
        
        // レコードを取得
        let records = [];
        if (event.records && Array.isArray(event.records)) {
            records = event.records;
        } else if (event.record) {
            records = [event.record];
        } else {
            console.error('レコードデータが見つかりません');
            return event;
        }
        
        console.log('処理対象レコード数:', records.length);
        
        // チェックボックスペアの処理のみ実行
        const updateTargets = [];
        const messages = [];
        
        for (let i = 0; i < records.length; i++) {
            const record = records[i];
            
            // チェックボックスペアの処理
            for (let j = 0; j < CHECKBOX_PAIRS.length; j++) {
                const pair = CHECKBOX_PAIRS[j];
                
                // フィールドの存在確認
                if (!record[pair.source] || !record[pair.target]) {
                    continue;
                }
                
                const sourceValue = record[pair.source].value;
                const targetValue = record[pair.target].value;
                
                const isSourceChecked = Array.isArray(sourceValue) && sourceValue.includes('✔');
                const isTargetChecked = Array.isArray(targetValue) && targetValue.includes('✔');
                
                // チェック状態に応じて処理を決定
                if (isSourceChecked && !isTargetChecked) {
                    // ソースがチェック、ターゲットが未チェック → ターゲットにチェック
                    updateTargets.push({
                        record: record,
                        pair: pair,
                        action: 'check',
                        targetField: pair.target,
                        newValue: ['✔']
                    });
                    messages.push({
                        type: 'check',
                        message: pair.checkMessage,
                        pair: pair.source,
                        priority: pair.priority
                    });
                } else if (!isSourceChecked && isTargetChecked) {
                    // ソースが未チェック、ターゲットがチェック → ターゲットのチェックを外す
                    updateTargets.push({
                        record: record,
                        pair: pair,
                        action: 'uncheck',
                        targetField: pair.target,
                        newValue: []
                    });
                    messages.push({
                        type: 'uncheck',
                        message: pair.uncheckMessage,
                        pair: pair.source,
                        priority: pair.priority
                    });
                } else if (isSourceChecked && isTargetChecked) {
                    // 両方チェック済み → メッセージのみ（更新不要）
                    messages.push({
                        type: 'check',
                        message: pair.checkMessage,
                        pair: pair.source,
                        priority: pair.priority
                    });
                }
            }
        }
        
        // チェックボックス処理が必要な場合は自動実行
        if (updateTargets.length > 0) {
            console.log('チェックボックス連動更新対象数:', updateTargets.length);
            updateAllRecords(updateTargets, messages);
        } else if (messages.length > 0) {
            // 更新は不要だがメッセージ表示は必要
            showMessages(messages);
        }
        
        return event;
    });

    // 詳細画面（編集モード）での現状ステータス変更時のイベント
    kintone.events.on(['app.record.edit.change.' + STATUS_DROPDOWN_FIELD, 'app.record.create.change.' + STATUS_DROPDOWN_FIELD], function(event) {
        console.log('現状ステータス変更イベント発火:', event);
        console.log('変更されたフィールド:', STATUS_DROPDOWN_FIELD);
        console.log('新しい値:', event.record[STATUS_DROPDOWN_FIELD].value);
        
        const record = event.record;
        const statusValue = record[STATUS_DROPDOWN_FIELD].value;
        
        console.log('ステータス値:', statusValue);
        
        // 値が空でない場合のみ処理
        if (!statusValue) {
            console.log('ステータス値が空のため処理をスキップ');
            return event;
        }
        
        // 変更された値に対応する処理を検索
        for (let i = 0; i < STATUS_PROCESSES.length; i++) {
            const statusProcess = STATUS_PROCESSES[i];
            console.log('チェック中のステータス:', statusProcess.statusValue);
            
            // ドロップダウンの値が一致し、対象フィールドが存在する場合
            if (statusValue === statusProcess.statusValue) {
                console.log('ステータスが一致:', statusProcess.statusValue);
                
                if (record[statusProcess.targetField]) {
                    const targetValue = record[statusProcess.targetField].value;
                    const isTargetChecked = Array.isArray(targetValue) && targetValue.includes('✔');
                    
                    console.log('対象フィールド:', statusProcess.targetField);
                    console.log('現在の値:', targetValue);
                    console.log('チェック済み:', isTargetChecked);
                    
                    // まだチェックされていない場合のみ処理
                    if (!isTargetChecked) {
                        console.log('確認ダイアログを表示します');
                        showStatusConfirmDialogForDetail(statusProcess, record);
                        break; // 該当する処理が見つかったら終了
                    } else {
                        console.log('既にチェック済みのため処理をスキップ');
                    }
                } else {
                    console.log('対象フィールドが存在しません:', statusProcess.targetField);
                }
            }
        }
        
        return event;
    });

    // 即座に「状況」チェックボックスのメッセージを表示する関数
    function showSituationMessageImmediate(value, message) {
        console.log('状況メッセージ即座表示:', value, message);
        
        if (typeof Swal !== 'undefined') {
            // SweetAlert2
            Swal.fire({
                title: '確認',
                text: message,
                icon: 'question',
                confirmButtonText: 'OK'
            });
        } else if (typeof swal !== 'undefined') {
            // SweetAlert1
            swal({
                title: '確認',
                text: message,
                icon: 'question',
                button: 'OK'
            });
        } else {
            // 通常のalert
            setTimeout(function() {
                alert('確認\n\n' + message);
            }, 100);
        }
    }

    // 即座に「返金通知書」のメッセージを表示する関数
    function showRefundMessageImmediate() {
        console.log('返金通知書メッセージ即座表示');
        
        if (typeof Swal !== 'undefined') {
            // SweetAlert2
            Swal.fire({
                title: '確認',
                text: REFUND_MESSAGE,
                icon: 'question',
                confirmButtonText: 'OK'
            });
        } else if (typeof swal !== 'undefined') {
            // SweetAlert1
            swal({
                title: '確認',
                text: REFUND_MESSAGE,
                icon: 'question',
                button: 'OK'
            });
        } else {
            // 通常のalert
            setTimeout(function() {
                alert('確認\n\n' + REFUND_MESSAGE);
            }, 100);
        }
    }

    // すべてのレコードを更新する関数
    function updateAllRecords(updateTargets, messages) {
        console.log('レコード連動更新開始');
        
        // レコードIDごとにグループ化
        const recordGroups = {};
        
        for (let i = 0; i < updateTargets.length; i++) {
            const target = updateTargets[i];
            const recordId = target.record.$id.value;
            
            if (!recordGroups[recordId]) {
                recordGroups[recordId] = {
                    record: target.record,
                    updates: {}
                };
            }
            
            recordGroups[recordId].updates[target.targetField] = {
                value: target.newValue
            };
        }
        
        const recordIds = Object.keys(recordGroups);
        let completed = 0;
        let errors = 0;
        const total = recordIds.length;
        
        // 各レコードを更新
        for (let i = 0; i < recordIds.length; i++) {
            const recordId = recordIds[i];
            const group = recordGroups[recordId];
            
            updateSingleRecord(recordId, group.updates)
                .then(function() {
                    completed++;
                    checkComplete();
                })
                .catch(function(error) {
                    console.error('更新エラー:', error);
                    errors++;
                    checkComplete();
                });
        }
        
        // 全ての更新が完了したかチェック
        function checkComplete() {
            if (completed + errors === total) {
                if (errors === 0) {
                    // 更新成功時
                    if (messages.length > 0) {
                        // チェックボックス処理の場合はメッセージ表示
                        showMessages(messages);
                    } else {
                        // ステータス処理の場合は完了メッセージ表示
                        showStatusCompletionMessage();
                    }
                } else {
                    // エラーがある場合はエラー表示
                    showUpdateError(completed, errors);
                }
            }
        }
    }

    // 単一レコードを更新する関数
    function updateSingleRecord(recordId, updates) {
        const updateParam = {
            app: kintone.app.getId(),
            id: recordId,
            record: updates
        };
        
        return kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateParam);
    }

    // 詳細画面用ステータス確認ダイアログを表示する関数
    function showStatusConfirmDialogForDetail(statusProcess, record) {
        const displayMessage = statusProcess.message;
        
        // チェックボックスにチェックを設定
        record[statusProcess.targetField].value = ['✔'];
        
        if (typeof Swal !== 'undefined') {
            // SweetAlert2
            Swal.fire({
                title: 'ステータス変更',
                text: displayMessage,
                icon: 'success',
                confirmButtonText: 'OK'
            });
        } else if (typeof swal !== 'undefined') {
            // SweetAlert1
            swal({
                title: 'ステータス変更',
                text: displayMessage,
                icon: 'success',
                button: 'OK'
            });
        } else {
            // 通常のalert
            alert('ステータス変更\n\n' + displayMessage);
        }
    }

    // メッセージを表示する関数
    function showMessages(messages) {
        if (messages.length === 0) return;
        
        // 複数のメッセージがある場合は優先度の高いもの（priority値が最大）を選択
        let selectedMessage;
        if (messages.length === 1) {
            selectedMessage = messages[0];
        } else {
            // 最も高い優先度のメッセージを選択
            selectedMessage = messages.reduce((prev, current) => {
                return (current.priority > prev.priority) ? current : prev;
            });
        }
        
        const displayMessage = selectedMessage.message;
        const iconType = selectedMessage.type === 'check' ? 'success' : 'warning';
        
        // ダイアログ表示
        if (typeof Swal !== 'undefined') {
            // SweetAlert2
            Swal.fire({
                title: '処理状況',
                text: displayMessage,
                icon: iconType,
                confirmButtonText: 'OK'
            }).then(function() {
                // メッセージ表示後に画面を再読み込み
                setTimeout(function() {
                    location.reload();
                }, 500);
            });
        } else if (typeof swal !== 'undefined') {
            // SweetAlert1
            swal({
                title: '処理状況',
                text: displayMessage,
                icon: iconType,
                button: 'OK'
            }).then(function() {
                // メッセージ表示後に画面を再読み込み
                setTimeout(function() {
                    location.reload();
                }, 500);
            });
        } else {
            // 通常のalert
            alert('処理状況\n\n' + displayMessage);
            // メッセージ表示後に画面を再読み込み
            setTimeout(function() {
                location.reload();
            }, 500);
        }
    }

    // ステータス変更メッセージ表示関数
    function showStatusCompletionMessage() {
        const title = 'ステータス変更';
        const text = 'チェックボックスの設定が完了しました。';
        
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: title,
                text: text,
                icon: 'success',
                confirmButtonText: 'OK'
            }).then(function() {
                setTimeout(function() {
                    location.reload();
                }, 500);
            });
        } else if (typeof swal !== 'undefined') {
            swal({
                title: title,
                text: text,
                icon: 'success'
            }).then(function() {
                setTimeout(function() {
                    location.reload();
                }, 500);
            });
        } else {
            alert(text);
            setTimeout(function() {
                location.reload();
            }, 500);
        }
    }

    // 更新エラー表示関数
    function showUpdateError(completed, errors) {
        const title = '連動処理エラー';
        const text = `成功: ${completed}件, エラー: ${errors}件`;
        
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: title,
                text: text,
                icon: 'error',
                confirmButtonText: 'OK'
            }).then(function() {
                setTimeout(function() {
                    location.reload();
                }, 1000);
            });
        } else if (typeof swal !== 'undefined') {
            swal({
                title: title,
                text: text,
                icon: 'error'
            }).then(function() {
                setTimeout(function() {
                    location.reload();
                }, 1000);
            });
        } else {
            alert(text);
            setTimeout(function() {
                location.reload();
            }, 1000);
        }
    }
})();
