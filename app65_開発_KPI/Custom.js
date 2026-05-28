(function($) {
  'use strict';

  // 全担当者を取得する関数
  const fetchAllUsers = () => {
    return kintone.api(kintone.api.url('/v1/users', true), 'GET', {}).then((resp) => {
      // Administratorを除外
      return resp.users.filter(user => user.code !== 'Administrator');
    });
  };

  // 全レコードを取得する関数
  const fetchAllRecords = (year, month, userCode) => {
    let query = '';

    if (year !== 'all') {
      query += `年 = "${year}"`;
    }
    
    if (month !== 'all') {
      if (query) query += ' and ';
      query += `月 = "${month}"`;
    }

    if (userCode) {
      if (query) query += ' and ';
      query += `担当者 in ("${userCode}")`;
    }

    const params = {
      app: kintone.app.getId(),
      query: query
    };

    return kintone.api(kintone.api.url('/k/v1/records', true), 'GET', params).then((resp) => {
      return resp.records;
    });
  };

  // データを集計する関数
  const aggregateData = (records) => {
    const summary = {};
    records.forEach((record) => {
      // 担当者の名前を取得
      const 担当者Names = record.担当者.value.map(user => user.name).join(', ');

      const key = `${record.年.value}-${record.月.value}-${担当者Names}`;
      if (!summary[key]) {
        summary[key] = {
          年: record.年.value,
          月: record.月.value,
          担当者: 担当者Names,
          法人架電数合計: 0, 割当数合計: 0, 通電数合計: 0, 面談数合計: 0,
          本提案数合計: 0, 設定数合計: 0, 実施数合計: 0, 成約数合計: 0,
          法人架電数乖離: 0, 割当数乖離: 0, 通電数乖離: 0, 面談数乖離: 0,
          本提案数乖離: 0, 設定数乖離: 0, 実施数乖離: 0, 成約数乖離: 0,
          割当数目標: 0
        };
      }
      const s = summary[key];
      s.法人架電数合計 += Number(record.法人架電数合計.value) || 0;
      s.割当数合計 += Number(record.割当数合計.value) || 0;
      s.通電数合計 += Number(record.通電数合計.value) || 0;
      s.面談数合計 += Number(record.面談数合計.value) || 0;
      s.本提案数合計 += Number(record.本提案数合計.value) || 0;
      s.設定数合計 += Number(record.設定数合計.value) || 0;
      s.実施数合計 += Number(record.実施数合計.value) || 0;
      s.成約数合計 += Number(record.成約数合計.value) || 0;
      s.法人架電数乖離 += Number(record.法人架電数乖離.value) || 0;
      s.割当数乖離 += Number(record.割当数乖離.value) || 0;
      s.通電数乖離 += Number(record.通電数乖離.value) || 0;
      s.面談数乖離 += Number(record.面談数乖離.value) || 0;
      s.本提案数乖離 += Number(record.本提案数乖離.value) || 0;
      s.設定数乖離 += Number(record.設定数乖離.value) || 0;
      s.実施数乖離 += Number(record.実施数乖離.value) || 0;
      s.成約数乖離 += Number(record.成約数乖離.value) || 0;
      s.割当数目標 += Number(record.割当数目標.value) || 0;
    });
    return summary;
  };

  // 数字をコンマ区切りにし、乖離値に色を付ける関数
  const formatNumberWithDifference = (num, diff) => {
    const formattedNum = num.toLocaleString();
    const formattedDiff = diff.toLocaleString();
    const color = diff >= 0 ? 'blue' : 'red';
    return `${formattedNum} <span style="color: ${color};">(${formattedDiff})</span>`;
  };

  // テーブルを作成する関数
  const createTable = (data) => {
    const table = $('<table>').addClass('kintoneplugin-table');
    const thead = $('<thead>').appendTo(table);
    const tbody = $('<tbody>').appendTo(table);

    // ヘッダー行を追加
    const headerRow = $('<tr>').appendTo(thead);
    ['年', '月', '担当者', '法人架電数合計', '割当数合計', 
     '通電数合計', '面談数合計', '本提案数合計', 
     '設定数合計', '実施数合計', '成約数合計'].forEach((col) => {
      $('<th>').text(col).appendTo(headerRow);
    });

    // データを年の降順、月の降順、割当数目標の降順でソート
    const sortedData = Object.entries(data).sort((a, b) => {
      const [keyA, valueA] = a;
      const [keyB, valueB] = b;
      const [yearA, monthA] = keyA.split('-');
      const [yearB, monthB] = keyB.split('-');

      // 年を降順で比較
      if (yearB !== yearA) return parseInt(yearB) - parseInt(yearA);
      
      // 月を降順で比較
      if (monthB !== monthA) return parseInt(monthB) - parseInt(monthA);
      
      // 割当数目標を降順で比較
      return valueB.割当数目標 - valueA.割当数目標;
    });

    // ソートされたデータでテーブル行を追加
    sortedData.forEach(([key, d]) => {
      const row = $('<tr>').appendTo(tbody);
      [
        d.年,
        d.月,
        d.担当者,
        formatNumberWithDifference(d.法人架電数合計, d.法人架電数乖離),
        formatNumberWithDifference(d.割当数合計, d.割当数乖離),
        formatNumberWithDifference(d.通電数合計, d.通電数乖離),
        formatNumberWithDifference(d.面談数合計, d.面談数乖離),
        formatNumberWithDifference(d.本提案数合計, d.本提案数乖離),
        formatNumberWithDifference(d.設定数合計, d.設定数乖離),
        formatNumberWithDifference(d.実施数合計, d.実施数乖離),
        formatNumberWithDifference(d.成約数合計, d.成約数乖離)
      ].forEach((value, index) => {
        if (index < 3) {
          $('<td>').text(value).appendTo(row);
        } else {
          $('<td>').html(value).appendTo(row);
        }
      });
    });

    return table;
  };

  // メイン処理
  kintone.events.on('app.record.index.show', (event) => {
    const customViewId = 8404795; // ここに実際のカスタマイズビューIDを設定してください
    if (event.viewId !== customViewId) {
      $('#custom-view-container').addClass('hidden');
      return;
    }

    $('#custom-view-container').removeClass('hidden');

    // 年と月のドロップダウンを設定
    const yearSelect = $('#year-select');
    const monthSelect = $('#month-select');
    const userSelect = $('#user-select');
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    // 「すべて」の選択肢を追加
    yearSelect.append($('<option>').val('all').text('すべて'));
    monthSelect.append($('<option>').val('all').text('すべて'));

    // 年の選択肢を設定
    for (let i = currentYear - 2; i <= currentYear + 2; i++) {
      yearSelect.append($('<option>').val(i).text(i));
    }

    // 月の選択肢を設定
    for (let i = 1; i <= 12; i++) {
      monthSelect.append($('<option>').val(i).text(i));
    }

    // ドロップダウンの初期値を現在日時の年と月に設定
    yearSelect.val(currentYear);
    monthSelect.val(currentMonth);

    // 担当者の選択肢を設定
    fetchAllUsers().then((users) => {
      users.forEach((user) => {
        userSelect.append($('<option>').val(user.code).text(user.name));
      });
    });

    // 集計ボタンのイベントハンドラ
    $('#aggregate-button').on('click', function() {
      const year = $('#year-select').val();
      const month = $('#month-select').val();
      const userCode = $('#user-select').val();

      fetchAllRecords(year, month, userCode).then((records) => {
        const aggregatedData = aggregateData(records);
        const table = createTable(aggregatedData);
        $('#summary-table-container').empty().append(table);
      }).catch((error) => {
        console.error('Error fetching records:', error);
      });
    });

    // 初期表示
    $('#aggregate-button').click();
  });

  // スタイルの適用
  $('head').append(`
    <style>
      .hidden {
        display: none;
      }
      #custom-view-container {
        margin-bottom: 20px;
      }
      #date-range-picker {
        margin-bottom: 10px;
      }
      .kintoneplugin-table {
        border-collapse: collapse;
        width: 100%;
      }
      .kintoneplugin-table th,
      .kintoneplugin-table td {
        border: 1px solid #ddd;
        padding: 8px;
      }
      .kintoneplugin-table th {
        background-color: #f2f2f2;
      }
    </style>
  `);
})(jQuery);