(function() {
  'use strict';

  // レコード保存前のイベント
  const events = [
    'app.record.create.submit',
    'app.record.edit.submit'
  ];

  kintone.events.on(events, async function(event) {
    const record = event.record;
    
    // 電話番号フィールドの存在確認
    if (!record['電話番号_0']) {
      console.error('フィールド「電話番号_0」が見つかりません');
      return event;
    }
    
    const phoneNumber = record['電話番号_0'].value;

    // 電話番号が空の場合はチェックをスキップ
    if (!phoneNumber || phoneNumber.trim() === '') {
      return event;
    }

    // 現在のレコードID（新規作成時は取得できない）
    const currentRecordId = event.record.$id ? event.record.$id.value : null;

    try {
      // 既存のSweetAlertダイアログをすべて閉じる
      Swal.close();
      
      // 重複チェックと表示を実行
      const shouldContinue = await showDuplicateCheck(phoneNumber, currentRecordId, event);
      
      if (shouldContinue === 'save') {
        // そのまま保存
        return event;
        
      } else {
        // キャンセル：保存を中止
        event.error = '保存がキャンセルされました。';
        return event;
      }

    } catch (error) {
      console.error('重複チェックエラー:', error);
      console.error('エラー詳細:', error.message);
      
      await Swal.fire({
        title: 'エラーが発生しました',
        text: '重複チェック中にエラーが発生しました。',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      
      // エラー時は保存を中止
      event.error = '重複チェックでエラーが発生しました。';
      return event;
    }
  });

  // 重複チェックと表示（再帰的に呼び出し可能）
  async function showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds = []) {
    try {
      // 重複チェックのクエリを作成
      let query = `電話番号_0 = "${phoneNumber}"`;
      
      // 編集時は自分自身を除外
      if (currentRecordId) {
        query += ` and $id != ${currentRecordId}`;
      }
      
      // 既に空白にしたレコードを除外
      if (clearedRecordIds.length > 0) {
        clearedRecordIds.forEach(id => {
          query += ` and $id != ${id}`;
        });
      }

      // 重複レコードを検索（氏名とIDフィールドも取得）
      const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
        app: kintone.app.getId(),
        query: query,
        fields: ['$id', 'レコード番号', '電話番号_0', '氏名', 'ID']
      });

      // 一覧の高さを固定（約3〜4行分）
      const listMaxHeight = 250;

      // 重複レコードが存在しない場合
      if (!resp.records || resp.records.length === 0) {
        if (clearedRecordIds.length > 0) {
          // 既に何件か空白にした後
          await Swal.fire({
            title: '完了しました',
            html: `
              <div style="text-align: center; padding: 20px;">
                <div style="font-size: 64px; margin-bottom: 20px; color: #4caf50;">✓</div>
                <p style="color: #333; font-size: 18px; font-weight: 500;">${clearedRecordIds.length}件のレコードの電話番号を空白にしました</p>
              </div>
            `,
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#3085d6'
          });
        }
        
        return 'save';
      }

      // 重複レコードのリストをHTML形式で作成
      const duplicateList = resp.records.map((rec, index) => {
        const recordId = rec.$id ? rec.$id.value : '';
        const phone = rec['電話番号_0'] ? rec['電話番号_0'].value : '';
        const name = rec['氏名'] ? rec['氏名'].value : '(氏名なし)';
        const id = rec['ID'] ? rec['ID'].value : '(IDなし)';
        const recordUrl = `${location.protocol}//${location.host}/k/${kintone.app.getId()}/show#record=${recordId}`;
        
        return `
          <tr class="duplicate-record-item" data-record-id="${recordId}">
            <td style="padding: 10px 8px; text-align: center; border-bottom: 1px solid #e8e8e8; background-color: #fff;">
              <input type="checkbox" class="record-checkbox" data-record-id="${recordId}" data-name="${name}" data-id="${id}" 
                     style="width: 18px; height: 18px; cursor: pointer;">
            </td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e8e8e8; background-color: #fff;">
              <div style="font-weight: 600; color: #1a1a1a; font-size: 14px; line-height: 1.4; margin-bottom: 3px;">${name}</div>
              <div style="color: #757575; font-size: 12px; line-height: 1.3;">ID: ${id}</div>
            </td>
            <td style="padding: 10px 8px; text-align: center; border-bottom: 1px solid #e8e8e8; background-color: #fff;">
              <div style="display: flex; gap: 6px; justify-content: center; align-items: center; flex-wrap: nowrap;">
                <button class="detail-btn" data-url="${recordUrl}" style="font-size: 12px; padding: 6px 12px; background-color: #3085d6; color: #fff; margin: 0; font-weight: 500; white-space: nowrap; border: none; cursor: pointer; border-radius: 3px;">
                  詳細を開く
                </button>
                <button class="clear-phone-btn" data-record-id="${recordId}" data-name="${name}" data-id="${id}" style="font-size: 12px; padding: 6px 12px; background-color: #e8e8e8; color: #333; margin: 0; font-weight: 500; white-space: nowrap; border: none; cursor: pointer; border-radius: 3px;">
                  電話番号を空にする
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      // 既に処理したレコード数の表示
      let clearedInfo = '';
      if (clearedRecordIds.length > 0) {
        clearedInfo = `
          <div style="background-color: #e8f5e9; padding: 10px 12px; border-radius: 4px; margin-bottom: 14px; color: #2e7d32; font-size: 13px; font-weight: 500;">
            ✓ ${clearedRecordIds.length}件のレコードを処理しました
          </div>
        `;
      }

      // SweetAlert2で重複警告を表示
      const result = await Swal.fire({
        title: '重複する電話番号が見つかりました',
        html: `
          <div style="text-align: left;">
            ${clearedInfo}
            <p style="color: #333; margin-bottom: 14px; font-size: 14px; line-height: 1.5;">
              電話番号「<strong style="color: #d32f2f; font-size: 15px;">${phoneNumber}</strong>」は既に<strong>${resp.records.length}件</strong>のレコードで使用されています
            </p>
            <div style="background-color: #f5f5f5; padding: 10px 12px; border-radius: 4px; margin-bottom: 14px;">
              <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                <input type="checkbox" id="select-all-checkbox" style="width: 18px; height: 18px; cursor: pointer;">
                <label for="select-all-checkbox" style="cursor: pointer; font-weight: 600; color: #1a1a1a; margin: 0; font-size: 13px;">すべて選択</label>
              </div>
              <button id="bulk-clear-btn" style="font-size: 13px; padding: 8px 16px; background-color: #757575; color: #fff; width: 100%; margin: 0; font-weight: 600; border: none; cursor: pointer; border-radius: 3px;">
                選択したレコードの電話番号を空にする
              </button>
            </div>
            <div style="max-height: ${listMaxHeight}px; overflow-y: auto; overflow-x: hidden; border: 1px solid #e0e0e0; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
              <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
                <thead>
                  <tr style="background: linear-gradient(to bottom, #fafafa, #f5f5f5); position: sticky; top: 0; z-index: 10; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    <th style="padding: 10px 8px; text-align: center; border-bottom: 2px solid #ddd; font-size: 12px; font-weight: 600; color: #555; width: 60px;">選択</th>
                    <th style="padding: 10px 14px; text-align: left; border-bottom: 2px solid #ddd; font-size: 12px; font-weight: 600; color: #555;">氏名 / ID</th>
                    <th style="padding: 10px 8px; text-align: center; border-bottom: 2px solid #ddd; font-size: 12px; font-weight: 600; color: #555; width: 280px;">操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${duplicateList}
                </tbody>
              </table>
            </div>
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: '保存する',
        cancelButtonText: 'キャンセル',
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        width: '900px',
        position: 'center',
        backdrop: true,
        allowOutsideClick: false,
        customClass: {
          container: 'swal-container-fixed',
          popup: 'swal-popup-fixed'
        },
        didOpen: () => {
          // カスタムスタイルを追加
          const style = document.createElement('style');
          style.textContent = `
            .swal-container-fixed {
              z-index: 10000 !important;
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              right: 0 !important;
              bottom: 0 !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              padding: 20px !important;
            }
            .swal-popup-fixed {
              box-shadow: 0 4px 20px rgba(0,0,0,0.15) !important;
              position: relative !important;
              z-index: 10001 !important;
            }
            .swal-popup-fixed .swal2-icon {
              margin: 16px auto 10px !important;
            }
            .swal-popup-fixed .swal2-title {
              font-size: 17px !important;
              color: #1a1a1a !important;
              font-weight: 600 !important;
              padding: 10px 20px !important;
              margin: 0 !important;
            }
            .swal-popup-fixed .swal2-html-container {
              margin: 0 !important;
              padding: 0 20px 16px !important;
            }
            .swal-popup-fixed .swal2-actions {
              padding: 12px 20px 16px !important;
              margin: 0 !important;
              border-top: 1px solid #e8e8e8 !important;
              z-index: 10002 !important;
              position: relative !important;
            }
            .swal-popup-fixed .swal2-confirm,
            .swal-popup-fixed .swal2-cancel {
              font-size: 14px !important;
              padding: 9px 24px !important;
              font-weight: 600 !important;
              border: none !important;
              position: relative !important;
              z-index: 10003 !important;
            }
            .duplicate-record-item:hover {
              background-color: #f8f9fa !important;
            }
            .duplicate-record-item:hover td {
              background-color: #f8f9fa !important;
            }
            .detail-btn:hover,
            .clear-phone-btn:hover,
            #bulk-clear-btn:hover {
              filter: brightness(0.95);
            }
            .detail-btn:focus,
            .clear-phone-btn:focus,
            #bulk-clear-btn:focus {
              outline: 2px solid #3085d6 !important;
              outline-offset: 2px !important;
            }
          `;
          document.head.appendChild(style);

          // 「すべて選択」チェックボックスのイベントリスナー
          const selectAllCheckbox = document.getElementById('select-all-checkbox');
          const recordCheckboxes = document.querySelectorAll('.record-checkbox');
          
          if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', function() {
              recordCheckboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
              });
            });
          }

          // 個別チェックボックスの変更監視
          recordCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
              const allChecked = Array.from(recordCheckboxes).every(cb => cb.checked);
              const someChecked = Array.from(recordCheckboxes).some(cb => cb.checked);
              if (selectAllCheckbox) {
                selectAllCheckbox.checked = allChecked;
                selectAllCheckbox.indeterminate = someChecked && !allChecked;
              }
            });
          });

          // 詳細を開くボタンのイベントリスナー
          const detailButtons = document.querySelectorAll('.detail-btn');
          detailButtons.forEach(btn => {
            btn.addEventListener('click', function(e) {
              e.preventDefault();
              e.stopPropagation();
              const url = this.getAttribute('data-url');
              window.open(url, '_blank');
            });
          });

          // 一括空白化ボタンのイベントリスナー
          const bulkClearBtn = document.getElementById('bulk-clear-btn');
          if (bulkClearBtn) {
            bulkClearBtn.addEventListener('click', async function(e) {
              e.preventDefault();
              e.stopPropagation();
              
              const selectedCheckboxes = Array.from(document.querySelectorAll('.record-checkbox:checked'));
              
              if (selectedCheckboxes.length === 0) {
                await Swal.fire({
                  title: 'レコードを選択してください',
                  icon: 'info',
                  confirmButtonText: 'OK',
                  confirmButtonColor: '#3085d6',
                  timer: 2000
                });
                return;
              }
              
              const selectedRecords = selectedCheckboxes.map(cb => ({
                id: cb.getAttribute('data-record-id'),
                name: cb.getAttribute('data-name'),
                idValue: cb.getAttribute('data-id')
              }));
              
              await bulkClearPhoneNumbers(selectedRecords, phoneNumber, currentRecordId, event, clearedRecordIds);
            });
          }

          // 個別の「この電話番号を空にする」ボタンのイベントリスナー
          const clearButtons = document.querySelectorAll('.clear-phone-btn');
          clearButtons.forEach(btn => {
            btn.addEventListener('click', async function(e) {
              e.preventDefault();
              e.stopPropagation();
              
              const recordId = this.getAttribute('data-record-id');
              const name = this.getAttribute('data-name');
              const id = this.getAttribute('data-id');
              
              // ボタンを無効化して二重クリック防止
              this.disabled = true;
              this.style.opacity = '0.5';
              this.style.cursor = 'not-allowed';
              
              await clearSinglePhoneNumber(recordId, phoneNumber, name, id, currentRecordId, event, clearedRecordIds);
            });
          });
        }
      });

      if (result.isConfirmed) {
        return 'save';
      } else {
        return 'cancel';
      }

    } catch (error) {
      console.error('重複チェックエラー:', error);
      throw error;
    }
  }

  // 単一レコードの電話番号を空にして再チェック
  async function clearSinglePhoneNumber(recordId, phoneNumber, name, id, currentRecordId, event, clearedRecordIds) {
    const confirmResult = await Swal.fire({
      title: '電話番号を空にしますか？',
      html: `
        <div style="text-align: left; padding: 12px;">
          <div style="background-color: #f5f5f5; padding: 14px; border-radius: 4px;">
            <div style="font-weight: 600; color: #1a1a1a; margin-bottom: 6px; font-size: 15px;">${name}</div>
            <div style="color: #757575; font-size: 13px; margin-bottom: 10px;">ID: ${id}</div>
            <div style="color: #333; font-size: 13px; line-height: 1.5;">
              電話番号: <span style="text-decoration: line-through; color: #999;">${phoneNumber}</span> → <span style="font-weight: 600;">空白</span>
            </div>
          </div>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: '空にする',
      cancelButtonText: 'キャンセル',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#999',
      width: '450px'
    });

    if (confirmResult.isConfirmed) {
      try {
        Swal.fire({
          title: '更新中...',
          html: `<div style="font-size: 14px; color: #666;">${name} の電話番号を空にしています</div>`,
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
          app: kintone.app.getId(),
          id: recordId,
          record: {
            '電話番号_0': {
              value: ''
            }
          }
        });

        await Swal.fire({
          title: '完了しました',
          html: `<div style="font-size: 14px; color: #333;">${name} の電話番号を空にしました</div>`,
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });

        clearedRecordIds.push(recordId);
        await showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds);

      } catch (error) {
        console.error('レコード更新エラー:', error);
        
        await Swal.fire({
          title: '更新に失敗しました',
          text: 'レコードの更新に失敗しました。権限を確認してください。',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#3085d6'
        });

        await showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds);
      }
    } else {
      await showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds);
    }
  }

  // 複数レコードの電話番号を一括で空にする
  async function bulkClearPhoneNumbers(selectedRecords, phoneNumber, currentRecordId, event, clearedRecordIds) {
    const recordList = selectedRecords.map(rec => 
      `<div style="padding: 7px 0; border-bottom: 1px solid #e8e8e8;">
        <div style="font-weight: 600; color: #1a1a1a; font-size: 13px;">${rec.name}</div>
        <div style="color: #757575; font-size: 12px; margin-top: 2px;">ID: ${rec.idValue}</div>
      </div>`
    ).join('');

    const confirmResult = await Swal.fire({
      title: `${selectedRecords.length}件の電話番号を空にしますか？`,
      html: `
        <div style="text-align: left; padding: 10px;">
          <div style="background-color: #f5f5f5; padding: 12px; border-radius: 4px; max-height: 260px; overflow-y: auto;">
            ${recordList}
          </div>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `${selectedRecords.length}件を空にする`,
      cancelButtonText: 'キャンセル',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#999',
      width: '500px'
    });

    if (confirmResult.isConfirmed) {
      try {
        Swal.fire({
          title: '一括更新中...',
          html: `<div id="progress-info" style="font-size: 16px; color: #333; font-weight: 600;">0 / ${selectedRecords.length} 件処理中</div>`,
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        let successCount = 0;
        let failedRecords = [];

        for (let i = 0; i < selectedRecords.length; i++) {
          const rec = selectedRecords[i];
          
          const progressInfo = document.getElementById('progress-info');
          if (progressInfo) {
            progressInfo.textContent = `${i + 1} / ${selectedRecords.length} 件処理中`;
          }

          try {
            await kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
              app: kintone.app.getId(),
              id: rec.id,
              record: {
                '電話番号_0': {
                  value: ''
                }
              }
            });
            
            successCount++;
            clearedRecordIds.push(rec.id);
            await new Promise(resolve => setTimeout(resolve, 100));
            
          } catch (error) {
            console.error(`レコード ${rec.id} の更新エラー:`, error);
            failedRecords.push({...rec, error: error.message});
          }
        }

        let resultHtml = `<div style="text-align: center; padding: 16px;">`;

        if (successCount > 0) {
          resultHtml += `
            <div style="font-size: 56px; margin-bottom: 16px; color: #4caf50;">✓</div>
            <div style="font-size: 16px; color: #333; margin-bottom: 8px; font-weight: 600;">${successCount}件のレコードの電話番号を空にしました</div>
          `;
        }

        if (failedRecords.length > 0) {
          const failedList = failedRecords.map(rec => 
            `<div style="padding: 4px 0; font-size: 13px; color: #333;">${rec.name} (ID: ${rec.idValue})</div>`
          ).join('');
          
          resultHtml += `
            <div style="background-color: #ffebee; padding: 12px; border-radius: 4px; margin-top: 12px; text-align: left;">
              <div style="color: #c62828; font-weight: 600; margin-bottom: 6px; font-size: 14px;">${failedRecords.length}件の更新に失敗しました</div>
              ${failedList}
            </div>
          `;
        }

        resultHtml += `</div>`;

        await Swal.fire({
          title: '一括更新完了',
          html: resultHtml,
          icon: successCount === selectedRecords.length ? 'success' : 'warning',
          confirmButtonText: 'OK',
          confirmButtonColor: '#3085d6'
        });

        await showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds);

      } catch (error) {
        console.error('一括更新エラー:', error);
        
        await Swal.fire({
          title: '更新に失敗しました',
          text: '一括更新中にエラーが発生しました。',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#3085d6'
        });

        await showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds);
      }
    } else {
      await showDuplicateCheck(phoneNumber, currentRecordId, event, clearedRecordIds);
    }
  }

})();
