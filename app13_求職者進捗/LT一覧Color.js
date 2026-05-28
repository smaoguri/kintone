(function() {
  'use strict';

  //======================================================================
  // 1. 定数・カラー定義
  //======================================================================
  const COLORS = {
    RED_TEXT:   '#FF0000',
    RED_BACK:   '#FFDDFF',
    BLACK:      '#000000',
    DANGER_BG:  '#FF9FB9',
    WARNING_BG: '#FFF59D',
    MINT_BG:    '#96F7DA',
    TEXT_PINK:  '#FF1493'
  };

  const TARGET_VIEW_ID = '8404294';

  //======================================================================
  // 1-2. 営業日計算用ヘルパー関数
  //======================================================================
  const calcBusinessDays = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    let count = 0;
    const current = new Date(startDate);
    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        count++;
      }
      current.setDate(current.getDate() + 1);
    }
    return count;
  };

  const subtractBusinessDays = (baseDate, businessDays) => {
    const result = new Date(baseDate);
    let daysToSubtract = businessDays;
    while (daysToSubtract > 0) {
      result.setDate(result.getDate() - 1);
      const dayOfWeek = result.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        daysToSubtract--;
      }
    }
    return result;
  };

  //======================================================================
  // 2. イベント処理開始
  //======================================================================
  kintone.events.on('app.record.index.show', function(event) {
    const records = event.records;
    const viewId  = event.viewId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dates = {
      sevenBusinessDaysAgo:   subtractBusinessDays(today, 7),
      threeBusinessDaysAgo:   subtractBusinessDays(today, 3),
      twoDaysAgo:             new Date(today.getTime() - (2 * 24 * 60 * 60 * 1000)),
      threeDaysLater:         new Date(today.getTime() + (3 * 24 * 60 * 60 * 1000)),
      startOfMonth:           new Date(today.getFullYear(), today.getMonth(), 1),
      endOfMonth:             new Date(today.getFullYear(), today.getMonth() + 1, 0)
    };

    const toDate = (val) => {
      if (!val) return null;
      const d = new Date(val);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    //======================================================================
    // 3. フィールド別 色変更ルール定義
    //======================================================================
    const fieldRules = {

      '氏名': (record) => {
        const status = record['現状ステータス'].value;
        const registDate = toDate(record['登録日'].value);
        if (status === '着拒') {
          return { bg: null, color: COLORS.TEXT_PINK };
        }
        if (registDate) {
          const businessDaysElapsed = calcBusinessDays(registDate, today);
          if (businessDaysElapsed >= 7) {
            return { bg: COLORS.DANGER_BG, color: COLORS.BLACK };
          }
          if (businessDaysElapsed >= 3) {
            return { bg: COLORS.WARNING_BG, color: COLORS.BLACK };
          }
        }
        return null;
      },

      '登録日': (record) => {
        const registDate = toDate(record['登録日'].value);
        const assignee = record['担当情報'].value;
        if (!registDate) return null;
        if (registDate < dates.twoDaysAgo && (!assignee || assignee === '')) {
          return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        }
        const businessDaysElapsed = calcBusinessDays(registDate, today);
        if (businessDaysElapsed >= 7) {
          return { bg: COLORS.DANGER_BG, color: COLORS.BLACK };
        }
        if (businessDaysElapsed >= 3) {
          return { bg: COLORS.WARNING_BG, color: COLORS.BLACK };
        }
        return null;
      },

      '通電日': (record) => {
        const val = Number(record['通電LT'].value);
        if (!isNaN(val) && val > 0) return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        return null;
      },

      '面談日': (record) => {
        const val = Number(record['面談LT'].value);
        if (!isNaN(val) && val > 0) return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        return null;
      },

      '本提案日': (record) => {
        const val = Number(record['本提案LT'].value);
        if (!isNaN(val) && val >= 2) return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        return null;
      },

      '設定日': (record) => {
        const val = Number(record['設定LT'].value);
        if (!isNaN(val) && val > 0) return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        return null;
      },

      '面接日': (record) => {
        const val = Number(record['実施LT'].value);
        if (!isNaN(val) && val > 5) return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        return null;
      },

      '成約日': (record) => {
        const val = Number(record['成約LT'].value);
        if (!isNaN(val) && val > 5) return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
        return null;
      },

      '着金日': (record) => {
        const val = record['着金確認'].value;
        const isMatch = Array.isArray(val) ? val.includes('1') : val === '1';
        if (isMatch) return { bg: COLORS.MINT_BG, color: COLORS.BLACK };
        return null;
      },

      // ★ 変更箇所: 着金予定日を過ぎているすべての案件
      '着金予定日_月': (record) => {
        const val = record['着金予定日_月'].value;
        if (val) {
          const d = new Date(val);
          d.setHours(0, 0, 0, 0);
          if (d <= today) {
            return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
          }
        }
        return null;
      }
    };

    //---------------------------------------------------------
    // 特定ビュー限定: 入社関連フィールド
    //---------------------------------------------------------
    if (String(viewId) === TARGET_VIEW_ID) {
      const hireFields = [
        '入社1週間前日付',
        '入社前日日付',
        '入社1ヶ月日付',
        '入社2ヶ月日付',
        '入社3ヶ月日付'
      ];

      hireFields.forEach(field => {
        fieldRules[field] = (record) => {
          const d = toDate(record[field].value);
          if (d && d >= today && d <= dates.threeDaysLater) {
            return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
          }
          return null;
        };
      });
    }

    //======================================================================
    // 4. 描画実行処理
    //======================================================================
    Object.keys(fieldRules).forEach(fieldCode => {
      const elements = kintone.app.getFieldElements(fieldCode);
      if (!elements) return;

      for (let i = 0; i < elements.length; i++) {
        const record = records[i];
        const style = fieldRules[fieldCode](record);

        if (style) {
          if (style.bg) {
            elements[i].style.backgroundColor = style.bg;
          }
          if (style.color) {
            elements[i].style.color = style.color;
          }
        }
      }
    });

  });
})();
