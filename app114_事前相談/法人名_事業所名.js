(function() {
  'use strict';

  console.log('=== Kintone サジェスト機能 v13 (スクロール対策版) ===');

  const CONFIG = {
    // 検索に使うIDフィールドのコード
    idField: 'ID',
    
    // 画面に表示されている「項目名（ラベル）」
    corporationLabel: '法人名', 
    officeLabel: '事業所名',

    // 参照先アプリ（データ元）の設定
    referenceAppId: 13,
    referenceIdField: 'ID',
    tableField: 'テーブル',
    referenceCorporationField: '法人',
    referenceOfficeField: '事業所名'
  };

  let masterData = null;
  let lastIdValue = null;
  let monitorInterval = null;
  let suggestMenus = { corporation: null, office: null };

  // ========== ページ読み込み時 ==========
  kintone.events.on(['app.record.create.show', 'app.record.edit.show'], function(event) {
    lastIdValue = event.record[CONFIG.idField].value;
    if (lastIdValue) fetchMasterData(lastIdValue);

    // 描画完了を待ってセットアップ
    setTimeout(setupFieldsByLabel, 800);
    setTimeout(startMonitoringId, 1000);
    
    // ★スクロールしたらメニューを閉じるイベントを追加
    window.addEventListener('scroll', closeAllMenus, true);

    return event;
  });

  // ========== フィールド特定 (ラベル名から探す) ==========
  function setupFieldsByLabel() {
    const labels = document.querySelectorAll('.control-label-text-gaia, .subtable-label-gaia');
    labels.forEach(labelEl => {
      const text = labelEl.innerText.trim();
      
      if (text === CONFIG.corporationLabel) {
        const input = findInputFromLabel(labelEl);
        if (input) setupSingleField(input, 'corporation');
      }
      
      if (text === CONFIG.officeLabel) {
        const input = findInputFromLabel(labelEl);
        if (input) setupSingleField(input, 'office');
      }
    });
    createSuggestMenus();
  }

  function findInputFromLabel(labelEl) {
    let parent = labelEl.closest('.control-gaia, .subtable-operation-gaia');
    if (!parent) parent = labelEl.closest('td') || labelEl.closest('.field-gaia');
    
    if (parent) {
        const inputs = parent.getElementsByTagName('input');
        for (let i = 0; i < inputs.length; i++) {
            if (inputs[i].type === 'text') return inputs[i];
        }
    }
    return null;
  }

  // ========== メニュー作成 ==========
  function createSuggestMenus() {
    ['corporation', 'office'].forEach(type => {
      let menu = document.getElementById(`suggest_${type}`);
      if (menu) menu.remove();
      menu = document.createElement('div');
      menu.id = `suggest_${type}`;
      // ★ fixed -> absolute に変更し、ページに埋め込む形にする
      menu.style.cssText = `position:absolute; background:white; border:1px solid #ddd; border-radius:4px; max-height:250px; overflow-y:auto; display:none; z-index:100000; box-shadow:0 4px 12px rgba(0,0,0,0.15); min-width:200px; font-family:sans-serif;`;
      document.body.appendChild(menu);
      suggestMenus[type] = menu;
    });
  }

  // ========== イベント設定 ==========
  function setupSingleField(el, type) {
    el.setAttribute('autocomplete', 'off');

    el.addEventListener('focus', function() { showSuggestMenu(type, this, true); });
    el.addEventListener('input', function() { showSuggestMenu(type, this, false); });
    
    // フォーカスが外れたら閉じる
    el.addEventListener('blur', function() {
      setTimeout(() => { 
          if(suggestMenus[type]) suggestMenus[type].style.display = 'none'; 
      }, 200);
    });
    
    el.addEventListener('keydown', function(e) { handleKeyboard(e, type, el); });
  }

  // ========== サジェスト表示 ==========
  function showSuggestMenu(fieldType, inputElement, showAll) {
    if (!masterData) return;
    const list = fieldType === 'corporation' ? masterData.corporations : masterData.offices;
    let filtered = list;

    if (!showAll && inputElement.value.trim() !== '') {
      filtered = list.filter(item => item.toLowerCase().includes(inputElement.value.trim().toLowerCase()));
    }

    if (filtered.length === 0) {
      suggestMenus[fieldType].style.display = 'none';
      return;
    }

    const menu = suggestMenus[fieldType];
    menu.innerHTML = '';

    filtered.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = 'suggest_item';
      div.textContent = item;
      div.style.cssText = 'padding:8px 12px; cursor:pointer; border-bottom:1px solid #f9f9f9; font-size:14px; color:#333;';
      div.onmouseenter = () => div.style.backgroundColor = '#eef';
      div.onmouseleave = () => { if(!div.classList.contains('sel')) div.style.backgroundColor = 'white'; };
      
      div.onmousedown = (e) => {
        e.preventDefault();
        selectSuggest(fieldType, item, inputElement);
      };
      menu.appendChild(div);
    });

    // ★ 位置計算を変更（スクロール量を加算して絶対位置にする）
    const rect = inputElement.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    menu.style.top = (rect.bottom + scrollTop + 2) + 'px';
    menu.style.left = (rect.left + scrollLeft) + 'px';
    menu.style.width = Math.max(rect.width, 200) + 'px';
    menu.style.display = 'block';
  }

  // ========== メニューを強制的に閉じる ==========
  function closeAllMenus() {
      if(suggestMenus.corporation) suggestMenus.corporation.style.display = 'none';
      if(suggestMenus.office) suggestMenus.office.style.display = 'none';
  }

  // ========== 選択時の処理 ==========
  function selectSuggest(fieldType, selectedValue, inputElement) {
    inputElement.value = selectedValue;
    suggestMenus[fieldType].style.display = 'none';

    // DOMイベント発火
    const event = new Event('change', { bubbles: true });
    inputElement.dispatchEvent(event);

    // 相互補完
    if (fieldType === 'corporation' && masterData.mapping[selectedValue]) {
        const related = masterData.mapping[selectedValue][0];
        updateOtherFieldByLabel(CONFIG.officeLabel, related);
    } else if (fieldType === 'office' && masterData.mapping[selectedValue]) {
        const related = masterData.mapping[selectedValue][0];
        updateOtherFieldByLabel(CONFIG.corporationLabel, related);
    }
  }

  function updateOtherFieldByLabel(labelName, value) {
     const labels = document.querySelectorAll('.control-label-text-gaia, .subtable-label-gaia');
     labels.forEach(labelEl => {
        if (labelEl.innerText.trim() === labelName) {
            const input = findInputFromLabel(labelEl);
            if (input) {
                input.value = value;
                const event = new Event('change', { bubbles: true });
                input.dispatchEvent(event);
            }
        }
     });
  }

  // ========== キーボード操作 ==========
  function handleKeyboard(e, fieldType, inputElement) {
    const menu = suggestMenus[fieldType];
    if (menu.style.display === 'none') return;
    const items = menu.querySelectorAll('.suggest_item');
    if (!items.length) return;

    let idx = -1;
    items.forEach((item, i) => { if(item.classList.contains('sel')) idx = i; });

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        idx = (idx + 1) % items.length;
        highlight(items, idx);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        idx = (idx - 1 + items.length) % items.length;
        highlight(items, idx);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (idx >= 0) selectSuggest(fieldType, items[idx].textContent, inputElement);
    }
  }

  function highlight(items, index) {
    items.forEach((item, i) => {
        if (i === index) {
            item.style.backgroundColor = '#eef';
            item.classList.add('sel');
            item.scrollIntoView({ block: 'nearest' });
        } else {
            item.style.backgroundColor = 'white';
            item.classList.remove('sel');
        }
    });
  }

  // ========== ID監視 ==========
  function startMonitoringId() {
    if (monitorInterval) clearInterval(monitorInterval);
    monitorInterval = setInterval(() => {
        try {
            const record = kintone.app.record.get();
            if(!record) return;
            const current = record.record[CONFIG.idField].value;
            if (current && current !== lastIdValue) {
                lastIdValue = current;
                fetchMasterData(current);
            }
        } catch(e) {}
    }, 500);
  }

  // ========== データ取得 ==========
  function fetchMasterData(idValue) {
    kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', {
      app: CONFIG.referenceAppId,
      query: `${CONFIG.referenceIdField} = "${idValue}"`,
      fields: [CONFIG.tableField]
    }).then(resp => {
      const corporations = [], offices = [], mapping = {};
      if (resp.records.length > 0) {
        resp.records.forEach(rec => {
          if (rec[CONFIG.tableField] && rec[CONFIG.tableField].value) {
            rec[CONFIG.tableField].value.forEach(row => {
              const c = row.value[CONFIG.referenceCorporationField].value;
              const o = row.value[CONFIG.referenceOfficeField].value;
              if (c) { if(!corporations.includes(c)) corporations.push(c); if(!mapping[c]) mapping[c]=[]; if(o && !mapping[c].includes(o)) mapping[c].push(o); }
              if (o) { if(!offices.includes(o)) offices.push(o); if(!mapping[o]) mapping[o]=[]; if(c && !mapping[o].includes(c)) mapping[o].push(c); }
            });
          }
        });
        masterData = { corporations, offices, mapping };
      } else { masterData = null; }
    });
  }
})();