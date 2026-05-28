/*
* Conditional record counts (Evaluation)
* Copyright (c) 2024 Cybozu
*
* Licensed under the MIT License
* https://opensource.org/license/mit/
*/
(() => {
  'use strict';
  
  // offsetパラメータを除いたURLを取得する関数
  const getUrlWithoutOffset = (url) => {
    const urlObj = new URL(url);
    urlObj.searchParams.delete('offset');
    return urlObj.toString();
  };
  
  // 前回のURL（offsetパラメータを除外）を保存する変数
  let lastUrlWithoutOffset = '';
  // 前回の集計結果を保存
  let lastResults = null;
  
  // 一覧ページ
  kintone.events.on('app.record.index.show', async (event) => {
    try {
      // 現在のURLからoffsetを除外したものを取得
      const currentUrlWithoutOffset = getUrlWithoutOffset(location.href);
      
      // 既存の集計要素を取得
      const existingCountDiv = document.getElementById('evaluation-count-display');
      
      // 既存の表示がない場合は新規作成
      if (!existingCountDiv) {
        const pagerElement = document.querySelector('.gaia-argoui-app-index-pager');
        if (pagerElement) {
          const countDiv = document.createElement('div');
          countDiv.id = 'evaluation-count-display';
          
          // 前回のURLと同じで、前回の結果がある場合は、その結果を表示
          if (currentUrlWithoutOffset === lastUrlWithoutOffset && lastResults) {
            countDiv.textContent = lastResults;
          } else {
            // 初期表示または集計中の表示
            countDiv.textContent = '集計中...';
          }
          
          countDiv.style.float = 'left';
          pagerElement.insertBefore(countDiv, pagerElement.firstChild);
        }
      }
      
      // URLが変わった場合にのみ再集計を行う
      if (currentUrlWithoutOffset !== lastUrlWithoutOffset || !lastResults) {
        // kintone-rest-api-clientを使う準備
        const client = new KintoneRestAPIClient();
        
        // 現在の絞り込み条件を取得
        const query = kintone.app.getQueryCondition() || '';
        
        // getAllRecordsを使用して全てのレコードを取得
        const res = await client.record.getAllRecords({
          app: kintone.app.getId(), 
          condition: query
        });
        
        // 「面談評価」が「〇」と「×」のレコード数をカウント
        let countCircle = 0;
        let countCross = 0;
        res.forEach(record => {
          const evaluation = record['面談評価'].value;  // フィールドコード「面談評価」
          if (evaluation === '〇') {
            countCircle++;
          } else if (evaluation === '×') {
            countCross++;
          }
        });
        
        // 〇率を計算
        const totalRecords = res.length;
        const circleRate = totalRecords > 0 ? (countCircle / totalRecords * 100).toFixed(2) : 0;
        
        // カウント結果のHTML要素を作成
        const resultText = `〇数: ${countCircle}, ✕数: ${countCross}, 〇率: ${circleRate}% (取得したレコード数: ${totalRecords})`;
        // 結果を保存
        lastResults = resultText;
        
        // 今回のURLを保存（offsetを除外）
        lastUrlWithoutOffset = currentUrlWithoutOffset;
        
        // 表示を更新
        const countDiv = document.getElementById('evaluation-count-display');
        if (countDiv) {
          countDiv.textContent = resultText;
        }
      } else if (existingCountDiv) {
        // URLが同じで前回の結果がある場合は、その結果を表示（念のため）
        existingCountDiv.textContent = lastResults;
      }
      
    } catch (error) {
      console.error('集計処理でエラーが発生しました:', error);
      // エラー発生時もUI上で表示
      const countDiv = document.getElementById('evaluation-count-display');
      if (countDiv) {
        countDiv.textContent = 'データ集計中にエラーが発生しました。';
      }
    }
    
    return event;
  });
})();