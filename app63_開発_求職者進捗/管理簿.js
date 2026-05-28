(function() {
  'use strict';

  // 変更前のステータスを保存するグローバル変数を定義
  let originalStatus = '';

  // レコード編集画面が表示された時のイベント
  kintone.events.on('app.record.edit.show', function(event) {
    // 保存前の「現状ステータス」の値を保持しておく
    originalStatus = event.record['現状ステータス'].value;
    console.log('【編集画面表示】変更前のステータス:', originalStatus);
    return event;
  });

  // レコード保存が成功した時のイベント
  kintone.events.on('app.record.edit.submit.success', function(event) {
    console.log('【保存成功】イベントが開始されました。');
    const record = event.record;
    const newStatus = record['現状ステータス'].value;
    const currentIdValue = record['ID'].value;

    console.log('変更後のステータス:', newStatus);
    console.log('保存時に保持されていた変更前のステータス:', originalStatus);
    console.log('現在のレコードのID:', currentIdValue);

    // 条件：ステータスが「成約」に変更され、かつ変更前は「成約」ではなかった場合
    if (newStatus === '成約' && originalStatus !== '成約') {
      console.log('【条件一致】処理を実行します。');

      // ポップアップブロックを回避するため、APIリクエストの前に空のタブを開いておく
      const newTab = window.open('', '_blank');
      if (!newTab) {
        alert('ポップアップがブロックされました。ブラウザの設定でこのサイトのポップアップを許可してください。');
        return event; // 処理を中断
      }
      // ユーザーに待機中であることを示すメッセージをタブに表示
      newTab.document.write('関連レコードを検索しています...');

      const targetAppId = 101; // 検索対象の管理簿アプリID

      // --- ★重要：ここを確認してください ---
      // 検索対象アプリ(101)の「ID」フィールドが「数値」フィールドの場合、下の行のコメントを解除し、その下の行をコメントアウトしてください。
      // const query = `ID = ${currentIdValue} limit 1`;
      const query = `ID = "${currentIdValue}" limit 1`; // 「ID」フィールドが「文字列（1行）」などの場合

      console.log('実行するクエリ:', query);

      const params = {
        'app': targetAppId,
        'query': query,
        'fields': ['$id'] // レコード番号を取得
      };

      // Kintone REST APIリクエストを実行
      kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params)
        .then(function(resp) {
          console.log('【API成功】レスポンス:', resp);
          // レコードが見つかった場合の処理
          if (resp.records.length > 0) {
            console.log('関連レコードが見つかりました。');
            const foundRecordId = resp.records[0].$id.value;
            const url = `${location.origin}/k/${targetAppId}/show#record=${foundRecordId}`;
            console.log('開くURL:', url);

            // 事前に開いたタブのURLを目的のレコード画面に変更する
            newTab.location.href = url;

          } else {
            console.log('関連レコードが見つかりませんでした。');
            // レコードが見つからなかった場合は、開いたタブを閉じる
            newTab.close();
            alert('管理簿に関連レコードが見つかりませんでした。');
          }
        })
        .catch(function(error) {
          // エラー処理
          console.error('【APIエラー】管理簿アプリの検索中にエラーが発生しました。', error);
          // エラーが発生した場合も、開いたタブを閉じる
          newTab.close();
          alert('管理簿アプリのレコード検索中にエラーが発生しました。詳細はコンソールを確認してください。');
        });
    } else {
      console.log('【条件不一致】処理をスキップしました。');
    }

    return event;
  });

})();
