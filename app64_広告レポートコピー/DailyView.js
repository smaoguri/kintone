(function($) {
  'use strict';

  // ローディング画面を表示する関数
  const showLoading = () => {
    $('#loading-overlay').show();
  };

  // ローディング画面を非表示にする関数
  const hideLoading = () => {
    $('#loading-overlay').hide();
  };

  // 全レコードを取得する関数
  const fetchAllRecords = async (startDate, endDate, media, campaign, advertisement) => {
    const allRecords = [];
    const mediaQuery = media !== 'all' ? (media === 'Google' ? `媒体 in ("Google")` : `媒体 in ("Yahoo")`) : '';
    const campaignQuery = campaign !== 'all' ? `キャンペーン = "${campaign}"` : '';
    const advertisementQuery = advertisement !== 'all' ? `広告グループ = "${advertisement}"` : '';
    const query = [
      `日付 >= "${startDate}" and 日付 <= "${endDate}"`,
      mediaQuery,
      campaignQuery,
      advertisementQuery
    ].filter(Boolean).join(' and ') + ' order by 日付 asc';

    let cursorId;

    try {
      // カーソル作成
      const cursorResponse = await kintone.api(kintone.api.url('/k/v1/records/cursor', true), 'POST', {
        app: kintone.app.getId(),
        query: query,
        fields: ['日付', '表示回数', 'クリック数', '費用', 'CV数', '面談数合計', '成約数合計', '本計測CV', 'キーワード', '設定数合計', '実施数合計']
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

  // データを集計する関数
  const aggregateData = (records) => {
    const summary = {};
    records.forEach((record) => {
      const date = record.日付.value;
      const keyword = record.キーワード.value;
      if (!summary[date]) {
        summary[date] = {
          total: {
            表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 成約数合計: 0, 本計測CV: 0,
            設定数合計: 0, 実施数合計: 0
          },
          keywords: {}
        };
      }
      if (!summary[date].keywords[keyword]) {
        summary[date].keywords[keyword] = {
          表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 成約数合計: 0, 本計測CV: 0,
          設定数合計: 0, 実施数合計: 0
        };
      }
      const s = summary[date].total;
      const k = summary[date].keywords[keyword];
      ['表示回数', 'クリック数', '費用', 'CV数', '面談数合計', '成約数合計', '本計測CV', '設定数合計', '実施数合計'].forEach(field => {
        const value = Number(record[field].value) || 0;
        s[field] += value;
        k[field] += value;
      });
    });
    return summary;
  };

  // 合計を計算する関数
  const calculateTotals = (data) => {
    const totals = {
      表示回数: 0, クリック数: 0, 費用: 0, CV数: 0, 面談数合計: 0, 成約数合計: 0, 本計測CV: 0,
      設定数合計: 0, 実施数合計: 0
    };

    Object.keys(data).forEach((date) => {
      const d = data[date].total;
      totals.表示回数 += d.表示回数;
      totals.クリック数 += d.クリック数;
      totals.費用 += d.費用;
      totals.CV数 += d.CV数;
      totals.面談数合計 += d.面談数合計;
      totals.成約数合計 += d.成約数合計;
      totals.本計測CV += d.本計測CV;
      totals.設定数合計 += d.設定数合計;
      totals.実施数合計 += d.実施数合計;
    });

    return totals;
  };

  // 数字をコンマ区切りにする関数
  const formatNumber = (num) => {
    return num.toLocaleString();
  };

  // テーブルを作成する関数を更新
  const createTable = (data) => {
    const table = $('<table>').addClass('kintoneplugin-table');
    const thead = $('<thead>').appendTo(table);
    const tbody = $('<tbody>').appendTo(table);

    // ヘッダー行を追加
    const headerRow = $('<tr>').appendTo(thead);
    ['日付', '表示回数', 'クリック数', 'クリック率', 'クリック単価', '費用', 'CV数', 'CVR', 'CPA', 
     '本計測CV', '本計測CPA', '面談数合計', '面談率', '面談単価', '設定数合計', '設定率', '設定単価',
     '実施数合計', '実施率', '実施単価', '成約数合計', '成約率', '成約単価'].forEach((col) => {
      $('<th>').text(col).appendTo(headerRow);
    });

    // 合計行を追加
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

    // データ行を追加
    Object.keys(data).sort().reverse().forEach((date) => {
      const row = $('<tr>').addClass('date-row').appendTo(tbody);
      const d = data[date].total;
      [
        $('<a>').text(date).attr('href', '#').addClass('date-link'),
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

      // キーワード詳細行を追加（初期状態では非表示）
      const detailRow = $('<tr>').addClass('keyword-detail-row hidden').appendTo(tbody);
      const detailCell = $('<td>').attr('colspan', '23').appendTo(detailRow);
      createKeywordDetailTable(data[date]).appendTo(detailCell);
    });

    return table;
  };

  const createKeywordDetailTable = (dateData) => {
    const table = $('<table>').addClass('kintoneplugin-table keyword-detail-table');
    const thead = $('<thead>').appendTo(table);
    const tbody = $('<tbody>').appendTo(table);

    // ヘッダー行を追加
    const headerRow = $('<tr>').appendTo(thead);
    ['キーワード', '表示回数', 'クリック数', 'クリック率', 'クリック単価', '費用', 'CV数', 'CVR', 'CPA', 
     '本計測CV', '本計測CPA', '面談数合計', '面談率', '面談単価', '設定数合計', '設定率', '設定単価',
     '実施数合計', '実施率', '実施単価', '成約数合計', '成約率', '成約単価'].forEach((col) => {
      $('<th>').text(col).appendTo(headerRow);
    });

    // キーワードデータを費用の降順でソート
    const sortedKeywords = Object.entries(dateData.keywords).sort((a, b) => b[1].費用 - a[1].費用);

    // ソートされたキーワードごとのデータ行を追加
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

  // メイン処理
  kintone.events.on('app.record.index.show', (event) => {
    const customViewId = 8404679; // ここに実際のカスタマイズビューIDを設定してください
    if (event.viewId !== customViewId) {
      $('#custom-view').remove();
      return;
    }
    $('#custom-view-container').removeClass('hidden');

    // 日付範囲ピッカーの初期設定
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - (30 * 24 * 60 * 60 * 1000));
    $('#start-date').val(thirtyDaysAgo.toISOString().split('T')[0]);
    $('#end-date').val(today.toISOString().split('T')[0]);

    // 集計ボタンのイベントハンドラ
    $('#aggregate-button').on('click', function() {
      const startDate = $('#start-date').val();
      const endDate = $('#end-date').val();
      const media = $('#media-dropdown').val();
      const campaign = $('#campaign-dropdown').val();
      const advertisement = $('#advertisement-dropdown').val();

      showLoading(); // ローディング画面を表示

      fetchAllRecords(startDate, endDate, media, campaign, advertisement).then((records) => {
        const aggregatedData = aggregateData(records);
        const table = createTable(aggregatedData);
        $('#summary-table-container').empty().append(table);

        // 日付リンクのイベントハンドラを追加
        $('.date-link').on('click', function(e) {
          e.preventDefault();
          const clickedRow = $(this).closest('tr');
          const detailRow = clickedRow.next('.keyword-detail-row');
          
          detailRow.toggleClass('hidden');
        });

        hideLoading(); // ローディング画面を非表示
      }).catch((error) => {
        console.error('Error fetching records:', error);
        $('#summary-table-container').html('<p>データの取得に失敗しました。</p>');
        hideLoading(); // エラー発生時もローディング画面を非表示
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
        table-layout: fixed;
      }
      .kintoneplugin-table th, .kintoneplugin-table td {
        border: 1px solid #ccc;
        padding: 8px;
        text-align: right;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .kintoneplugin-table th {
        background-color: #e9f3fb !important;
        font-weight: bold;
        text-align: center;
        color: #000000;
        min-width: 80px;
      }
      .kintoneplugin-table th:first-child {
        min-width: 100px;
      }
      .kintoneplugin-table tr:nth-child(even) {
        background-color: #f9f9f9;
      }
      .date-link {
        color: #3498db;
        text-decoration: none;
        cursor: pointer;
      }
      .date-link:hover {
        text-decoration: underline;
      }
      .keyword-detail-row > td {
        padding: 0 !important;
      }
      .keyword-detail-table {
        margin: 10px 0;
        width: calc(100% - 20px);
      }
    </style>
  `);

})(jQuery);