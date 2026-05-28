/*
// ============================================================================
// kintone カスタマイズスクリプト
// ============================================================================
// アプリID: 13
//
// 機能一覧:
//   1. 一覧画面 行色分け（営業日ベースの経過日数、LT判定など）
//   2. 編集画面 フィールドクリア・NAログバリデーション
//   3. 詳細画面 営業リスト更新ボタン
//   4. タブUI制御（外部モジュール連携）
//   5. チェックボックス連動・ステータス変更時メッセージ表示
//   6. テーブル法人結合・面接日自動セット
//   7. 特定ビューのアクションメニュー非表示
//   8. 関連IDに応じたプロセス管理ボタン表示制御
//   9. レコード再利用時の関連ID自動設定
//  10. 共通検索UI（各ビュー向け）
//  11. iframe更新用UI（ダッシュボードビュー）
//  12. 成約関連フィールド自動セット
//  13. 労働条件明示書URL更新時のChatwork通知
//
// 更新履歴:
//   2026-02-15  初版統合
// ============================================================================
(function () {
  'use strict';

  // ==========================================================================
  // 共通定数
  // ==========================================================================
  let APP_ID = 13;

  let COLORS = {
    RED_TEXT: '#FF0000',
    RED_BACK: '#FFDDFF',
    BLACK: '#000000',
    DANGER_BG: '#FF9FB9',
    WARNING_BG: '#FFF59D',
    MINT_BG: '#96F7DA',
    TEXT_PINK: '#FF1493',
  };

  let TARGET_VIEW_ID = '8404294';

  let CHATWORK_CONFIG = {
    API_TOKEN: '887261d05302b4f15278843a6cec0989',
    ROOM_ID: '360414028',
    get API_URL() {
      return 'https://api.chatwork.com/v2/rooms/' + this.ROOM_ID + '/messages';
    },
  };

  // ==========================================================================
  // 共通ユーティリティ
  // ==========================================================================
  let Utils = {
    // 文字列日付をDateオブジェクトに変換（時刻を00:00:00にリセット）
    toDate: function (val) {
      if (!val) return null;
      let d = new Date(val);
      d.setHours(0, 0, 0, 0);
      return d;
    },

    // 今日の日付を取得（時刻リセット済み）
    getToday: function () {
      let d = new Date();
      d.setHours(0, 0, 0, 0);
      return d;
    },

    // 2つの日付間の営業日数を計算（土日を除外）
    calcBusinessDays: function (startDate, endDate) {
      if (!startDate || !endDate) return 0;
      let count = 0;
      let current = new Date(startDate);
      while (current <= endDate) {
        let dow = current.getDay();
        if (dow !== 0 && dow !== 6) count++;
        current.setDate(current.getDate() + 1);
      }
      return count;
    },

    // 指定日から営業日数を遡った日付を取得
    subtractBusinessDays: function (baseDate, businessDays) {
      let result = new Date(baseDate);
      let remaining = businessDays;
      while (remaining > 0) {
        result.setDate(result.getDate() - 1);
        let dow = result.getDay();
        if (dow !== 0 && dow !== 6) remaining--;
      }
      return result;
    },

    // レコードフィールドの安全な値取得
    getFieldValue: function (record, fieldCode) {
      return record[fieldCode] && record[fieldCode].value !== undefined
        ? record[fieldCode].value
        : '';
    },

    // レコードフィールドへの安全な値セット
    setFieldValue: function (record, fieldCode, value) {
      if (record[fieldCode]) {
        record[fieldCode].value = value;
        return true;
      }
      console.warn('フィールドが見つかりません:', fieldCode);
      return false;
    },

    // ユーザー選択フィールドから表示名を取得
    getUserDisplayName: function (userField) {
      if (!userField || !userField.value || userField.value.length === 0) {
        return '未設定';
      }
      return userField.value.map(function (u) { return u.name || u.code || '不明'; }).join(', ');
    },

    // URLフィールドの値を取得（リンクフィールド対応）
    getUrlFieldValue: function (urlField) {
      if (!urlField) return '';
      if (typeof urlField.value === 'string') return urlField.value.trim();
      if (urlField.value && typeof urlField.value === 'object') {
        return urlField.value.url || urlField.value.text || '';
      }
      return '';
    },

    // SweetAlert2ダイアログ表示（SweetAlert2 > SweetAlert1 > alertにフォールバック）
    showDialog: function (options) {
      let title = options.title || '';
      let text = options.text || '';
      let html = options.html || '';
      let icon = options.icon || 'info';
      let confirmButtonText = options.confirmButtonText || 'OK';
      let showCancelButton = options.showCancelButton || false;
      let cancelButtonText = options.cancelButtonText || 'キャンセル';
      let timer = options.timer || null;
      let showConfirmButton = options.showConfirmButton !== undefined ? options.showConfirmButton : true;
      let allowOutsideClick = options.allowOutsideClick !== undefined ? options.allowOutsideClick : true;
      let allowEscapeKey = options.allowEscapeKey !== undefined ? options.allowEscapeKey : true;
      let confirmButtonColor = options.confirmButtonColor;
      let cancelButtonColor = options.cancelButtonColor;

      if (typeof Swal !== 'undefined') {
        let swalOptions = {
          title: title,
          icon: icon,
          confirmButtonText: confirmButtonText,
          showCancelButton: showCancelButton,
          cancelButtonText: cancelButtonText,
          allowOutsideClick: allowOutsideClick,
          allowEscapeKey: allowEscapeKey,
          showConfirmButton: showConfirmButton,
        };
        if (html) swalOptions.html = html;
        else swalOptions.text = text;
        if (timer) swalOptions.timer = timer;
        if (confirmButtonColor) swalOptions.confirmButtonColor = confirmButtonColor;
        if (cancelButtonColor) swalOptions.cancelButtonColor = cancelButtonColor;
        return Swal.fire(swalOptions);
      }

      if (typeof swal !== 'undefined') {
        return swal({ title: title, text: text || '', icon: icon, button: confirmButtonText });
      }

      return new Promise(function (resolve) {
        if (showCancelButton) {
          let confirmed = confirm((title ? title + '\n\n' : '') + (text || ''));
          resolve({ isConfirmed: confirmed });
        } else {
          alert((title ? title + '\n\n' : '') + (text || ''));
          resolve({ isConfirmed: true });
        }
      });
    },

    // SweetAlert2のCSSとJSを動的ロード
    loadSweetAlert2: function () {
      return new Promise(function (resolve) {
        if (typeof Swal !== 'undefined') return resolve();
        let link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
        document.head.appendChild(link);
        let script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
        script.onload = resolve;
        document.head.appendChild(script);
      });
    },

    // ジョブクレア組織のアクティブユーザーを取得（Administrator除外）
    fetchJobCreaUsers: function () {
      return kintone
        .api(kintone.api.url('/v1/organizations', true), 'GET', {})
        .then(function (orgResp) {
          let jobCreaOrg = orgResp.organizations.find(function (org) {
            return (
              org.name.replace(/\s+/g, '').toLowerCase() ===
              'ジョブクレア'.replace(/\s+/g, '').toLowerCase()
            );
          });

          return kintone
            .api(kintone.api.url('/v1/users', true), 'GET', { status: ['active'] })
            .then(function (response) {
              if (!response || !response.users) return [];
              let filtered = response.users.filter(function (u) {
                return u.name !== 'Administrator' && u.code !== 'Administrator';
              });
              if (jobCreaOrg) {
                let orgUsers = filtered.filter(function (u) {
                  if (!u.organizations) return true;
                  return u.organizations.some(function (o) { return o.id === jobCreaOrg.id; });
                });
                return orgUsers.length > 0 ? orgUsers : filtered;
              }
              return filtered;
            });
        })
        .catch(function (err) {
          console.error('ユーザー情報の取得に失敗:', err);
          return [];
        });
    },
  };

  // ==========================================================================
  // Module 1: 一覧画面 行色分け（元ファイル: color.js）
  // ==========================================================================
  let IndexRowColoring = {
    init: function (event) {
      let records = event.records;
      let viewId = event.viewId;
      let today = Utils.getToday();

      let dates = {
        sevenBusinessDaysAgo: Utils.subtractBusinessDays(today, 7),
        threeBusinessDaysAgo: Utils.subtractBusinessDays(today, 3),
        twoDaysAgo: new Date(today.getTime() - 2 * 86400000),
        threeDaysLater: new Date(today.getTime() + 3 * 86400000),
        startOfMonth: new Date(today.getFullYear(), today.getMonth(), 1),
        endOfMonth: new Date(today.getFullYear(), today.getMonth() + 1, 0),
      };

      // フィールド別 色変更ルール定義
      let fieldRules = {
        // 【氏名】
        // 条件1: ステータス「着拒」 → 文字色ピンク
        // 条件2: 登録日が営業日7日以上前 → 背景ピンク
        // 条件3: 登録日が営業日3日以上前 → 背景黄色
        '氏名': function (record) {
          let status = record['現状ステータス'].value;
          let registDate = Utils.toDate(record['登録日'].value);
          if (status === '着拒') return { bg: null, color: COLORS.TEXT_PINK };
          if (registDate) {
            let elapsed = Utils.calcBusinessDays(registDate, today);
            if (elapsed >= 7) return { bg: COLORS.DANGER_BG, color: COLORS.BLACK };
            if (elapsed >= 3) return { bg: COLORS.WARNING_BG, color: COLORS.BLACK };
          }
          return null;
        },

        // 【登録日】
        // 条件1: 2日以上前 かつ 担当空 → 赤文字/薄赤背景
        // 条件2: 営業日7日以上前 → ピンク
        // 条件3: 営業日3日以上前 → 黄色
        '登録日': function (record) {
          let registDate = Utils.toDate(record['登録日'].value);
          let assignee = record['担当情報'].value;
          if (!registDate) return null;
          if (registDate < dates.twoDaysAgo && (!assignee || assignee === '')) {
            return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
          }
          let elapsed = Utils.calcBusinessDays(registDate, today);
          if (elapsed >= 7) return { bg: COLORS.DANGER_BG, color: COLORS.BLACK };
          if (elapsed >= 3) return { bg: COLORS.WARNING_BG, color: COLORS.BLACK };
          return null;
        },

        // 【通電日】 通電LT > 0 なら赤
        '通電日': function (record) {
          let val = Number(record['通電LT'].value);
          return !isNaN(val) && val > 0 ? { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT } : null;
        },

        // 【面談日】 面談LT > 0 なら赤
        '面談日': function (record) {
          let val = Number(record['面談LT'].value);
          return !isNaN(val) && val > 0 ? { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT } : null;
        },

        // 【本提案日】 本提案LT >= 2 なら赤
        '本提案日': function (record) {
          let val = Number(record['本提案LT'].value);
          return !isNaN(val) && val >= 2 ? { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT } : null;
        },

        // 【設定日】 設定LT > 0 なら赤
        '設定日': function (record) {
          let val = Number(record['設定LT'].value);
          return !isNaN(val) && val > 0 ? { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT } : null;
        },

        // 【面接日】 実施LT > 5 なら赤
        '面接日': function (record) {
          let val = Number(record['実施LT'].value);
          return !isNaN(val) && val > 5 ? { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT } : null;
        },

        // 【成約日】 成約LT > 5 なら赤
        '成約日': function (record) {
          let val = Number(record['成約LT'].value);
          return !isNaN(val) && val > 5 ? { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT } : null;
        },

        // 【着金日】 着金確認に'1'が含まれるならミント
        '着金日': function (record) {
          let val = record['着金確認'].value;
          let isMatch = Array.isArray(val) ? val.includes('1') : val === '1';
          return isMatch ? { bg: COLORS.MINT_BG, color: COLORS.BLACK } : null;
        },

        // 【着金予定日_月】 今月中なら赤
        '着金予定日_月': function (record) {
          let val = record['着金予定日_月'].value;
          if (val) {
            let d = new Date(val);
            if (d >= dates.startOfMonth && d <= dates.endOfMonth) {
              return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
            }
          }
          return null;
        },
      };

      // 特定ビュー用: 入社関連フィールドルール追加
      if (String(viewId) === TARGET_VIEW_ID) {
        let hireFields = [
          '入社1週間前日付',
          '入社前日日付',
          '入社1ヶ月日付',
          '入社2ヶ月日付',
          '入社3ヶ月日付',
        ];
        hireFields.forEach(function (field) {
          fieldRules[field] = function (record) {
            let d = Utils.toDate(record[field].value);
            if (d && d >= today && d <= dates.threeDaysLater) {
              return { bg: COLORS.RED_BACK, color: COLORS.RED_TEXT };
            }
            return null;
          };
        });
      }

      // 描画実行
      Object.keys(fieldRules).forEach(function (fieldCode) {
        let elements = kintone.app.getFieldElements(fieldCode);
        if (!elements) return;
        for (let i = 0; i < elements.length; i++) {
          let style = fieldRules[fieldCode](records[i]);
          if (style) {
            if (style.bg) elements[i].style.backgroundColor = style.bg;
            if (style.color) elements[i].style.color = style.color;
          }
        }
      });
    },
  };

  // ==========================================================================
  // Module 2: 編集画面 フィールドクリア・NAログバリデーション（元ファイル: validation.js）
  // ==========================================================================
  let EditFormHandler = {
    shouldSkip: function () {
      let user = kintone.getLoginUser();
      return user.code === 'Administrator';
    },

    onEditShow: function (event) {
      if (EditFormHandler.shouldSkip()) return event;
      try {
        let record = event.record;
        let status = Utils.getFieldValue(record, '現状ステータス');
        let excludeStatuses = ['割当', '掘り起こし', '追い切り'];

        if (excludeStatuses.indexOf(status) === -1) {
          Utils.setFieldValue(record, '期日', '');
          Utils.setFieldValue(record, '時刻', '');
          Utils.setFieldValue(record, 'NA内容', '');
        }
      } catch (error) {
        console.error('レコード編集表示時にエラー:', error);
      }
      return event;
    },

    onEditSubmit: function (event) {
      if (EditFormHandler.shouldSkip()) return event;
      try {
        let record = event.record;
        let status = Utils.getFieldValue(record, '現状ステータス');
        let horiokoshiOiKiri = Utils.getFieldValue(record, '掘り起こしor追い切り');
        let kaDenJokyo = Utils.getFieldValue(record, '架電状況');

        // スキップ条件チェック
        if (
          status === '割当' ||
          (horiokoshiOiKiri && horiokoshiOiKiri.length > 0) ||
          kaDenJokyo === '不通' ||
          kaDenJokyo === '完全NG'
        ) {
          return event;
        }

        let kisitu = Utils.getFieldValue(record, '期日');
        let jikoku = Utils.getFieldValue(record, '時刻');
        let naContent = Utils.getFieldValue(record, 'NA内容');

        if (!kisitu || !jikoku || !naContent) {
          Utils.showDialog({
            title: 'エラー',
            text: 'NAログを登録してください',
            icon: 'error',
          }).then(function () {
            let tabElement = document.querySelector('#tab-menu-item3');
            if (tabElement) tabElement.click();
          });
          event.error = 'NAログが未入力です。';
        }
      } catch (error) {
        console.error('保存時バリデーションでエラー:', error);
        event.error = 'バリデーション処理でエラーが発生しました。';
      }
      return event;
    },
  };

  // ==========================================================================
  // Module 3: 詳細画面 営業リスト更新ボタン（元ファイル: salesListButton.js）
  // ==========================================================================
  let SalesListButton = {
    init: function (event) {
      let spaceElement = kintone.app.record.getSpaceElement('button');
      if (!spaceElement) return event;

      spaceElement.style.minHeight = '70px';
      spaceElement.style.display = 'flex';
      spaceElement.style.alignItems = 'flex-end';

      let btn = document.createElement('button');
      btn.innerText = '営業リストを更新';
      btn.style.marginBottom = '10px';

      // スタイル設定
      btn.style.webkitTextSizeAdjust = '100%';
      btn.style.fontFamily = '"メイリオ","Hiragino Kaku Gothic ProN",Meiryo,sans-serif';
      btn.style.whiteSpace = 'nowrap';
      btn.style.overflow = 'hidden';
      btn.style.textOverflow = 'ellipsis';
      btn.style.wordWrap = 'normal';
      btn.style.display = 'inline-block';
      btn.style.boxSizing = 'border-box';
      btn.style.padding = '0 16px';
      btn.style.textAlign = 'center';
      btn.style.border = '1px solid #e3e7e8';
      btn.style.backgroundColor = '#f7f9fa';
      btn.style.boxShadow = '1px 1px 1px #fff inset';
      btn.style.color = '#3498db';
      btn.style.minWidth = '80px';
      btn.style.maxWidth = '280px';
      btn.style.height = '40px';
      btn.style.lineHeight = '40px';
      btn.style.fontSize = '14px';

      // CSS変数設定
      let cssVars = {
        '--ribbit-background': '0 0% 100%',
        '--ribbit-foreground': '224 71.4% 4.1%',
        '--ribbit-card': '0 0% 100%',
        '--ribbit-card-foreground': '224 71.4% 4.1%',
        '--ribbit-popover': '0 0% 100%',
        '--ribbit-popover-foreground': '224 71.4% 4.1%',
        '--ribbit-primary': '204 70% 53%',
        '--ribbit-primary-foreground': '210 20% 98%',
        '--ribbit-secondary': '220 14.3% 95.9%',
        '--ribbit-secondary-foreground': '220.9 39.3% 11%',
        '--ribbit-muted': '220 14.3% 95.9%',
        '--ribbit-muted-foreground': '220 8.9% 46.1%',
        '--ribbit-accent': '220 14.3% 95.9%',
        '--ribbit-accent-foreground': '220.9 39.3% 11%',
        '--ribbit-destructive': '0 84.2% 60.2%',
        '--ribbit-destructive-foreground': '210 20% 98%',
        '--ribbit-border': '220 13% 91%',
        '--ribbit-input': '220 13% 91%',
        '--ribbit-ring': '224 71.4% 4.1%',
        '--ribbit-radius': '8px',
      };
      Object.keys(cssVars).forEach(function (key) {
        btn.style.setProperty(key, cssVars[key]);
      });

      btn.onclick = function () {
        let currentId = event.record.ID.value;
        kintone.api(
          kintone.api.url('/k/v1/records', true),
          'GET',
          { app: 31 },
          function (getResp) {
            let records = getResp.records;
            let updatePromises = [];

            records.forEach(function (record) {
              if (record['案件'] && record['案件'].value.length > 0) {
                let matchingRows = record['案件'].value.filter(function (row) {
                  return row.value['ID'].value === currentId;
                });
                if (matchingRows.length > 0) {
                  let recordId = record.$id.value;
                  updatePromises.push(
                    new Promise(function (resolve, reject) {
                      kintone.api(
                        kintone.api.url('/k/v1/record', true),
                        'PUT',
                        {
                          app: 31,
                          id: recordId,
                          record: { '案件': { value: [] } },
                        },
                        function () {
                          resolve({
                            recordId: recordId,
                            jigyousho: record['事業所名'].value,
                          });
                        },
                        function (error) {
                          console.error('Record update error:', error);
                          reject(error);
                        }
                      );
                    })
                  );
                }
              }
            });

            if (updatePromises.length > 0) {
              Promise.all(updatePromises)
                .then(function (updatedRecords) {
                  let msgs = updatedRecords.map(function (i) {
                    return i.recordId + '：' + i.jigyousho;
                  });
                  alert('営業リストを更新しました。\n' + msgs.join('\n'));
                })
                .catch(function () {
                  alert('営業リストの更新に失敗しました。');
                });
            } else {
              alert('該当する営業リストのレコードが見つかりませんでした。');
            }
          },
          function () {
            alert('営業リストの検索に失敗しました。');
          }
        );
      };

      spaceElement.appendChild(btn);
      return event;
    },
  };

  // ==========================================================================
  // Module 4: タブUI制御（元ファイル: tab.js）
  // ==========================================================================
  let TabController = {
    mod: null,

    init: function (eventType) {
      let url = 'https://smile-up.jp/kintone/tab/tab.mod.js';
      if (TabController.mod === null) {
        import(url).then(function (m) {
          TabController.mod = m;
          new TabController.mod.Tab(eventType);
        });
      } else {
        new TabController.mod.Tab(eventType);
      }
    },
  };

  // ==========================================================================
  // Module 5: チェックボックス連動・ステータス変更メッセージ（元ファイル: checkboxLinkage.js）
  // ==========================================================================
  let CheckboxLinkage = {
    // チェックボックスペア定義
    CHECKBOX_PAIRS: [
      {
        source: '入社1週間前',
        target: '入社1週間前PU確認',
        checkMessage:
          '初出勤日/シフト/駐車場有無(自己契約有無)/書類提出準備/配属先の確認はお済みですか？',
        uncheckMessage: '入社1週間前の処理がリセットされました。',
        priority: 1,
      },
      {
        source: '入社前日',
        target: '入社前日PU確認',
        checkMessage: '初出勤後の感想連絡をいただく約束はできてますか？',
        uncheckMessage: '入社前日の処理がリセットされました。',
        priority: 2,
      },
      {
        source: '入社初日',
        target: '入社初日PU確認',
        checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
        uncheckMessage: '入社初日の処理がリセットされました。',
        priority: 3,
      },
      {
        source: '*1ヶ月',
        target: '*1ヶ月PU確認',
        checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
        uncheckMessage: '1ヶ月後の処理がリセットされました。',
        priority: 4,
      },
      {
        source: '*2ヶ月',
        target: '*2ヶ月PU確認',
        checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
        uncheckMessage: '2ヶ月後の処理がリセットされました。',
        priority: 5,
      },
      {
        source: '*3ヶ月',
        target: '*3ヶ月PU確認',
        checkMessage: 'マイナス発言・様子がおかしい場合は、電話でのアポは組みましたか？',
        uncheckMessage: '3ヶ月後の処理がリセットされました。',
        priority: 6,
      },
    ],

    STATUS_DROPDOWN_FIELD: '現状ステータス',

    STATUS_PROCESSES: [
      {
        statusValue: 'フェードアウト(7日間未接触)',
        targetField: 'フェードアウトPU確認',
        message: '本当に7日間未接触ですか？',
        priority: 7,
      },
    ],

    SITUATION_FIELD: '状況',
    SITUATION_MESSAGES: {
      '見積書の送付OK':
        '【業務チャット】にアップロード・上司のチェックOKはもらえましたか？',
      '請求書の送付OK':
        '【業務チャット】にアップロード・上司のチェックOKはもらえましたか？',
      '振込あり': '代表肥田からの振込確認メッセージは確認できておりますでしょうか？',
    },

    REFUND_FIELD: '返金通知書の社内確認',
    REFUND_MESSAGE: '上司のチェックOKはもらえましたか？',

    // 状態保存
    previousSituationValues: [],
    previousRefundValues: [],
    indexPreviousValues: {},
    indexPreviousRefundValues: {},

    // 初期値保存（詳細画面・編集画面・作成画面）
    saveInitialValues: function (event) {
      let record = event.record;
      if (record[CheckboxLinkage.SITUATION_FIELD]) {
        CheckboxLinkage.previousSituationValues =
          record[CheckboxLinkage.SITUATION_FIELD].value || [];
      }
      if (record[CheckboxLinkage.REFUND_FIELD]) {
        CheckboxLinkage.previousRefundValues =
          record[CheckboxLinkage.REFUND_FIELD].value || [];
      }
      return event;
    },

    // 初期値保存（一覧画面）
    saveIndexInitialValues: function (event) {
      CheckboxLinkage.indexPreviousValues = {};
      CheckboxLinkage.indexPreviousRefundValues = {};
      if (event.records) {
        event.records.forEach(function (record) {
          let id = record.$id.value;
          if (record[CheckboxLinkage.SITUATION_FIELD]) {
            CheckboxLinkage.indexPreviousValues[id] =
              record[CheckboxLinkage.SITUATION_FIELD].value || [];
          }
          if (record[CheckboxLinkage.REFUND_FIELD]) {
            CheckboxLinkage.indexPreviousRefundValues[id] =
              record[CheckboxLinkage.REFUND_FIELD].value || [];
          }
        });
      }
      return event;
    },

    // 一覧編集開始時
    onIndexEditShow: function (event) {
      let recordId = event.recordId;
      if (event.record[CheckboxLinkage.SITUATION_FIELD]) {
        CheckboxLinkage.indexPreviousValues[recordId] =
          event.record[CheckboxLinkage.SITUATION_FIELD].value || [];
      }
      if (event.record[CheckboxLinkage.REFUND_FIELD]) {
        CheckboxLinkage.indexPreviousRefundValues[recordId] =
          event.record[CheckboxLinkage.REFUND_FIELD].value || [];
      }
      setTimeout(function () {
        CheckboxLinkage.attachCheckboxListeners(recordId);
      }, 300);
      return event;
    },

    // 状況チェックボックス変更（一覧編集）
    onIndexSituationChange: function (event) {
      let recordId = event.recordId;
      let currentValues = event.record[CheckboxLinkage.SITUATION_FIELD].value || [];
      let previousValues = CheckboxLinkage.indexPreviousValues[recordId] || [];
      let newValues = currentValues.filter(function (v) {
        return !previousValues.includes(v);
      });

      for (let i = 0; i < newValues.length; i++) {
        let value = newValues[i];
        if (CheckboxLinkage.SITUATION_MESSAGES[value]) {
          CheckboxLinkage.showSituationMessage(value, CheckboxLinkage.SITUATION_MESSAGES[value]);
          break;
        }
      }
      CheckboxLinkage.indexPreviousValues[recordId] = currentValues.slice();
      return event;
    },

    // 返金通知書チェックボックス変更（一覧編集）
    onIndexRefundChange: function (event) {
      let recordId = event.recordId;
      let currentValues = event.record[CheckboxLinkage.REFUND_FIELD].value || [];
      let previousValues = CheckboxLinkage.indexPreviousRefundValues[recordId] || [];
      let newValues = currentValues.filter(function (v) {
        return !previousValues.includes(v);
      });

      if (newValues.length > 0) {
        CheckboxLinkage.showRefundMessage();
      }
      CheckboxLinkage.indexPreviousRefundValues[recordId] = currentValues.slice();
      return event;
    },

    // 状況チェックボックス変更（詳細画面）
    onDetailSituationChange: function (event) {
      let currentValues = event.record[CheckboxLinkage.SITUATION_FIELD].value || [];
      let newValues = currentValues.filter(function (v) {
        return !CheckboxLinkage.previousSituationValues.includes(v);
      });
      newValues.forEach(function (value) {
        if (CheckboxLinkage.SITUATION_MESSAGES[value]) {
          CheckboxLinkage.showSituationMessage(value, CheckboxLinkage.SITUATION_MESSAGES[value]);
        }
      });
      CheckboxLinkage.previousSituationValues = currentValues.slice();
      return event;
    },

    // 返金通知書チェックボックス変更（詳細画面）
    onDetailRefundChange: function (event) {
      let currentValues = event.record[CheckboxLinkage.REFUND_FIELD].value || [];
      let newValues = currentValues.filter(function (v) {
        return !CheckboxLinkage.previousRefundValues.includes(v);
      });
      if (newValues.length > 0) {
        CheckboxLinkage.showRefundMessage();
      }
      CheckboxLinkage.previousRefundValues = currentValues.slice();
      return event;
    },

    // 現状ステータス変更（詳細画面）
    onStatusDropdownChange: function (event) {
      let record = event.record;
      let statusValue = record[CheckboxLinkage.STATUS_DROPDOWN_FIELD].value;
      if (!statusValue) return event;

      for (let i = 0; i < CheckboxLinkage.STATUS_PROCESSES.length; i++) {
        let statusProcess = CheckboxLinkage.STATUS_PROCESSES[i];
        if (statusValue === statusProcess.statusValue && record[statusProcess.targetField]) {
          let targetValue = record[statusProcess.targetField].value;
          let isTargetChecked = Array.isArray(targetValue) && targetValue.includes('✔');
          if (!isTargetChecked) {
            record[statusProcess.targetField].value = ['✔'];
            Utils.showDialog({
              title: 'ステータス変更',
              text: statusProcess.message,
              icon: 'success',
            });
            break;
          }
        }
      }
      return event;
    },

    // 一覧編集保存成功時
    onIndexEditSubmitSuccess: function (event) {
      let records = [];
      if (event.records && Array.isArray(event.records)) {
        records = event.records;
      } else if (event.record) {
        records = [event.record];
      } else {
        return event;
      }

      let updateTargets = [];
      let messages = [];

      records.forEach(function (record) {
        CheckboxLinkage.CHECKBOX_PAIRS.forEach(function (pair) {
          if (!record[pair.source] || !record[pair.target]) return;
          let isSourceChecked =
            Array.isArray(record[pair.source].value) &&
            record[pair.source].value.includes('✔');
          let isTargetChecked =
            Array.isArray(record[pair.target].value) &&
            record[pair.target].value.includes('✔');

          if (isSourceChecked && !isTargetChecked) {
            updateTargets.push({
              record: record,
              pair: pair,
              action: 'check',
              targetField: pair.target,
              newValue: ['✔'],
            });
            messages.push({
              type: 'check',
              message: pair.checkMessage,
              pair: pair.source,
              priority: pair.priority,
            });
          } else if (!isSourceChecked && isTargetChecked) {
            updateTargets.push({
              record: record,
              pair: pair,
              action: 'uncheck',
              targetField: pair.target,
              newValue: [],
            });
            messages.push({
              type: 'uncheck',
              message: pair.uncheckMessage,
              pair: pair.source,
              priority: pair.priority,
            });
          } else if (isSourceChecked && isTargetChecked) {
            messages.push({
              type: 'check',
              message: pair.checkMessage,
              pair: pair.source,
              priority: pair.priority,
            });
          }
        });
      });

      if (updateTargets.length > 0) {
        CheckboxLinkage.updateAllRecords(updateTargets, messages);
      } else if (messages.length > 0) {
        CheckboxLinkage.showMessages(messages);
      }
      return event;
    },

    // DOM操作: チェックボックスリスナー設定
    attachCheckboxListeners: function (recordId) {
      try {
        let editingCell = document.querySelector(
          '.recordlist-cell-gaia.recordlist-cell-gaia-edit'
        );
        if (!editingCell) return;
        let checkboxes = editingCell.querySelectorAll('input[type="checkbox"]');
        if (checkboxes.length === 0) {
          setTimeout(function () {
            let retry = editingCell.querySelectorAll('input[type="checkbox"]');
            if (retry.length > 0) CheckboxLinkage.addListenersToCheckboxes(retry, recordId);
          }, 200);
        } else {
          CheckboxLinkage.addListenersToCheckboxes(checkboxes, recordId);
        }
      } catch (e) {
        console.error('チェックボックスリスナー設定エラー:', e);
      }
    },

    // チェックボックスにリスナーを追加
    addListenersToCheckboxes: function (checkboxes, recordId) {
      checkboxes.forEach(function (checkbox) {
        let newCb = checkbox.cloneNode(true);
        checkbox.parentNode.replaceChild(newCb, checkbox);

        newCb.addEventListener('change', function (e) {
          let value = '';
          let label = e.target.closest('label');
          if (label) {
            let span = label.querySelector('span.recordlist-edit-label-gaia');
            if (span) value = span.textContent.trim();
          }

          if (e.target.checked) {
            // 状況フィールドの値の場合
            if (value && CheckboxLinkage.SITUATION_MESSAGES[value]) {
              if (
                !CheckboxLinkage.indexPreviousValues[recordId] ||
                !CheckboxLinkage.indexPreviousValues[recordId].includes(value)
              ) {
                CheckboxLinkage.showSituationMessage(
                  value,
                  CheckboxLinkage.SITUATION_MESSAGES[value]
                );
                if (!CheckboxLinkage.indexPreviousValues[recordId]) {
                  CheckboxLinkage.indexPreviousValues[recordId] = [];
                }
                CheckboxLinkage.indexPreviousValues[recordId].push(value);
              }
            }

            // 返金通知書フィールドの値の場合
            let fieldContainer = e.target.closest('.recordlist-cell-gaia');
            if (fieldContainer && value && !CheckboxLinkage.SITUATION_MESSAGES[value]) {
              if (
                !CheckboxLinkage.indexPreviousRefundValues[recordId] ||
                !CheckboxLinkage.indexPreviousRefundValues[recordId].includes(value)
              ) {
                CheckboxLinkage.showRefundMessage();
                if (!CheckboxLinkage.indexPreviousRefundValues[recordId]) {
                  CheckboxLinkage.indexPreviousRefundValues[recordId] = [];
                }
                CheckboxLinkage.indexPreviousRefundValues[recordId].push(value);
              }
            }
          }
        });
      });
    },

    // 状況メッセージ表示
    showSituationMessage: function (value, message) {
      Utils.showDialog({ title: '確認', text: message, icon: 'question' });
    },

    // 返金通知書メッセージ表示
    showRefundMessage: function () {
      Utils.showDialog({
        title: '確認',
        text: CheckboxLinkage.REFUND_MESSAGE,
        icon: 'question',
      });
    },

    // メッセージ表示（優先度最大のものを1つ表示）
    showMessages: function (messages) {
      if (messages.length === 0) return;
      let selected = messages.reduce(function (prev, curr) {
        return curr.priority > prev.priority ? curr : prev;
      });
      let iconType = selected.type === 'check' ? 'success' : 'warning';

      Utils.showDialog({
        title: '処理状況',
        text: selected.message,
        icon: iconType,
      }).then(function () {
        setTimeout(function () {
          location.reload();
        }, 500);
      });
    },

    // レコード一括更新
    updateAllRecords: function (updateTargets, messages) {
      let recordGroups = {};
      updateTargets.forEach(function (target) {
        let recordId = target.record.$id.value;
        if (!recordGroups[recordId]) {
          recordGroups[recordId] = { record: target.record, updates: {} };
        }
        recordGroups[recordId].updates[target.targetField] = { value: target.newValue };
      });

      let recordIds = Object.keys(recordGroups);
      let completed = 0;
      let errors = 0;
      let total = recordIds.length;

      let checkComplete = function () {
        if (completed + errors !== total) return;
        if (errors === 0) {
          if (messages.length > 0) {
            CheckboxLinkage.showMessages(messages);
          } else {
            Utils.showDialog({
              title: 'ステータス変更',
              text: 'チェックボックスの設定が完了しました。',
              icon: 'success',
            }).then(function () {
              setTimeout(function () {
                location.reload();
              }, 500);
            });
          }
        } else {
          Utils.showDialog({
            title: '連動処理エラー',
            text: '成功: ' + completed + '件, エラー: ' + errors + '件',
            icon: 'error',
          }).then(function () {
            setTimeout(function () {
              location.reload();
            }, 1000);
          });
        }
      };

      recordIds.forEach(function (recordId) {
        kintone
          .api(kintone.api.url('/k/v1/record', true), 'PUT', {
            app: kintone.app.getId(),
            id: recordId,
            record: recordGroups[recordId].updates,
          })
          .then(function () {
            completed++;
            checkComplete();
          })
          .catch(function () {
            errors++;
            checkComplete();
          });
      });
    },
  };

  // ==========================================================================
  // Module 6: テーブル法人結合・面接日自動セット（元ファイル: tableCombiner.js）
  // ==========================================================================
  let TableCombiner = {
    TABLE_FIELD_CODE: 'テーブル',
    CONCAT_FIELD_CODE: '法人結合用',
    TABLE_DATE_FIELD_CODE: '面接日_0_0',
    MAIN_DATE_FIELD_CODE: '面接予定日',

    process: function (event) {
      TableCombiner.combineTableValues(event);
      TableCombiner.setInterviewDate(event);
      return event;
    },

    combineTableValues: function (event) {
      try {
        let tableRecords = event.record[TableCombiner.TABLE_FIELD_CODE]
          ? event.record[TableCombiner.TABLE_FIELD_CODE].value
          : [];
        let combined = tableRecords
          .map(function (r) {
            return r.value['法人'] ? r.value['法人'].value : '';
          })
          .filter(function (v) {
            return v;
          })
          .join('\n');
        event.record[TableCombiner.CONCAT_FIELD_CODE].value = combined;
      } catch (error) {
        console.error('テーブルデータ結合エラー:', error);
      }
    },

    setInterviewDate: function (event) {
      try {
        let tableRows = event.record[TableCombiner.TABLE_FIELD_CODE]
          ? event.record[TableCombiner.TABLE_FIELD_CODE].value
          : [];
        let firstValidDate = null;
        for (let i = 0; i < tableRows.length; i++) {
          let val = tableRows[i].value[TableCombiner.TABLE_DATE_FIELD_CODE]
            ? tableRows[i].value[TableCombiner.TABLE_DATE_FIELD_CODE].value
            : null;
          if (val) {
            firstValidDate = val;
            break;
          }
        }
        event.record[TableCombiner.MAIN_DATE_FIELD_CODE].value = firstValidDate || '';
      } catch (error) {
        console.error('面接予定日設定エラー:', error);
      }
    },
  };

  // ==========================================================================
  // Module 7: 特定ビューのアクションメニュー非表示（元ファイル: hideActionMenu.js）
  // ==========================================================================
  let ActionMenuHider = {
    init: function () {
      if (window.location.href === 'https://jobcrea.cybozu.com/k/13/?view=8404375') {
        setTimeout(function () {
          let elems = document.getElementsByClassName('contents-actionmenu-gaia');
          Array.prototype.forEach.call(elems, function (el) {
            el.style.display = 'none';
          });
        }, 100);
      }
    },
  };

  // ==========================================================================
  // Module 8: 関連IDに応じたプロセス管理ボタン表示制御（元ファイル: processButtonController.js）
  // ==========================================================================
  let ProcessButtonController = {
    init: function (event) {
      let record = event.record;
      let relatedIdValue = record['関連ID'] ? record['関連ID'].value : '';

      let hideByText = function (targetText) {
        setTimeout(function () {
          let found = false;
          // titleで検索
          let elements = document.querySelectorAll(
            '.gaia-app-statusbar-action-label[title="' + targetText + '"]'
          );
          elements.forEach(function (el) {
            let parent = el.closest('.gaia-app-statusbar-action');
            if (parent) {
              parent.style.display = 'none';
              found = true;
            }
          });
          // テキスト内容で検索
          if (!found) {
            document
              .querySelectorAll('.gaia-app-statusbar-action-label')
              .forEach(function (el) {
                if (el.textContent.trim() === targetText) {
                  let parent = el.closest('.gaia-app-statusbar-action');
                  if (parent) parent.style.display = 'none';
                }
              });
          }
        }, 500);
      };

      let buttonsToHide =
        relatedIdValue && relatedIdValue.trim() !== ''
          ? ['ヒアリングシート作成', 'NAログ作成', 'ボイスFB登録', '管理簿登録']
          : ['ヒアリングシート作成_', 'NAログ作成_', 'ボイスFB登録_', '管理簿登録_'];

      buttonsToHide.forEach(hideByText);
      return event;
    },
  };

  // ==========================================================================
  // Module 9: レコード再利用時の関連ID自動設定（元ファイル: recordReuse.js）
  // ==========================================================================
  let RecordReuseHandler = {
    init: function (event) {
      try {
        let pathname = location.pathname;
        let urlParams = new URLSearchParams(location.search);
        let isEditMode = pathname.includes('/edit');
        let recordParam = urlParams.get('record');

        if (isEditMode && recordParam) {
          let sourceRecordNum = parseInt(recordParam, 10);
          if (!isNaN(sourceRecordNum) && event.record['関連ID']) {
            event.record['関連ID'].value = sourceRecordNum;
            console.log('関連IDフィールドに値を設定:', sourceRecordNum);
          }
        }
      } catch (error) {
        console.error('関連ID設定処理でエラー:', error);
      }
      return event;
    },
  };

  // ==========================================================================
  // Module 10: 共通検索UI（元ファイル: searchUI.js）
  // ==========================================================================
  let SearchUI = {
    YEAR_FIELD_CODE: 'f8403190',
    MONTH_FIELD_CODE: 'f8403191',
    USER_FIELD_CODE: 'f2984',

    configs: [
      {
        // 全体一覧
        check: function () {
          return window.location.href === 'https://jobcrea.cybozu.com/k/13/';
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/',
        queryPrefix: '?view=8405098&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f8404978%20%3D%20"1"',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 全体一覧（VIEWIDが異なるパターン）
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8405098'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405098',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f8404978%20%3D%20"1"',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 掘り起こし一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8403694'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403694',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f8406655%20in%20("8406647")%20and%20f3072%20not%20in%20("3058")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 担当一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8405077'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405077',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f8404165%20in%20("8404163")%20and%20f3115%20not%20in%20("3099")%20and%20f3072%20not%20in%20("3058")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 不通一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8405082'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405082',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f3072%20in%20("3060")%20and%20f8404165%20in%20("8404163")%20and%20f3115%20not%20in%20("3099")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // リードタイム一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8404439'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8404439',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f3103%20not%20in%20("3086")%20and%20f8404165%20in%20("8404163")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 返金一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8404924'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8404924',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8404930&order_0=asc&size=20',
        statusQuery: 'f8404929%20in%20("8404925")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 面接設定以降一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8403281'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403281',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f3103 in ("8404206","8404207","8404208") and f8404165 in ("8404163")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 面接調整一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8403316'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403316',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery:
          'f3103 in ("8404205") and f8404165 in ("8404163")',
        encodeQuery: false,
        queryParamName: 'query',
      },
      {
        // 案件だし一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8403318'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403318',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        encodeQuery: true,
        queryParamName: 'query',
        customQueryBuilder: function (year, month, user) {
          let q = [];
          q.push('f3103 in ("8404201","8404202")');
          q.push('f8404165 in ("8404163")');
          if (year) q.push(SearchUI.YEAR_FIELD_CODE + ' = "' + year + '"');
          if (month) q.push(SearchUI.MONTH_FIELD_CODE + ' = "' + month + '"');
          if (user && user !== 'all' && user !== '')
            q.push(SearchUI.USER_FIELD_CODE + ' in ("' + user + '")');
          return q.join(' and ');
        },
      },
      {
        // 新規登録一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8403320'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8403320',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        encodeQuery: true,
        queryParamName: 'query',
        customQueryBuilder: function (year, month, user) {
          let q = [];
          q.push('f3103 in ("8404203", "8404204") and f8404165 in ("8404163")');
          if (year) q.push(SearchUI.YEAR_FIELD_CODE + ' = "' + year + '"');
          if (month) q.push(SearchUI.MONTH_FIELD_CODE + ' = "' + month + '"');
          if (user && user !== 'all' && user !== '')
            q.push(SearchUI.USER_FIELD_CODE + ' in ("' + user + '")');
          return q.join(' and ');
        },
      },
      {
        // 成約一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8404294'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8404294',
        queryPrefix: '&q=',
        additionalHashParams:
          '%20and%20f8403296%20>%3D%20FROM_TODAY(-3%2C%20MONTHS)#sort_0=f8403296&order_0=asc&size=20',
        statusQuery: 'f3103 in ("3086")',
        encodeQuery: true,
        queryParamName: 'query',
      },
      {
        // 成約一覧（全期間）
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=13313492'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=13313492',
        queryPrefix: '&q=',
        additionalHashParams: '#sort_0=f8403296&order_0=asc&size=20',
        statusQuery: 'f3103 in ("3086")',
        encodeQuery: true,
        queryParamName: 'query',
      },
      {
        // NG一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8405222'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405222',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f3072%20in%20("3058")',
        encodeQuery: false,
        queryParamName: 'q',
      },
      {
        // 追切一覧
        check: function () {
          return (
            window.location.href.indexOf(
              'https://jobcrea.cybozu.com/k/13/?view=8405321'
            ) !== -1
          );
        },
        targetUrl: 'https://jobcrea.cybozu.com/k/13/?view=8405321',
        queryPrefix: '&q=',
        additionalHashParams:
          '#sort_0=f8403395&order_0=desc&sort_1=f2970&order_1=desc&size=20',
        statusQuery: 'f8406655%20in%20("8406648")%20',
        encodeQuery: false,
        queryParamName: 'q',
      },
    ],

    getCurrentUserFromQuery: function (queryParamName) {
      let params = new URLSearchParams(window.location.search);
      let q = params.get(queryParamName || 'query');
      if (q) {
        let re = new RegExp(SearchUI.USER_FIELD_CODE + '\\s+in\\s+\\("([^"]+)"\\)');
        let match = q.match(re);
        return match ? match[1] : null;
      }
      return null;
    },

    init: function (event) {
      if (document.getElementById('searchContainer')) return;

      let headerMenuSpace = document.querySelector('.kintone-app-headermenu-space');
      if (!headerMenuSpace) return;

      let currentConfig = SearchUI.configs.find(function (cfg) {
        return cfg.check();
      });
      if (!currentConfig) return;

      let now = new Date();
      let current = { year: now.getFullYear(), month: now.getMonth() + 1 };

      let container = document.createElement('div');
      container.id = 'searchContainer';
      container.style.display = 'flex';
      container.style.alignItems = 'flex-end';
      container.style.marginBottom = '10px';

      let yearInput = new Kuc.Text({ id: 'yearInput', placeholder: '例）' + current.year });
      yearInput.style.marginRight = '10px';

      let monthInput = new Kuc.Text({
        id: 'monthInput',
        placeholder: '例）' + current.month,
      });
      monthInput.style.marginRight = '10px';

      let userDropdown = new Kuc.Dropdown({
        items: [
          { label: '-', value: '' },
          { label: 'すべて', value: 'all' },
        ],
        id: 'userDropdown',
      });
      userDropdown.style.marginRight = '10px';

      let loginUser = kintone.getLoginUser();
      let currentUserId = SearchUI.getCurrentUserFromQuery(currentConfig.queryParamName);
      let isHoriokoshi = window.location.href.indexOf('view=8403694') !== -1;

      Utils.fetchJobCreaUsers().then(function (users) {
        let items = userDropdown.items;
        let loginUserFound = false;

        users.forEach(function (user) {
          items.push({ label: user.name, value: user.id });
          if (user.id === loginUser.id) loginUserFound = true;
        });

        if (!loginUserFound) {
          items.push({ label: loginUser.name, value: loginUser.id });
        }
        userDropdown.items = items;

        if (isHoriokoshi) {
          userDropdown.value = 'all';
        } else if (currentUserId) {
          userDropdown.value = currentUserId;
        } else {
          userDropdown.value = loginUser.id;
        }
      });

      let searchButton = new Kuc.Button({
        text: '検索',
        type: 'submit',
        id: 'searchButton',
      });

      searchButton.addEventListener('click', function () {
        let yearValue = yearInput.value;
        let monthValue = monthInput.value;
        let selectedUser = userDropdown.value;
        let finalQuery;

        if (typeof currentConfig.customQueryBuilder === 'function') {
          finalQuery = currentConfig.customQueryBuilder(yearValue, monthValue, selectedUser);
        } else {
          let queryArray = [];
          if (currentConfig.statusQuery) queryArray.push(currentConfig.statusQuery);
          if (yearValue)
            queryArray.push(SearchUI.YEAR_FIELD_CODE + ' = "' + yearValue + '"');
          if (monthValue)
            queryArray.push(SearchUI.MONTH_FIELD_CODE + ' = "' + monthValue + '"');
          if (selectedUser && selectedUser !== 'all' && selectedUser !== '')
            queryArray.push(
              SearchUI.USER_FIELD_CODE + ' in ("' + selectedUser + '")'
            );
          finalQuery = queryArray.join(' and ');
        }

        if (finalQuery) {
          let qStr = currentConfig.encodeQuery
            ? encodeURIComponent(finalQuery)
            : finalQuery;
          window.location.href =
            currentConfig.targetUrl +
            currentConfig.queryPrefix +
            qStr +
            currentConfig.additionalHashParams;
        } else if (selectedUser === 'all' && currentConfig.statusQuery) {
          let defQuery = currentConfig.encodeQuery
            ? encodeURIComponent(currentConfig.statusQuery)
            : currentConfig.statusQuery;
          window.location.href =
            currentConfig.targetUrl +
            currentConfig.queryPrefix +
            defQuery +
            currentConfig.additionalHashParams;
        } else {
          alert('検索条件を1つ以上入力してください。');
        }
      });

      container.appendChild(yearInput);
      container.appendChild(monthInput);
      container.appendChild(userDropdown);
      container.appendChild(searchButton);
      headerMenuSpace.appendChild(container);
    },
  };

  // ==========================================================================
  // Module 11: iframe更新用UI（元ファイル: dashboardIframe.js）
  // ==========================================================================
  let DashboardIframe = {
    shouldRun: function () {
      return window.location.href === 'https://jobcrea.cybozu.com/k/13/?view=8404351';
    },

    init: function () {
      if (!DashboardIframe.shouldRun()) return;

      Utils.fetchJobCreaUsers()
        .then(function (users) {
          DashboardIframe.initializeDropdown(users);
        })
        .catch(function () {
          DashboardIframe.initializeDropdown([kintone.getLoginUser()]);
        });
    },

    initializeDropdown: function (users) {
      let dropdownContainer = document.createElement('div');
      let select = document.createElement('select');
      select.id = 'userSelection';
      select.style.fontSize = '18px';
      select.style.padding = '0 24px';

      let loginUser = kintone.getLoginUser();
      let loginUserInList = false;

      users.forEach(function (user) {
        let option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        if (user.id === loginUser.id) loginUserInList = true;
        select.appendChild(option);
      });

      if (!loginUserInList || users.length === 0) {
        let option = document.createElement('option');
        option.value = loginUser.id;
        option.textContent = loginUser.name;
        select.appendChild(option);
      }

      // ログインユーザーを選択状態に
      Array.from(select.options).forEach(function (opt) {
        opt.selected = opt.value === loginUser.id;
      });

      dropdownContainer.appendChild(select);
      kintone.app.getHeaderMenuSpaceElement().appendChild(dropdownContainer);

      select.addEventListener('change', DashboardIframe.updateIframeSrc);
      DashboardIframe.updateIframeSrc();
    },

    updateIframeSrc: function () {
      let selectEl = document.getElementById('userSelection');
      let selectedUserId = selectEl ? selectEl.value : kintone.getLoginUser().id;

      let urls = {
        iframe1:
          'https://jobcrea.cybozu.com/k/13/?view=8403281&q=f2984%20in%20(%22' +
          selectedUserId +
          '%22)%20and%20f3103%20in%20("8404206"%2C%20"8404207"%2C%20"8404208")%20and%20f8404165%20in%20("8404163")%20#sort_0=f2970&order_0=desc&size=20',
        iframe2:
          'https://jobcrea.cybozu.com/k/13/?view=8403316&q=f2984%20in%20(%22' +
          selectedUserId +
          '%22)%20and%20f3103%20in%20("8404205")%20and%20f8404165%20in%20("8404163")%20and%20f8404165%20in%20("8404163")#sort_0=f2970&order_0=desc&size=20',
        iframe3:
          'https://jobcrea.cybozu.com/k/13/?view=8403318&q=f2984%20in%20(%22' +
          selectedUserId +
          '%22)%20and%20f3103%20in%20("8404202"%2C%20"8404201")%20and%20f8404165%20in%20("8404163")#sort_0=f8404515&order_0=asc&size=20',
        iframe4:
          'https://jobcrea.cybozu.com/k/13/?view=8403320&q=f2984%20in%20(%22' +
          selectedUserId +
          '%22)%20and%20f3103%20in%20("8404204"%2C%20"8404203")%20and%20f8404165%20in%20("8404163")#sort_0=f2970&order_0=desc&size=20',
        iframe5:
          'https://jobcrea.cybozu.com/k/13/?view=8404294&q=f2984%20in%20(%22' +
          selectedUserId +
          '%22)%20and%20f3103%20in%20(%223086%22)%20and%20f8403296%20>%3D%20FROM_TODAY(-3%2C%20MONTHS)#sort_0=f8403296&order_0=asc&size=20',
        iframe6:
          'https://jobcrea.cybozu.com/k/13/?view=8404924&q=f2984%20in%20(%22' +
          selectedUserId +
          '%22)%20and%20f8404929%20in%20("8404925")%20and%20f8405754%20>%3D%20FROM_TODAY(-7%2C%20DAYS)#sort_0=f8404930&order_0=asc&size=20',
      };

      let iframes = document.querySelectorAll('iframe');
      iframes.forEach(function (iframe, index) {
        let urlKey = 'iframe' + (index + 1);
        if (urls[urlKey]) iframe.src = urls[urlKey];
      });
    },
  };

  // ==========================================================================
  // Module 12: 成約関連フィールド自動セット（元ファイル: contractAutoSet.js）
  // ==========================================================================
  let ContractAutoSet = {
    CHECKBOX_FIELD: '成約',
    CORPORATE_FIELD: '法人',
    INTERVIEW_DATE_FIELD: '面接日_0_0',
    DESTINATION_FIELD: '成約先',
    DESTINATION_DATE_FIELD: '成約先面接日',
    TABLE_FIRSTFEE_FIELD: '初回限定',
    RECORD_FIRSTFEE_FIELD: '初回限定_0',
    TABLE_FIELD: 'テーブル',
    TABLE_DATE_FIELD: '面接日_0_0',
    MAIN_DATE_FIELD: '面接予定日',

    onContractChange: function (event) {
      let record = event.record;
      let tableRecords = record[ContractAutoSet.TABLE_FIELD].value;
      let destinationValue = '';
      let destinationDate = '';
      let firstfeeValue = [];

      for (let i = 0; i < tableRecords.length; i++) {
        let row = tableRecords[i].value;
        if (row[ContractAutoSet.CHECKBOX_FIELD].value.indexOf('✓') !== -1) {
          destinationValue = row[ContractAutoSet.CORPORATE_FIELD].value;
          destinationDate = row[ContractAutoSet.INTERVIEW_DATE_FIELD].value;
          firstfeeValue = row[ContractAutoSet.TABLE_FIRSTFEE_FIELD].value;
          break;
        }
      }

      record[ContractAutoSet.DESTINATION_FIELD].value = destinationValue || '';
      record[ContractAutoSet.DESTINATION_DATE_FIELD].value = destinationDate || '';
      record[ContractAutoSet.RECORD_FIRSTFEE_FIELD].value = firstfeeValue || [];
      return event;
    },

    onInterviewDateChange: function (event) {
      try {
        let record = event.record;
        if (record[ContractAutoSet.TABLE_FIELD].value.length > 0) {
          let tableDateValue =
            record[ContractAutoSet.TABLE_FIELD].value[0].value[
              ContractAutoSet.TABLE_DATE_FIELD
            ].value;
          let mainDateValue = record[ContractAutoSet.MAIN_DATE_FIELD].value;
          if (tableDateValue && !mainDateValue) {
            record[ContractAutoSet.MAIN_DATE_FIELD].value = tableDateValue;
          }
        }
      } catch (error) {
        console.error('面接日自動セットエラー:', error);
      }
      return event;
    },
  };

  // ==========================================================================
  // Module 13: 労働条件明示書URL更新時のChatwork通知（元ファイル: laborConditionNotifier.js）
  // ==========================================================================
  let LaborConditionNotifier = {
    TABLE_FIELD: 'テーブル',
    URL_FIELD: '労働条件明示書URL',
    COMPANY_FIELD: '法人',
    NAME_FIELD: '氏名',
    SALES_FIELD: '営業担当',

    initialTableState: [],

    // 初期状態保存
    saveInitialState: function (event) {
      LaborConditionNotifier.initialTableState = [];
      let tableData = event.record[LaborConditionNotifier.TABLE_FIELD];
      if (tableData && tableData.value) {
        LaborConditionNotifier.initialTableState = tableData.value.map(function (row, index) {
          return {
            index: index,
            url: Utils.getUrlFieldValue(row.value[LaborConditionNotifier.URL_FIELD]),
            company: row.value[LaborConditionNotifier.COMPANY_FIELD]
              ? row.value[LaborConditionNotifier.COMPANY_FIELD].value
              : '',
          };
        });
      }
      return event;
    },

    // URL変更を検出
    detectUrlChanges: function (initialState, currentState) {
      let changes = [];
      for (let i = 0; i < currentState.length; i++) {
        let current = currentState[i];
        let initial = initialState[i] || { url: '', company: '' };
        if (current.url !== initial.url && current.url !== '') {
          changes.push({
            index: i,
            previousUrl: initial.url,
            newUrl: current.url,
            company: current.company,
          });
        }
      }
      return changes;
    },

    // 通知メッセージ作成
    createMessage: function (recordId, jobSeekerName, companyName, salesPersonName, url) {
      return (
        '[info][title]労働条件明示書URL更新通知[/title]' +
        '営業担当名：' + (salesPersonName || '未設定') + '\n\n' +
        'レコードID：' + (recordId || '未設定') + '\n' +
        '求職者名：' + (jobSeekerName || '未設定') + '\n' +
        '法人名：' + (companyName || '未設定') + '\n\n' +
        '労働条件明示書URL：' + url + '[/info]'
      );
    },

    // Chatwork送信
    sendToChatwork: function (message) {
      let headers = {
        'X-ChatWorkToken': CHATWORK_CONFIG.API_TOKEN,
        'Content-Type': 'application/x-www-form-urlencoded',
      };
      let body = 'body=' + encodeURIComponent(message);
      return kintone.proxy(CHATWORK_CONFIG.API_URL, 'POST', headers, body).then(function (response) {
        let status = response[1];
        if (status !== 200) {
          throw new Error('Chatwork API Error: ' + status);
        }
      });
    },

    // 保存時処理
    onSubmit: function (event) {
      let currentTableData = event.record[LaborConditionNotifier.TABLE_FIELD].value;
      let currentState = currentTableData.map(function (row, index) {
        return {
          index: index,
          url: Utils.getUrlFieldValue(row.value[LaborConditionNotifier.URL_FIELD]),
          company: row.value[LaborConditionNotifier.COMPANY_FIELD]
            ? row.value[LaborConditionNotifier.COMPANY_FIELD].value
            : '',
        };
      });

      let changes = LaborConditionNotifier.detectUrlChanges(
        LaborConditionNotifier.initialTableState,
        currentState
      );

      if (changes.length === 0) return event;

      // 変更がある場合は非同期処理を実行
      return LaborConditionNotifier.handleSubmitWithNotification(event, changes);
    },

    // 非同期通知処理
    handleSubmitWithNotification: function (event, changes) {
      return Utils.loadSweetAlert2().then(function () {
        let changesList = changes
          .map(function (c) {
            return '行' + (c.index + 1) + ': ' + c.newUrl;
          })
          .join('<br>');

        return Utils.showDialog({
          title: 'Chatwork通知',
          html:
            '労働条件明示書URLが更新されました。<br><br>' +
            '<div style="text-align: left; max-height: 200px; overflow-y: auto;">' +
            changesList +
            '</div><br>' +
            'Chatworkに通知を送信しますか？',
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'はい、送信して保存',
          cancelButtonText: '送信せずに保存',
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#6c757d',
          allowOutsideClick: false,
          allowEscapeKey: false,
        }).then(function (result) {
          if (result.isConfirmed) {
            let recordId =
              (event.record.$id ? event.record.$id.value : null) ||
              (event.record['レコード番号'] ? event.record['レコード番号'].value : null) ||
              '新規作成';
            let jobSeekerName = (
              event.record[LaborConditionNotifier.NAME_FIELD]
                ? event.record[LaborConditionNotifier.NAME_FIELD].value
                : ''
            ).trim();
            let salesPersonName = Utils.getUserDisplayName(
              event.record[LaborConditionNotifier.SALES_FIELD]
            );

            // 順次送信処理
            let sendSequentially = function (index) {
              if (index >= changes.length) {
                // 全送信完了
                return Utils.showDialog({
                  title: '送信完了',
                  text: 'Chatworkへの通知が完了しました',
                  icon: 'success',
                  timer: 1500,
                  showConfirmButton: false,
                }).then(function () {
                  return event;
                });
              }

              let change = changes[index];
              let message = LaborConditionNotifier.createMessage(
                recordId,
                jobSeekerName,
                change.company,
                salesPersonName,
                change.newUrl
              );

              return LaborConditionNotifier.sendToChatwork(message)
                .then(function () {
                  return sendSequentially(index + 1);
                })
                .catch(function (error) {
                  console.error('行' + change.index + 'の通知送信失敗:', error);
                  return Utils.showDialog({
                    title: 'エラー',
                    text: 'Chatworkへの送信に失敗しました。保存を続行しますか？',
                    icon: 'error',
                    showCancelButton: true,
                    confirmButtonText: 'はい、保存する',
                    cancelButtonText: 'いいえ、キャンセル',
                  }).then(function (errResult) {
                    if (!errResult.isConfirmed) {
                      event.error = '処理がキャンセルされました';
                      return event;
                    }
                    return sendSequentially(index + 1);
                  });
                });
            };

            return sendSequentially(0);
          }
          // 送信せずに保存
          return event;
        });
      }).catch(function (error) {
        console.error('労働条件明示書通知処理でエラー:', error);
        event.error = 'エラーが発生しました: ' + error.message;
        return event;
      });
    },
  };

  // ==========================================================================
  // イベント登録
  // ==========================================================================

  // --- 一覧画面表示 ---
  kintone.events.on('app.record.index.show', function (event) {
    // Module 1: 行色分け（元ファイル: color.js）
    IndexRowColoring.init(event);

    // Module 5: チェックボックス連動 - 一覧初期値保存（元ファイル: checkboxLinkage.js）
    CheckboxLinkage.saveIndexInitialValues(event);

    // Module 7: アクションメニュー非表示（元ファイル: hideActionMenu.js）
    ActionMenuHider.init();

    // Module 10: 共通検索UI（元ファイル: searchUI.js）
    SearchUI.init(event);

    // Module 11: ダッシュボードiframe（元ファイル: dashboardIframe.js）
    DashboardIframe.init();

    return event;
  });

  // --- 詳細画面表示 ---
  kintone.events.on('app.record.detail.show', function (event) {
    // Module 3: 営業リスト更新ボタン（元ファイル: salesListButton.js）
    SalesListButton.init(event);

    // Module 4: タブUI（元ファイル: tab.js）
    TabController.init(event.type);

    // Module 5: チェックボックス連動 - 初期値保存（元ファイル: checkboxLinkage.js）
    CheckboxLinkage.saveInitialValues(event);

    // Module 8: プロセス管理ボタン表示制御（元ファイル: processButtonController.js）
    ProcessButtonController.init(event);

    return event;
  });

  // --- 編集画面表示 ---
  kintone.events.on('app.record.edit.show', function (event) {
    // Module 2: フィールドクリア（元ファイル: validation.js）
    EditFormHandler.onEditShow(event);

    // Module 4: タブUI（元ファイル: tab.js）
    TabController.init(event.type);

    // Module 5: チェックボックス連動 - 初期値保存（元ファイル: checkboxLinkage.js）
    CheckboxLinkage.saveInitialValues(event);

    // Module 6: テーブル法人結合・面接日自動セット（元ファイル: tableCombiner.js）
    TableCombiner.process(event);

    // Module 13: 労働条件明示書 - 初期状態保存（元ファイル: laborConditionNotifier.js）
    LaborConditionNotifier.saveInitialState(event);

    return event;
  });

  // --- 作成画面表示 ---
  kintone.events.on('app.record.create.show', function (event) {
    // Module 4: タブUI（元ファイル: tab.js）
    TabController.init(event.type);

    // Module 5: チェックボックス連動 - 初期値保存（元ファイル: checkboxLinkage.js）
    CheckboxLinkage.saveInitialValues(event);

    // Module 6: テーブル法人結合・面接日自動セット（元ファイル: tableCombiner.js）
    TableCombiner.process(event);

    // Module 9: レコード再利用時の関連ID設定（元ファイル: recordReuse.js）
    RecordReuseHandler.init(event);

    // Module 13: 労働条件明示書 - 初期状態保存（元ファイル: laborConditionNotifier.js）
    LaborConditionNotifier.saveInitialState(event);

    return event;
  });

  // --- 編集画面保存時 ---
  kintone.events.on('app.record.edit.submit', function (event) {
    // Module 2: NAログバリデーション（元ファイル: validation.js）
    let validatedEvent = EditFormHandler.onEditSubmit(event);
    if (validatedEvent.error) return validatedEvent;

    // Module 6: テーブル法人結合・面接日自動セット（元ファイル: tableCombiner.js）
    TableCombiner.process(validatedEvent);

    // Module 13: 労働条件明示書URL通知（元ファイル: laborConditionNotifier.js）
    return LaborConditionNotifier.onSubmit(validatedEvent);
  });

  // --- 作成画面保存時 ---
  kintone.events.on('app.record.create.submit', function (event) {
    // Module 6: テーブル法人結合・面接日自動セット（元ファイル: tableCombiner.js）
    TableCombiner.process(event);

    // Module 13: 労働条件明示書URL通知（元ファイル: laborConditionNotifier.js）
    return LaborConditionNotifier.onSubmit(event);
  });

  // --- 一覧編集開始 ---
  kintone.events.on('app.record.index.edit.show', function (event) {
    // Module 5: チェックボックス連動（元ファイル: checkboxLinkage.js）
    CheckboxLinkage.onIndexEditShow(event);
    return event;
  });

  // --- 一覧編集保存成功 ---
  kintone.events.on('app.record.index.edit.submit.success', function (event) {
    // Module 5: チェックボックス連動（元ファイル: checkboxLinkage.js）
    return CheckboxLinkage.onIndexEditSubmitSuccess(event);
  });

  // --- フィールド変更: 状況（一覧編集）（元ファイル: checkboxLinkage.js） ---
  kintone.events.on(
    'app.record.index.edit.change.' + CheckboxLinkage.SITUATION_FIELD,
    function (event) {
      return CheckboxLinkage.onIndexSituationChange(event);
    }
  );

  // --- フィールド変更: 返金通知書（一覧編集）（元ファイル: checkboxLinkage.js） ---
  kintone.events.on(
    'app.record.index.edit.change.' + CheckboxLinkage.REFUND_FIELD,
    function (event) {
      return CheckboxLinkage.onIndexRefundChange(event);
    }
  );

  // --- フィールド変更: 状況（詳細・作成）（元ファイル: checkboxLinkage.js） ---
  kintone.events.on(
    [
      'app.record.edit.change.' + CheckboxLinkage.SITUATION_FIELD,
      'app.record.create.change.' + CheckboxLinkage.SITUATION_FIELD,
    ],
    function (event) {
      return CheckboxLinkage.onDetailSituationChange(event);
    }
  );

  // --- フィールド変更: 返金通知書（詳細・作成）（元ファイル: checkboxLinkage.js） ---
  kintone.events.on(
    [
      'app.record.edit.change.' + CheckboxLinkage.REFUND_FIELD,
      'app.record.create.change.' + CheckboxLinkage.REFUND_FIELD,
    ],
    function (event) {
      return CheckboxLinkage.onDetailRefundChange(event);
    }
  );

  // --- フィールド変更: 現状ステータス（詳細・作成）（元ファイル: checkboxLinkage.js） ---
  kintone.events.on(
    [
      'app.record.edit.change.' + CheckboxLinkage.STATUS_DROPDOWN_FIELD,
      'app.record.create.change.' + CheckboxLinkage.STATUS_DROPDOWN_FIELD,
    ],
    function (event) {
      return CheckboxLinkage.onStatusDropdownChange(event);
    }
  );

  // --- フィールド変更: 成約チェックボックス（元ファイル: contractAutoSet.js） ---
  kintone.events.on(
    [
      'app.record.create.change.' + ContractAutoSet.CHECKBOX_FIELD,
      'app.record.edit.change.' + ContractAutoSet.CHECKBOX_FIELD,
    ],
    function (event) {
      return ContractAutoSet.onContractChange(event);
    }
  );

  // --- フィールド変更: 面接日（編集画面テーブル内）（元ファイル: contractAutoSet.js） ---
  kintone.events.on(
    'app.record.edit.change.' + ContractAutoSet.TABLE_DATE_FIELD,
    function (event) {
      return ContractAutoSet.onInterviewDateChange(event);
    }
  );

  // --- フィールド変更: テーブル・法人（法人結合用・面接日自動セット）（元ファイル: tableCombiner.js） ---
  kintone.events.on(
    [
      'app.record.create.change.テーブル',
      'app.record.edit.change.テーブル',
      'app.record.create.change.法人',
      'app.record.edit.change.法人',
      'app.record.create.change.' + TableCombiner.TABLE_DATE_FIELD_CODE,
      'app.record.edit.change.' + TableCombiner.TABLE_DATE_FIELD_CODE,
    ],
    function (event) {
      return TableCombiner.process(event);
    }
  );
})();*/