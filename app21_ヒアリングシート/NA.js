/*
 * kintone レコード保存後連携コード
 * 「面談OK」が「OK」の場合にAPPID13にレコードを作成
 * ※注意: SweetAlert2のCDN（https://cdn.jsdelivr.net/npm/sweetalert2@11）は
 * kintoneのアプリ設定「JavaScript / CSSでカスタマイズ」からURLで読み込んでください。
 */
/*
(function() {
    'use strict';

    // レコード保存後イベント（新規・編集時）
    kintone.events.on(['app.record.create.submit.success', 'app.record.edit.submit.success'], function(event) {
        const record = event.record;
        
        // 「面談OK」フィールドの値をチェック
        if (record['面談OK'].value !== 'OK') {
            return event;
        }

        // ポップアップでの入力とAPI連携が終わるまで画面遷移を待機（Promiseを返す）
        return new kintone.Promise(function(resolve, reject) {
            showInputDialog(record).then(function() {
                resolve(event); // 処理が全て終わったら画面遷移を許可
            }).catch(function(error) {
                console.error(error);
                resolve(event); // エラーやキャンセル時も画面遷移はさせる
            });
        });
    });

    // SweetAlert2を使用した入力ダイアログ
    function showInputDialog(sourceRecord) {
        return Swal.fire({
            title: 'APPID13への連携データ入力',
            html: `
                <div style="text-align: left;">
                    <label for="deadline" style="display: block; margin-bottom: 5px;">期日:</label>
                    <input type="date" id="deadline" class="swal2-input" style="margin-bottom: 10px;">
                    
                    <label for="time" style="display: block; margin-bottom: 5px;">時刻:</label>
                    <input type="time" id="time" class="swal2-input" style="margin-bottom: 10px;">
                    
                    <label for="na-content" style="display: block; margin-bottom: 5px;">NA内容:</label>
                    <textarea id="na-content" class="swal2-textarea" placeholder="NA内容を入力してください"></textarea>
                </div>
            `,
            width: '500px',
            showCancelButton: true,
            confirmButtonText: '保存',
            cancelButtonText: 'キャンセル',
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            preConfirm: () => {
                const deadline = document.getElementById('deadline').value;
                const time = document.getElementById('time').value;
                const naContent = document.getElementById('na-content').value;

                // 入力チェック
                if (!deadline) {
                    Swal.showValidationMessage('期日を入力してください');
                    return false;
                }
                if (!time) {
                    Swal.showValidationMessage('時刻を入力してください');
                    return false;
                }
                if (!naContent.trim()) {
                    Swal.showValidationMessage('NA内容を入力してください');
                    return false;
                }

                return {
                    deadline: deadline,
                    time: time,
                    naContent: naContent
                };
            }
        }).then((result) => {
            if (result.isConfirmed) {
                // 入力されたらレコード作成処理へ繋ぎ、そのPromiseを返す
                return createRecord(sourceRecord, result.value);
            } else {
                // キャンセルされた場合はそのまま終了
                return Promise.resolve();
            }
        });
    }

    // APPID13にレコードを作成
    function createRecord(sourceRecord, inputData) {
        // 連携データの準備
        const recordData = {
            'ID': {
                'value': sourceRecord['ID'].value
            },
            '担当者': {
                // 三項演算子を排除し、シンプルにログインユーザーを設定
                'value': [{ 'code': kintone.getLoginUser().code }]
            },
            '期日': {
                'value': inputData.deadline
            },
            '時刻': {
                'value': inputData.time
            },
            'NA内容': {
                'value': inputData.naContent
            }
        };

        // レコード作成API実行（Promiseを返す）
        return kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
            'app': 13,
            'record': recordData
        }).then(function(response) {
            // 成功メッセージ（ユーザーがOKを押すまで待機）
            return Swal.fire({
                icon: 'success',
                title: '連携完了',
                text: 'NAを登録しました。',
                confirmButtonText: 'OK'
            });
        }).catch(function(error) {
            console.error('レコード作成エラー:', error);
            // エラーメッセージ
            return Swal.fire({
                icon: 'error',
                title: '連携エラー',
                text: 'レコードの作成に失敗しました。詳細はコンソールを確認してください。',
                confirmButtonText: 'OK'
            });
        });
    }

})();*/