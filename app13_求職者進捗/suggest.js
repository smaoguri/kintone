(function () {
  'use strict';

  // ========== 設定 ==========
  const FIELD_CODE = '応募元サービス';
  const SUGGEST_LIST = ['Indeed', 'Qmate', 'lp','求人ボックス','リファラル'];
  // ===========================

  const SUGGEST_CONTAINER_ID = 'suggest-oubo-container';

  function attachSuggest() {
    let existing = document.getElementById(SUGGEST_CONTAINER_ID);
    if (existing) existing.remove();

    let input = null;

    let fieldEl = kintone.app.record.getFieldElement(FIELD_CODE);
    if (fieldEl) {
      input = fieldEl.querySelector('input[type="text"]') || fieldEl.querySelector('input');
    }
    if (!input) {
      let fieldDiv = document.querySelector('[data-field-code="' + FIELD_CODE + '"]');
      if (fieldDiv) {
        input = fieldDiv.querySelector('input[type="text"]') || fieldDiv.querySelector('input');
      }
    }
    if (!input) {
      let labels = document.querySelectorAll('.control-label-field-gaia, .control-label-gaia');
      for (let i = 0; i < labels.length; i++) {
        if (labels[i].textContent.trim() === '応募元サービス') {
          let parent = labels[i].closest('.control-gaia') || labels[i].parentElement;
          if (parent) {
            input = parent.querySelector('input[type="text"]') || parent.querySelector('input');
            if (input) break;
          }
        }
      }
    }

    if (!input) return false;

    input.removeAttribute('list');

    let inputWidth = input.offsetWidth;

    let container = document.createElement('div');
    container.id = SUGGEST_CONTAINER_ID;
    container.className = 'suggest-dropdown';
    container.style.display = 'none';
    container.style.width = inputWidth + 'px';
    document.body.appendChild(container);

    function positionDropdown() {
      let rect = input.getBoundingClientRect();
      container.style.top = (rect.bottom + window.scrollY + 2) + 'px';
      container.style.left = (rect.left + window.scrollX) + 'px';
      container.style.width = rect.width + 'px';
    }

    function renderSuggest(filter) {
      container.innerHTML = '';
      let keyword = (filter || '').toLowerCase();
      let matched = SUGGEST_LIST.filter(function (item) {
        return !keyword || item.toLowerCase().indexOf(keyword) !== -1;
      });

      if (matched.length === 0) {
        container.style.display = 'none';
        return;
      }

      matched.forEach(function (item, index) {
        let div = document.createElement('div');
        div.className = 'suggest-item';
        div.textContent = item;
        if (index < matched.length - 1) {
          div.style.borderBottom = '1px solid #f0f0f0';
        }
        div.addEventListener('mousedown', function (e) {
          e.preventDefault();
          input.value = item;
          let evt = new Event('change', { bubbles: true });
          input.dispatchEvent(evt);
          container.style.display = 'none';
        });
        container.appendChild(div);
      });

      positionDropdown();
      container.style.display = 'block';
    }

    input.addEventListener('focus', function () {
      renderSuggest(input.value);
    });

    input.addEventListener('input', function () {
      renderSuggest(input.value);
    });

    input.addEventListener('blur', function () {
      setTimeout(function () {
        container.style.display = 'none';
      }, 150);
    });

    window.addEventListener('scroll', function () {
      if (container.style.display === 'block') {
        positionDropdown();
      }
    }, true);

    return true;
  }

  // ========== スタイル（サジェスト + SweetAlert2風ポップアップ） ==========
  let style = document.createElement('style');
  style.textContent =
    // サジェストUI
    '.suggest-dropdown {' +
    '  position: absolute;' +
    '  z-index: 10000;' +
    '  background: #fff;' +
    '  border: 1px solid #d9d9d9;' +
    '  border-radius: 6px;' +
    '  box-shadow: 0 6px 20px rgba(0,0,0,0.08);' +
    '  max-height: 180px;' +
    '  overflow-y: auto;' +
    '  padding: 0;' +
    '}' +
    '.suggest-item {' +
    '  padding: 9px 14px;' +
    '  font-size: 13px;' +
    '  color: #333;' +
    '  cursor: pointer;' +
    '  transition: background 0.12s ease;' +
    '  letter-spacing: 0.02em;' +
    '}' +
    '.suggest-item:hover {' +
    '  background: #f5f8fa;' +
    '  color: #1a73e8;' +
    '}' +

    // SweetAlert2風ポップアップ
    '.swal-overlay {' +
    '  position: fixed;' +
    '  top: 0; left: 0; right: 0; bottom: 0;' +
    '  background: rgba(0,0,0,0.4);' +
    '  z-index: 99999;' +
    '  display: flex;' +
    '  align-items: center;' +
    '  justify-content: center;' +
    '  animation: swalFadeIn 0.2s ease;' +
    '}' +
    '@keyframes swalFadeIn {' +
    '  from { opacity: 0; }' +
    '  to { opacity: 1; }' +
    '}' +
    '@keyframes swalPopIn {' +
    '  from { transform: scale(0.7); opacity: 0; }' +
    '  to { transform: scale(1); opacity: 1; }' +
    '}' +
    '.swal-modal {' +
    '  background: #fff;' +
    '  border-radius: 16px;' +
    '  padding: 32px 28px 24px;' +
    '  width: 380px;' +
    '  max-width: 90vw;' +
    '  text-align: center;' +
    '  box-shadow: 0 12px 48px rgba(0,0,0,0.15);' +
    '  animation: swalPopIn 0.3s ease;' +
    '}' +
    '.swal-icon-warning {' +
    '  width: 72px;' +
    '  height: 72px;' +
    '  margin: 0 auto 16px;' +
    '  border-radius: 50%;' +
    '  border: 3px solid #f8bb86;' +
    '  display: flex;' +
    '  align-items: center;' +
    '  justify-content: center;' +
    '}' +
    '.swal-icon-warning span {' +
    '  font-size: 42px;' +
    '  font-weight: 700;' +
    '  color: #f8bb86;' +
    '  line-height: 1;' +
    '}' +
    '.swal-title {' +
    '  font-size: 20px;' +
    '  font-weight: 600;' +
    '  color: #595959;' +
    '  margin-bottom: 10px;' +
    '}' +
    '.swal-text {' +
    '  font-size: 14px;' +
    '  color: #888;' +
    '  margin-bottom: 24px;' +
    '  line-height: 1.6;' +
    '}' +
    '.swal-btn {' +
    '  display: inline-block;' +
    '  padding: 10px 32px;' +
    '  font-size: 14px;' +
    '  font-weight: 600;' +
    '  color: #fff;' +
    '  background: #3085d6;' +
    '  border: none;' +
    '  border-radius: 6px;' +
    '  cursor: pointer;' +
    '  transition: background 0.15s ease;' +
    '}' +
    '.swal-btn:hover {' +
    '  background: #2672bf;' +
    '}';
  document.head.appendChild(style);

  // ========== SweetAlert2風ポップアップ関数 ==========
  function showWarning(title, text) {
    return new Promise(function (resolve) {
      let overlay = document.createElement('div');
      overlay.className = 'swal-overlay';
      overlay.innerHTML =
        '<div class="swal-modal">' +
        '  <div class="swal-icon-warning"><span>!</span></div>' +
        '  <div class="swal-title">' + title + '</div>' +
        '  <div class="swal-text">' + text + '</div>' +
        '  <button class="swal-btn">OK</button>' +
        '</div>';

      overlay.querySelector('.swal-btn').addEventListener('click', function () {
        overlay.remove();
        resolve();
      });

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          overlay.remove();
          resolve();
        }
      });

      document.body.appendChild(overlay);
    });
  }

  // ========== イベント登録 ==========

  // サジェスト表示
  let showEvents = [
    'app.record.create.show',
    'app.record.edit.show'
  ];

  kintone.events.on(showEvents, function (event) {
    let retryCount = 0;
    let maxRetry = 20;
    let timer = setInterval(function () {
      retryCount++;
      if (attachSuggest() || retryCount >= maxRetry) {
        clearInterval(timer);
      }
    }, 500);
    return event;
  });

  // 新規登録の保存時バリデーション
  kintone.events.on('app.record.create.submit', function (event) {
    let value = event.record[FIELD_CODE].value;

    if (!value || value.trim() === '') {
      showWarning(
        '入力漏れがあります',
        '「応募元サービス」を入力してください'
      );
      return false;
    }

    return event;
  });
})();
