(function($) {
  'use strict';

  const showLoading = () => {
    $('#loading-overlay').show();
  };

  const hideLoading = () => {
    $('#loading-overlay').hide();
  };

const fetchAllRecords = async (year, month, media, campaign, advertisement) => {
  const allRecords = [];
  let cursorId = null;

  try {
    let dateQuery = '';
    if (year && month) {
      const lastDay = new Date(year, month, 0).getDate();
      dateQuery = `日付 >= "${year}-${month.padStart(2, '0')}-01" and 日付 <= "${year}-${month.padStart(2, '0')}-${lastDay}"`;
    } else if (year) {
      dateQuery = `日付 >= "${year}-01-01" and 日付 <= "${year}-12-31"`;
    } else if (month) {
      const currentYear = new Date().getFullYear();
      const fiveYearsAgo = currentYear - 4;
      dateQuery = `(${Array.from({ length: 5 }, (_, i) => {
        const year = currentYear - i;
        return `(日付 >= "${year}-${month.padStart(2, '0')}-01" and 日付 <= "${year}-${month.padStart(2, '0')}-${new Date(year, month, 0).getDate()}")`;
      }).join(' or ')})`;
    } else {
      const fiveYearsAgo = new Date().getFullYear() - 4;
      dateQuery = `日付 >= "${fiveYearsAgo}-01-01"`;
    }

    let mediaQuery = media !== 'all' ? `媒体 in ("${media}")` : '';
    let campaignQuery = campaign !== 'all' ? `キャンペーン = "${campaign}"` : '';
    let advertisementQuery = advertisement !== 'all' ? `広告グループ = "${advertisement}"` : '';

    const query = `${dateQuery} 
                   ${mediaQuery ? 'and ' + mediaQuery : ''} 
                   ${campaignQuery ? 'and ' + campaignQuery : ''} 
                   ${advertisementQuery ? 'and ' + advertisementQuery : ''} 
                   order by 日付 asc`;

    const cursorParams = {
      app: kintone.app.getId(),
      fields: ['日付', '表示回数', 'クリック数', '費用', 'CV数', '面談数合計', '設定数合計', '実施数合計', '成約数合計', '本計測CV', 'キーワード'],
      query: query.trim()
    };

    const cursorResponse = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'POST', cursorParams);
    cursorId = cursorResponse.id;

    let hasMoreRecords = true;
    while (hasMoreRecords) {
      const fetchResponse = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'GET', { id: cursorId });
      allRecords.push(...fetchResponse.records);
      hasMoreRecords = fetchResponse.next;
    }

  } catch (error) {
    console.error('Error fetching records with cursor:', error);
    throw error;
  } finally {
    if (cursorId) {
      try {
        await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'DELETE', { id: cursorId });
      } catch (deleteError) {
        console.warn('Cursor deletion failed:', deleteError);
      }
    }
  }

  return allRecords;
};

  const aggregateData = (records, selectedYear, selectedMonth) => {
    const summary = {};
    records.forEach((record) => {
      const date = new Date(record.日付.value);
      let key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!summary[key]) {
        summary[key] = {
          表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 設定数合計: 0, 実施数合計: 0, 成約数合計: 0, 本計測CV: 0,
          キーワード: {}
        };
      }
      const s = summary[key];
      s.表示回数 += Number(record.表示回数.value) || 0;
      s.クリック数 += Number(record.クリック数.value) || 0;
      s.費用 += Number(record.費用.value) || 0;
      s.CV数 += Number(record.CV数.value) || 0;
      s.面談数合計 += Number(record.面談数合計.value) || 0;
      s.設定数合計 += Number(record.設定数合計.value) || 0;
      s.実施数合計 += Number(record.実施数合計.value) || 0;
      s.成約数合計 += Number(record.成約数合計.value) || 0;
      s.本計測CV += Number(record.本計測CV.value) || 0;

      const keyword = record.キーワード.value;
      if (!s.キーワード[keyword]) {
        s.キーワード[keyword] = {
          表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 設定数合計: 0, 実施数合計: 0, 成約数合計: 0, 本計測CV: 0
        };
      }
      const k = s.キーワード[keyword];
      k.表示回数 += Number(record.表示回数.value) || 0;
      k.クリック数 += Number(record.クリック数.value) || 0;
      k.費用 += Number(record.費用.value) || 0;
      k.CV数 += Number(record.CV数.value) || 0;
      k.面談数合計 += Number(record.面談数合計.value) || 0;
      k.設定数合計 += Number(record.設定数合計.value) || 0;
      k.実施数合計 += Number(record.実施数合計.value) || 0;
      k.成約数合計 += Number(record.成約数合計.value) || 0;
      k.本計測CV += Number(record.本計測CV.value) || 0;
    });
    return summary;
  };

  const calculateTotals = (data) => {
    const totals = {
      表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 設定数合計: 0, 実施数合計: 0, 成約数合計: 0, 本計測CV: 0
    };

    Object.keys(data).forEach((monthKey) => {
      const d = data[monthKey];
      totals.表示回数 += d.表示回数;
      totals.クリック数 += d.クリック数;
      totals.費用 += d.費用;
      totals.CV数 += d.CV数;
      totals.面談数合計 += d.面談数合計;
      totals.設定数合計 += d.設定数合計;
      totals.実施数合計 += d.実施数合計;
      totals.成約数合計 += d.成約数合計;
      totals.本計測CV += d.本計測CV;
    });

    return totals;
  };

  const formatNumber = (num) => {
    return num.toLocaleString();
  };

  const createTable = (data) => {
    const table = $('<table>').addClass('kintoneplugin-table');
    const thead = $('<thead>').appendTo(table);
    const tbody = $('<tbody>').appendTo(table);

    const headerRow = $('<tr>').appendTo(thead);
    ['月', '表示回数', 'クリック数', 'クリック率', 'クリック単価', '費用', 'CV数', 'CVR', 'CPA', 
     '本計測CV', '本計測CPA', '面談数合計', '面談率', '面談単価', '設定数合計', '設定率', '設定単価', 
     '実施数合計', '実施率', '実施単価', '成約数合計', '成約率', '成約単価'].forEach((col) => {
      $('<th>').text(col).appendTo(headerRow);
    });

    const totals = calculateTotals(data);
    const totalRow = $('<tr>').appendTo(tbody);
    [
      '合計',
      formatNumber(totals.表示回数),
      formatNumber(totals.クリック数),
      totals.表示回数 ? (totals.クリック数 / totals.表示回数 * 100).toFixed(1) + '%' : '0.00%',
      totals.クリック数 ? (totals.費用 / totals.クリック数).toFixed(1) : '0.00',
      formatNumber(totals.費用),
      formatNumber(totals.CV数),
      totals.クリック数 ? (totals.CV数 / totals.クリック数 * 100).toFixed(1) + '%' : '0.00%',
      totals.CV数 ? (totals.費用 / totals.CV数).toFixed(1) : '0.00',
      formatNumber(totals.本計測CV),
      totals.本計測CV ? (totals.費用 / totals.本計測CV).toFixed(1) : '0.00',
      formatNumber(totals.面談数合計),
      totals.CV数 ? (totals.面談数合計 / totals.CV数 * 100).toFixed(1) + '%' : '0.00%',
      totals.面談数合計 ? (totals.費用 / totals.面談数合計).toFixed(1) : '0.00',
      formatNumber(totals.設定数合計),
      totals.CV数 ? (totals.設定数合計 / totals.CV数 * 100).toFixed(1) + '%' : '0.00%',
      totals.設定数合計 ? (totals.費用 / totals.設定数合計).toFixed(1) : '0.00',
      formatNumber(totals.実施数合計),
      totals.CV数 ? (totals.実施数合計 / totals.CV数 * 100).toFixed(1) + '%' : '0.00%',
      totals.実施数合計 ? (totals.費用 / totals.実施数合計).toFixed(1) : '0.00',
      formatNumber(totals.成約数合計),
      totals.面談数合計 ? (totals.成約数合計 / totals.面談数合計 * 100).toFixed(1) + '%' : '0.00%',
      totals.成約数合計 ? (totals.費用 / totals.成約数合計).toFixed(1) : '0.00'
    ].forEach((value) => {
      $('<td>').text(value).appendTo(totalRow);
    });

    Object.keys(data).sort().reverse().forEach((monthKey) => {
      const row = $('<tr>').addClass('month-row').appendTo(tbody);
      const d = data[monthKey];
      [
        $('<a>').text(monthKey).attr('href', '#').addClass('month-link'),
        formatNumber(d.表示回数),
        formatNumber(d.クリック数),
        d.表示回数 ? (d.クリック数 / d.表示回数 * 100).toFixed(1) + '%' : '0.00%',
        d.クリック数 ? (d.費用 / d.クリック数).toFixed(1) : '0.00',
        formatNumber(d.費用),
        formatNumber(d.CV数),
        d.クリック数 ? (d.CV数 / d.クリック数 * 100).toFixed(1) + '%' : '0.00%',
        d.CV数 ? (d.費用 / d.CV数).toFixed(1) : '0.00',
        formatNumber(d.本計測CV),
        d.本計測CV ? (d.費用 / d.本計測CV).toFixed(1) : '0.00',
        formatNumber(d.面談数合計),
        d.CV数 ? (d.面談数合計 / d.CV数 * 100).toFixed(1) + '%' : '0.00%',
        d.面談数合計 ? (d.費用 / d.面談数合計).toFixed(1) : '0.00',
        formatNumber(d.設定数合計),
        d.CV数 ? (d.設定数合計 / d.CV数 * 100).toFixed(1) + '%' : '0.00%',
        d.設定数合計 ? (d.費用 / d.設定数合計).toFixed(1) : '0.00',
        formatNumber(d.実施数合計),
        d.CV数 ? (d.実施数合計 / d.CV数 * 100).toFixed(1) + '%' : '0.00%',
        d.実施数合計 ? (d.費用 / d.実施数合計).toFixed(1) : '0.00',
        formatNumber(d.成約数合計),
        d.面談数合計 ? (d.成約数合計 / d.面談数合計 * 100).toFixed(1) + '%' : '0.00%',
        d.成約数合計 ? (d.費用 / d.成約数合計).toFixed(1) : '0.00'
      ].forEach((value, index) => {
        $('<td>').append(index === 0 ? value : value.toString()).appendTo(row);
      });
    });

    return table;
  };

