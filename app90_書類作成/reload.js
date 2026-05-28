(function() {
  'use strict';

  // SweetAlert2を動的に読み込む
  const loadSweetAlert2 = () => {
    return new Promise((resolve, reject) => {
      // 既に読み込まれている場合はスキップ
      if (window.Swal) {
        resolve();
        return;
      }

      // CSSの読み込み
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
      document.head.appendChild(link);

      // JavaScriptの読み込み
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.all.min.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load SweetAlert2'));
      document.head.appendChild(script);
    });
  };

  kintone.events.on('app.record.detail.show', async function(event) {
    try {
      const recordId = event.recordId;
      const appId = kintone.app.getId();
      
      // 監視済みフラグをチェック
      const storageKey = 'monitoring_' + appId + '_' + recordId;
      const isMonitoring = sessionStorage.getItem(storageKey);
      
      if (isMonitoring === 'true') {
        return event;
      }

      // 初期状態の添付ファイルをチェック
      const initialAttachmentField = event.record['添付ファイル'];
      
      // 添付ファイルが存在する場合のみ監視を開始
      if (initialAttachmentField && 
          typeof initialAttachmentField === 'object' && 
          initialAttachmentField.value && 
          Array.isArray(initialAttachmentField.value) && 
          initialAttachmentField.value.length > 0) {
        
        // 監視フラグを設定
        sessionStorage.setItem(storageKey, 'true');
        
        // SweetAlert2を読み込み
        await loadSweetAlert2();
        
        // 監視開始
        monitorAttachmentField(appId, recordId);
      }
      
    } catch (error) {
      console.error('Error in detail show event:', error);
    }
    
    return event;
  });

  const monitorAttachmentField = (appId, recordId) => {
    const startTime = Date.now();
    const timeout = 10000; // 10秒
    const interval = 2000; // 2秒
    
    const checkInterval = setInterval(async () => {
      try {
        const elapsed = Date.now() - startTime;
        
        // タイムアウトチェック
        if (elapsed >= timeout) {
          clearInterval(checkInterval);
          console.error('Timeout: ファイルのアップロード監視がタイムアウトしました。');
          
          // sessionStorageをクリア
          const storageKey = 'monitoring_' + appId + '_' + recordId;
          sessionStorage.removeItem(storageKey);
          return;
        }
        
        // kintone REST APIでレコードを取得
        const response = await kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
          app: appId,
          id: recordId
        });
        
        // フィールドコードの検証
        const fieldCode = '添付ファイル';
        if (!/^[a-zA-Z0-9_\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/.test(fieldCode)) {
          clearInterval(checkInterval);
          console.error('Invalid field code');
          return;
        }
        
        const attachmentField = response.record[fieldCode];
        
        // 添付ファイルが空白になったかチェック
        if (!attachmentField || 
            !attachmentField.value || 
            !Array.isArray(attachmentField.value) || 
            attachmentField.value.length === 0) {
          
          clearInterval(checkInterval);
          
          // sessionStorageをクリア
          const storageKey = 'monitoring_' + appId + '_' + recordId;
          sessionStorage.removeItem(storageKey);
          
          // SweetAlert2でメッセージを表示
          await Swal.fire({
            title: 'ファイルのアップロードが完了しました。',
            icon: 'success',
            timer: 2400,
            timerProgressBar: true,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false
          });
          
          // 2秒後に自動リロード
          location.reload(true);
        }
        
      } catch (error) {
        clearInterval(checkInterval);
        console.error('Error monitoring attachment field:', error);
        
        // sessionStorageをクリア
        const storageKey = 'monitoring_' + appId + '_' + recordId;
        sessionStorage.removeItem(storageKey);
      }
    }, interval);
  };

})();
