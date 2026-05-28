(function() {
    'use strict';
  
    // グローバル設定オブジェクト
    const CONFIG = {
      APP_ID: 13, // 求職者情報取得先のアプリID
      QUERY_BASE: 'ACT in ("ON")',
      STORAGE_KEY: 'selectedCandidatesCache'
    };
  
    // -------------------------------
    // 保存済み候補者一覧更新用の関数群
    // -------------------------------
    function updateSavedCandidatesDisplay() {
      const tbody = document.getElementById('savedCandidatesTbody');
      if (!tbody) return;
      let html = '';
      const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (cached) {
        const candidates = JSON.parse(cached);
        console.log('保存済み候補者情報:', candidates);
        candidates.forEach(function(candidate, index) {
          html += `<tr>
            <td style="padding:8px; border:1px solid #d1d5da;">${candidate.id}</td>
            <td style="padding:8px; border:1px solid #d1d5da;">${candidate.name}</td>
            <td style="padding:8px; border:1px solid #d1d5da; text-align:center;">
              <button data-index="${index}" style="padding:4px 8px; border:none; border-radius:4px; background-color:#d73a49; color:#fff; cursor:pointer;">削除</button>
            </td>
          </tr>`;
        });
      } else {
        html = `<tr><td colspan="3" style="padding:8px; border:1px solid #d1d5da; text-align:center;">なし</td></tr>`;
      }
      tbody.innerHTML = html;
      const deleteButtons = tbody.querySelectorAll('button[data-index]');
      deleteButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
          const idx = parseInt(this.getAttribute('data-index'), 10);
          deleteCandidate(idx);
        });
      });
    }
  
    function deleteCandidate(index) {
      const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (cached) {
        let candidates = JSON.parse(cached);
        console.log('削除前の候補者情報:', candidates);
        candidates.splice(index, 1);
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(candidates));
        console.log('削除後の候補者情報:', candidates);
        updateSavedCandidatesDisplay();
      }
    }
  
    /* ==============================
       候補者検索ウィジェット（一覧画面用）
    ============================== */
    kintone.events.on('app.record.index.show', function(event) {
      console.log('一覧画面表示イベント発火（候補者検索ウィジェット）');
      // 既存ウィジェットがあれば削除
      const existingWidget = document.getElementById('custom-candidate-selector');
      if (existingWidget) {
        existingWidget.remove();
      }
      const headerSpace = kintone.app.getHeaderSpaceElement();
      if (!headerSpace) return event;
  
      // ウィジェットコンテナ作成
      const widgetContainer = document.createElement('div');
      widgetContainer.id = 'custom-candidate-selector';
      widgetContainer.style.margin = '10px 0';
      widgetContainer.style.border = '1px solid #e3e7e8';
      widgetContainer.style.borderRadius = '8px';
      widgetContainer.style.backgroundColor = '#ffffff';
      widgetContainer.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
      widgetContainer.style.maxWidth = '700px';
      widgetContainer.style.fontFamily = '"Segoe UI", sans-serif';
  
      // ヘッダー（クリックで開閉）
      const widgetHeader = document.createElement('div');
      widgetHeader.style.padding = '12px 16px';
      widgetHeader.style.display = 'flex';
      widgetHeader.style.justifyContent = 'space-between';
      widgetHeader.style.alignItems = 'center';
      widgetHeader.style.cursor = 'pointer';
      widgetHeader.style.borderBottom = '1px solid #e3e7e8';
      widgetHeader.style.backgroundColor = '#f5f7fa';
      widgetHeader.style.borderRadius = '8px 8px 0 0';
      const headerTitle = document.createElement('h3');
      headerTitle.textContent = '求職者検索';
      headerTitle.style.margin = '0';
      headerTitle.style.fontSize = '16px';
      headerTitle.style.fontWeight = '600';
      widgetHeader.appendChild(headerTitle);
      const toggleIcon = document.createElement('span');
      // 初期は閉じた状態
      toggleIcon.textContent = '▼';
      toggleIcon.style.transition = 'transform 0.3s';
      widgetHeader.appendChild(toggleIcon);
      widgetContainer.appendChild(widgetHeader);
  
      // コンテンツエリア（初期は閉じた状態）
      const widgetContent = document.createElement('div');
      widgetContent.style.padding = '16px';
      widgetContent.style.display = 'none';
  
      // タブコンテナ（上部に配置）
      const tabContainer = document.createElement('div');
      tabContainer.style.display = 'flex';
      tabContainer.style.marginBottom = '12px';
      tabContainer.style.borderBottom = '1px solid #e3e7e8';
      const idTab = document.createElement('div');
      idTab.textContent = 'ID検索';
      idTab.style.padding = '8px 12px';
      idTab.style.cursor = 'pointer';
      idTab.style.borderRadius = '4px 4px 0 0';
      idTab.style.backgroundColor = '#f5f7fa';
      idTab.style.border = '1px solid #e3e7e8';
      idTab.style.borderBottom = 'none';
      idTab.style.marginRight = '4px';
      const nameTab = document.createElement('div');
      nameTab.textContent = '氏名検索';
      nameTab.style.padding = '8px 12px';
      nameTab.style.cursor = 'pointer';
      nameTab.style.borderRadius = '4px 4px 0 0';
      nameTab.style.backgroundColor = '#ffffff';
      nameTab.style.border = '1px solid #e3e7e8';
      nameTab.style.borderBottom = 'none';
      tabContainer.appendChild(idTab);
      tabContainer.appendChild(nameTab);
      widgetContent.appendChild(tabContainer);
  
      // 検索エリア：検索入力、検索ボタン、保存済み候補者全削除ボタン
      const searchArea = document.createElement('div');
      searchArea.style.display = 'flex';
      searchArea.style.gap = '12px';
      searchArea.style.marginBottom = '16px';
      const searchInput = document.createElement('input');
      searchInput.type = 'text';
      searchInput.placeholder = 'IDを入力';
      searchInput.className = 'kintoneplugin-input-text';
      searchInput.style.flex = '1';
      searchInput.style.padding = '8px';
      searchInput.style.border = '1px solid #d1d5da';
      searchInput.style.borderRadius = '4px';
      const searchButton = document.createElement('button');
      searchButton.textContent = '検索';
      searchButton.className = 'kintoneplugin-button-normal';
      searchButton.style.padding = '8px 12px';
      searchButton.style.border = 'none';
      searchButton.style.borderRadius = '4px';
      searchButton.style.backgroundColor = '#0366d6';
      searchButton.style.color = '#fff';
      searchButton.style.cursor = 'pointer';
      const searchClearButton = document.createElement('button');
      searchClearButton.textContent = '保存済み候補者全削除';
      searchClearButton.className = 'kintoneplugin-button-normal';
      searchClearButton.style.padding = '8px 12px';
      searchClearButton.style.border = 'none';
      searchClearButton.style.borderRadius = '4px';
      searchClearButton.style.backgroundColor = '#d73a49';
      searchClearButton.style.color = '#fff';
      searchClearButton.style.cursor = 'pointer';
      searchArea.appendChild(searchInput);
      searchArea.appendChild(searchButton);
      searchArea.appendChild(searchClearButton);
      widgetContent.appendChild(searchArea);
  
      // 検索モード初期は "id"
      let searchMode = 'id';
      function switchTab(mode) {
        if (mode === 'id') {
          idTab.style.backgroundColor = '#f5f7fa';
          nameTab.style.backgroundColor = '#ffffff';
          searchInput.placeholder = 'IDを入力';
          searchMode = 'id';
        } else {
          idTab.style.backgroundColor = '#ffffff';
          nameTab.style.backgroundColor = '#f5f7fa';
          searchInput.placeholder = '氏名を入力';
          searchMode = 'name';
        }
      }
      idTab.addEventListener('click', function() { switchTab('id'); });
      nameTab.addEventListener('click', function() { switchTab('name'); });
  
      // 結果表示エリア（候補者一覧）
      const resultContainer = document.createElement('div');
      resultContainer.style.marginBottom = '16px';
      resultContainer.style.display = 'none';
      const selectorContainer = document.createElement('div');
      selectorContainer.style.display = 'flex';
      selectorContainer.style.flexWrap = 'wrap';
      selectorContainer.style.gap = '12px';
      selectorContainer.style.maxHeight = '200px';
      selectorContainer.style.overflowY = 'auto';
      selectorContainer.style.marginBottom = '12px';
      selectorContainer.style.padding = '8px';
      selectorContainer.style.border = '1px solid #d1d5da';
      selectorContainer.style.borderRadius = '4px';
      selectorContainer.style.backgroundColor = '#fafbfc';
      resultContainer.appendChild(selectorContainer);
      const resultMessage = document.createElement('div');
      resultMessage.style.marginTop = '4px';
      resultMessage.style.fontSize = '14px';
      resultContainer.appendChild(resultMessage);
      widgetContent.appendChild(resultContainer);
  
      // ボタンコンテナ（追加ボタン、選択クリアボタン）
      const buttonContainer = document.createElement('div');
      buttonContainer.style.display = 'flex';
      buttonContainer.style.gap = '12px';
      buttonContainer.style.display = 'none';
      widgetContent.appendChild(buttonContainer);
      const addButton = document.createElement('button');
      addButton.textContent = '選択した求職者を追加';
      addButton.className = 'kintoneplugin-button-normal';
      addButton.disabled = true;
      addButton.style.padding = '8px 12px';
      addButton.style.border = 'none';
      addButton.style.borderRadius = '4px';
      addButton.style.backgroundColor = '#28a745';
      addButton.style.color = '#fff';
      addButton.style.cursor = 'pointer';
      buttonContainer.appendChild(addButton);
      const clearButton = document.createElement('button');
      clearButton.textContent = '選択をクリア';
      clearButton.className = 'kintoneplugin-button-normal';
      clearButton.disabled = true;
      clearButton.style.padding = '8px 12px';
      clearButton.style.border = 'none';
      clearButton.style.borderRadius = '4px';
      clearButton.style.backgroundColor = '#6a737d';
      clearButton.style.color = '#fff';
      clearButton.style.cursor = 'pointer';
      buttonContainer.appendChild(clearButton);
  
      // 保存済み候補者一覧（テーブル形式）
      const savedCandidatesContainer = document.createElement('div');
      savedCandidatesContainer.style.marginTop = '16px';
      savedCandidatesContainer.style.padding = '8px';
      savedCandidatesContainer.style.border = '1px solid #d1d5da';
      savedCandidatesContainer.style.borderRadius = '4px';
      savedCandidatesContainer.style.backgroundColor = '#fafbfc';
      savedCandidatesContainer.style.fontSize = '14px';
      savedCandidatesContainer.style.overflowX = 'auto';
      savedCandidatesContainer.innerHTML = `
        <table style="width:100%; border-collapse:collapse;">
          <thead>
            <tr style="background-color:#f6f8fa;">
              <th style="padding:8px; border:1px solid #d1d5da; text-align:left;">ID</th>
              <th style="padding:8px; border:1px solid #d1d5da; text-align:left;">氏名</th>
              <th style="padding:8px; border:1px solid #d1d5da; text-align:center;">削除</th>
            </tr>
          </thead>
          <tbody id="savedCandidatesTbody">
          </tbody>
        </table>`;
      widgetContent.appendChild(savedCandidatesContainer);
  
      // ここでウィジェットをDOMに追加してから、初期値として保存済み候補者一覧を更新
      widgetContainer.appendChild(widgetContent);
      headerSpace.appendChild(widgetContainer);
      updateSavedCandidatesDisplay();
  
      widgetHeader.addEventListener('click', function() {
        console.log('widgetHeader clicked');
        if (widgetContent.style.display === 'none' || widgetContent.style.display === '') {
          widgetContent.style.display = 'block';
          toggleIcon.textContent = '▲';
          console.log('Widget content open');
        } else {
          widgetContent.style.display = 'none';
          toggleIcon.textContent = '▼';
          console.log('Widget content closed');
        }
      });
  
      searchButton.addEventListener('click', function() {
        console.log('検索ボタンが押されました');
        const searchText = searchInput.value.trim();
        console.log('検索入力値:', searchText);
        if (!searchText) {
          alert(searchMode === 'id' ? 'IDを入力してください' : '氏名を入力してください');
          return;
        }
        selectorContainer.innerHTML = '';
        resultMessage.textContent = '検索中...';
        resultContainer.style.display = 'block';
        buttonContainer.style.display = 'none';
        let query = CONFIG.QUERY_BASE;
        if (searchMode === 'id') {
          query += ' and $id = "' + searchText + '"';
        } else {
          query += ' and 氏名 like "' + searchText + '"';
        }
        console.log('組み立てたクエリ:', query);
        fetchCandidatesByRestAPI(query)
          .then(function(candidates) {
            console.log('APIから取得した候補者:', candidates);
            if (candidates.length === 0) {
              resultMessage.textContent = '該当する求職者が見つかりませんでした。';
              return;
            }
            resultMessage.textContent = candidates.length + '件の求職者が見つかりました。';
            candidates.forEach(function(candidate) {
              const candidateId = candidate.ID.value;
              const candidateName = candidate.氏名.value || '名前なし';
              const label = document.createElement('label');
              label.style.display = 'flex';
              label.style.alignItems = 'center';
              label.style.padding = '6px';
              label.style.cursor = 'pointer';
              label.style.borderRadius = '4px';
              label.style.transition = 'background-color 0.2s';
              label.style.marginRight = '12px';
              label.onmouseover = function() { this.style.backgroundColor = '#f3f4f6'; };
              label.onmouseout = function() { this.style.backgroundColor = 'transparent'; };
              const checkbox = document.createElement('input');
              checkbox.type = 'checkbox';
              checkbox.value = candidateId;
              checkbox.dataset.name = candidateName;
              checkbox.style.marginRight = '6px';
              checkbox.addEventListener('change', updateButtonState);
              label.appendChild(checkbox);
              label.appendChild(document.createTextNode('[' + candidateId + '] ' + candidateName));
              selectorContainer.appendChild(label);
            });
            buttonContainer.style.display = 'flex';
          })
          .catch(function(error) {
            console.error('求職者データの取得に失敗しました:', error);
            resultMessage.textContent = 'データの取得に失敗しました: ' + error.message;
          });
      });
  
      searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          searchButton.click();
        }
      });
  
      function updateButtonState() {
        const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]');
        const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
        addButton.disabled = checkedCount === 0;
        clearButton.disabled = checkedCount === 0;
      }
      clearButton.addEventListener('click', function() {
        const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(function(checkbox) {
          checkbox.checked = false;
        });
        updateButtonState();
      });
      addButton.addEventListener('click', function() {
        const checkboxes = selectorContainer.querySelectorAll('input[type="checkbox"]:checked');
        const newCandidates = Array.from(checkboxes).map(function(checkbox) {
          return { id: checkbox.value, name: checkbox.dataset.name };
        });
        if (newCandidates.length === 0) return;
        const cached = localStorage.getItem(CONFIG.STORAGE_KEY);
        let mergedCandidates = [];
        if (cached) {
          mergedCandidates = JSON.parse(cached);
        }
        newCandidates.forEach(function(candidate) {
          if (!mergedCandidates.some(function(c) { return c.id === candidate.id; })) {
            mergedCandidates.push(candidate);
          }
        });
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(mergedCandidates));
        console.log('候補者情報が保存されました:', mergedCandidates);
        updateSavedCandidatesDisplay();
        searchInput.value = '';
        selectorContainer.innerHTML = '';
        resultMessage.textContent = '';
        resultContainer.style.display = 'none';
        buttonContainer.style.display = 'none';
      });
      searchClearButton.addEventListener('click', function() {
        console.log('保存済み候補者全削除ボタンが押されました');
        localStorage.removeItem(CONFIG.STORAGE_KEY);
        updateSavedCandidatesDisplay();
      });
  
      return event;
    });
  
    function fetchCandidatesByRestAPI(query) {
      const params = {
        app: CONFIG.APP_ID,
        query: query + ' order by ID asc',
        fields: ['ID', '氏名']
      };
      console.log('REST API呼び出しパラメータ:', params);
      return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
        .then(function(resp) {
          console.log('REST APIレスポンス:', resp);
          return resp.records;
        });
    }
  
    /* ==============================
       レコード保存時の処理（一覧・詳細編集で実行）
       ・「架電ログ」テーブルに行追加（既存処理）
       ・テーブル「案件」への更新：
         ① localStorage に保存された求職者情報を取得
         ② 同じ求職者が存在すれば上書き、存在しなければ新規追加
             ※ 上書き時、架電結果_0が "架電" ならその行を削除
             ※ 新規追加時、架電結果_0が "架電" なら追加しない
         ※ テーブル「案件」内の文字列フィールド「ID」に候補者ID、
             「氏名」に候補者の氏名をセット
    ============================== */
    kintone.events.on(['app.record.edit.submit', 'app.record.index.edit.submit'], function(event) {
      try {
        const record = event.record;
        const memoValue = record['メモ_0'] ? record['メモ_0'].value : '';
        const resultValue = record['架電結果_0'] ? record['架電結果_0'].value : '';
  
        if (!memoValue && !resultValue) {
          return event;
        }
        
        // 更新日時 + 架電結果_0 + メモ_0 の値をくっつけて「前回メモ」にセットする処理を追加
        if (memoValue || resultValue) {
          const now = new Date();
          const formattedDate = now.getFullYear() + '/' + 
                                String(now.getMonth() + 1).padStart(2, '0') + '/' + 
                                String(now.getDate()).padStart(2, '0') + ' ' + 
                                String(now.getHours()).padStart(2, '0') + ':' + 
                                String(now.getMinutes()).padStart(2, '0');
          
          // 架電結果を含める（ある場合）
          let memoContent = '';
          if (resultValue) {
            memoContent += '[' + resultValue + '] ';
          }
          
          // メモ内容を追加（ある場合）
          if (memoValue) {
            memoContent += memoValue;
          }
          
          record['前回メモ'] = {
            type: 'SINGLE_LINE_TEXT',
            value: formattedDate + ' ' + memoContent
          };
        }
  
        // 架電ログテーブル更新
        if (!record['架電ログ'].value) {
          record['架電ログ'].value = [];
        }
        const newRow = {
          value: {
            '架電結果': {
              type: 'DROP_DOWN',
              value: resultValue
            },
            'メモ': {
              type: 'SINGLE_LINE_TEXT',
              value: memoValue
            }
          }
        };
        record['架電ログ'].value.push(newRow);
        record['メモ_0'].value = '';
        record['架電結果_0'].value = '';
  
        // テーブル「案件」更新
        const savedJobSeekersStr = localStorage.getItem(CONFIG.STORAGE_KEY);
        let savedJobSeekers = [];
        if (savedJobSeekersStr) {
          savedJobSeekers = JSON.parse(savedJobSeekersStr);
        }
        if (!record['案件'].value) {
          record['案件'].value = [];
        }
        console.log('保存済み求職者:', savedJobSeekers);
        savedJobSeekers.forEach(function(candidate) {
          // テーブル「案件」内の文字列フィールド「ID」で候補者IDを比較
          const existingIndex = record['案件'].value.findIndex(function(row) {
            return row.value['ID'] && row.value['ID'].value === candidate.id;
          });
          if (existingIndex !== -1) {
            if (resultValue === "架電") {
              record['案件'].value.splice(existingIndex, 1);
            } else {
              record['案件'].value[existingIndex].value['架電結果_案件'] = {
                type: 'DROP_DOWN',
                value: resultValue
              };
              record['案件'].value[existingIndex].value['ID'] = {
                type: 'SINGLE_LINE_TEXT',
                value: candidate.id
              };
              record['案件'].value[existingIndex].value['氏名'] = {
                type: 'SINGLE_LINE_TEXT',
                value: candidate.name
              };
            }
          } else {
            if (resultValue !== "架電") {
              const newRow2 = {
                value: {
                  '架電結果_案件': {
                    type: 'DROP_DOWN',
                    value: resultValue
                  },
                  'ID': {
                    type: 'SINGLE_LINE_TEXT',
                    value: candidate.id
                  },
                  '氏名': {
                    type: 'SINGLE_LINE_TEXT',
                    value: candidate.name
                  }
                }
              };
              record['案件'].value.push(newRow2);
            }
          }
        });
  
      } catch (error) {
        alert('エラーが発生しました: ' + error.message);
        event.error = '保存時にエラーが発生しました。';
      }
      return event;
    });
    
    /* ==============================
       一覧編集画面表示時のイベント処理
       ・「前回メモ」フィールドを編集不可にする
    ============================== */
    kintone.events.on('app.record.index.edit.show', function(event) {
      console.log('一覧編集画面表示イベント発火（前回メモ編集不可）');
      
      // 一覧編集では、前回メモフィールドを読み取り専用にするカスタマイズ
      // CSSを使用してフィールドを編集不可にする
      setTimeout(function() {
        const memoFields = document.querySelectorAll('input[name="前回メモ"]');
        console.log('前回メモフィールド数:', memoFields.length);
        
        memoFields.forEach(function(field) {
          field.setAttribute('readonly', 'readonly');
          field.style.backgroundColor = '#f5f5f5';
          field.style.color = '#999';
          field.style.cursor = 'not-allowed';
        });
      }, 500); // 少し遅延させてDOM要素が表示された後に実行
      
      return event;
    });
  })();