(function() {
  'use strict';
  
  // 設定値
  const CONFIG = {
    addressField: '事業所住所',      // 住所フィールドのフィールドコード
    postalCodeField: '事業所郵便番号', // 郵便番号フィールドのフィールドコード
    enableLogging: true             // デバッグログの有効化
  };

  // デバッグログ関数
  function log(message, data) {
    if (CONFIG.enableLogging) {
      console.log(`[郵便番号取得] ${message}`, data || '');
    }
  }

  // エラーログ関数
  function errorLog(message, error) {
    console.error(`[郵便番号取得エラー] ${message}`, error || '');
  }
  
  // 住所を正規化する関数
  function normalizeAddress(address) {
    if (!address) return '';
    
    // 全角英数字を半角に変換
    let normalized = address.replace(/[Ａ-Ｚａ-ｚ０-９]/g, function(s) {
      return String.fromCharCode(s.charCodeAt(0) - 0xFEE0);
    });
    
    // 全角記号を半角に変換
    normalized = normalized.replace(/[－−―]/g, '-');
    normalized = normalized.replace(/[　]/g, ' ');
    normalized = normalized.replace(/[（]/g, '(');
    normalized = normalized.replace(/[）]/g, ')');
    
    // 住所表記を統一
    normalized = normalized.replace(/([0-9]+)丁目/g, '$1-');
    normalized = normalized.replace(/([0-9]+)番地?/g, '$1');
    normalized = normalized.replace(/([0-9]+)号/g, '$1');
    
    // スペースを削除
    normalized = normalized.replace(/\s+/g, '');
    
    return normalized;
  }
  
  // 市区町村と町域から最初の3桁を推測する
  function getCityCode(city, area) {
    // 大まかな府県コード
    const prefMap = {
      '北海道': '0', '青森': '0', '岩手': '0', '宮城': '9', '秋田': '0', 
      '山形': '9', '福島': '9', '茨城': '3', '栃木': '3', '群馬': '3', 
      '埼玉': '3', '千葉': '2', '東京': '1', '神奈川': '2', '新潟': '9', 
      '富山': '9', '石川': '9', '福井': '9', '山梨': '4', '長野': '3', 
      '岐阜': '5', '静岡': '4', '愛知': '4', '三重': '5', '滋賀': '5', 
      '京都': '6', '大阪': '5', '兵庫': '6', '奈良': '6', '和歌山': '6', 
      '鳥取': '6', '島根': '6', '岡山': '7', '広島': '7', '山口': '7', 
      '徳島': '7', '香川': '7', '愛媛': '7', '高知': '7', '福岡': '8', 
      '佐賀': '8', '長崎': '8', '熊本': '8', '大分': '8', '宮崎': '8', 
      '鹿児島': '8', '沖縄': '9'
    };
    
    // 具体的な市の最初の3桁
    const cityMap = {
      // 大阪府の市町村の代表的な3桁
      '大阪市': '530', '堺市': '590', '岸和田市': '596', '豊中市': '560',
      '池田市': '563', '吹田市': '564', '泉大津市': '595', '高槻市': '569',
      '守口市': '570', '枚方市': '573', '茨木市': '567', '八尾市': '581',
      '泉佐野市': '598', '富田林市': '584', '寝屋川市': '572', '和泉市': '594',
      '箕面市': '562', '門真市': '571', '摂津市': '566', '東大阪市': '577',
      // 東京都の区の代表的な3桁
      '千代田区': '100', '中央区': '103', '港区': '105', '新宿区': '160',
      '文京区': '112', '台東区': '110', '墨田区': '130', '江東区': '135',
      '品川区': '140', '目黒区': '152', '大田区': '144', '世田谷区': '154',
      '渋谷区': '150', '中野区': '164', '杉並区': '166', '豊島区': '170',
      '北区': '114', '荒川区': '116', '板橋区': '173', '練馬区': '176',
      '足立区': '120', '葛飾区': '124', '江戸川区': '132'
    };
    
    // 和泉市の町の郵便番号3桁+2桁
    const izumiAreaMap = {
      '府中町': '0071', '池田下町': '0023', '光明台': '0043', '新今宮町': '0064',
      '鍛治屋町': '0013', '万町': '0044', '三林町': '0074', '下宮町': '0095',
      '幸': '0005', '王子町': '0004', '納花町': '0093', '伯太町': '0033',
      '尾井町': '0001', '唐国町': '0081', '桑原町': '0094', 'いぶき野': '0041',
      '福瀬町': '0036', '山荘町': '0022', '浦田町': '0021', '平井町': '0073',
      '上代町': '0045', '小野町': '0035', '葛の葉町': '0054', '槇尾山町': '0055',
      '室堂町': '0046', '黒石町': '0014', '下宮町': '0095', '箕形町': '0042',
      '弥生町': '0061', '富秋町': '0034', '伏屋町': '0031', '松尾寺町': '0011'
    };
    
    // 和泉市特化ロジック
    if (city.includes('和泉市')) {
      for (const [areaName, areaCode] of Object.entries(izumiAreaMap)) {
        if (area.includes(areaName)) {
          log('和泉市の町域コードを発見', areaName);
          return '594' + areaCode;
        }
      }
      // 和泉市だけど詳細な町がわからない場合
      return '5940000';
    }
    
    // 具体的な市区町村で検索
    for (const [cityName, code] of Object.entries(cityMap)) {
      if (city.includes(cityName)) {
        return code + '000';
      }
    }
    
    // 大まかな府県で検索
    for (const [prefName, code] of Object.entries(prefMap)) {
      if (city.includes(prefName)) {
        return code + '00000';
      }
    }
    
    return null;
  }
  
  // 住所から郵便番号を抽出
  function extractPostalCode(address) {
    // すでに郵便番号が含まれている場合
    const zipRegex = /〒?(\d{3})[^\d]?(\d{4})/;
    const zipMatch = address.match(zipRegex);
    if (zipMatch) {
      return '〒' + zipMatch[1] + '-' + zipMatch[2];
    }
    
    // 含まれていない場合は住所から推測
    // 都道府県と市区町村、町域を抽出
    const normalizedAddress = normalizeAddress(address);
    
    // 住所を分解する
    let prefecture = '';
    let city = '';
    let area = '';
    
    // 都道府県の抽出
    const prefPattern = /(北海道|青森県|岩手県|宮城県|秋田県|山形県|福島県|茨城県|栃木県|群馬県|埼玉県|千葉県|東京都|神奈川県|新潟県|富山県|石川県|福井県|山梨県|長野県|岐阜県|静岡県|愛知県|三重県|滋賀県|京都府|大阪府|兵庫県|奈良県|和歌山県|鳥取県|島根県|岡山県|広島県|山口県|徳島県|香川県|愛媛県|高知県|福岡県|佐賀県|長崎県|熊本県|大分県|宮崎県|鹿児島県|沖縄県)/;
    const prefMatch = normalizedAddress.match(prefPattern);
    
    if (prefMatch) {
      prefecture = prefMatch[1];
      
      // 住所から都道府県を除去して市区町村を探す
      const afterPref = normalizedAddress.substring(prefecture.length);
      
      // 市区町村の抽出
      const cityPattern = /(.+?[市区町村])/;
      const cityMatch = afterPref.match(cityPattern);
      
      if (cityMatch) {
        city = cityMatch[1];
        
        // 住所から市区町村まで除去して町域を探す
        const afterCity = afterPref.substring(city.length);
        
        // 町域の抽出（簡易的に「町」「村」まで）
        const areaPattern = /(.+?町|.+?村|.+?[0-9])/;
        const areaMatch = afterCity.match(areaPattern);
        
        if (areaMatch) {
          area = areaMatch[1];
        }
      }
    }
    
    log('住所解析結果', { prefecture, city, area });
    
    // 和泉市の松尾寺町の場合
    if (city.includes('和泉市') && area.includes('松尾寺町')) {
      return '〒594-0011';
    }
    
    // 市区町村と町域からコードを取得
    const cityWithPref = prefecture + city;
    const code = getCityCode(cityWithPref, area);
    
    if (code) {
      // 7桁の場合は正規のフォーマットに
      if (code.length === 7) {
        return '〒' + code.substring(0, 3) + '-' + code.substring(3);
      }
      
      // 不完全な場合は、足りない部分を?で補完
      if (code.length === 3) {
        return '〒' + code + '-????';
      } else if (code.length === 1) {
        return '〒' + code + '??-????';
      }
      
      return '〒' + code;
    }
    
    return null;
  }
  
  // 編集画面で住所フィールドが変更された時のイベント
  kintone.events.on(['app.record.create.change.' + CONFIG.addressField, 
                     'app.record.edit.change.' + CONFIG.addressField], function(event) {
    log('住所フィールド変更イベント発火');
    
    const record = event.record;
    const addressValue = record[CONFIG.addressField].value;
    
    if (!addressValue) {
      record[CONFIG.postalCodeField].value = '';
      return event;
    }
    
    try {
      // 郵便番号取得中の表示
      record[CONFIG.postalCodeField].value = '取得中...';
      
      // 住所から郵便番号を抽出
      const postalCode = extractPostalCode(addressValue);
      
      if (postalCode) {
        record[CONFIG.postalCodeField].value = postalCode;
        log('郵便番号取得成功', postalCode);
      } else {
        record[CONFIG.postalCodeField].value = '';
        log('郵便番号が見つかりませんでした');
      }
    } catch (error) {
      errorLog('処理中にエラーが発生しました', error);
      record[CONFIG.postalCodeField].value = '';
    }
    
    return event;
  });
  
  // 初期表示時のイベント
  kintone.events.on(['app.record.create.show', 'app.record.edit.show'], function(event) {
    log('レコード表示イベント発火');
    
    try {
      const record = event.record;
      
      // フィールドの存在確認
      if (!record[CONFIG.addressField] || !record[CONFIG.postalCodeField]) {
        errorLog('設定されたフィールドが見つかりません', CONFIG);
        return event;
      }
      
      const addressValue = record[CONFIG.addressField].value;
      const postalCodeValue = record[CONFIG.postalCodeField].value;
      
      // 住所があって郵便番号が空の場合のみ処理
      if (addressValue && !postalCodeValue) {
        log('初期表示時に郵便番号を取得します', addressValue);
        
        const postalCode = extractPostalCode(addressValue);
        
        if (postalCode) {
          // レコード表示後に値をセット
          setTimeout(function() {
            kintone.app.record.set({
              record: {
                [CONFIG.postalCodeField]: {
                  value: postalCode
                }
              }
            });
            log('初期表示時の郵便番号取得成功', postalCode);
          }, 100);
        } else {
          log('初期表示時に郵便番号が見つかりませんでした');
        }
      }
    } catch (error) {
      errorLog('初期表示時にエラーが発生しました', error);
    }
    
    return event;
  });
  
  // アプリ読み込み時のイベント
  kintone.events.on('app.record.index.show', function() {
    log('郵便番号自動取得機能が有効化されました');
  });
  
})();