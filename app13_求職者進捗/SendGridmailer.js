(function () {
  "use strict";

  // ============================================================
  // 設定値
  // ============================================================
  const CONFIG = {
    SENDGRID_API_KEY: "YOUR_SENDGRID_API_KEY_HERE", // 実際のキーはKintone管理者に確認してください
    FROM_EMAIL: "info@hatarapo.com",
    FROM_NAME: "前向き転職 はたらぽ",
    ALLOWED_VIEW_IDS: [8406227, 8406227, 13314114,8406287],
    FIELD_EMAIL: "メールアドレス",
    HISTORY_APP_ID: 122,
    HISTORY_FIELD_SUBJECT: "件名",
    HISTORY_FIELD_BODY: "本文",
    HISTORY_FIELD_TABLE: "送信先",
    HISTORY_FIELD_TABLE_ID: "ID",
    HISTORY_FIELD_LOG: "ログ",
    TEST_EMAIL_DEFAULT: "",
  };

  // ============================================================
  // 状態管理
  // ============================================================
  let selectedRecordIds = new Set();
  let allFetchedRecords = [];
  let selectedTemplateId = null;
  let selectedTemplateName = "";
  let cachedTemplates = null;
  let editedSubject = "";
  let editedBody = "";
  let useHtmlTemplate = false;
  let originalHtmlContent = "";
  // ★ 送信形式: "html" or "plain"
  let sendFormat = "html";

  // ============================================================
  // スタイル注入
  // ============================================================
  function injectCustomStyles() {
    if (document.getElementById("swal2-sendgrid-custom-style")) return;

    const style = document.createElement("style");
    style.id = "swal2-sendgrid-custom-style";
    style.textContent = `
      .swal2-custom-popup {
        font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
        border-radius: 0.3125rem !important;
      }
      .swal2-custom-popup .swal2-title {
        padding: 0.8em 1em 0 !important;
        color: #333 !important;
        font-size: 1.25rem !important;
        font-weight: 700 !important;
      }
      .swal2-custom-popup .swal2-html-container {
        padding: 1em 1.6em 0.3em !important;
        color: #545454 !important;
        font-size: 0.875rem !important;
        line-height: 1.5 !important;
        text-align: left !important;
      }
      .swal2-custom-confirm {
        background-color: #7066e0 !important;
        color: #fff !important;
        border-radius: 0.25em !important;
        box-shadow: none !important;
        font-weight: 700 !important;
        font-size: 1rem !important;
        padding: 0.625em 1.1em !important;
      }
      .swal2-custom-confirm:hover { background-color: #5b51d4 !important; }
      .swal2-custom-confirm:focus { box-shadow: 0 0 0 3px rgba(100,150,200,0.5) !important; }
      .swal2-custom-cancel {
        background-color: #6e7881 !important;
        color: #fff !important;
        border-radius: 0.25em !important;
        box-shadow: none !important;
        font-weight: 700 !important;
        font-size: 1rem !important;
        padding: 0.625em 1.1em !important;
      }
      .swal2-custom-cancel:hover { background-color: #5b636b !important; }
      .swal2-custom-deny {
        background-color: #dc3741 !important;
        color: #fff !important;
        border-radius: 0.25em !important;
        font-weight: 700 !important;
        font-size: 1rem !important;
        padding: 0.625em 1.1em !important;
      }
      .swal2-custom-back {
        background-color: #95a5a6 !important;
        color: #fff !important;
        border-radius: 0.25em !important;
        font-weight: 700 !important;
        font-size: 0.875rem !important;
        padding: 0.5em 1em !important;
      }
      .swal2-custom-back:hover { background-color: #7f8c8d !important; }
      .sendgrid-send-button {
        display: inline-block;
        box-sizing: border-box;
        padding: 0 16px;
        min-width: 163px;
        height: 48px;
        text-align: center;
        line-height: 48px;
        border: 1px solid #e3e7e8;
        background-color: #3498db;
        color: #fff;
        font-size: 16px;
        font-family: "メイリオ", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
        cursor: pointer;
        outline: 0;
        position: relative;
        margin-left: 16px;
        user-select: none;
        border-radius: 4px;
        transition: background-color 0.2s ease;
      }
      .sendgrid-send-button:hover { background-color: #2980b9; }
      .sendgrid-send-button:active { background-color: #2472a4; }
      .sg-list-container { max-width: 100%; }
      .sg-list-toolbar {
        display: flex; gap: 8px; align-items: center; margin-bottom: 10px; flex-wrap: wrap;
      }
      .sg-list-toolbar-btn {
        padding: 4px 12px; border: 1px solid #d4d4d4; border-radius: 4px;
        background: #f8f8f8; color: #0064c8; font-size: 0.75rem; font-weight: 700;
        cursor: pointer; font-family: "メイリオ", sans-serif; transition: background-color 0.15s;
      }
      .sg-list-toolbar-btn:hover { background: #dfeefc; }
      .sg-list-filter-input {
        height: 30px; padding: 0 8px; border: 1px solid #d4d4d4; border-radius: 4px;
        font-size: 0.75rem; font-family: "メイリオ", sans-serif; min-width: 180px;
      }
      .sg-list-filter-input:focus {
        outline: none; border-color: #b4dbed; box-shadow: 0 0 0 3px rgba(100,150,200,0.5);
      }
      .sg-list-count { font-size: 0.75rem; color: #666; margin-left: auto; }
      .sg-list-scroll {
        max-height: 400px; overflow-y: auto; border: 1px solid #e3e3e3; border-radius: 4px;
      }
      .sg-list-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
      .sg-list-table thead { position: sticky; top: 0; z-index: 1; }
      .sg-list-table th {
        background: #f2f8fe; color: #333; padding: 8px 10px; text-align: left;
        font-weight: 700; border-bottom: 2px solid #b6d7f8; white-space: nowrap; user-select: none;
      }
      .sg-list-table td { padding: 7px 10px; border-bottom: 1px solid #e3e3e3; color: #333; }
      .sg-list-table tr:nth-child(even) td { background: #f8f8f8; }
      .sg-list-table tr:hover td { background: #f2f8fe; }
      .sg-list-table tr.sg-row-hidden { display: none; }
      .sg-list-table td:first-child, .sg-list-table th:first-child { text-align: center; width: 40px; }
      .sg-list-checkbox { width: 16px; height: 16px; cursor: pointer; accent-color: #2e8cea; }
      .sg-no-data { text-align: center; padding: 32px 16px; color: #adadad; font-size: 0.875rem; }
      .sg-confirm-scroll {
        max-height: 350px; overflow-y: auto; border: 1px solid #e3e3e3; border-radius: 4px; margin-top: 8px;
      }
      .sg-confirm-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
      .sg-confirm-table th {
        background: #f2f8fe; color: #333; padding: 8px 10px; text-align: left;
        font-weight: 700; border-bottom: 2px solid #b6d7f8; position: sticky; top: 0;
      }
      .sg-confirm-table td { padding: 7px 10px; border-bottom: 1px solid #e3e3e3; color: #333; }
      .sg-confirm-table tr:nth-child(even) td { background: #f8f8f8; }
      .sg-confirm-summary {
        margin-top: 12px; padding: 10px 14px; background: #f2f8fe; border-radius: 4px;
        font-size: 0.8125rem; color: #333; display: flex; flex-direction: column;
        align-items: flex-start; gap: 6px;
      }
      .sg-confirm-summary-count { font-size: 1.25rem; font-weight: 700; color: #0064c8; }
      .sg-confirm-warning {
        margin-top: 10px; padding: 8px 12px; background: #fef7dd; border-left: 4px solid #fbd032;
        border-radius: 2px; font-size: 0.75rem; color: #7e6200; line-height: 1.6;
      }
      .sg-badge {
        display: inline-block; padding: 2px 10px; border-radius: 12px;
        font-size: 0.75rem; font-weight: 700; color: #fff;
      }
      .sg-badge--success { background: #317500; }
      .sg-badge--error { background: #c62300; }
      .sg-badge--info { background: #0064c8; }
      .sg-tmpl-container { max-width: 100%; }
      .sg-tmpl-loading { text-align: center; padding: 24px; color: #666; font-size: 0.875rem; }
      .sg-tmpl-list {
        max-height: 400px; overflow-y: auto; border: 1px solid #e3e3e3; border-radius: 4px;
      }
      .sg-tmpl-item {
        display: flex; align-items: center; padding: 12px 14px; border-bottom: 1px solid #e3e3e3;
        cursor: pointer; transition: background-color 0.15s; gap: 12px;
      }
      .sg-tmpl-item:last-child { border-bottom: none; }
      .sg-tmpl-item:hover { background: #f2f8fe; }
      .sg-tmpl-item--selected { background: #dfeefc !important; border-left: 4px solid #0064c8; }
      .sg-tmpl-radio { width: 18px; height: 18px; accent-color: #0064c8; cursor: pointer; flex-shrink: 0; }
      .sg-tmpl-info { flex: 1; min-width: 0; }
      .sg-tmpl-name { font-weight: 700; font-size: 0.875rem; color: #333; margin-bottom: 2px; word-break: break-all; }
      .sg-tmpl-meta { font-size: 0.7rem; color: #999; }
      .sg-tmpl-generation {
        display: inline-block; padding: 1px 8px; border-radius: 8px;
        font-size: 0.6875rem; font-weight: 700; color: #fff; background: #0064c8;
      }
      .sg-tmpl-generation--legacy { background: #999; }
      .sg-tmpl-none-option {
        padding: 12px 14px; border-bottom: 1px solid #e3e3e3; cursor: pointer;
        display: flex; align-items: center; gap: 12px; transition: background-color 0.15s;
      }
      .sg-tmpl-none-option:hover { background: #f8f8f8; }
      .sg-tmpl-none-option--selected { background: #f0f0f0 !important; border-left: 4px solid #666; }
      .sg-tmpl-none-label { font-size: 0.875rem; color: #666; }
      .sg-tmpl-filter-row { display: flex; gap: 8px; margin-bottom: 10px; align-items: center; }
      .sg-tmpl-filter-input {
        flex: 1; height: 32px; padding: 0 10px; border: 1px solid #d4d4d4; border-radius: 4px;
        font-size: 0.8125rem; font-family: "メイリオ", sans-serif;
      }
      .sg-tmpl-filter-input:focus {
        outline: none; border-color: #b4dbed; box-shadow: 0 0 0 3px rgba(100,150,200,0.5);
      }
      .sg-tmpl-count { font-size: 0.75rem; color: #666; white-space: nowrap; }
      .sg-edit-container { max-width: 100%; }
      .sg-edit-label {
        display: block; font-size: 0.8125rem; font-weight: 700; color: #333;
        margin-bottom: 4px; margin-top: 12px;
      }
      .sg-edit-label:first-child { margin-top: 0; }
      .sg-edit-subject {
        width: 100%; height: 40px; padding: 0 12px; border: 1px solid #d4d4d4;
        border-radius: 4px; font-size: 0.9375rem; font-family: "メイリオ", sans-serif; box-sizing: border-box;
      }
      .sg-edit-subject:focus {
        outline: none; border-color: #b4dbed; box-shadow: 0 0 0 3px rgba(100,150,200,0.5);
      }
      .sg-edit-body {
        width: 100%; min-height: 300px; padding: 10px 12px; border: 1px solid #d4d4d4;
        border-radius: 4px; font-size: 0.875rem; font-family: "メイリオ", sans-serif;
        box-sizing: border-box; line-height: 1.7; resize: vertical; white-space: pre-wrap;
      }
      .sg-edit-body:focus {
        outline: none; border-color: #b4dbed; box-shadow: 0 0 0 3px rgba(100,150,200,0.5);
      }
      .sg-edit-hint {
        margin-top: 10px; padding: 8px 12px; background: #f2f8fe; border-left: 4px solid #0064c8;
        border-radius: 2px; font-size: 0.75rem; color: #333; line-height: 1.6;
      }
      .sg-edit-loading { text-align: center; padding: 32px; color: #666; font-size: 0.875rem; }
      /* 送信形式選択 */
      .sg-format-selector {
        margin-top: 12px; padding: 10px 14px; background: #f8f8f8; border: 1px solid #e3e3e3;
        border-radius: 6px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;
      }
      .sg-format-selector-title {
        font-size: 0.8125rem; font-weight: 700; color: #333; margin-right: 4px;
      }
      .sg-format-option {
        display: flex; align-items: center; gap: 6px; cursor: pointer;
        padding: 6px 14px; border: 2px solid #d4d4d4; border-radius: 6px;
        background: #fff; transition: all 0.15s; font-size: 0.8125rem; color: #555;
      }
      .sg-format-option:hover { border-color: #b4dbed; background: #f2f8fe; }
      .sg-format-option--selected {
        border-color: #0064c8 !important; background: #e8f2fc !important; color: #0064c8; font-weight: 700;
      }
      .sg-format-option input[type="radio"] {
        accent-color: #0064c8; width: 16px; height: 16px; cursor: pointer;
      }
      .sg-format-desc {
        font-size: 0.7rem; color: #888; margin-top: 4px;
      }
      .sg-format-desc--html { color: #0064c8; }
      .sg-format-desc--plain { color: #666; }
      /* テスト送信 */
      .sg-test-container { max-width: 100%; }
      .sg-test-label {
        display: block; font-size: 0.8125rem; font-weight: 700; color: #333;
        margin-bottom: 4px; margin-top: 12px;
      }
      .sg-test-label:first-child { margin-top: 0; }
      .sg-test-input {
        width: 100%; height: 40px; padding: 0 12px; border: 1px solid #d4d4d4;
        border-radius: 4px; font-size: 0.9375rem; font-family: "メイリオ", sans-serif; box-sizing: border-box;
      }
      .sg-test-input:focus {
        outline: none; border-color: #b4dbed; box-shadow: 0 0 0 3px rgba(100,150,200,0.5);
      }
      .sg-test-info {
        margin-top: 0; padding: 10px 14px; background: #f2f8fe; border-left: 4px solid #0064c8;
        border-radius: 4px; font-size: 0.75rem; color: #333; line-height: 1.6;
      }
      .sg-test-preview {
        margin-top: 12px; padding: 12px; background: #fafafa; border: 1px solid #e3e3e3;
        border-radius: 4px; max-height: 350px; overflow-y: auto;
      }
      .sg-test-preview-label {
        font-size: 0.75rem; font-weight: 700; color: #666; margin-bottom: 6px;
      }
      .sg-test-preview-subject {
        font-size: 0.8125rem; font-weight: 700; color: #333; margin-bottom: 8px;
        padding-bottom: 6px; border-bottom: 1px solid #e3e3e3;
      }
      .sg-test-preview-body {
        font-size: 0.8125rem; color: #333; line-height: 1.6;
      }
      .sg-test-format-badge {
        display: inline-block; padding: 2px 8px; border-radius: 4px;
        font-size: 0.6875rem; font-weight: 700; margin-left: 8px;
      }
      .sg-test-format-badge--html { background: #e8f2fc; color: #0064c8; }
      .sg-test-format-badge--plain { background: #f0f0f0; color: #666; }
    `;
    document.head.appendChild(style);
  }

  const SWAL_CUSTOM_CLASS = {
    popup: "swal2-custom-popup",
    title: "swal2-custom-title",
    htmlContainer: "swal2-custom-html",
    confirmButton: "swal2-custom-confirm",
    cancelButton: "swal2-custom-cancel",
    denyButton: "swal2-custom-deny",
  };

  // ============================================================
  // ログインユーザー判定
  // ============================================================
  function isAllowedUser() {
    var user = kintone.getLoginUser();
    return user.name === "眞野竜斗" || user.email === "hida@jobcrea.net" || user.name === "Administrator";
  }

  // ============================================================
  // ビューID判定
  // ============================================================
  function isAllowedView(viewId) {
    if (CONFIG.ALLOWED_VIEW_IDS.indexOf(viewId) >= 0) return true;
    var url = location.href;
    for (var i = 0; i < CONFIG.ALLOWED_VIEW_IDS.length; i++) {
      if (url.indexOf("view=" + CONFIG.ALLOWED_VIEW_IDS[i]) >= 0) return true;
    }
    return false;
  }

  // ============================================================
  // 一覧画面にボタン表示
  // ============================================================
  kintone.events.on("app.record.index.show", function (event) {
    if (!isAllowedUser()) return event;
    if (!isAllowedView(event.viewId)) return event;
    injectCustomStyles();

    var existing = document.getElementById("sendgrid-send-btn");
    if (existing) existing.remove();

    var headerSpace = kintone.app.getHeaderMenuSpaceElement();
    if (!headerSpace) return event;

    var button = document.createElement("button");
    button.id = "sendgrid-send-btn";
    button.className = "sendgrid-send-button";
    button.textContent = "メール配信";
    button.addEventListener("click", handleSendButtonClick);
    headerSpace.appendChild(button);

    return event;
  });

  // ============================================================
  // 全レコード取得（再帰）
  // ============================================================
  function fetchAllRecords(appId, query, fields, opt_offset, opt_records) {
    var offset = opt_offset || 0;
    var records = opt_records || [];
    var limit = 500;
    var params = { app: appId, query: query + " limit " + limit + " offset " + offset };
    if (fields && fields.length > 0) params.fields = fields;

    return kintone.api(kintone.api.url("/k/v1/records", true), "GET", params).then(function (resp) {
      records = records.concat(resp.records);
      if (resp.records.length === limit) return fetchAllRecords(appId, query, fields, offset + limit, records);
      return records;
    });
  }

  // ============================================================
  // SendGrid テンプレート一覧取得
  // ============================================================
  function fetchSendGridTemplates() {
    if (cachedTemplates) return Promise.resolve(cachedTemplates);
    return new Promise(function (resolve, reject) {
      kintone.proxy(
        "https://api.sendgrid.com/v3/templates?generations=dynamic&page_size=200", "GET",
        { Authorization: "Bearer " + CONFIG.SENDGRID_API_KEY, "Content-Type": "application/json" }, {},
        function (respBody, status) {
          if (status >= 200 && status < 300) {
            try { var d = JSON.parse(respBody); cachedTemplates = d.templates || d.result || []; resolve(cachedTemplates); }
            catch (e) { reject(new Error("パース失敗: " + e.message)); }
          } else reject(new Error("HTTP " + status));
        },
        function (error) { reject(new Error("通信エラー: " + error)); }
      );
    });
  }

  // ============================================================
  // SendGrid テンプレート詳細取得
  // ============================================================
  function fetchTemplateDetail(templateId) {
    return new Promise(function (resolve, reject) {
      kintone.proxy(
        "https://api.sendgrid.com/v3/templates/" + templateId, "GET",
        { Authorization: "Bearer " + CONFIG.SENDGRID_API_KEY, "Content-Type": "application/json" }, {},
        function (respBody, status) {
          if (status >= 200 && status < 300) {
            try { resolve(JSON.parse(respBody)); } catch (e) { reject(new Error("パース失敗: " + e.message)); }
          } else reject(new Error("HTTP " + status));
        },
        function (error) { reject(new Error("通信エラー: " + error)); }
      );
    });
  }

  // ============================================================
  // HTML → プレーンテキスト
  // ============================================================
  function htmlToPlainText(html) {
    if (!html) return "";
    var t = html;
    t = t.replace(/<a[^>]*href=["']\{\{\{unsubscribe(?:_preferences)?\}\}\}["'][^>]*>.*?<\/a>/gi, "");
    t = t.replace(/\{\{\{unsubscribe(?:_preferences)?\}\}\}/gi, "");
    t = t.replace(/Unsubscribe\s*Preferences?/gi, "");
    t = t.replace(/Unsubscribe/gi, "");
    t = t.replace(/<br\s*\/?>/gi, "\n");
    t = t.replace(/<\/p>/gi, "\n\n");
    t = t.replace(/<\/div>/gi, "\n");
    t = t.replace(/<\/li>/gi, "\n");
    t = t.replace(/<li[^>]*>/gi, "・");
    t = t.replace(/<[^>]+>/g, "");
    t = t.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#039;/gi, "'");
    t = t.replace(/\n{3,}/g, "\n\n");
    t = t.replace(/\s*-\s*$/gm, "");
    return t.trim();
  }

  // ============================================================
  // プレーンテキスト → HTML変換
  // ============================================================
  function plainTextToHtml(text) {
    if (!text) return "";
    var escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
    escaped = escaped.replace(
      /(https?:\/\/[^\s<>&"')\]]+)/g,
      '<a href="$1" style="color:#0064c8;text-decoration:underline;" target="_blank">$1</a>'
    );
    escaped = escaped.replace(/\n/g, "<br>\n");
    return escaped;
  }

  // ============================================================
  // HTMLメールテンプレートでラップ
  // ============================================================
  function wrapInHtmlEmail(bodyHtml) {
    return '<!DOCTYPE html>\n' +
      '<html lang="ja">\n<head>\n<meta charset="UTF-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      '</head>\n<body style="margin:0;padding:0;background-color:#f5f5f5;">\n' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f5f5;">\n' +
      '<tr><td align="center" style="padding:20px 0;">\n' +
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;max-width:600px;width:100%;">\n' +
      '<tr><td style="padding:32px 28px;font-family:\'メイリオ\',\'Hiragino Kaku Gothic ProN\',Meiryo,sans-serif;font-size:14px;line-height:1.8;color:#333333;">\n' +
      bodyHtml + '\n' +
      '</td></tr>\n' +
      '</table>\n' +
      '</td></tr>\n</table>\n</body>\n</html>';
  }

  // ============================================================
  // レコードの全フィールドをマップに変換
  // ============================================================
  function recordToFieldMap(record) {
    var data = {};
    Object.keys(record).forEach(function (fc) {
      var field = record[fc];
      if (!field) return;
      var val = field.value;
      if (val === null || val === undefined) data[fc] = "";
      else if (Array.isArray(val)) {
        if (val.length > 0 && typeof val[0] === "object" && val[0].value !== undefined) data[fc] = JSON.stringify(val);
        else data[fc] = val.join(", ");
      } else if (typeof val === "object") {
        data[fc] = val.name !== undefined ? val.name : JSON.stringify(val);
      } else data[fc] = String(val);
    });
    return data;
  }

  // ============================================================
  // {{フィールドコード}} を置換
  // ============================================================
  function replaceTemplatePlaceholders(template, fieldMap) {
    return template.replace(/\{\{([^}]+)\}\}/g, function (match, key) {
      var k = key.trim();
      return k in fieldMap ? fieldMap[k] : match;
    });
  }

  // ============================================================
  // 送信用コンテンツを生成（形式に応じて分岐）
  // returns: { type: "text/html"|"text/plain", value: string }
  // ============================================================
  function buildSendContent(bodyText, fieldMap) {
    if (sendFormat === "html") {
      // HTMLモード
      if (useHtmlTemplate && originalHtmlContent) {
        return {
          type: "text/html",
          value: replaceTemplatePlaceholders(originalHtmlContent, fieldMap),
        };
      }
      var replacedText = replaceTemplatePlaceholders(bodyText, fieldMap);
      var bodyHtml = plainTextToHtml(replacedText);
      return {
        type: "text/html",
        value: wrapInHtmlEmail(bodyHtml),
      };
    } else {
      // プレーンテキストモード
      var replacedPlain = replaceTemplatePlaceholders(bodyText, fieldMap);
      return {
        type: "text/plain",
        value: replacedPlain,
      };
    }
  }

  // ============================================================
  // メインフロー（ステップ間の戻る対応）
  // ============================================================
  async function handleSendButtonClick() {
    selectedRecordIds = new Set();
    allFetchedRecords = [];
    selectedTemplateId = null;
    selectedTemplateName = "";
    editedSubject = "";
    editedBody = "";
    useHtmlTemplate = false;
    originalHtmlContent = "";
    sendFormat = "html";

    // Step 1: レコード取得
    var records = await fetchCurrentViewRecords();
    if (!records || records.length === 0) {
      await Swal.fire({
        title: "該当なし", text: "現在の一覧に表示中のレコードがありません。",
        icon: "info", iconColor: "#0064c8", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
      });
      return;
    }
    allFetchedRecords = records;

    var step = "template";
    while (step !== "done" && step !== "cancel") {
      switch (step) {
        case "template": {
          var tmplResult = await showTemplateSelectDialog();
          if (tmplResult === null) { step = "cancel"; }
          else { step = "edit"; }
          break;
        }
        case "edit": {
          var editResult = await showMessageEditDialog();
          if (editResult === "back") { step = "template"; }
          else if (editResult === "cancel") { step = "cancel"; }
          else { step = "test"; }
          break;
        }
        case "test": {
          var testResult = await showTestSendDialog();
          if (testResult === "back") { step = "edit"; }
          else if (testResult === null) { step = "cancel"; }
          else { step = "list"; }
          break;
        }
        case "list": {
          var listResult = await showRecordListDialog();
          if (listResult === "back") { step = "test"; }
          else if (listResult === "cancel") { step = "cancel"; }
          else { step = "confirm"; }
          break;
        }
        case "confirm": {
          var selectedRecords = allFetchedRecords.filter(function (r) {
            return selectedRecordIds.has(r.$id.value);
          });
          if (selectedRecords.length === 0) {
            await Swal.fire({
              title: "未選択", text: "配信先が選択されていません。",
              icon: "warning", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
            });
            step = "list";
            break;
          }
          var confirmResult = await showConfirmDialog(selectedRecords);
          if (confirmResult === "back") { step = "list"; }
          else if (confirmResult === "cancel") { step = "cancel"; }
          else {
            await executeSend(selectedRecords);
            step = "done";
          }
          break;
        }
      }
    }
  }

  // ============================================================
  // 一覧のクエリでレコード取得
  // ============================================================
  async function fetchCurrentViewRecords() {
    Swal.fire({
      title: "読み込み中...",
      html: '<div style="color:#666;font-size:0.875rem;">一覧のレコードを取得しています...</div>',
      allowOutsideClick: false, allowEscapeKey: false, showConfirmButton: false,
      customClass: SWAL_CUSTOM_CLASS, didOpen: function () { Swal.showLoading(); },
    });
    try {
      var condition = kintone.app.getQueryCondition();
      var query = condition ? condition + " order by $id asc" : "order by $id asc";
      return await fetchAllRecords(kintone.app.getId(), query, null);
    } catch (error) {
      console.error("レコード取得エラー:", error);
      await Swal.fire({
        title: "取得エラー",
        html: '<div style="color:#c62300;">' + escapeHtml(error.message || "レコードの取得に失敗しました") + "</div>",
        icon: "error", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
      });
      return null;
    }
  }

  // ============================================================
  // Step: テンプレート選択
  // ============================================================
  function showTemplateSelectDialog() {
    return Swal.fire({
      title: "① テンプレート選択",
      html: '<div class="sg-tmpl-loading">テンプレートを読み込んでいます...</div>',
      customClass: SWAL_CUSTOM_CLASS, backdrop: "rgba(0,0,0,0.4)", width: "44em",
      showCancelButton: true, confirmButtonText: "次へ →", cancelButtonText: "キャンセル",
      reverseButtons: true, focusConfirm: false,
      didOpen: async function () {
        var container = Swal.getHtmlContainer();
        try {
          var templates = await fetchSendGridTemplates();
          renderTemplateList(container, templates);
        } catch (error) {
          container.innerHTML = '<div style="text-align:center;padding:16px;">' +
            '<span class="sg-badge sg-badge--error">ERROR</span>' +
            '<p style="margin-top:10px;color:#c62300;font-size:0.8125rem;">' + escapeHtml(error.message) + "</p>" +
            '<p style="margin-top:8px;color:#666;font-size:0.75rem;">テンプレートなしで続行できます。</p></div>';
          selectedTemplateId = "__none__"; selectedTemplateName = "";
        }
      },
      preConfirm: function () {
        if (!selectedTemplateId) { Swal.showValidationMessage("テンプレートを選択してください"); return false; }
        return selectedTemplateId === "__none__" ? "__none__" : selectedTemplateId;
      },
    }).then(function (result) {
      if (result.isConfirmed) {
        if (result.value === "__none__") { selectedTemplateId = null; selectedTemplateName = "（テンプレートなし）"; }
        return result.value;
      }
      return null;
    });
  }

  function renderTemplateList(container, templates) {
    var html = ['<div class="sg-tmpl-container">'];
    html.push('<div class="sg-tmpl-filter-row">');
    html.push('<input type="text" class="sg-tmpl-filter-input" id="sg-tmpl-filter" placeholder="テンプレート名で絞り込み" />');
    html.push('<span class="sg-tmpl-count" id="sg-tmpl-count">' + templates.length + " 件</span></div>");
    html.push('<div class="sg-tmpl-list" id="sg-tmpl-list">');
    html.push('<div class="sg-tmpl-none-option" data-tmpl-id="__none__">');
    html.push('<input type="radio" name="sg-tmpl" class="sg-tmpl-radio" value="__none__" />');
    html.push('<span class="sg-tmpl-none-label">テンプレートなし（直接入力で送信）</span></div>');
    templates.forEach(function (tmpl) {
      var id = tmpl.id || "", name = tmpl.name || "(無題)", gen = tmpl.generation || "dynamic";
      var updatedAt = "";
      if (tmpl.versions && tmpl.versions.length > 0) {
        var latest = tmpl.versions[tmpl.versions.length - 1];
        if (latest.updated_at) updatedAt = latest.updated_at.substring(0, 19).replace("T", " ");
      }
      html.push('<div class="sg-tmpl-item" data-tmpl-id="' + escapeHtml(id) + '" data-tmpl-name="' + escapeHtml(name) + '">');
      html.push('<input type="radio" name="sg-tmpl" class="sg-tmpl-radio" value="' + escapeHtml(id) + '" />');
      html.push('<div class="sg-tmpl-info"><div class="sg-tmpl-name">' + escapeHtml(name) + "</div>");
      html.push('<div class="sg-tmpl-meta"><span class="sg-tmpl-generation' + (gen === "legacy" ? " sg-tmpl-generation--legacy" : "") + '">' + escapeHtml(gen) + "</span>");
      if (updatedAt) html.push("&nbsp; 更新: " + escapeHtml(updatedAt));
      html.push("&nbsp; ID: " + escapeHtml(id) + "</div></div></div>");
    });
    html.push("</div></div>");
    container.innerHTML = html.join("");

    var list = document.getElementById("sg-tmpl-list");
    list.addEventListener("click", function (e) {
      var item = e.target.closest("[data-tmpl-id]");
      if (!item) return;
      var tmplId = item.dataset.tmplId, tmplName = item.dataset.tmplName || "";
      list.querySelectorAll(".sg-tmpl-radio").forEach(function (r) { r.checked = r.value === tmplId; });
      list.querySelectorAll(".sg-tmpl-item").forEach(function (el) { el.classList.remove("sg-tmpl-item--selected"); });
      list.querySelectorAll(".sg-tmpl-none-option").forEach(function (el) { el.classList.remove("sg-tmpl-none-option--selected"); });
      if (tmplId === "__none__") item.classList.add("sg-tmpl-none-option--selected");
      else item.classList.add("sg-tmpl-item--selected");
      selectedTemplateId = tmplId;
      selectedTemplateName = tmplId === "__none__" ? "" : tmplName;
    });

    var filterInput = document.getElementById("sg-tmpl-filter");
    var countEl = document.getElementById("sg-tmpl-count");
    filterInput.addEventListener("input", function () {
      var kw = filterInput.value.trim().toLowerCase();
      var items = list.querySelectorAll(".sg-tmpl-item"); var cnt = 0;
      items.forEach(function (item) {
        var n = (item.dataset.tmplName || "").toLowerCase();
        if (!kw || n.indexOf(kw) >= 0) { item.style.display = ""; cnt++; } else item.style.display = "none";
      });
      countEl.textContent = cnt + " 件";
    });
  }

  // ============================================================
  // Step: メッセージ編集（送信形式選択つき）
  // ============================================================
  function showMessageEditDialog() {
    var hasTemplate = !!selectedTemplateId;
    return Swal.fire({
      title: "② メッセージ編集",
      html: '<div class="sg-edit-loading">読み込み中...</div>',
      customClass: SWAL_CUSTOM_CLASS, backdrop: "rgba(0,0,0,0.4)", width: "52em",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "次へ → テスト送信",
      denyButtonText: "← 戻る",
      cancelButtonText: "キャンセル",
      reverseButtons: true, focusConfirm: false,
      didOpen: async function () {
        var container = Swal.getHtmlContainer();
        var defaultSubject = editedSubject || "";
        var bodyContent = editedBody || "";
        var loadedFromTemplate = false;

        if (hasTemplate && !editedSubject && !editedBody) {
          useHtmlTemplate = false;
          originalHtmlContent = "";
          try {
            var detail = await fetchTemplateDetail(selectedTemplateId);
            var versions = detail.versions || [], active = null;
            for (var i = 0; i < versions.length; i++) { if (versions[i].active === 1) { active = versions[i]; break; } }
            if (!active && versions.length > 0) active = versions[versions.length - 1];
            if (active) {
              if (active.subject) defaultSubject = active.subject;
              if (active.html_content) {
                originalHtmlContent = active.html_content;
                useHtmlTemplate = true;
              }
              if (active.plain_content && active.plain_content.trim()) {
                bodyContent = active.plain_content;
              } else if (active.html_content) {
                bodyContent = htmlToPlainText(active.html_content);
              }
              loadedFromTemplate = true;
            }
          } catch (err) { console.error("テンプレート詳細取得エラー:", err); }
        }

        // HTMLテンプレート使用チェックボックス
        var htmlModeCheckbox = originalHtmlContent
          ? '<div style="margin-top:8px;"><label style="font-size:0.8125rem;color:#333;cursor:pointer;">' +
            '<input type="checkbox" id="sg-use-html-tmpl" ' + (useHtmlTemplate ? 'checked' : '') +
            ' style="margin-right:6px;accent-color:#0064c8;" />' +
            'テンプレートのHTMLデザインをそのまま使用する' +
            '</label>' +
            '<div id="sg-html-tmpl-note" style="font-size:0.7rem;color:#888;margin-top:4px;' + (useHtmlTemplate ? '' : 'display:none;') + '">' +
            '※ HTMLテンプレート使用時は本文テキストエリアの内容は無視されます。<br>' +
            '※ テンプレートHTML内の {{フィールドコード}} は置換されます。<br>' +
            '※ この場合、送信形式は自動的にHTMLメールになります。</div></div>'
          : '';

        // ★ 送信形式選択UI
        var formatSelectorHtml = [
          '<div class="sg-format-selector" id="sg-format-selector">',
          '<span class="sg-format-selector-title">送信形式:</span>',
          '<label class="sg-format-option' + (sendFormat === "html" ? " sg-format-option--selected" : "") + '" id="sg-fmt-opt-html">',
          '<input type="radio" name="sg-send-format" value="html"' + (sendFormat === "html" ? " checked" : "") + ' />',
          '<span>HTMLメール</span>',
          '</label>',
          '<label class="sg-format-option' + (sendFormat === "plain" ? " sg-format-option--selected" : "") + '" id="sg-fmt-opt-plain">',
          '<input type="radio" name="sg-send-format" value="plain"' + (sendFormat === "plain" ? " checked" : "") + ' />',
          '<span>プレーンテキスト</span>',
          '</label>',
          '</div>',
          '<div id="sg-format-description" style="margin-top:4px;">',
          sendFormat === "html"
            ? '<div class="sg-format-desc sg-format-desc--html">URLが自動でクリック可能なリンクになります。メールの体裁が整います。</div>'
            : '<div class="sg-format-desc sg-format-desc--plain">装飾なしのテキストとして送信します。シンプルな内容に適しています。</div>',
          '</div>',
        ].join("");

        container.innerHTML = [
          '<div class="sg-edit-container">',
          '<label class="sg-edit-label">件名</label>',
          '<input type="text" class="sg-edit-subject" id="sg-edit-subject" value="' + escapeAttr(defaultSubject) + '" />',
          '<label class="sg-edit-label">本文' + (loadedFromTemplate ? '（テンプレート「' + escapeHtml(selectedTemplateName) + '」から読み込み済み）' : "") + "</label>",
          '<textarea class="sg-edit-body" id="sg-edit-body">' + escapeHtml(bodyContent) + "</textarea>",
          htmlModeCheckbox,
          formatSelectorHtml,
          '<div class="sg-edit-hint">',
          '<code>{{フィールドコード}}</code> は各レコードの値で自動置換されます。<br>',
          '例: <code>{{氏名}}</code> → 送信先レコードの「氏名」の値</div></div>',
        ].join("");

        // HTMLテンプレートチェックボックスのイベント
        var htmlCb = document.getElementById("sg-use-html-tmpl");
        if (htmlCb) {
          var applyHtmlTmplState = function () {
            useHtmlTemplate = htmlCb.checked;
            var note = document.getElementById("sg-html-tmpl-note");
            var bodyEl = document.getElementById("sg-edit-body");
            var fmtSelector = document.getElementById("sg-format-selector");
            if (note) note.style.display = htmlCb.checked ? "" : "none";
            if (bodyEl) {
              bodyEl.disabled = htmlCb.checked;
              bodyEl.style.opacity = htmlCb.checked ? "0.5" : "1";
            }
            // HTMLテンプレート使用時は送信形式を強制HTML、選択無効化
            if (fmtSelector) {
              if (htmlCb.checked) {
                fmtSelector.style.opacity = "0.5";
                fmtSelector.style.pointerEvents = "none";
                // 強制HTML
                sendFormat = "html";
                var htmlRadio = fmtSelector.querySelector('input[value="html"]');
                if (htmlRadio) htmlRadio.checked = true;
                document.getElementById("sg-fmt-opt-html").classList.add("sg-format-option--selected");
                document.getElementById("sg-fmt-opt-plain").classList.remove("sg-format-option--selected");
                updateFormatDescription();
              } else {
                fmtSelector.style.opacity = "1";
                fmtSelector.style.pointerEvents = "";
              }
            }
          };
          htmlCb.addEventListener("change", applyHtmlTmplState);
          applyHtmlTmplState(); // 初期状態反映
        }

        // ★ 送信形式切り替えのイベント
        var fmtRadios = document.querySelectorAll('input[name="sg-send-format"]');
        fmtRadios.forEach(function (radio) {
          radio.addEventListener("change", function () {
            sendFormat = this.value;
            // 見た目の切替
            document.getElementById("sg-fmt-opt-html").classList.toggle("sg-format-option--selected", sendFormat === "html");
            document.getElementById("sg-fmt-opt-plain").classList.toggle("sg-format-option--selected", sendFormat === "plain");
            updateFormatDescription();
          });
        });

        function updateFormatDescription() {
          var descEl = document.getElementById("sg-format-description");
          if (!descEl) return;
          if (sendFormat === "html") {
            descEl.innerHTML = '<div class="sg-format-desc sg-format-desc--html">URLが自動でクリック可能なリンクになります。メールの体裁が整います。</div>';
          } else {
            descEl.innerHTML = '<div class="sg-format-desc sg-format-desc--plain">装飾なしのテキストとして送信します。シンプルな内容に適しています。</div>';
          }
        }

        var si = document.getElementById("sg-edit-subject"); if (si) si.focus();
      },
      preConfirm: function () {
        var s = (document.getElementById("sg-edit-subject").value || "").trim();
        var b = (document.getElementById("sg-edit-body").value || "").trim();
        if (!s) { Swal.showValidationMessage("件名を入力してください"); return false; }
        if (!useHtmlTemplate && !b) { Swal.showValidationMessage("本文を入力してください"); return false; }
        editedSubject = s;
        editedBody = b;
        // sendFormat はラジオボタンのchangeで既に反映済み
        return true;
      },
      preDeny: function () {
        var sEl = document.getElementById("sg-edit-subject");
        var bEl = document.getElementById("sg-edit-body");
        if (sEl) editedSubject = sEl.value || "";
        if (bEl) editedBody = bEl.value || "";
        return true;
      },
    }).then(function (result) {
      if (result.isConfirmed) return true;
      if (result.isDenied) return "back";
      return "cancel";
    });
  }

  // ============================================================
  // Step: テスト送信
  // ============================================================
  function showTestSendDialog() {
    var previewFieldMap = {};
    if (allFetchedRecords.length > 0) {
      previewFieldMap = recordToFieldMap(allFetchedRecords[0]);
    }
    var previewSubject = replaceTemplatePlaceholders(editedSubject, previewFieldMap);
    var previewBody = replaceTemplatePlaceholders(editedBody, previewFieldMap);

    var formatBadgeClass = sendFormat === "html" ? "sg-test-format-badge--html" : "sg-test-format-badge--plain";
    var formatBadgeText = sendFormat === "html" ? "HTML" : "テキスト";
    if (useHtmlTemplate && sendFormat === "html") formatBadgeText = "HTMLテンプレート";

    return Swal.fire({
      title: "③ テスト送信",
      html: [
        '<div class="sg-test-container">',
        '<div class="sg-test-info">',
        '本配信の前に、テスト用メールアドレスに1通送信して内容を確認できます。<br>',
        '「スキップ →」を押すとテスト送信せずに配信先選択に進みます。',
        '</div>',
        '<label class="sg-test-label">テスト送信先メールアドレス</label>',
        '<input type="email" class="sg-test-input" id="sg-test-email" placeholder="test@example.com" value="' + escapeAttr(CONFIG.TEST_EMAIL_DEFAULT) + '" />',
        '<div class="sg-test-preview">',
        '<div class="sg-test-preview-label">プレビュー（1件目のレコードで置換）',
        '<span class="sg-test-format-badge ' + formatBadgeClass + '">' + formatBadgeText + '</span>',
        '</div>',
        '<div class="sg-test-preview-subject">件名: ' + escapeHtml(previewSubject) + '</div>',
        '<div class="sg-test-preview-body" style="white-space:pre-wrap;font-size:0.75rem;">' + escapeHtml(previewBody) + '</div>',
        '</div>',
        '</div>',
      ].join(""),
      customClass: {
        ...SWAL_CUSTOM_CLASS,
        denyButton: "swal2-custom-back",
      },
      backdrop: "rgba(0,0,0,0.4)", width: "52em",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "テスト送信する",
      denyButtonText: "← 戻る",
      cancelButtonText: "スキップ →",
      reverseButtons: true,
      focusConfirm: false,
      preConfirm: function () {
        var email = (document.getElementById("sg-test-email").value || "").trim();
        if (!email) { Swal.showValidationMessage("メールアドレスを入力してください"); return false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { Swal.showValidationMessage("有効なメールアドレスを入力してください"); return false; }
        return email;
      },
    }).then(async function (result) {
      if (result.isConfirmed) {
        var testEmail = result.value;
        var sent = await executeTestSend(testEmail, previewFieldMap);
        if (sent) {
          var next = await showTestSendResultDialog(testEmail);
          return next;
        } else {
          return await showTestSendDialog();
        }
      } else if (result.isDenied) {
        return "back";
      } else {
        return "skip";
      }
    });
  }

  // ============================================================
  // テスト送信実行
  // ============================================================
  async function executeTestSend(testEmail, fieldMap) {
    Swal.fire({
      title: "テスト送信中...",
      html: '<div style="color:#666;font-size:0.875rem;">' + escapeHtml(testEmail) + ' に送信しています...</div>',
      allowOutsideClick: false, allowEscapeKey: false, showConfirmButton: false,
      customClass: SWAL_CUSTOM_CLASS, didOpen: function () { Swal.showLoading(); },
    });

    try {
      var subject = replaceTemplatePlaceholders(editedSubject, fieldMap);
      var content = buildSendContent(editedBody, fieldMap);

      var payload = {
        personalizations: [{ to: [{ email: testEmail }], subject: "[テスト] " + subject }],
        from: { email: CONFIG.FROM_EMAIL, name: CONFIG.FROM_NAME },
        subject: "[テスト] " + subject,
        content: [{ type: content.type, value: content.value }],
      };

      return await new Promise(function (resolve) {
        kintone.proxy(
          "https://api.sendgrid.com/v3/mail/send", "POST",
          { Authorization: "Bearer " + CONFIG.SENDGRID_API_KEY, "Content-Type": "application/json" },
          JSON.stringify(payload),
          function (respBody, status) {
            if (status >= 200 && status < 300) {
              resolve(true);
            } else {
              var msg = "HTTP " + status;
              try {
                var p = JSON.parse(respBody);
                if (p.errors) msg += " - " + p.errors.map(function (e) { return e.message; }).join(", ");
              } catch (e) { msg += " - " + respBody; }
              console.error("テスト送信エラー:", msg);
              Swal.fire({
                title: "テスト送信失敗",
                html: '<div style="color:#c62300;font-size:0.8125rem;">' + escapeHtml(msg) + '</div>',
                icon: "error", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
              });
              resolve(false);
            }
          },
          function (error) {
            console.error("テスト送信通信エラー:", error);
            Swal.fire({
              title: "テスト送信失敗",
              html: '<div style="color:#c62300;font-size:0.8125rem;">通信エラー: ' + escapeHtml(String(error)) + '</div>',
              icon: "error", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
            });
            resolve(false);
          }
        );
      });
    } catch (error) {
      console.error("テスト送信エラー:", error);
      await Swal.fire({
        title: "テスト送信失敗",
        html: '<div style="color:#c62300;font-size:0.8125rem;">' + escapeHtml(error.message) + '</div>',
        icon: "error", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
      });
      return false;
    }
  }

  // ============================================================
  // テスト送信結果ダイアログ
  // ============================================================
  async function showTestSendResultDialog(testEmail) {
    var formatLabel = sendFormat === "html" ? "HTMLメール" : "プレーンテキスト";
    var result = await Swal.fire({
      title: "テスト送信完了",
      html: [
        '<div style="text-align:center;padding:8px 0;">',
        '<span class="sg-badge sg-badge--success">送信成功</span>',
        '<p style="margin-top:12px;color:#333;font-size:0.875rem;">',
        '<b>' + escapeHtml(testEmail) + '</b> にテストメールを送信しました。</p>',
        '<p style="color:#666;font-size:0.75rem;margin-top:4px;">送信形式: <b>' + formatLabel + '</b></p>',
        '<p style="color:#666;font-size:0.75rem;margin-top:8px;">',
        '受信トレイを確認してください。件名には [テスト] が付いています。<br>',
        '問題なければ「配信先選択へ →」を押してください。</p>',
        '</div>',
      ].join(""),
      icon: "success", iconColor: "#317500",
      customClass: {
        ...SWAL_CUSTOM_CLASS,
        denyButton: "swal2-custom-back",
      },
      backdrop: "rgba(0,0,0,0.4)", width: "44em",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "配信先選択へ →",
      denyButtonText: "もう一度テスト",
      cancelButtonText: "キャンセル",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      return "continue";
    } else if (result.isDenied) {
      return await showTestSendDialog();
    } else {
      return null;
    }
  }

  // ============================================================
  // Step: 配信先リスト選択
  // ============================================================
  function showRecordListDialog() {
    var displayCols = detectDisplayColumns();
    return Swal.fire({
      title: "④ 配信先を選択（" + allFetchedRecords.length + " 件表示中）",
      html: buildRecordListHtml(displayCols),
      customClass: {
        ...SWAL_CUSTOM_CLASS,
        denyButton: "swal2-custom-back",
      },
      backdrop: "rgba(0,0,0,0.4)", width: "60em",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "確認画面へ →",
      denyButtonText: "← 戻る",
      cancelButtonText: "キャンセル",
      reverseButtons: true,
      didOpen: function () { initRecordListEvents(); },
      preConfirm: function () {
        if (selectedRecordIds.size === 0) { Swal.showValidationMessage("1件以上選択してください"); return false; }
        return true;
      },
    }).then(function (result) {
      if (result.isConfirmed) return true;
      if (result.isDenied) return "back";
      return "cancel";
    });
  }

  function detectDisplayColumns() {
    var preferred = ["氏名", "name", "名前", "企業名", "事業所名", "所在地", CONFIG.FIELD_EMAIL];
    var cols = [];
    if (allFetchedRecords.length === 0) return cols;
    var firstRecord = allFetchedRecords[0];
    var excludeTypes = ["SUBTABLE", "FILE", "CREATOR", "MODIFIER", "CREATED_TIME", "UPDATED_TIME", "STATUS", "STATUS_ASSIGNEE", "CATEGORY"];
    var allFields = Object.keys(firstRecord).filter(function (fc) {
      if (fc === "$id" || fc === "$revision") return false;
      var field = firstRecord[fc];
      return field && field.type && excludeTypes.indexOf(field.type) < 0;
    });
    preferred.forEach(function (fc) { if (allFields.indexOf(fc) >= 0 && cols.indexOf(fc) < 0) cols.push(fc); });
    allFields.forEach(function (fc) { if (cols.length >= 6) return; if (cols.indexOf(fc) < 0) cols.push(fc); });
    return cols;
  }

  function buildRecordListHtml(displayCols) {
    if (allFetchedRecords.length === 0) return '<div class="sg-no-data">レコードがありません</div>';
    var headerCells = displayCols.map(function (fc) { return "<th>" + escapeHtml(fc) + "</th>"; }).join("");
    var rows = allFetchedRecords.map(function (r) {
      var id = r.$id.value, checked = selectedRecordIds.has(id) ? " checked" : "";
      var cells = displayCols.map(function (fc) { return "<td>" + escapeHtml(getVal(r, fc)) + "</td>"; }).join("");
      return '<tr data-id="' + id + '"><td><input type="checkbox" class="sg-list-checkbox sg-row-cb" data-id="' + id + '"' + checked + " /></td>" + cells + "</tr>";
    }).join("");
    return [
      '<div class="sg-list-container"><div class="sg-list-toolbar">',
      '<button type="button" class="sg-list-toolbar-btn" id="sg-select-all">全選択</button>',
      '<button type="button" class="sg-list-toolbar-btn" id="sg-deselect-all">全解除</button>',
      '<input type="text" class="sg-list-filter-input" id="sg-list-filter" placeholder="絞り込み" />',
      '<span class="sg-list-count" id="sg-list-count"></span></div>',
      '<div class="sg-list-scroll"><table class="sg-list-table" id="sg-list-table">',
      '<thead><tr><th><input type="checkbox" class="sg-list-checkbox" id="sg-header-cb" /></th>' + headerCells + "</tr></thead>",
      "<tbody>" + rows + "</tbody></table></div></div>",
    ].join("");
  }

  function initRecordListEvents() {
    var filterInput = document.getElementById("sg-list-filter");
    var headerCb = document.getElementById("sg-header-cb");
    var table = document.getElementById("sg-list-table");

    function updateCount() {
      var el = document.getElementById("sg-list-count");
      if (el) el.textContent = "選択: " + selectedRecordIds.size + " / " + allFetchedRecords.length + " 件";
    }
    function syncHeaderCb() {
      var cbs = table.querySelectorAll("tbody tr:not(.sg-row-hidden) .sg-row-cb");
      if (cbs.length === 0) { headerCb.checked = false; headerCb.indeterminate = false; return; }
      var allC = true, noneC = true;
      cbs.forEach(function (cb) { if (cb.checked) noneC = false; else allC = false; });
      headerCb.checked = allC; headerCb.indeterminate = !allC && !noneC;
    }
    table.querySelector("tbody").addEventListener("change", function (e) {
      if (!e.target.classList.contains("sg-row-cb")) return;
      if (e.target.checked) selectedRecordIds.add(e.target.dataset.id); else selectedRecordIds.delete(e.target.dataset.id);
      syncHeaderCb(); updateCount();
    });
    headerCb.addEventListener("change", function () {
      var checked = headerCb.checked;
      table.querySelectorAll("tbody tr:not(.sg-row-hidden) .sg-row-cb").forEach(function (cb) {
        cb.checked = checked;
        if (checked) selectedRecordIds.add(cb.dataset.id); else selectedRecordIds.delete(cb.dataset.id);
      });
      updateCount();
    });
    document.getElementById("sg-select-all").addEventListener("click", function () {
      table.querySelectorAll("tbody .sg-row-cb").forEach(function (cb) { cb.checked = true; selectedRecordIds.add(cb.dataset.id); });
      syncHeaderCb(); updateCount();
    });
    document.getElementById("sg-deselect-all").addEventListener("click", function () {
      table.querySelectorAll("tbody .sg-row-cb").forEach(function (cb) { cb.checked = false; });
      selectedRecordIds.clear(); syncHeaderCb(); updateCount();
    });
    filterInput.addEventListener("input", function () {
      var kw = filterInput.value.trim().toLowerCase();
      table.querySelectorAll("tbody tr").forEach(function (row) {
        if (!kw) { row.classList.remove("sg-row-hidden"); return; }
        var cells = row.querySelectorAll("td"); var text = "";
        for (var i = 1; i < cells.length; i++) text += " " + cells[i].textContent.toLowerCase();
        if (text.indexOf(kw) >= 0) row.classList.remove("sg-row-hidden"); else row.classList.add("sg-row-hidden");
      });
      syncHeaderCb();
    });
    updateCount(); syncHeaderCb();
  }

  // ============================================================
  // Step: 最終確認
  // ============================================================
  function showConfirmDialog(selectedRecords) {
    var displayCols = detectDisplayColumns().slice(0, 4);
    var headerCells = displayCols.map(function (fc) { return "<th>" + escapeHtml(fc) + "</th>"; }).join("");
    var rows = selectedRecords.map(function (r, i) {
      var cells = displayCols.map(function (fc) { return "<td>" + escapeHtml(getVal(r, fc)) + "</td>"; }).join("");
      return "<tr><td>" + (i + 1) + "</td>" + cells + "</tr>";
    }).join("");
    var templateDisplay = selectedTemplateId ? escapeHtml(selectedTemplateName) : "テンプレートなし";
    var bodyPreview = editedBody.length > 200 ? escapeHtml(editedBody.substring(0, 200)) + "..." : escapeHtml(editedBody);

    var formatDisplay;
    if (sendFormat === "html") {
      formatDisplay = useHtmlTemplate ? "HTMLメール（テンプレートHTML）" : "HTMLメール（テキスト→HTML変換）";
    } else {
      formatDisplay = "プレーンテキスト";
    }

    var html = [
      '<div><div class="sg-confirm-summary">',
      "<span>件名: <b>" + escapeHtml(editedSubject) + "</b></span>",
      "<span>テンプレート: " + templateDisplay + "</span>",
      "<span>送信形式: <b>" + escapeHtml(formatDisplay) + "</b></span>",
      '<span style="font-size:0.75rem;color:#666;">本文: ' + bodyPreview + "</span>",
      '<span>配信先: <span class="sg-confirm-summary-count">' + selectedRecords.length + "</span> 件</span></div>",
      '<div class="sg-confirm-scroll"><table class="sg-confirm-table">',
      "<thead><tr><th>#</th>" + headerCells + "</tr></thead>",
      "<tbody>" + rows + "</tbody></table></div>",
      '<div class="sg-confirm-warning">上記の配信先にメールを一斉送信します。この操作は取り消せません。</div></div>',
    ].join("");

    return Swal.fire({
      title: "⑤ 配信内容の最終確認", html: html, icon: "warning", iconColor: "#c62300",
      backdrop: "rgba(0,0,0,0.4)", width: "56em",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "配信を実行",
      denyButtonText: "← 戻る",
      cancelButtonText: "キャンセル",
      customClass: {
        ...SWAL_CUSTOM_CLASS,
        confirmButton: "swal2-custom-deny",
        denyButton: "swal2-custom-back",
      },
      reverseButtons: true, focusCancel: true,
    }).then(function (result) {
      if (result.isConfirmed) return true;
      if (result.isDenied) return "back";
      return "cancel";
    });
  }

  // ============================================================
  // 送信実行 + 履歴登録
  // ============================================================
  async function executeSend(selectedRecords) {
    Swal.fire({
      title: "配信中...",
      html: '<div style="color:#666;font-size:0.875rem;">SendGrid API にリクエスト送信中...</div>',
      allowOutsideClick: false, allowEscapeKey: false, showConfirmButton: false,
      customClass: SWAL_CUSTOM_CLASS, didOpen: function () { Swal.showLoading(); },
    });

    var subject = editedSubject;
    var bodyTemplate = editedBody;
    var logLines = [];
    var successCount = 0;
    var failCount = 0;
    var now = new Date().toLocaleString("ja-JP");

    var formatLogLabel;
    if (sendFormat === "html") {
      formatLogLabel = useHtmlTemplate ? "HTMLメール（テンプレートHTML）" : "HTMLメール（テキスト→HTML変換）";
    } else {
      formatLogLabel = "プレーンテキスト";
    }

    logLines.push("配信開始: " + now);
    logLines.push("件名: " + subject);
    logLines.push("送信形式: " + formatLogLabel);
    logLines.push("配信対象: " + selectedRecords.length + " 件");
    logLines.push("─".repeat(30));

    try {
      var sendTargets = [];
      selectedRecords.forEach(function (r) {
        var addr = getVal(r, CONFIG.FIELD_EMAIL).trim();
        var fm = recordToFieldMap(r);
        var replacedSubject = replaceTemplatePlaceholders(subject, fm);
        var content = buildSendContent(bodyTemplate, fm);
        sendTargets.push({
          recordId: r.$id.value,
          email: addr,
          subject: replacedSubject,
          contentType: content.type,
          contentValue: content.value,
        });
      });

      var validTargets = sendTargets.filter(function (t) { return t.email; });
      var invalidTargets = sendTargets.filter(function (t) { return !t.email; });

      invalidTargets.forEach(function (t) {
        logLines.push("[SKIP] ID:" + t.recordId + " - メールアドレスが空");
        failCount++;
      });

      if (validTargets.length === 0) {
        logLines.push("[ERROR] 有効なメールアドレスが0件");
        await saveHistory(selectedRecords, logLines.join("\n"));
        await Swal.fire({
          title: "送信エラー", text: "有効なメールアドレスが見つかりませんでした。",
          icon: "error", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
        });
        return;
      }

      var BATCH_SIZE = 10;
      for (var i = 0; i < validTargets.length; i += BATCH_SIZE) {
        var batch = validTargets.slice(i, i + BATCH_SIZE);
        var results = await Promise.allSettled(batch.map(function (target) {
          var payload = {
            personalizations: [{ to: [{ email: target.email }], subject: target.subject }],
            from: { email: CONFIG.FROM_EMAIL, name: CONFIG.FROM_NAME },
            subject: target.subject,
            content: [{ type: target.contentType, value: target.contentValue }],
          };
          return new Promise(function (resolve, reject) {
            kintone.proxy(
              "https://api.sendgrid.com/v3/mail/send", "POST",
              { Authorization: "Bearer " + CONFIG.SENDGRID_API_KEY, "Content-Type": "application/json" },
              JSON.stringify(payload),
              function (respBody, status) {
                if (status >= 200 && status < 300) resolve({ target: target });
                else {
                  var msg = "HTTP " + status;
                  try { var p = JSON.parse(respBody); if (p.errors) msg += " - " + p.errors.map(function (e) { return e.message; }).join(", "); }
                  catch (e) { msg += " - " + respBody; }
                  reject({ target: target, message: msg });
                }
              },
              function (error) { reject({ target: target, message: "通信エラー: " + error }); }
            );
          });
        }));

        results.forEach(function (result) {
          if (result.status === "fulfilled") {
            var t = result.value.target;
            logLines.push("[OK] ID:" + t.recordId + " → " + t.email);
            successCount++;
          } else {
            var r = result.reason;
            logLines.push("[FAIL] ID:" + r.target.recordId + " → " + r.target.email + " | " + r.message);
            failCount++;
          }
        });
      }

      logLines.push("─".repeat(30));
      logLines.push("配信完了: " + new Date().toLocaleString("ja-JP"));
      logLines.push("成功: " + successCount + " 件 / 失敗: " + failCount + " 件");

      await saveHistory(selectedRecords, logLines.join("\n"));

      var hasErrors = failCount > 0;
      await Swal.fire({
        title: "配信完了",
        html: '<div style="text-align:center;padding:8px 0;">' +
          '<span class="sg-badge sg-badge--success">SUCCESS</span>' +
          '<p style="margin-top:12px;color:#333;font-size:0.875rem;">' +
          "成功: <b>" + successCount + "</b> 件" +
          (hasErrors ? " / 失敗: <b style='color:#c62300;'>" + failCount + "</b> 件" : "") + "</p>" +
          '<p style="color:#666;font-size:0.75rem;margin-top:4px;">送信履歴はアプリ122に記録しました。</p>' +
          '<p style="color:#666;font-size:0.75rem;">到達確認はSendGridのActivity画面で行ってください。</p></div>',
        icon: hasErrors ? "warning" : "success",
        iconColor: hasErrors ? "#e67e22" : "#317500",
        confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
      });

    } catch (error) {
      console.error("SendGrid送信エラー:", error);
      logLines.push("[CRITICAL] " + (error.message || "予期せぬエラー"));
      logLines.push("配信中断: " + new Date().toLocaleString("ja-JP"));

      try { await saveHistory(selectedRecords, logLines.join("\n")); } catch (e) { console.error("履歴保存エラー:", e); }

      await Swal.fire({
        title: "配信エラー",
        html: '<div style="text-align:center;padding:8px 0;"><span class="sg-badge sg-badge--error">ERROR</span>' +
          '<p style="margin-top:12px;color:#c62300;font-size:0.875rem;font-weight:700;">配信に失敗しました。</p>' +
          '<div style="background:#fef6f4;border:1px solid #f9c9be;border-radius:4px;padding:12px;margin-top:12px;text-align:left;font-size:0.75rem;color:#666;word-break:break-all;">' +
          escapeHtml(error.message) + "</div></div>",
        icon: "error", iconColor: "#c62300", confirmButtonText: "閉じる", customClass: SWAL_CUSTOM_CLASS,
      });
    }
  }

  // ============================================================
  // 送信履歴をアプリ122に登録
  // ============================================================
  async function saveHistory(selectedRecords, logText) {
    try {
      var tableRows = selectedRecords.map(function (r) {
        var row = { value: {} };
        row.value[CONFIG.HISTORY_FIELD_TABLE_ID] = { value: r.$id.value };
        return row;
      });

      var body = {
        app: CONFIG.HISTORY_APP_ID,
        record: {},
      };
      body.record[CONFIG.HISTORY_FIELD_SUBJECT] = { value: editedSubject };
      body.record[CONFIG.HISTORY_FIELD_BODY] = { value: editedBody };
      body.record[CONFIG.HISTORY_FIELD_TABLE] = { value: tableRows };
      body.record[CONFIG.HISTORY_FIELD_LOG] = { value: logText };

      await kintone.api(kintone.api.url("/k/v1/record", true), "POST", body);
    } catch (error) {
      console.error("送信履歴登録エラー:", error);
    }
  }

  // ============================================================
  // ユーティリティ
  // ============================================================
  function getVal(record, fieldCode) {
    if (!record || !record[fieldCode]) return "";
    var v = record[fieldCode].value;
    if (v === null || v === undefined) return "";
    if (Array.isArray(v)) return v.join(", ");
    if (typeof v === "object" && v.name !== undefined) return v.name;
    return String(v);
  }
  function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }
  function escapeAttr(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#039;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
})();