const createKeywordTable = (keywordData) => {
    const table = $('<table>').addClass('kintoneplugin-table keyword-table');
    const thead = $('<thead>').appendTo(table);
    const tbody = $('<tbody>').appendTo(table);

    const headerRow = $('<tr>').appendTo(thead);
    ['キーワード', '表示回数', 'クリック数', 'クリック率', 'クリック単価', '費用', 'CV数', 'CVR', 'CPA', 
     '本計測CV', '本計測CPA', '面談数合計', '面談率', '面談単価', '設定数合計', '設定率', '設定単価', 
     '実施数合計', '実施率', '実施単価', '成約数合計', '成約率', '成約単価'].forEach((col) => {
      $('<th>').text(col).appendTo(headerRow);
    });

    const sortedKeywords = Object.entries(keywordData).sort((a, b) => b[1].費用 - a[1].費用);

    sortedKeywords.forEach(([keyword, d]) => {
      const row = $('<tr>').appendTo(tbody);
      [
        keyword,
        formatNumber(d.表示回数),
        formatNumber(d.クリック数),
        d.表示回数 ? (d.クリック数 / d.表示回数 * 100).toFixed(1) + '%' : '0.00%',
        d.クリック数 ? (d.費用 / d.クリック数).toFixed(1) : '0.00',
        formatNumber(d.費用),
        formatNumber(d.CV数),
        d.クリック数 ? (d.CV数 / d.クリック数 * 100).toFixed(1) + '%' : '0.00%',
        d.CV数 ? (d.費用 / d.CV数).toFixed(1) : '0.00',
        formatNumber(d.本計測CV),
        d.本計測CV ? (d.費用 / d.本計測CV).toFixed(1) : '0.00',
        formatNumber(d.面談数合計),
        d.CV数 ? (d.面談数合計 / d.CV数 * 100).toFixed(1) + '%' : '0.00%',
        d.面談数合計 ? (d.費用 / d.面談数合計).toFixed(1) : '0.00',
        formatNumber(d.設定数合計),
        d.CV数 ? (d.設定数合計 / d.CV数 * 100).toFixed(1) + '%' : '0.00%',
        d.設定数合計 ? (d.費用 / d.設定数合計).toFixed(1) : '0.00',
        formatNumber(d.実施数合計),
        d.CV数 ? (d.実施数合計 / d.CV数 * 100).toFixed(1) + '%' : '0.00%',
        d.実施数合計 ? (d.費用 / d.実施数合計).toFixed(1) : '0.00',
        formatNumber(d.成約数合計),
        d.面談数合計 ? (d.成約数合計 / d.面談数合計 * 100).toFixed(1) + '%' : '0.00%',
        d.成約数合計 ? (d.費用 / d.成約数合計).toFixed(1) : '0.00'
      ].forEach((value) => {
        $('<td>').text(value).appendTo(row);
      });
    });

    return table;
  };

  const populateYearDropdown = () => {
    const currentYear = new Date().getFullYear();
    const yearSelect = $('#year-select');
    yearSelect.empty();
    yearSelect.append($('<option>', { value: '', text: 'すべて' }));

    for (let i = 0; i < 7; i++) {
      const year = currentYear - i;
      yearSelect.append($('<option>', {
        value: year,
        text: year
      }));
    }
  };

  const populateMonthDropdown = () => {
    const monthSelect = $('#month-select');
    monthSelect.empty();
    monthSelect.append($('<option>', { value: '', text: 'すべて' }));

    for (let i = 1; i <= 12; i++) {
      monthSelect.append($('<option>', {
        value: i.toString().padStart(2, '0'),
        text: i + '月'
      }));
    }
  };

  let aggregatedData = null;

  kintone.events.on('app.record.index.show', (event) => {
    const customViewId = 8405044;
    if (event.viewId !== customViewId) {
      $('#custom-view').remove();
      return;
    }
    $('#custom-view-container').removeClass('hidden');

    populateYearDropdown();
    populateMonthDropdown();

    $('#aggregate-button').on('click', function() {
      const year = $('#year-select').val();
      const month = $('#month-select').val();
      const media = $('#media-dropdown').val();
      const campaign = $('#campaign-dropdown').val();
      const advertisement = $('#advertisement-dropdown').val();

      showLoading();

      fetchAllRecords(year, month, media, campaign, advertisement).then((records) => {
        aggregatedData = aggregateData(records, year, month);
        const table = createTable(aggregatedData);
        $('#summary-table-container').empty().append(table);
        hideLoading();

        $('.month-link').on('click', function(e) {
          e.preventDefault();
          const monthKey = $(this).text();
          const keywordData = aggregatedData[monthKey].キーワード;

          if ($(this).closest('tr').next('.keyword-row').length > 0) {
            $(this).closest('tr').nextUntil('.month-row').remove();
            return;
          }

          const keywordTable = createKeywordTable(keywordData);
          const keywordRow = $('<tr>').addClass('keyword-row').append(
            $('<td>').attr('colspan', '23').append(keywordTable)
          );
          $(this).closest('tr').after(keywordRow);
        });
      }).catch((error) => {
        console.error('Error fetching records:', error);
        $('#summary-table-container').html('<p>データの取得に失敗しました。</p>');
        hideLoading();
      });
    });

    $('#aggregate-button').click();
  });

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
      .kintoneplugin-table th, .kintoneplugin-table td {
        border: 1px solid #ccc;
        padding: 8px;
        text-align: right;
      }
      .kintoneplugin-table th {
        background-color: #e9f3fb !important;
        font-weight: bold;
        text-align: center;
        color: #000000;
      }
      .kintoneplugin-table tr:nth-child(even) {
        background-color: #f9f9f9;
      }
      .month-link {
        color: #3498db;
        text-decoration: none;
        cursor: pointer;
      }
      .month-link:hover {
        text-decoration: underline;
      }
      .keyword-row > td {
        padding: 0 !important;
      }
      .keyword-table {
        margin: 10px 0;
        width: calc(100% - 20px);
      }
      #loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
      }
      #loading-spinner {
        border: 5px solid #f3f3f3;
        border-top: 5px solid #3498db;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        animation: spin 1s linear infinite;
      }
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
  `);

})(jQuery);