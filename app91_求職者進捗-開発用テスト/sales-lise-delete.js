(function() {
    'use strict';
    
    // デバッグ用ログ出力関数
    function debugLog(message, data) {
      console.log('[DEBUG] ' + message, data || '');
    }
    
    // ========== レコード保存前の処理 ==========
    // 共通の処理を関数化
    function processRecord(event) {
      debugLog('イベント発火', event.type);
      
      try {
        // チェックボックス「初回限定_0」の値を確認
        if (!event.record['初回限定_0'] || !event.record['初回限定_0'].value) {
          debugLog('初回限定_0フィールドが存在しないか値がありません', event.record);
          return event;
        }
        
        var initialCheckbox = event.record['初回限定_0'].value;
        debugLog('初回限定_0の値', initialCheckbox);
        
        // チェックボックスに「✔」が含まれていない場合は処理を行わない
        if (!Array.isArray(initialCheckbox) || !initialCheckbox.includes('✔')) {
          debugLog('初回限定_0に✔が含まれていません');
          return event;
        }
        
        // 「成約先」の値を確認
        if (!event.record['成約先'] || !event.record['成約先'].value) {
          debugLog('成約先フィールドが存在しないか値がありません', event.record);
          return event;
        }
        
        var companyName = event.record['成約先'].value;
        debugLog('成約先の値', companyName);
        
        // AppID31のレコードを検索するためのクエリ
        var query = '企業名 = "' + companyName + '"';
        debugLog('検索クエリ', query);
        
        // AppID31のレコードを取得
        return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
          app: 31,
          query: query
        }).then(function(resp) {
          debugLog('API応答', resp);
          
          // 見つかったレコードを処理
          var records = resp.records;
          
          if (!records || records.length === 0) {
            debugLog('該当するレコードが見つかりませんでした');
            return event;
          }
          
          debugLog('見つかったレコード数', records.length);
          var updateRecords = [];
          
          // 各レコードを確認
          for (var i = 0; i < records.length; i++) {
            var record = records[i];
            debugLog('処理中のレコード', record);
            
            // チェックボックス「初回限定」に「✔」が設定されているか確認
            if (record['初回限定'] && 
                Array.isArray(record['初回限定'].value) && 
                record['初回限定'].value.includes('✔')) {
              
              debugLog('初回限定に✔が設定されているレコードを発見', record.$id.value);
              
              // 更新対象のレコードとして追加
              updateRecords.push({
                id: record.$id.value,
                record: {
                  '初回限定': {
                    value: []  // チェックを外す
                  }
                }
              });
            }
          }
          
          // 更新対象のレコードがある場合は更新を実行
          if (updateRecords.length > 0) {
            debugLog('更新対象レコード', updateRecords);
            
            return kintone.api(kintone.api.url('/k/v1/records', true), 'PUT', {
              app: 31,
              records: updateRecords
            }).then(function(updateResp) {
              debugLog('更新結果', updateResp);
              return event;
            });
          } else {
            debugLog('更新対象レコードなし');
            return event;
          }
        }).catch(function(error) {
          console.error('エラーが発生しました:', error);
          alert('処理中にエラーが発生しました: ' + error.message);
          return event;
        });
      } catch (e) {
        console.error('予期せぬエラーが発生しました:', e);
        alert('予期せぬエラーが発生しました: ' + e.message);
        return event;
      }
    }
    
    // レコード保存前のイベント
    kintone.events.on('app.record.create.submit', function(event) {
      debugLog('レコード作成時イベント発火');
      return processRecord(event);
    });
    
    // レコード編集保存前のイベント
    kintone.events.on('app.record.edit.submit', function(event) {
      debugLog('レコード編集時イベント発火');
      return processRecord(event);
    });
    
    // ========== 詳細画面表示時の処理（ボタン追加） ==========
    kintone.events.on("app.record.detail.show", function (event) {
      var spaceElement = kintone.app.record.getSpaceElement("button");
      
      // スペース要素が存在しない場合は処理を終了
      if (!spaceElement) {
        debugLog('スペース要素 "button" が見つかりません');
        return event;
      }
  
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
        debugLog('営業リスト更新ボタンがクリックされました');
        
        // 現在のアプリのレコード番号を取得
        var currentId = event.record.ID.value;
        debugLog("Current App Record ID: " + currentId);
  
        // APPID:31の全レコードを取得（サブテーブル内フィールドはクエリで絞り込み不可のため）
        var body = {
          app: 31
        };
  
        kintone.api(kintone.api.url('/k/v1/records', true), 'GET', body, function(getResp) {
          var records = getResp.records;
          debugLog('APPID:31の全レコード取得結果', { count: records.length });
          
          var updatePromises = [];
  
          // APPID:31の各レコードについてチェック
          records.forEach(function(record) {
            if (record["案件"] && record["案件"].value.length > 0) {
              // サブテーブル「案件」内の各行の「ID」フィールドが currentId と一致するかチェック
              var matchingRows = record["案件"].value.filter(function(row) {
                return row.value["ID"].value === currentId;
              });
              
              if (matchingRows.length > 0) {
                debugLog('一致するレコードを発見', { 
                  recordId: record.$id.value, 
                  jigyousho: record["事業所名"].value 
                });
                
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
            debugLog('更新対象レコード数', updatePromises.length);
            
            // 全ての更新処理が完了したら、更新対象のレコード番号と事業所名を一括で通知
            Promise.all(updatePromises).then(function(updatedRecords) {
              var updateMessages = updatedRecords.map(function(item) {
                return item.recordId + "：" + item.jigyousho;
              });
              
              debugLog("Updated records: " + updateMessages.join(", "));
              alert("営業リストを更新しました。\n" + updateMessages.join("\n"));
            }).catch(function(error) {
              console.error("Error during updates:", error);
              alert("営業リストの更新に失敗しました。");
            });
          } else {
            debugLog("No matching record found in APPID 31.");
            alert("該当する営業リストのレコードが見つかりませんでした。");
          }
        }, function(error) {
          console.error("Record retrieval error:", error);
          alert("営業リストの検索に失敗しました。");
        });
      };
  
      // スペースフィールドにボタンを追加
      spaceElement.appendChild(btn);
      debugLog('ボタンがスペース要素に追加されました');
      
      return event;
    });
    
    // 初期化完了のログ
    debugLog('カスタマイズJSの初期化が完了しました');
  })();