/*
 * kintoneレコード再利用時に関連IDを自動設定するスクリプト
 */

(function() {
    'use strict';
    
    // レコード作成画面表示時のイベント
    kintone.events.on('app.record.create.show', function(event) {
        console.log('=== レコード再利用処理開始 ===');
        
        try {
            // 思考プロセス1: 現在のURLを詳細に解析
            const currentUrl = location.href;
            const pathname = location.pathname;
            const search = location.search;
            
            console.log('完全URL:', currentUrl);
            console.log('パス:', pathname);
            console.log('クエリ文字列:', search);
            
            // 思考プロセス2: URLSearchParamsでクエリパラメータを解析
            const urlParams = new URLSearchParams(search);
            const allParams = Object.fromEntries(urlParams);
            console.log('クエリパラメータ:', allParams);
            
            // 思考プロセス3: kintone再利用の正しい判定ロジック
            // 再利用時：/edit?record=2577 (editモード + recordパラメータ有り)
            // 新規作成：/edit または /edit?view=xxx (editモード + recordパラメータ無し)
            
            const isEditMode = pathname.includes('/edit');
            const recordParam = urlParams.get('record');
            
            console.log('=== kintone再利用検出ロジック ===');
            console.log('editモード:', isEditMode);
            console.log('recordパラメータ:', recordParam);
            
            // 思考プロセス4: 再利用かどうかの判定
            const isCopyMode = isEditMode && recordParam;
            const sourceRecordId = recordParam;
            
            console.log('=== 最終判定結果 ===');
            console.log('再利用モード:', isCopyMode);
            console.log('コピー元レコード番号:', sourceRecordId);
            
            // 思考プロセス5: 再利用モードかつコピー元レコード番号が存在する場合の処理
            if (isCopyMode && sourceRecordId) {
                console.log('✅ レコード再利用が検出されました！');
                console.log('使用するコピー元レコード番号:', sourceRecordId);
                
                // 思考プロセス6: コピー元レコード番号を数値に変換
                const sourceRecordNum = parseInt(sourceRecordId, 10);
                
                if (!isNaN(sourceRecordNum)) {
                    console.log('設定する関連ID:', sourceRecordNum);
                    
                    // 思考プロセス7: 「関連ID」フィールドに値を設定
                    if (event.record['関連ID']) {
                        event.record['関連ID'].value = sourceRecordNum;
                        console.log('✅ 関連IDフィールドに値を設定しました:', sourceRecordNum);
                        
                        // 成功メッセージをコンソールに出力
                        console.log('🎉 関連ID設定完了');
                    } else {
                        console.error('❌ 関連IDフィールドが見つかりません');
                        console.log('利用可能なフィールド:', Object.keys(event.record));
                    }
                    
                } else {
                    console.error('❌ レコード番号の数値変換に失敗:', sourceRecordId);
                }
                
            } else {
                console.log('❌ レコード再利用が検出されませんでした');
                console.log('  - editモード:', isEditMode);
                console.log('  - recordパラメータ:', recordParam);
                console.log('');
                if (isEditMode && !recordParam) {
                    console.log('💡 これは通常の新規作成です');
                } else if (!isEditMode) {
                    console.log('💡 editモードではありません（詳細画面や一覧画面の可能性）');
                }
                console.log('🔍 現在のURL:', currentUrl);
            }
            
        } catch (error) {
            console.error('❌ 関連ID設定処理でエラーが発生:', error);
        }
        
        console.log('=== レコード再利用処理終了 ===');
        
        // イベントオブジェクトを返す
        return event;
    });
    
})();

/*
 * 使用方法:
 * 1. kintoneアプリの「設定」→「カスタマイズ/サービス連携」→「JavaScript/CSSでカスタマイズ」
 * 2. 上記コードをJavaScriptファイルとして追加
 * 3. アプリを更新
 * 
 * kintone再利用の仕組み:
 * - 通常の新規作成：/k/{appId}/edit または /k/{appId}/edit?view=xxx
 * - 再利用での新規作成：/k/{appId}/edit?record=xxx（xxxは元のレコード番号）
 * 
 * デバッグ方法:
 * 1. ブラウザの開発者ツール（F12キー）を開く
 * 2. 「Console」タブを選択
 * 3. レコード詳細画面で「再利用」ボタンをクリック
 * 4. コンソールに「✅ レコード再利用が検出されました！」と表示されることを確認
 * 
 * トラブルシューティング:
 * - 「関連IDフィールドが見つかりません」と表示される場合：
 *   フィールドコードが「関連ID」になっているか確認してください
 * 
 * 注意事項:
 * - フィールドコード「関連ID」が存在し、数値型である必要があります
 * - このコードはkintoneの標準的な再利用機能に対応しています
 */