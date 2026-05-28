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
            statusValue: '面談',
            targetField: '面談PU確認',
            message: 'chatwork(報告チャネル)で【面談報告】しましたか？',
            priority: 7
        },
        {
            statusValue: '設定',
            targetField: '設定PU確認',
            message: 'chatwork(報告チャネル)で【設定報告】しましたか？',
            priority: 8
        },
        {
            statusValue: '面接',
            targetField: '実施PU確認',
            message: 'chatwork(報告チャネル)で【実施報告】しましたか？',
            priority: 9
        },
        {
            statusValue: '成約',
            targetField: '成約PU確認',
            message: 'chatwork(報告チャネル)で【成約報告】しましたか？',
            priority: 10
        }
    ];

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
                title: '処理完了',
                text: displayMessage,
                icon: 'success',
                confirmButtonText: 'OK'
            });
        } else if (typeof swal !== 'undefined') {
            // SweetAlert1
            swal({
                title: '処理完了',
                text: displayMessage,
                icon: 'success',
                button: 'OK'
            });
        } else {
            // 通常のalert
            alert('処理完了\n\n' + displayMessage);
        }
    }

    // ステータス確認ダイアログを表示する関数
    function showStatusConfirmDialog(statusUpdateTargets, statusMessages) {
        // 最も高い優先度のメッセージを選択
        const selectedMessage = statusMessages.reduce((prev, current) => {
            return (current.priority > prev.priority) ? current : prev;
        });
        
        const displayMessage = selectedMessage.message;
        
        if (typeof Swal !== 'undefined') {
            // SweetAlert2
            Swal.fire({
                title: '確認',
                text: displayMessage,
                icon: 'question',
                confirmButtonText: 'はい',
                cancelButtonText: 'いいえ',
                showCancelButton: true
            }).then(function(result) {
                if (result.isConfirmed) {
                    updateAllRecords(statusUpdateTargets, []);
                }
            });
        } else if (typeof swal !== 'undefined') {
            // SweetAlert1
            swal({
                title: '確認',
                text: displayMessage,
                icon: 'question',
                buttons: {
                    cancel: 'いいえ',
                    confirm: {
                        text: 'はい',
                        value: true
                    }
                }
            }).then(function(result) {
                if (result) {
                    updateAllRecords(statusUpdateTargets, []);
                }
            });
        } else {
            // 通常のconfirm
            if (confirm(displayMessage)) {
                updateAllRecords(statusUpdateTargets, []);
            }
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

    // 詳細画面用処理完了メッセージ表示関数
    function showDetailCompletionMessage() {
        const title = '処理完了';
        const text = 'チェックボックスの設定が完了しました。';
        
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: title,
                text: text,
                icon: 'success',
                confirmButtonText: 'OK'
            });
        } else if (typeof swal !== 'undefined') {
            swal({
                title: title,
                text: text,
                icon: 'success'
            });
        } else {
            alert(text);
        }
    }

    // ステータス処理完了メッセージ表示関数
    function showStatusCompletionMessage() {
        const title = '処理完了';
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