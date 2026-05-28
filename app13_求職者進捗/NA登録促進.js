(function() {
    'use strict';

    // ログインユーザー情報を取得
    const user = kintone.getLoginUser();

    // ユーザーコードが 'Administrator' の場合は処理を終了（実行しない）
    if (user.code === '') {
        return;
    }

    // フィールドの存在チェック関数
    function getFieldValue(record, fieldCode) {
        return (record[fieldCode] && record[fieldCode].value !== undefined) ? record[fieldCode].value : '';
    }

    // レコード保存時のバリデーション
    kintone.events.on('app.record.edit.submit', function(event) {
        try {
            const record = event.record;

            // 各フィールドの値を安全に取得
            const status = getFieldValue(record, '現状ステータス');
            const horiokoshiOiKiri = getFieldValue(record, '掘り起こしor追い切り');
            const kaDenJokyo = getFieldValue(record, '架電状況');

            console.log('バリデーション用フィールド値:', {
                '現状ステータス': status,
                '掘り起こしor追い切り': horiokoshiOiKiri,
                '架電状況': kaDenJokyo
            });

            // エラーにならない条件をチェック
            let skipValidation = false;

            // 条件1: 現状ステータスが「割当」または「接触(LINE、SMS)」の時
            if (status === '割当' || status === '接触(LINE、SMS)') {
                skipValidation = true;
                console.log('条件1に該当: 現状ステータスが「割当」または「接触(LINE、SMS)」');
            }

            // 条件2: チェックボックス「掘り起こしor追い切り」の値が空白でないとき
            if (horiokoshiOiKiri && horiokoshiOiKiri.length > 0) {
                skipValidation = true;
                console.log('条件2に該当: 掘り起こしor追い切りが選択されている');
            }

            // 条件3: 架電状況が「不通」または「完全NG」の時
            if (kaDenJokyo === '不通' || kaDenJokyo === '完全NG') {
                skipValidation = true;
                console.log('条件3に該当: 架電状況が「不通」または「完全NG」');
            }

            // エラーにならない条件に該当する場合はバリデーションをスキップ
            if (skipValidation) {
                console.log('バリデーションをスキップします');
                return event;
            }

            // 必須チェック対象フィールドの値を安全に取得
            const kisitu = getFieldValue(record, '期日');
            const jikoku = getFieldValue(record, '時刻');
            const naContent = getFieldValue(record, 'NA内容');

            console.log('NAログバリデーションチェック:', {
                '期日': kisitu,
                '時刻': jikoku,
                'NA内容': naContent
            });

            // いずれかが空白の場合
            if (!kisitu || !jikoku || !naContent) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'error',
                        title: 'エラー',
                        text: 'NAログを登録してください',
                        confirmButtonText: 'OK'
                    }).then(function() {
                        const tabElement = document.querySelector("#tab-menu-item3");
                        if (tabElement) {
                            tabElement.click();
                            console.log('タブ #tab-menu-item3 をクリックしました');
                        } else {
                            console.warn('タブ要素 #tab-menu-item3 が見つかりませんでした');
                        }
                    });
                } else {
                    alert('NAログを登録してください');
                    console.warn('SweetAlertが読み込まれていません');

                    const tabElement = document.querySelector("#tab-menu-item3");
                    if (tabElement) {
                        tabElement.click();
                        console.log('タブ #tab-menu-item3 をクリックしました');
                    }
                }

                event.error = 'NAログが未入力です。';
                return event;
            }

        } catch (error) {
            console.error('保存時バリデーションでエラーが発生しました:', error);
            event.error = 'バリデーション処理でエラーが発生しました。';
        }

        return event;
    });

})();