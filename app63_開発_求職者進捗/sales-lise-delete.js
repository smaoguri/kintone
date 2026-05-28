(function () {
    "use strict";

    kintone.events.on("app.record.detail.show", function (event) {
        var spaceElement = kintone.app.record.getSpaceElement("button");

        // 他の横配置フィールドの高さに合わせるための最低高さを設定（例：70px）
        spaceElement.style.minHeight = "70px";
        spaceElement.style.display = "flex";
        spaceElement.style.alignItems = "flex-end";

        // ボタン作成（ラベルは「営業リストを更新」）
        var btn = document.createElement("button");
        btn.innerText = "営業リストを更新";
        btn.style.marginBottom = "10px";

        // インラインでボタンのスタイルを設定
        btn.style.setProperty("--ribbit-background", "0 0% 100%");
        btn.style.setProperty("--ribbit-foreground", "224 71.4% 4.1%");
        btn.style.setProperty("--ribbit-card", "0 0% 100%");
        btn.style.setProperty("--ribbit-card-foreground", "224 71.4% 4.1%");
        btn.style.setProperty("--ribbit-popover", "0 0% 100%");
        btn.style.setProperty("--ribbit-popover-foreground", "224 71.4% 4.1%");
        btn.style.setProperty("--ribbit-primary", "204 70% 53%");
        btn.style.setProperty("--ribbit-primary-foreground", "210 20% 98%");
        btn.style.setProperty("--ribbit-secondary", "220 14.3% 95.9%");
        btn.style.setProperty("--ribbit-secondary-foreground", "220.9 39.3% 11%");
        btn.style.setProperty("--ribbit-muted", "220 14.3% 95.9%");
        btn.style.setProperty("--ribbit-muted-foreground", "220 8.9% 46.1%");
        btn.style.setProperty("--ribbit-accent", "220 14.3% 95.9%");
        btn.style.setProperty("--ribbit-accent-foreground", "220.9 39.3% 11%");
        btn.style.setProperty("--ribbit-destructive", "0 84.2% 60.2%");
        btn.style.setProperty("--ribbit-destructive-foreground", "210 20% 98%");
        btn.style.setProperty("--ribbit-border", "220 13% 91%");
        btn.style.setProperty("--ribbit-input", "220 13% 91%");
        btn.style.setProperty("--ribbit-ring", "224 71.4% 4.1%");
        btn.style.setProperty("--ribbit-radius", "8px");
        btn.style.webkitTextSizeAdjust = "100%";
        btn.style.fontFamily = '"メイリオ","Hiragino Kaku Gothic ProN",Meiryo,sans-serif';
        btn.style.whiteSpace = "nowrap";
        btn.style.overflow = "hidden";
        btn.style.textOverflow = "ellipsis";
        btn.style.wordWrap = "normal";
        btn.style.display = "inline-block";
        btn.style.boxSizing = "border-box";
        btn.style.padding = "0 16px";
        btn.style.textAlign = "center";
        btn.style.border = "1px solid #e3e7e8";
        btn.style.backgroundColor = "#f7f9fa";
        btn.style.boxShadow = "1px 1px 1px #fff inset";
        btn.style.color = "#3498db";
        btn.style.minWidth = "80px";
        btn.style.maxWidth = "280px";
        btn.style.height = "40px";
        btn.style.lineHeight = "40px";
        btn.style.fontSize = "14px";

        // ボタンクリック時の処理
        btn.onclick = function () {
            // 現在のアプリのレコード番号を取得
            var currentId = event.record.ID.value;
            console.log("Current App Record ID: " + currentId);

            // APPID:31の全レコードを取得（サブテーブル内フィールドはクエリで絞り込み不可のため）
            var body = {
                app: 31
            };

            kintone.api(kintone.api.url('/k/v1/records', true), 'GET', body, function(getResp) {
                var records = getResp.records;
                var updatePromises = [];

                // APPID:31の各レコードについてチェック
                records.forEach(function(record) {
                    if (record["案件"] && record["案件"].value.length > 0) {
                        // サブテーブル「案件」内の各行の「ID」フィールドが currentId と一致するかチェック
                        var matchingRows = record["案件"].value.filter(function(row) {
                            return row.value["ID"].value === currentId;
                        });
                        if (matchingRows.length > 0) {
                            // 一致する行があれば、更新対象レコードのサブテーブル「案件」を空に更新
                            var recordId = record.$id.value;
                            var updateBody = {
                                app: 31,
                                id: recordId,
                                record: {
                                    "案件": {
                                        value: []
                                    }
                                }
                            };
                            updatePromises.push(new Promise(function(resolve, reject) {
                                kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', updateBody, function(updateResp) {
                                    // resolveにレコード番号と事業所名をオブジェクトで渡す
                                    resolve({ recordId: recordId, jigyousho: record["事業所名"].value });
                                }, function(error) {
                                    console.error("Record update error:", error);
                                    reject(error);
                                });
                            }));
                        }
                    }
                });

                if (updatePromises.length > 0) {
                    // 全ての更新処理が完了したら、更新対象のレコード番号と事業所名を一括で通知
                    Promise.all(updatePromises).then(function(updatedRecords) {
                        var updateMessages = updatedRecords.map(function(item) {
                            return item.recordId + "：" + item.jigyousho;
                        });
                        console.log("Updated records: " + updateMessages.join(", "));
                        alert("営業リストを更新しました。\n" + updateMessages.join("\n"));
                    }).catch(function(error) {
                        console.error("Error during updates:", error);
                        alert("営業リストの更新に失敗しました。");
                    });
                } else {
                    console.log("No matching record found in APPID 31.");
                    alert("該当する営業リストのレコードが見つかりませんでした。");
                }
            }, function(error) {
                console.error("Record retrieval error:", error);
                alert("営業リストの検索に失敗しました。");
            });
        };

        // スペースフィールドにボタンを追加
        spaceElement.appendChild(btn);
        return event;
    });
})();
