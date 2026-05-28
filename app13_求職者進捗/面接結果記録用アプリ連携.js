(function() {
  'use strict';

  console.log('=== スクリプト読み込み開始 ===');

  /**
   * 既存の全ての行IDを収集する関数
   * @param {Array} tableRows - テーブルの行データ
   * @returns {Set} - 既存の行IDのセット
   */
  const collectExistingRowIds = (tableRows) => {
    const existingIds = new Set();
    tableRows.forEach(row => {
      const rowId = row.value['行ID']?.value;
      if (rowId && rowId !== '') {
        existingIds.add(rowId);
      }
    });
    return existingIds;
  };

  /**
   * 重複しない一意の行IDを生成する関数
   * @param {string} baseId - ベースとなるID（レコードID）
   * @param {number} rowNumber - 行番号
   * @param {Set} existingIds - 既存の行IDのセット
   * @returns {string} - 重複しない行ID
   */
  const generateUniqueRowId = (baseId, rowNumber, existingIds) => {
    let newId = `${baseId}-${rowNumber}`;
    let suffix = 0;
    
    // 重複している場合は連番を追加して一意にする
    while (existingIds.has(newId)) {
      suffix++;
      newId = `${baseId}-${rowNumber}-${suffix}`;
      console.log(`行ID重複検出。再採番: ${newId}`);
    }
    
    return newId;
  };

  /**
   * テーブル内の空の「行ID」に値を自動設定する関数（重複チェック機能付き）
   * @param {Object} record - kintoneのレコードオブジェクト
   * @returns {Object} - 更新されたレコードオブジェクト
   */
  const setTableRowIds = (record) => {
    console.log('setTableRowIds 関数開始');
    
    // テーブルフィールドのフィールドコードを指定
    const tableFieldCode = 'テーブル';
    const rowIdFieldCode = '行ID';
    const corporationFieldCode = '法人';

    // テーブルが存在するかチェック
    if (!record[tableFieldCode] || !record[tableFieldCode].value) {
      console.log('テーブルが存在しません');
      return record;
    }

    const tableRows = record[tableFieldCode].value;
    console.log('テーブル行数:', tableRows.length);

    // 既存の行IDを全て収集
    const existingIds = collectExistingRowIds(tableRows);
    console.log('既存の行ID:', Array.from(existingIds));

    // レコードIDを取得（新規・編集ともに同じ形式で統一）
    const recordId = record.$id.value || '新規';
    console.log('レコードID:', recordId);

    // 各行をループして処理
    tableRows.forEach((row, index) => {
      // 行番号は0から始まるので+1する（1から始める場合）
      const rowNumber = index + 1;

      // 「法人」フィールドの値を取得
      const corporation = row.value[corporationFieldCode]?.value;
      console.log(`行 ${rowNumber} の法人:`, corporation);

      // 「法人」フィールドが空白でない場合のみ処理
      if (corporation && corporation !== '') {
        const currentRowId = row.value[rowIdFieldCode]?.value;
        
        // 「行ID」フィールドが空の場合のみ値を設定
        if (!currentRowId || currentRowId === '') {
          // 重複しない一意の行IDを生成
          const newRowId = generateUniqueRowId(recordId, rowNumber, existingIds);
          
          row.value[rowIdFieldCode].value = newRowId;
          existingIds.add(newRowId); // 新しく生成したIDをセットに追加
          
          console.log(`行 ${rowNumber} に行IDを設定: ${newRowId}`);
        } else {
          // 既存の行IDが他の行と重複していないかチェック
          let duplicateCount = 0;
          tableRows.forEach((otherRow, otherIndex) => {
            if (index !== otherIndex) {
              const otherRowId = otherRow.value[rowIdFieldCode]?.value;
              if (otherRowId === currentRowId) {
                duplicateCount++;
              }
            }
          });
          
          // 重複が検出された場合は再採番
          if (duplicateCount > 0) {
            console.log(`行 ${rowNumber} の行ID "${currentRowId}" が他の行と重複しています。再採番します。`);
            
            // 現在のIDを一時的に削除してから新しいIDを生成
            existingIds.delete(currentRowId);
            const newRowId = generateUniqueRowId(recordId, rowNumber, existingIds);
            
            row.value[rowIdFieldCode].value = newRowId;
            existingIds.add(newRowId);
            
            console.log(`行 ${rowNumber} の行IDを再採番: ${currentRowId} → ${newRowId}`);
          } else {
            console.log(`行 ${rowNumber} は既に行IDがあります: ${currentRowId}`);
          }
        }
      } else {
        console.log(`行 ${rowNumber} は法人が空白のため行ID設定をスキップ`);
      }
    });

    console.log('setTableRowIds 関数完了');
    return record;
  };

  /**
   * ローディング画面を表示する関数
   */
  const showLoading = () => {
    console.log('ローディング画面表示');
    
    // 既存のローディング画面があれば削除
    const existingLoading = document.getElementById('customLoadingScreen');
    if (existingLoading) {
      existingLoading.remove();
    }

    // ローディング画面の作成
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'customLoadingScreen';
    loadingDiv.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.7);
      z-index: 10000;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
    `;

    // ローディングスピナー
    const spinner = document.createElement('div');
    spinner.style.cssText = `
      border: 8px solid #f3f3f3;
      border-top: 8px solid #3498db;
      border-radius: 50%;
      width: 60px;
      height: 60px;
      animation: spin 1s linear infinite;
    `;

    // スピナーのアニメーション
    const styleId = 'loadingSpinnerStyle';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }

    // ローディングテキスト
    const loadingText = document.createElement('div');
    loadingText.id = 'loadingTextMessage';
    loadingText.textContent = '面接記録のレコードを処理中...';
    loadingText.style.cssText = `
      color: white;
      font-size: 18px;
      font-weight: bold;
      margin-top: 20px;
    `;

    // 進捗表示
    const progressText = document.createElement('div');
    progressText.id = 'progressTextMessage';
    progressText.textContent = '';
    progressText.style.cssText = `
      color: #ffffff;
      font-size: 14px;
      margin-top: 10px;
    `;

    loadingDiv.appendChild(spinner);
    loadingDiv.appendChild(loadingText);
    loadingDiv.appendChild(progressText);
    document.body.appendChild(loadingDiv);

    return loadingDiv;
  };

  /**
   * ローディングメッセージを更新する関数
   * @param {string} message - 表示するメッセージ
   */
  const updateLoadingMessage = (message) => {
    console.log('ローディングメッセージ:', message);
    const progressText = document.getElementById('progressTextMessage');
    if (progressText) {
      progressText.textContent = message;
    }
  };

  /**
   * ローディング画面を非表示にする関数
   */
  const hideLoading = () => {
    console.log('ローディング画面非表示');
    const loadingDiv = document.getElementById('customLoadingScreen');
    if (loadingDiv) {
      loadingDiv.remove();
    }
  };

  /**
   * 面接記録のレコードを更新または新規作成する関数
   * @param {Array} tableRows - テーブルの行データ
   * @param {string} recordId - レコード全体の「ID」フィールドの値
   * @returns {Promise} - 更新処理のPromise
   */
  const updateOrCreateApp116Records = async (tableRows, recordId) => {
    console.log('=== updateOrCreateApp116Records 関数開始 ===');
    console.log('処理対象行数:', tableRows.length);
    console.log('レコードID（テーブル外のIDフィールド）:', recordId);
    
    const APP_ID_116 = 116;
    const updates = [];
    const creates = [];
    let processedCount = 0;
    let skippedCount = 0;

    // 各行の「行ID」を取得
    for (const row of tableRows) {
      try {
        const rowId = row.value['行ID']?.value;
        const corporation = row.value['法人']?.value;  // 法人フィールド
        const officeRN = row.value['事業所RN']?.value;  // テーブル内の「事業所RN」
        const result = row.value['結果']?.value;
        const interviewDate = row.value['面接日_0_0']?.value;  // 面接日（日付）
        const contracted = row.value['成約']?.value;  // 成約（チェックボックス）
        const interviewConducted = row.value['面接実施']?.value;  // 面接実施（チェックボックス）

        console.log(`--- 行 ${processedCount + skippedCount + 1} の処理開始 ---`);
        console.log('行ID:', rowId);
        console.log('法人:', corporation);
        console.log('事業所RN（テーブル内）:', officeRN);
        console.log('ID（テーブル外）:', recordId);
        console.log('結果:', result);
        console.log('面接日_0_0:', interviewDate);
        console.log('成約:', contracted);
        console.log('面接実施:', interviewConducted);

        // 「法人」フィールドが空白の場合はスキップ
        if (!corporation || corporation === '') {
          console.log('法人フィールドが空白のためスキップ');
          skippedCount++;
          continue;
        }

        // 行IDが存在しない場合はスキップ（法人がある場合は行IDも設定されているはず）
        if (!rowId) {
          console.log('行IDが空のためスキップ（通常ここには来ないはず）');
          skippedCount++;
          continue;
        }

        processedCount++;
        updateLoadingMessage(`処理中: ${processedCount} 行処理済み（${skippedCount} 行スキップ）`);

        // 面接記録で「行ID」が一致するレコードを検索
        const query = `行ID = "${rowId}"`;
        console.log('検索クエリ:', query);
        
        const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
          app: APP_ID_116,
          query: query
        });

        console.log('検索結果:', resp.records.length, '件');

        // 一致するレコードが見つかった場合は更新
        if (resp.records && resp.records.length > 0) {
          const targetRecord = resp.records[0];
          const targetRecordId = targetRecord.$id.value;
          console.log('更新対象レコードID:', targetRecordId);

          // 更新するデータを準備
          const updateData = {
            id: targetRecordId,
            record: {}
          };

          // ルックアップフィールド「事業所RN」の更新
          if (officeRN !== undefined && officeRN !== null && officeRN !== '') {
            updateData.record['事業所RN'] = { 
              value: officeRN,
              lookup: true
            };
            console.log('事業所RN設定（ルックアップ）:', officeRN);
          }

          // ルックアップフィールド「ID」の更新
          if (recordId !== undefined && recordId !== null && recordId !== '') {
            updateData.record['ID'] = { 
              value: recordId,
              lookup: true
            };
            console.log('ID設定（ルックアップ）:', recordId);
          }

          // 「結果」→「面接結果」の更新
          // 修正: 値が空白以外、かつ「結果待ち」以外の時のみ更新
          if (result !== undefined && result !== null && result !== '' && result !== '結果待ち') {
            updateData.record['面接結果'] = { value: result };
            console.log('面接結果設定:', result);
          }

          // 「面接日_0_0」→「面接日」の更新（日付フィールド）
          if (interviewDate !== undefined && interviewDate !== null && interviewDate !== '') {
            updateData.record['面接日'] = { value: interviewDate };
            console.log('面接日設定:', interviewDate);
          }

          // 「成約」の更新（チェックボックス）
          if (contracted !== undefined && contracted !== null) {
            // チェックボックスは配列形式
            updateData.record['成約'] = { value: contracted };
            console.log('成約設定:', contracted);
          }

          // 「面接実施」の更新（チェックボックス）
          if (interviewConducted !== undefined && interviewConducted !== null) {
            // チェックボックスは配列形式
            updateData.record['面接実施'] = { value: interviewConducted };
            console.log('面接実施設定:', interviewConducted);
          }

          console.log('更新データ:', JSON.stringify(updateData, null, 2));
          updates.push(updateData);
        } else {
          console.log('一致するレコードなし。新規作成します。');
          
          // 一致するレコードがない場合は新規作成
          const createData = {
            '行ID': { value: rowId }
          };

          // ルックアップフィールド「事業所RN」の設定
          if (officeRN !== undefined && officeRN !== null && officeRN !== '') {
            createData['事業所RN'] = { 
              value: officeRN,
              lookup: true
            };
            console.log('事業所RN設定（ルックアップ）:', officeRN);
          }

          // ルックアップフィールド「ID」の設定
          if (recordId !== undefined && recordId !== null && recordId !== '') {
            createData['ID'] = { 
              value: recordId,
              lookup: true
            };
            console.log('ID設定（ルックアップ）:', recordId);
          }

          // 「結果」→「面接結果」の設定
          // 修正: 値が空白以外、かつ「結果待ち」以外の時のみ設定
          if (result !== undefined && result !== null && result !== '' && result !== '結果待ち') {
            createData['面接結果'] = { value: result };
            console.log('面接結果設定:', result);
          }

          // 「面接日_0_0」→「面接日」の設定（日付フィールド）
          if (interviewDate !== undefined && interviewDate !== null && interviewDate !== '') {
            createData['面接日'] = { value: interviewDate };
            console.log('面接日設定:', interviewDate);
          }

          // 「成約」の設定（チェックボックス）
          if (contracted !== undefined && contracted !== null) {
            createData['成約'] = { value: contracted };
            console.log('成約設定:', contracted);
          }

          // 「面接実施」の設定（チェックボックス）
          if (interviewConducted !== undefined && interviewConducted !== null) {
            createData['面接実施'] = { value: interviewConducted };
            console.log('面接実施設定:', interviewConducted);
          }

          console.log('新規作成データ:', JSON.stringify(createData, null, 2));
          creates.push(createData);
        }
      } catch (error) {
        console.error(`行 ${processedCount + skippedCount + 1} の処理中にエラー:`, error);
        console.error('エラー詳細:', error.message);
        console.error('エラースタック:', error.stack);
      }
    }

    console.log('=== 更新・新規作成の実行 ===');
    console.log('処理対象行数:', processedCount);
    console.log('スキップ行数:', skippedCount);
    console.log('更新件数:', updates.length);
    console.log('新規作成件数:', creates.length);

    // 更新処理を実行（REST API経由で1件ずつ処理）
    if (updates.length > 0) {
      try {
        updateLoadingMessage(`${updates.length}件のレコードを更新中...`);
        console.log('更新API実行開始（1件ずつ処理）');
        
        let successCount = 0;
        let errorCount = 0;

        for (const update of updates) {
          try {
            console.log(`レコードID ${update.id} を更新中...`);
            console.log('更新データ:', JSON.stringify(update.record, null, 2));

            // 1件ずつ更新（ルックアップフィールドの場合、一括更新でエラーになることがあるため）
            const updateResp = await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
              app: APP_ID_116,
              id: update.id,
              record: update.record
            });

            console.log(`レコードID ${update.id} の更新完了:`, updateResp);
            successCount++;
            updateLoadingMessage(`更新中: ${successCount} / ${updates.length} 件完了`);
          } catch (error) {
            console.error(`レコードID ${update.id} の更新エラー:`, error);
            console.error('エラーコード:', error.code);
            console.error('エラーメッセージ:', error.message);
            errorCount++;
          }
        }

        console.log(`更新完了: 成功 ${successCount}件、失敗 ${errorCount}件`);
      } catch (error) {
        console.error('=== 更新API実行エラー ===');
        console.error('エラー:', error);
        console.error('エラーメッセージ:', error.message);
        console.error('エラーコード:', error.code);
        console.error('エラー詳細:', JSON.stringify(error, null, 2));
        throw error;
      }
    }

    // 新規作成処理を実行（1件ずつ処理）
    if (creates.length > 0) {
      try {
        updateLoadingMessage(`${creates.length}件のレコードを新規作成中...`);
        console.log('新規作成API実行開始（1件ずつ処理）');
        
        let successCount = 0;
        let errorCount = 0;

        for (const createRecord of creates) {
          try {
            console.log('新規作成データ:', JSON.stringify(createRecord, null, 2));

            // 1件ずつ作成
            const createResp = await kintone.api(kintone.api.url('/k/v1/record', true), 'POST', {
              app: APP_ID_116,
              record: createRecord
            });

            console.log('新規作成完了:', createResp);
            successCount++;
            updateLoadingMessage(`新規作成中: ${successCount} / ${creates.length} 件完了`);
          } catch (error) {
            console.error('新規作成エラー:', error);
            console.error('エラーコード:', error.code);
            console.error('エラーメッセージ:', error.message);
            errorCount++;
          }
        }

        console.log(`新規作成完了: 成功 ${successCount}件、失敗 ${errorCount}件`);
      } catch (error) {
        console.error('=== 新規作成API実行エラー ===');
        console.error('エラー:', error);
        console.error('エラーメッセージ:', error.message);
        console.error('エラーコード:', error.code);
        console.error('エラー詳細:', JSON.stringify(error, null, 2));
        throw error;
      }
    }

    // 処理結果のサマリー
    const summary = [];
    if (updates.length > 0) {
      summary.push(`更新: ${updates.length}件`);
    }
    if (creates.length > 0) {
      summary.push(`新規作成: ${creates.length}件`);
    }
    if (skippedCount > 0) {
      summary.push(`スキップ: ${skippedCount}件`);
    }

    if (summary.length > 0) {
      const summaryMessage = `完了 - ${summary.join(', ')}`;
      updateLoadingMessage(summaryMessage);
      console.log('=== 処理完了 ===');
      console.log(summaryMessage);
    } else {
      console.log('=== 処理完了（更新・新規作成なし） ===');
    }
  };

  /**
   * レコード編集画面表示時のイベント
   */
  kintone.events.on(['app.record.edit.show'], (event) => {
    console.log('=== レコード画面表示イベント ===');
    console.log('イベントタイプ:', event.type);
    
    const record = event.record;
    
    // 初期表示時に空の行IDがあれば設定
    setTableRowIds(record);
    
    return event;
  });

  /**
   * テーブル内の「法人」フィールド変更時のイベント
   */
  kintone.events.on(['app.record.edit.change.法人'], (event) => {
    console.log('=== 法人フィールド変更イベント ===');
    console.log('イベントタイプ:', event.type);
    
    const record = event.record;
    
    // 「法人」が変更された際に行IDを再設定
    setTableRowIds(record);
    
    return event;
  });

  /**
   * レコード保存前のイベント（編集・新規作成両方）
   */
  kintone.events.on(['app.record.edit.submit'], (event) => {
    console.log('=== レコード保存イベント ===');
    console.log('イベントタイプ:', event.type);
    
    const record = event.record;
    
    // 保存前に空の行IDがあれば設定（法人が空白でない行のみ）
    setTableRowIds(record);

    // ローディング画面を表示
    showLoading();

    // Promiseを返して非同期処理を待つ
    return new Promise((resolve, reject) => {
      (async () => {
        try {
          // テーブルデータを取得
          const tableRows = record['テーブル']?.value || [];
          console.log('テーブルデータ取得完了。行数:', tableRows.length);

          // テーブル外の「ID」フィールドの値を取得
          const recordIdValue = record['ID']?.value || '';
          console.log('テーブル外のIDフィールドの値:', recordIdValue);

          // 面接記録のレコードを更新または新規作成
          await updateOrCreateApp116Records(tableRows, recordIdValue);

          // 少し待ってからローディング画面を非表示（ユーザーが完了メッセージを確認できるように）
          await new Promise(r => setTimeout(r, 1500));
          
          // ローディング画面を非表示
          hideLoading();

          console.log('=== 全処理完了 ===');
          
          // 保存を続行
          resolve(event);
        } catch (error) {
          // エラーが発生した場合
          console.error('=== 致命的エラー発生 ===');
          console.error('エラー:', error);
          console.error('エラーメッセージ:', error.message);
          console.error('エラースタック:', error.stack);
          
          hideLoading();
          alert('面接記録のレコード処理中にエラーが発生しました。\n詳細はブラウザのコンソール（F12）を確認してください。\n\nエラー: ' + error.message);
          
          // エラーでも保存は続行する場合
          resolve(event);
          
          // エラーの場合保存を中断する場合は以下を使用
          // reject(error);
        }
      })();
    });
  });

  console.log('=== スクリプト読み込み完了 ===');

})();
