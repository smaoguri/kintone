(function () {
    'use strict';

    const SPACE_FIELD_ID = 'button'; // スペースフィールドのフィールドコード
    const SUB_TABLE_FIELD_CODE = '日次'; // サブテーブルのフィールドコード
    const DATE_FIELD_CODE = '日付'; // 日付フィールドのフィールドコード

    // ローカルストレージからソート順序を取得（初期値は 'asc'）
    let sortOrder = localStorage.getItem('sortOrder') || 'asc';

    // スペースフィールドにボタンを追加する関数
    function addSortButton() {
        const spaceField = kintone.app.record.getSpaceElement(SPACE_FIELD_ID);
        if (spaceField) {
            // 既存のボタンがある場合は削除
            const existingButton = spaceField.querySelector('button');
            if (existingButton) {
                existingButton.remove();
            }

            const button = document.createElement('button');
            button.textContent = '日付順';
            button.style.padding = '7px 15px';
            button.style.backgroundColor = '#007bff';
            button.style.color = '#ffffff';
            button.style.border = 'none';
            button.style.borderRadius = '5px';
            button.style.cursor = 'pointer';
            button.onclick = async function () {
                await sortAndReload();
            };

            spaceField.appendChild(button);
        } else {
            console.error(`スペースフィールドが見つかりません: ${SPACE_FIELD_ID}`);
        }
    }

    // サブテーブルを日付で並び替えてリロードする関数
    async function sortAndReload() {
        try {
            const record = kintone.app.record.get();
            if (record.record[SUB_TABLE_FIELD_CODE]) {
                const subTable = record.record[SUB_TABLE_FIELD_CODE].value;

                // サブテーブルを日付で昇順または降順に並び替え
                subTable.sort((a, b) => {
                    const dateA = new Date(a.value[DATE_FIELD_CODE].value);
                    const dateB = new Date(b.value[DATE_FIELD_CODE].value);
                    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
                });

                // 並び替えたサブテーブルを設定（ルックアップフィールドを除外）
                const updatedSubTable = subTable.map(item => {
                    // ルックアップフィールドを除外し、日付フィールドを設定
                    const { [DATE_FIELD_CODE]: date, ...rest } = item.value;
                    return {
                        value: {
                            [DATE_FIELD_CODE]: date, // 日付フィールド
                            ...rest // その他のフィールド
                        }
                    };
                });

                // レコードを更新するためのリクエストボディを準備
                const updateBody = {
                    app: kintone.app.getId(),
                    id: record.record.$id.value,
                    record: {
                        [SUB_TABLE_FIELD_CODE]: {
                            value: updatedSubTable
                        }
                    }
                };

                // レコードを更新
                await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateBody);

                // ソート順序をトグル
                sortOrder = (sortOrder === 'asc') ? 'desc' : 'asc';
                
                // ローカルストレージに新しいソート順序を保存
                localStorage.setItem('sortOrder', sortOrder);

                // ページをリロードして並び替え結果を反映
                location.reload();
            } else {
                console.error(`サブテーブルが見つかりません: ${SUB_TABLE_FIELD_CODE}`);
            }
        } catch (error) {
            console.error('Error occurred while sorting and reloading:', error);
        }
    }

    // レコード詳細画面と編集画面でボタンを追加
    kintone.events.on(['app.record.detail.show', 'app.record.edit.show'], addSortButton);

})();
