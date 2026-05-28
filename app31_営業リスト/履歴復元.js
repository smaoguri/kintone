/*(function () {
  'use strict';

  // ===== 設定 =====
  var TARGET_FIELDS = {
    '契約状況': { code: '契約状況', type: 'select' },
    '契約書URL': { code: '契約書_URL', type: 'text' },
    '通常fee': { code: '通常fee', type: 'number' },
    '掲載許可': { code: '掲載許可', type: 'select' },
    '入金期限': { code: '入金期限', type: 'select' },
    'FAXURL': { code: 'FAX_URL', type: 'text' }, 
    'FAX状況': { code: 'FAX状況', type: 'select' }
  };

  var LOG_APP_ID = 62;

  // 不正期間（数値比較: YYYYMMDDHHMM）
  var BAD_START_INT = 202602160000;
  var BAD_END_INT   = 202602180000;
  var ADMIN_KEYWORD = 'Administrator';

  var RECORDS_PER_CYCLE = 5; 
  var NEXT_BTN_SELECTOR = 'body > div.container-gaia.no-navimenu-gaia.no-actionmenu-gaia.gaia-argoui-app-theme-blue > div:nth-child(2) > div.gaia-argoui-app-show-menu > div.gaia-argoui-app-show-toolbar.gaia-argoui-floater.gaia-argoui-floater-box > div > div.gaia-argoui-app-toolbar-menu > div.gaia-argoui-app-pager > button.gaia-argoui-app-pager-next';
  var HISTORY_TAB_SELECTOR = '.sidebar-tab-history-gaia';
  var SIDEBAR_CONTENT_SELECTOR = 'body > div.container-gaia.no-navimenu-gaia.no-actionmenu-gaia.gaia-argoui-app-theme-blue > div:nth-child(2) > div.gaia-argoui-app-show-sidebar > div.gaia-argoui-app-show-sidebar-dragged > div.gaia-argoui-app-show-sidebar-content';

  var SK_RUNNING = 'restore_running';
  var SK_COUNT = 'restore_count';
  var SK_TOTAL_UPDATED = 'restore_total_updated';
  var SK_TOTAL_SKIP = 'restore_total_skip';
  var SK_TOTAL_ERROR = 'restore_total_error';
  var SK_PANEL_POS = 'restore_panel_pos';

  // ===== フリーズ対策（ウォッチドッグ） =====
  var freezeGuard = null;
  function kickWatchdog() {
    if (freezeGuard) clearTimeout(freezeGuard);
    if (sessionStorage.getItem(SK_RUNNING) === 'true') {
      freezeGuard = setTimeout(function() {
        console.warn('フリーズ検知。強制リロードします...');
        sessionStorage.setItem(SK_COUNT, '0');
        location.reload();
      }, 3000); 
    }
  }
  function stopWatchdog() {
    if (freezeGuard) clearTimeout(freezeGuard);
  }

  function cleanValue(rawValue, type) {
    if (rawValue === undefined || rawValue === null) return '';
    var strVal = Array.isArray(rawValue) ? rawValue.join(',') : String(rawValue);
    if (type === 'number') { return strVal.replace(/[^0-9.\-]/g, ''); }
    return strVal.trim();
  }

  function getCount(key) { return parseInt(sessionStorage.getItem(key) || '0', 10); }
  function addCount(key, n) { sessionStorage.setItem(key, String(getCount(key) + (n || 1))); }

  function postLogRecord(srcAppId, recordId, logLines) {
    kickWatchdog(); 
    if (!LOG_APP_ID || LOG_APP_ID === 0) return Promise.resolve();
    var body = {
      app: LOG_APP_ID,
      record: {
        '更新先アプリ': { value: String(srcAppId) },
        'RN': { value: String(recordId) },
        '日時': { value: new Date().toISOString() },
        'ログ': { value: 'レコード #' + recordId + '\n' + logLines.join('\n') }
      }
    };
    return kintone.api(kintone.api.url('/k/v1/record.json', true), 'POST', body)
      .then(function() { kickWatchdog(); return true; })
      .catch(function() { kickWatchdog(); return false; });
  }

  function pad(n) { return ('00' + n).slice(-2); }

  function getHistoryDateInt(li) {
    var dateEl = li.querySelector('.itemlist-datetime-gaia [title]') || li.querySelector('.itemlist-datetime-gaia');
    var dateStr = dateEl ? (dateEl.getAttribute('title') || dateEl.textContent) : '';
    if (!dateStr) return 0;
    var nums = dateStr.match(/\d+/g);
    if (!nums || nums.length < 2) return 0;
    var y, m, d, h, min, yIdx = -1;
    for (var i = 0; i < nums.length; i++) {
      if (nums[i].length === 4 && nums[i].indexOf('20') === 0) { yIdx = i; break; }
    }
    if (yIdx >= 0 && nums.length >= yIdx + 5) {
      y = nums[yIdx]; m = pad(nums[yIdx+1]); d = pad(nums[yIdx+2]); h = pad(nums[yIdx+3]); min = pad(nums[yIdx+4]);
    } else if (nums.length >= 4) {
      y = String(new Date().getFullYear());
      m = pad(nums[nums.length-4]); d = pad(nums[nums.length-3]); h = pad(nums[nums.length-2]); min = pad(nums[nums.length-1]);
    } else { return 0; }
    return parseInt(y + m + d + h + min, 10);
  }

  function extractFieldAction(div) {
    var textContent = div.textContent;
    var labelEl = div.querySelector('.itemlist-history-label-gaia');
    if (!labelEl) return null;
    var afterLabel = textContent.replace(labelEl.textContent, '').trim();
    if (afterLabel.indexOf('に変更されました') !== -1 && afterLabel.indexOf('から') !== -1) {
      var kara = afterLabel.lastIndexOf('から'), henko = afterLabel.lastIndexOf('に変更されました');
      var b = afterLabel.substring(0, kara).trim().replace(/^「|」$/g, '');
      var a = afterLabel.substring(kara + 2, henko).trim().replace(/^「|」$/g, '');
      return { action: 'change', before: b, after: a };
    }
    if (afterLabel.indexOf('が削除されました') !== -1) {
      var val = afterLabel.substring(0, afterLabel.indexOf('が削除されました')).trim().replace(/^「|」$/g, '');
      return { action: 'delete', before: val, after: '' };
    }
    if (afterLabel.indexOf('が追記されました') !== -1 || afterLabel.indexOf('が選択されました') !== -1) {
      var keyword = afterLabel.indexOf('が追記されました') !== -1 ? 'が追記されました' : 'が選択されました';
      var valAdd = afterLabel.substring(0, afterLabel.indexOf(keyword)).trim().replace(/^「|」$/g, '');
      return { action: 'set', before: '', after: valAdd };
    }
    return null;
  }

  function loadAllHistory() {
    return new Promise(function (resolve) {
      var container = document.querySelector(SIDEBAR_CONTENT_SELECTOR) || document.querySelector('.gaia-argoui-app-show-sidebar-content');
      if (!container) return resolve(false);
      
      var attempts = 0, stableCount = 0, lastItemCount = 0;
      var statsDiv = document.getElementById('restore-panel-stats');

      function scroll() {
        kickWatchdog();
        attempts++;
        var historyItems = document.querySelectorAll('.itemlist-gaia-history .itemlist-item-head-gaia');
        var current = historyItems.length;
        
        var isFullyLoaded = false;
        var panels = document.querySelectorAll('.history-panel-gaia');
        if (panels.length > 0) {
          var lastPanelText = panels[panels.length - 1].textContent;
          if (lastPanelText.indexOf('レコードが作成されました') !== -1 || lastPanelText.indexOf('最初のバージョン') !== -1) {
            isFullyLoaded = true;
          }
        }

        if (isFullyLoaded) {
          if (statsDiv) statsDiv.textContent = '履歴総なめ完了！ 解析へ進みます (' + current + '件)';
          return resolve(true); 
        }

        if (current === lastItemCount) {
          stableCount++;
        } else {
          stableCount = 0; 
          lastItemCount = current;
          if (statsDiv) statsDiv.textContent = '履歴を総なめ読込中... ' + current + '件 (処理済:' + getCount(SK_TOTAL_UPDATED) + ')';
        }

        if (stableCount >= 10 || attempts >= 400) {
          updateStats();
          return resolve(false); 
        }

        container.scrollTop = container.scrollHeight;
        setTimeout(scroll, 150); 
      }
      scroll();
    });
  }

  function parseCorrectValues() {
    var tamperedFields = {}, latestGoodValue = {}, hasGoodHistory = {}, oldestBeforeValue = {};
    var trackedBackFields = {}; 
    var analysisLogs = [];
    var historyLis = Array.from(document.querySelectorAll('.itemlist-gaia-history .itemlist-item-head-gaia'));
    
    // ★追加: 確実に読み取った一番古い履歴（Ver.1）の情報をログに残す
    if (historyLis.length > 0) {
      var firstLogLi = historyLis[historyLis.length - 1]; // 一番古い履歴（末尾）
      var creatorEl = firstLogLi.querySelector('.itemlist-user-gaia button');
      var creatorName = creatorEl ? creatorEl.textContent.trim() : '不明';
      var createDateEl = firstLogLi.querySelector('.itemlist-datetime-gaia [title]') || firstLogLi.querySelector('.itemlist-datetime-gaia');
      var createDateTxt = createDateEl ? (createDateEl.getAttribute('title') || createDateEl.textContent).trim() : '不明';
      
      var createMsg = '🏁 [Ver.1到達] 作成: ' + createDateTxt + ' (' + creatorName + ')';
      addLog('  ' + createMsg, 'success');
      analysisLogs.push(createMsg);
      analysisLogs.push('--------------------------------');
    }

    historyLis.forEach(function (li) {
      var histInt = getHistoryDateInt(li);
      var userEl = li.querySelector('.itemlist-user-gaia button');
      var userName = userEl ? userEl.textContent.trim() : '';

      var dateEl = li.querySelector('.itemlist-datetime-gaia [title]') || li.querySelector('.itemlist-datetime-gaia');
      var dateTxt = dateEl ? (dateEl.getAttribute('title') || dateEl.textContent).trim() : '';

      var isAdmin = userName.indexOf(ADMIN_KEYWORD) !== -1;
      var isDuringBadPeriod = (histInt >= BAD_START_INT && histInt < BAD_END_INT);
      var isGoodChange = (!isAdmin && !isDuringBadPeriod && histInt > 0);
      
      li.querySelectorAll('.history-panel-gaia > span > div > div').forEach(function (div) {
        var labelEl = div.querySelector('.itemlist-history-label-gaia');
        if (!labelEl) return;
        var fieldLabel = labelEl.textContent.replace(/[:：\s]/g, '').trim();
        if (!TARGET_FIELDS[fieldLabel]) return;
        var action = extractFieldAction(div);
        if (!action) return;
        
        if (!isGoodChange) {
          tamperedFields[fieldLabel] = true;
          oldestBeforeValue[fieldLabel] = action.before;
        }
        
        if (isGoodChange && !hasGoodHistory[fieldLabel]) {
          if (action.after !== '') {
            hasGoodHistory[fieldLabel] = true;
            latestGoodValue[fieldLabel] = action.after;
            var msg = '[正] ' + fieldLabel + ' = 「' + action.after + '」 (' + userName + ' / ' + dateTxt + ')';
            addLog('  ' + msg, 'info');
            analysisLogs.push(msg);
          } else {
            trackedBackFields[fieldLabel] = true; 
            var skipMsg = '【追跡】' + fieldLabel + ' が空欄のためさらに過去を検索 (' + userName + ' / ' + dateTxt + ')';
            addLog('  ' + skipMsg, 'info');
            analysisLogs.push(skipMsg);
          }
        }
      });
    });
    
    var result = {};
    var targetCandidates = {};
    
    Object.keys(tamperedFields).forEach(function(k) { targetCandidates[k] = true; });
    Object.keys(trackedBackFields).forEach(function(k) { targetCandidates[k] = true; });

    Object.keys(targetCandidates).forEach(function (label) {
      if (hasGoodHistory[label]) { 
        result[label] = { value: latestGoodValue[label] }; 
      } else if (oldestBeforeValue[label] !== undefined) {
        result[label] = { value: oldestBeforeValue[label] };
        var msg = label + ': 過去履歴なし → 初回不正前の値「' + (oldestBeforeValue[label] || '空欄') + '」を採用';
        addLog('  ' + msg, 'info');
        analysisLogs.push(msg);
      } else { 
        result[label] = { value: '' }; 
        var msg = label + ': 手がかりなし → 空欄';
        addLog('  ' + msg, 'info');
        analysisLogs.push(msg);
      }
    });
    return { fieldData: result, analysisLogs: analysisLogs };
  }

  function initDrag(panel, handle) {
    var isDragging = false, offsetX = 0, offsetY = 0;
    handle.style.cursor = 'move';
    handle.onmousedown = function (e) {
      isDragging = true;
      var rect = panel.getBoundingClientRect();
      offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top;
    };
    document.onmousemove = function (e) {
      if (!isDragging) return;
      panel.style.left = (e.clientX - offsetX) + 'px';
      panel.style.top = (e.clientY - offsetY) + 'px';
      panel.style.bottom = 'auto'; panel.style.right = 'auto';
    };
    document.onmouseup = function () {
      if (isDragging) {
        isDragging = false;
        sessionStorage.setItem(SK_PANEL_POS, JSON.stringify({ left: panel.style.left, top: panel.style.top }));
      }
    };
  }

  function createPanel() {
    if (document.getElementById('restore-panel')) return;
    var panel = document.createElement('div');
    panel.id = 'restore-panel';
    panel.innerHTML = '<style>#restore-panel{position:fixed;bottom:20px;left:20px;width:420px;background:#fff;border:2px solid #3498db;border-radius:8px;z-index:10000;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.2);overflow:hidden;} #restore-panel-header{background:#3498db;color:#fff;padding:8px;font-weight:bold;user-select:none;} #restore-panel-body{padding:10px;} #restore-panel-log{height:200px;overflow-y:auto;background:#f8f9fa;padding:5px;margin:10px 0;border:1px solid #ddd;font-family:monospace;white-space:pre-wrap;}</style>' +
      '<div id="restore-panel-header">復元ツール</div>' +
      '<div id="restore-panel-body"><div id="restore-panel-stats" style="font-weight:bold; color:#333; margin-bottom:5px;"></div><div id="restore-panel-log"></div>' +
      '<button id="btn-restore-start" style="background:#3498db;color:#fff;border:none;padding:5px 10px;cursor:pointer;">開始</button>' +
      '<button id="btn-restore-stop" style="margin-left:5px;padding:5px 10px;cursor:pointer;">停止</button></div>';
    document.body.appendChild(panel);
    
    var savedPos = sessionStorage.getItem(SK_PANEL_POS);
    if (savedPos) {
      var pos = JSON.parse(savedPos);
      panel.style.left = pos.left; panel.style.top = pos.top; panel.style.bottom = 'auto';
    }
    initDrag(panel, document.getElementById('restore-panel-header'));
    
    document.getElementById('btn-restore-start').onclick = function() {
      sessionStorage.setItem(SK_RUNNING, 'true'); sessionStorage.setItem(SK_COUNT, '0');
      this.disabled = true; addLog('開始します...', 'info'); executeRestoreLoop();
    };
    document.getElementById('btn-restore-stop').onclick = function() {
      sessionStorage.removeItem(SK_RUNNING);
      sessionStorage.setItem(SK_COUNT, '0');
      document.getElementById('btn-restore-start').disabled = false;
      stopWatchdog();
      addLog('--- 停止しました ---', 'error');
      updateStats();
    };
    updateStats();
  }

  function addLog(msg, type) {
    kickWatchdog(); 
    var log = document.getElementById('restore-panel-log');
    if (!log) return;
    var div = document.createElement('div'); div.textContent = msg;
    if (type === 'info') div.style.color = '#2980b9'; else if (type === 'success') div.style.color = '#27ae60'; else if (type === 'error') div.style.color = '#e74c3c';
    log.appendChild(div); log.scrollTop = log.scrollHeight;
  }

  function updateStats() {
    var stats = document.getElementById('restore-panel-stats');
    if (stats) stats.textContent = '復元・チェック済: ' + getCount(SK_TOTAL_UPDATED) + ' / エラー: ' + getCount(SK_TOTAL_ERROR);
  }

  function restoreCurrentRecord() {
    return new Promise(function (resolve) {
      var appId = kintone.app.getId(), recordId = kintone.app.record.getId();
      addLog('レコード #' + recordId + ' 解析中...', 'record');
      
      openHistoryTab().then(function (isFullyLoaded) {
        if (!isFullyLoaded) { 
          addLog('エラー: 履歴の末尾(Ver.1)まで到達できませんでした', 'error'); 
          postLogRecord(appId, recordId, ['エラー: 履歴の読み込みが途中で途切れました。不完全なデータによる誤復元を防止するためスキップします。']).then(function() { resolve('error'); });
          return; 
        }
        
        var analysis = parseCorrectValues();
        var correctValues = analysis.fieldData;
        var analysisLogs = analysis.analysisLogs; 
        var updateResultLogs = [];                
        var labels = Object.keys(correctValues);
        
        var record = kintone.app.record.get();
        var updateBody = {}, restoreCount = 0;
        
        if (labels.length === 0) { 
          addLog('対象履歴なし', 'info'); 
          analysisLogs.push('復元対象となる不正な履歴はありませんでした。');
          updateResultLogs.push('更新なし');
        } else {
          labels.forEach(function (label) {
            var conf = TARGET_FIELDS[label];
            var correct = correctValues[label].value;

            if (label === '掲載許可' && correct === '') {
              correct = '未選択';
            }

            var current = (record.record[conf.code] && record.record[conf.code].value) ? record.record[conf.code].value : '';
            var cleanedCorrect = cleanValue(correct, conf.type);
            var cleanedCurrent = cleanValue(current, conf.type);
            
            if (cleanedCurrent !== cleanedCorrect) {
              updateBody[conf.code] = { value: cleanedCorrect };
              restoreCount++;
              var changeMsg = '【更】' + label + ': 「' + cleanedCurrent + '」→「' + (cleanedCorrect || '空欄') + '」';
              addLog('  ' + changeMsg, 'success');
              updateResultLogs.push(changeMsg);
            } else {
              updateResultLogs.push('【ス】' + label + ': 既に正しい');
            }
          });
        }

        var checkContentText = 
          "▼ 履歴の判定（根拠）\n" + analysisLogs.join('\n') + "\n\n" +
          "▼ 処理結果\n" + updateResultLogs.join('\n');

        var existingLog = (record.record['復元ログ'] && record.record['復元ログ'].value) ? record.record['復元ログ'].value : '';

        if (restoreCount === 0 && existingLog.indexOf(checkContentText) !== -1) {
          addLog('チェック完了 (ログ記入済・変更なし)', 'info'); 
          var skipLogs = analysisLogs.concat(["------------------"], updateResultLogs, ['チェックのみ実行（変更なし）']);
          postLogRecord(appId, recordId, skipLogs).then(function() { resolve('skip'); });
          return;
        }

        var finalLogText = "=== 復元・チェック実行: " + new Date().toLocaleString() + " ===\n\n" + checkContentText;
        updateBody['復元ログ'] = { value: finalLogText };
        
        var fullLogsForApp62 = analysisLogs.concat(["------------------"], updateResultLogs);

        kickWatchdog(); 
        kintone.api(kintone.api.url('/k/v1/record.json', true), 'PUT', { app: appId, id: recordId, record: updateBody }).then(function() {
          kickWatchdog();
          var successMsg = restoreCount > 0 ? (restoreCount + '件復元完了 (ログ記入済)') : 'チェック完了 (ログ記入済)';
          addLog(successMsg, 'success'); 
          addCount(SK_TOTAL_UPDATED); 
          fullLogsForApp62.push(restoreCount > 0 ? ('成功: ' + restoreCount + '件') : 'チェック結果をログに保存しました');
          return postLogRecord(appId, recordId, fullLogsForApp62);
        }).then(function() { resolve('updated'); }).catch(function(err) {
          kickWatchdog();
          var errMsg = err.message || '不明なエラー';
          if (errMsg.indexOf('ロック') !== -1) {
            addLog('ロックエラー。3秒後に再試行...', 'error');
            setTimeout(function() { location.reload(); }, 3000);
            return;
          }
          addLog('エラー: ' + errMsg, 'error'); 
          addCount(SK_TOTAL_ERROR); 
          fullLogsForApp62.push('APIエラー: ' + errMsg);
          postLogRecord(appId, recordId, fullLogsForApp62).then(function() { resolve('error'); });
        });
      });
    });
  }

  function openHistoryTab() {
    return new Promise(function (resolve) {
      var tab = document.querySelector(HISTORY_TAB_SELECTOR); if (tab) tab.click();
      var attempts = 0, timer = setInterval(function () {
        kickWatchdog(); 
        attempts++;
        if (document.querySelectorAll('.itemlist-gaia-history .itemlist-item-head-gaia').length > 0) {
          clearInterval(timer); loadAllHistory().then(function (success) { resolve(success); });
        } else if (attempts >= 40) { clearInterval(timer); resolve(false); }
      }, 200);
    });
  }

  function executeRestoreLoop() {
    if (sessionStorage.getItem(SK_RUNNING) !== 'true') { stopWatchdog(); return; }
    
    kickWatchdog(); 

    if (getCount(SK_COUNT) >= RECORDS_PER_CYCLE) {
      sessionStorage.setItem(SK_COUNT, '0'); 
      addLog('リロード中...', 'info'); 
      location.reload(); 
      return;
    }
    
    restoreCurrentRecord().then(function () {
      addCount(SK_COUNT); updateStats();
      if (sessionStorage.getItem(SK_RUNNING) !== 'true') { stopWatchdog(); return; }
      var nextBtn = document.querySelector(NEXT_BTN_SELECTOR);
      
      if (nextBtn && !nextBtn.disabled) { setTimeout(function() { nextBtn.click(); }, 50); }
      else { 
        addLog('全件完了', 'success'); 
        sessionStorage.removeItem(SK_RUNNING); 
        stopWatchdog();
      }
    });
  }

  kintone.events.on('app.record.detail.show', function (event) {
    if (kintone.getLoginUser().name.indexOf(ADMIN_KEYWORD) === -1) return event;
    createPanel();
    
    if (sessionStorage.getItem(SK_RUNNING) === 'true') { 
      setTimeout(executeRestoreLoop, 400); 
    }
    return event;
  });
})();*/