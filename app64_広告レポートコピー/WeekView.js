(function($) {
  'use strict';

  const showLoading = () => {
    $('#loading-overlay').show();
  };

  const hideLoading = () => {
    $('#loading-overlay').hide();
  };

const fetchAllRecords = async (year, media, campaign, advertisement) => {
  const allRecords = [];
  const mediaQuery = media !== 'all' ? `媒体 in ("${media}")` : '';
  const campaignQuery = campaign !== 'all' ? `キャンペーン = "${campaign}"` : '';
  const advertisementQuery = advertisement !== 'all' ? `広告グループ = "${advertisement}"` : '';
  const yearQuery = year !== 'all' ? `日付 >= "${year}-01-01" and 日付 <= "${year}-12-31"` : '';
  const queryParts = [yearQuery, mediaQuery, campaignQuery, advertisementQuery].filter(Boolean);
  const query = queryParts.length > 0 ? queryParts.join(' and ') + ' order by 日付 asc' : 'order by 日付 asc';

  let cursorId;

  try {
    // カーソル作成
    const cursorResponse = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'POST', {
      app: kintone.app.getId(),
      query: query,
      fields: ['日付', '表示回数', 'クリック数', '費用', 'CV数', '面談数合計', '設定数合計', '実施数合計', '成約数合計', '本計測CV', 'キーワード']
    });

    cursorId = cursorResponse.id;

    // レコードを繰り返し取得
    while (true) {
      const recordsResponse = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'GET', { id: cursorId });
      allRecords.push(...recordsResponse.records);
      if (!recordsResponse.next) {
        break;
      }
    }
  } catch (error) {
    console.error('Error fetching records with cursor:', error);
    throw error;
  } finally {
    // カーソル削除処理
    if (cursorId) {
      try {
        await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'DELETE', { id: cursorId });
      } catch (deleteError) {
        console.debug('Cursor deletion failed, but this can be ignored.');
      }
    }
  }

  return allRecords;
};

  const getWeekRange = (date) => {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diff));
    const sunday = new Date(date.setDate(diff + 6));
    return `${monday.toISOString().split('T')[0]}～${sunday.toISOString().split('T')[0]}`;
  };

  const aggregateData = (records) => {
    const summary = {};
    records.forEach((record) => {
      const date = new Date(record.日付.value);
      const weekRange = getWeekRange(date);
      if (!summary[weekRange]) {
        summary[weekRange] = {
          表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 設定数合計: 0, 実施数合計: 0, 成約数合計: 0, 本計測CV: 0,
          keywords: {}
        };
      }
      const s = summary[weekRange];
      s.表示回数 += Number(record.表示回数.value) || 0;
      s.クリック数 += Number(record.クリック数.value) || 0;
      s.費用 += Number(record.費用.value) || 0;
      s.CV数 += Number(record.CV数.value) || 0;
      s.面談数合計 += Number(record.面談数合計.value) || 0;
      s.設定数合計 += Number(record.設定数合計.value) || 0;
      s.実施数合計 += Number(record.実施数合計.value) || 0;
      s.成約数合計 += Number(record.成約数合計.value) || 0;
      s.本計測CV += Number(record.本計測CV.value) || 0;

      // キーワードごとの集計
      const keyword = record.キーワード.value;
      if (!s.keywords[keyword]) {
        s.keywords[keyword] = {
          表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 設定数合計: 0, 実施数合計: 0, 成約数合計: 0, 本計測CV: 0
        };
      }
      const k = s.keywords[keyword];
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

    Object.keys(data).forEach((weekRange) => {
      const d = data[weekRange];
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
    ['週', '表示回数', 'クリック数', 'クリック率', 'クリック単価', '費用', 'CV数', 'CVR', 'CPA', 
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

    Object.keys(data).sort().reverse().forEach((weekRange) => {
      const row = $('<tr>').addClass('week-row').appendTo(tbody);
      const d = data[weekRange];
      [
        weekRange,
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
        const cell = $('<td>').text(value).appendTo(row);
        if (index === 0) {
          cell.addClass('clickable-date').data('weekRange', weekRange);
        }
      });

      const keywordRow = $('<tr>').addClass('keyword-row hidden').appendTo(tbody);
      const keywordCell = $('<td>').attr('colspan', '23').appendTo(keywordRow);
      const keywordTable = createKeywordTable(d.keywords);
      keywordCell.append(keywordTable);
    });

    return table;
  };

const createKeywordTable = (keywords) => {
  const table = $('<table>').addClass('kintoneplugin-table keyword-table');
  const thead = $('<thead>').appendTo(table);
  const tbody = $('<tbody>').appendTo(table);

  const headerRow = $('<tr>').appendTo(thead);
  ['キーワード', '表示回数', 'クリック数', 'クリック率', 'クリック単価', '費用', 'CV数', 'CVR', 'CPA', 
   '本計測CV', '本計測CPA', '面談数合計', '面談率', '面談単価', '設定数合計', '設定率', '設定単価',
   '実施数合計', '実施率', '実施単価', '成約数合計', '成約率', '成約単価'].forEach((col) => {
    $('<th>').text(col).appendTo(headerRow);
  });

  const sortedKeywords = Object.entries(keywords).sort((a, b) => b[1].費用 - a[1].費用);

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
    const yearSelect = $('#year-select');
    yearSelect.empty();

    yearSelect.append($('<option>', {
        value: 'all',
        text: 'すべて'
    }));

    const startYear = 2024;
    const currentYear = new Date().getFullYear();

    for (let year = startYear; year <= currentYear; year++) {
        yearSelect.append($('<option>', {
            value: year,
            text: year
        }));
    }
  };

  kintone.events.on('app.record.index.show', (event) => {
    const customViewId = 8405043;
    if (event.viewId !== customViewId) {
      $('#custom-view').remove();
      return;
    }
    $('#custom-view-container').removeClass('hidden');

    populateYearDropdown();

    $('#aggregate-button').on('click', function() {
      const year = $('#year-select').val();
      const media = $('#media-dropdown').val();
      const campaign = $('#campaign-dropdown').val();
      const advertisement = $('#advertisement-dropdown').val();

      showLoading();

      fetchAllRecords(year, media, campaign, advertisement).then((records) => {
        const aggregatedData = aggregateData(records);
        const table = createTable(aggregatedData);
        $('#summary-table-container').empty().append(table);
        hideLoading();

        $('.clickable-date').on('click', function() {
          const weekRange = $(this).data('weekRange');
          const keywordRow = $(this).closest('tr').next('.keyword-row');
          
          if (keywordRow.hasClass('hidden')) {
            keywordRow.removeClass('hidden');
            $(this).addClass('active');
          } else {
            keywordRow.addClass('hidden');
            $(this).removeClass('active');
          }
        });
      }).catch((error) => {
        console.error('Error fetching records:', error);
        $('#summary-table-container').html('<p>データの取得に失敗しました。</p>');
        hideLoading();
      });
    });

    $('#aggregate-button').click();
  });

  const style = `
    <style>
      .clickable-date {
        color: #3498db;
        text-decoration: none;
        cursor: pointer;
      }
      .clickable-date:hover {
        text-decoration: underline;
      }
      .clickable-date.active {
        font-weight: bold;
      }
      .keyword-row.hidden {
        display: none;
      }
      .keyword-table {
        margin-left: 20px;
        width: calc(100% - 20px);
      }
    </style>
  `;
  $('head').append(style);

})(jQuery);