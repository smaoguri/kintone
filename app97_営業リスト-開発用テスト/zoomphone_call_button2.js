(() => {
    "use strict";
    kintone.events.on("app.record.detail.show", (event) => {
        const record = event.record;

        // ボタンの作成
        const zoomButton = document.createElement("button");
        zoomButton.textContent = "Zoom Phoneで架電";

        // ボタンのデザイン調整
        zoomButton.style.backgroundColor = "#0b5cff";
        zoomButton.style.border = "1px solid #0b5cff";
        zoomButton.style.borderRadius = "5px";
        zoomButton.style.color = "white";
        zoomButton.style.marginTop = "28px";
        zoomButton.style.marginLeft = "7px";
        zoomButton.style.padding = "3px 7px";
        zoomButton.style.cursor = "pointer";

        // ボタンがクリックされたときの処理
        zoomButton.onclick = () => {
            const telNumber = record["事業所電話番号"].value;
            if (telNumber) {
                //const url = `https://zoom.us/call/${telNumber}`;
                const url = `zoomphonecall://${telNumber}`;
                window.open(url); // 新しいタブでURLを開く
            } else {
                alert("電話番号が設定されていません。");
            }
        };

        // スペースフィールドの要素を取得してボタンを追加
        const spaceField = kintone.app.record.getSpaceElement("zp_btn1");
        if (spaceField) {
            console.log("[DEBUG] field already exists.");
            spaceField.appendChild(zoomButton);
        } else {
            // スペースフィールドがない場合はヘッダーメニュースペースに追加
            console.log("[DEBUG] no space found named my_space, create and append butoon");
            const headerMenuSpace = kintone.app.record.getHeaderMenuSpaceElement();
            headerMenuSpace.appendChild(zoomButton);
        }

        return event;
    });
})();
(() => {
    "use strict";
    kintone.events.on("app.record.detail.show", (event) => {
        const record = event.record;

        // ボタンの作成
        const zoomButton = document.createElement("button");
        zoomButton.textContent = "Zoom Phoneで架電";

        // ボタンのデザイン調整
        zoomButton.style.backgroundColor = "#0b5cff";
        zoomButton.style.border = "1px solid #0b5cff";
        zoomButton.style.borderRadius = "5px";
        zoomButton.style.color = "white";
        zoomButton.style.marginTop = "28px";
        zoomButton.style.marginLeft = "7px";
        zoomButton.style.padding = "3px 7px";
        zoomButton.style.cursor = "pointer";

        // ボタンがクリックされたときの処理
        zoomButton.onclick = () => {
            const telNumber = record["担当者電話番号"].value;
            if (telNumber) {
                //const url = `https://zoom.us/call/${telNumber}`;
                const url = `zoomphonecall://${telNumber}`;
                window.open(url); // 新しいタブでURLを開く
            } else {
                alert("電話番号が設定されていません。");
            }
        };

        // スペースフィールドの要素を取得してボタンを追加
        const spaceField = kintone.app.record.getSpaceElement("zp_btn2");
        if (spaceField) {
            console.log("[DEBUG] field already exists.");
            spaceField.appendChild(zoomButton);
        } else {
            // スペースフィールドがない場合はヘッダーメニュースペースに追加
            console.log("[DEBUG] no space found named my_space, create and append butoon");
            const headerMenuSpace = kintone.app.record.getHeaderMenuSpaceElement();
            headerMenuSpace.appendChild(zoomButton);
        }

        return event;
    });
})();

// ------------ 一覧画面用のコード ------------
(() => {
    "use strict";
    kintone.events.on("app.record.index.show", (event) => {
        const record = event.record;

        const elements = kintone.app.getFieldElements("事業所電話番号");
        console.log("[DEBUG] elements:", elements);

        // 要素の文字色を赤に設定する
        elements.forEach((element) => {
            // ボタンの作成
            const zoomButton = document.createElement("button");
            zoomButton.textContent = "架電";

            // ボタンのデザイン調整
            zoomButton.style.backgroundColor = "#0b5cff";
            zoomButton.style.border = "1px solid #0b5cff";
            zoomButton.style.borderRadius = "5px";
            zoomButton.style.color = "white";
            zoomButton.style.cursor = "pointer";
            zoomButton.style.marginLeft = "5px";

            // ボタンがクリックされたときの処理
            zoomButton.onclick = () => {
                const telNumber = element.querySelector("a").textContent;
                if (telNumber) {
                    //const url = `https://zoom.us/call/${telNumber}`;
                    const url = `zoomphonecall://${telNumber}`;
                    window.open(url); // 新しいタブでURLを開く
                } else {
                    alert("電話番号が設定されていません。");
                }
            };

            element.style.display = "flex";
            element.style.alignItems = "center";
            element.appendChild(zoomButton);
        });

        return event;
    });
})();
(() => {
    "use strict";
    kintone.events.on("app.record.index.show", (event) => {
        const record = event.record;

        const elements = kintone.app.getFieldElements("担当者電話番号");
        console.log("[DEBUG] elements:", elements);

        // 要素の文字色を赤に設定する
        elements.forEach((element) => {
            // ボタンの作成
            const zoomButton = document.createElement("button");
            zoomButton.textContent = "架電";

            // ボタンのデザイン調整
            zoomButton.style.backgroundColor = "#0b5cff";
            zoomButton.style.border = "1px solid #0b5cff";
            zoomButton.style.borderRadius = "5px";
            zoomButton.style.color = "white";
            zoomButton.style.cursor = "pointer";
            zoomButton.style.marginLeft = "5px";

            // ボタンがクリックされたときの処理
            zoomButton.onclick = () => {
                const telNumber = element.querySelector("a").textContent;
                if (telNumber) {
                    //const url = `https://zoom.us/call/${telNumber}`;
                    const url = `zoomphonecall://${telNumber}`;
                    window.open(url); // 新しいタブでURLを開く
                } else {
                    alert("電話番号が設定されていません。");
                }
            };

            element.style.display = "flex";
            element.style.alignItems = "center";
            element.appendChild(zoomButton);
        });

        return event;
    });
})();
