(function() {
  'use strict';

  // 除外するユーザーのリスト（ログイン名 または 表示名）
  const EXCLUDED_USERS = [
    'OGAWA YOSHIHARU',
    'fukumoto',
    'Administrator'
  ];

  /**
   * 実行ユーザーが除外リストに含まれているか判定する関数
   * @returns {boolean} 除外対象ならtrue
   */
  function isExcludedUser() {
    const user = kintone.getLoginUser();
    // ログイン名(code) または 表示名(name) がリストに含まれているかチェック
    return EXCLUDED_USERS.indexOf(user.code) !== -1 || EXCLUDED_USERS.indexOf(user.name) !== -1;
  }

  /**
   * 「求人データベース経由」チェックボックスに「✓」が含まれているか判定する関数
   * @param {Object} record - kintoneレコードオブジェクト
   * @returns {boolean} 「✓」が含まれていればtrue
   */
  function isViaJobDatabase(record) {
    var values = record['求人データベース経由'] ? record['求人データベース経由'].value : [];
    if (!Array.isArray(values)) {
      values = [values];
    }
    return values.indexOf('✓') !== -1;
  }

  // レコード保存時のイベント
  kintone.events.on([
    'app.record.create.submit',
    'app.record.edit.submit',
    'app.record.index.edit.submit'
  ], function(event) {
    // 除外ユーザーの場合は何もしないで終了
    if (isExcludedUser()) {
      console.log('除外ユーザーのため、保存時のバリデーションをスキップします');
      return event;
    }

    // 「求人データベース経由」に「✓」が含まれている場合はスキップ
    if (isViaJobDatabase(event.record)) {
      console.log('求人データベース経由のため、保存時のバリデーションをスキップします');
      return event;
    }

    console.log('=== レコード保存時のバリデーション開始 ===');
    
    let record = event.record;
    let errorFields = [];

    // 契約状況がOKかどうかをチェック
    let contractStatus = record['契約状況'] ? record['契約状況'].value : '';
    console.log('契約状況:', contractStatus);

    if (contractStatus === 'OK') {
      console.log('契約状況がOKのため、各フィールドをチェックします');

      // 1. 契約書URL：契約書URL=空白、契約状況＝OK
      let contractUrl = record['契約書_URL'] ? record['契約書_URL'].value : '';
      console.log('契約書URL:', contractUrl);
      if (!contractUrl || contractUrl.trim() === '') {
        console.error('エラー: 契約書URLが空白です');
        errorFields.push('契約書URL');
      }

      // 2. 通常fee：通常fee=空白、契約状況＝OK
      let normalFee = record['通常fee'] ? record['通常fee'].value : '';
      console.log('通常fee:', normalFee);
      if (!normalFee || normalFee.trim() === '') {
        console.error('エラー: 通常feeが空白です');
        errorFields.push('通常fee');
      }

      // 3. 掲載許可：掲載許可＝未選択、契約状況＝OK
      let publicationPermission = record['掲載許可'] ? record['掲載許可'].value : '';
      console.log('掲載許可:', publicationPermission);
      if (!publicationPermission || publicationPermission.trim() === '') {
        console.error('エラー: 掲載許可が未選択です');
        errorFields.push('掲載許可');
      }

      // 4. 入金期限：契約状況＝OK、入金期限＝空白
      let paymentDeadline = record['入金期限'] ? record['入金期限'].value : '';
      console.log('入金期限:', paymentDeadline);
      if (!paymentDeadline || paymentDeadline.trim() === '') {
        console.error('エラー: 入金期限が空白です');
        errorFields.push('入金期限');
      }
    } else {
      // 契約状況がOK以外の場合、他のフィールドに値が入っていないかチェック
      console.log('契約状況がOK以外のため、逆チェックを実施します');
      
      let filledFields = [];
      
      // 1. 契約書URL
      let contractUrl = record['契約書_URL'] ? record['契約書_URL'].value : '';
      console.log('契約書URL:', contractUrl);
      if (contractUrl && contractUrl.trim() !== '') {
        console.error('エラー: 契約状況がOKでないのに契約書URLが入力されています');
        filledFields.push('契約書URL');
      }

      // 2. 通常fee
      let normalFee = record['通常fee'] ? record['通常fee'].value : '';
      console.log('通常fee:', normalFee);
      if (normalFee && normalFee.trim() !== '') {
        console.error('エラー: 契約状況がOKでないのに通常feeが入力されています');
        filledFields.push('通常fee');
      }

      // 3. 掲載許可（「未選択」の場合は問題なし）
      let publicationPermission = record['掲載許可'] ? record['掲載許可'].value : '';
      console.log('掲載許可:', publicationPermission);
      if (publicationPermission && publicationPermission.trim() !== '' && publicationPermission !== '未選択') {
        console.error('エラー: 契約状況がOKでないのに掲載許可が選択されています');
        filledFields.push('掲載許可');
      }

      // 4. 入金期限
      let paymentDeadline = record['入金期限'] ? record['入金期限'].value : '';
      console.log('入金期限:', paymentDeadline);
      if (paymentDeadline && paymentDeadline.trim() !== '') {
        console.error('エラー: 契約状況がOKでないのに入金期限が入力されています');
        filledFields.push('入金期限');
      }

      // いずれかのフィールドに値が入っている場合のみ、契約状況もエラーに追加
      if (filledFields.length > 0) {
        errorFields.push('契約状況');
        errorFields.push(...filledFields);
        console.error('エラー: 契約状況をOKに変更する必要があります');
      } else {
        console.log('すべてのフィールドが空白（または掲載許可が未選択）のため、問題ありません');
      }
    }

    // エラーがある場合
    if (errorFields.length > 0) {
      console.error('=== バリデーションエラー検出 ===');
      console.error('エラー数:', errorFields.length);
      console.error('エラーフィールド:', errorFields);

      // エラーメッセージを作成（エラーフィールドのみ表示）
      let errorMessage = errorFields.join(', ') + 'が未入力です';

      // エラーを表示
      event.error = errorMessage;
      console.error('エラーメッセージ:', errorMessage);
      console.log('=== バリデーション終了（エラーあり） ===');

      return event;
    }

    console.log('=== バリデーション終了（エラーなし） ===');
    return event;
  });

  // レコード編集表示時のイベント（編集画面と一覧編集のみ）
  kintone.events.on([
    'app.record.edit.show',
    'app.record.index.edit.show'
  ], function(event) {
    // 除外ユーザーの場合は何もしないで終了
    if (isExcludedUser()) {
      console.log('除外ユーザーのため、表示時のバリデーション（警告）をスキップします');
      return event;
    }

    // 「求人データベース経由」に「✓」が含まれている場合はスキップ
    if (isViaJobDatabase(event.record)) {
      console.log('求人データベース経由のため、表示時のバリデーション（警告）をスキップします');
      return event;
    }

    console.log('=== レコード編集表示時のバリデーション開始 ===');
    
    let record = event.record;

    // 契約状況がOKかどうかをチェック（ドロップダウン）
    let contractStatusValues = record['契約状況'] ? record['契約状況'].value : '';
    let contractStatus = Array.isArray(contractStatusValues) ? contractStatusValues : [contractStatusValues];
    console.log('契約状況:', contractStatus);

    if (contractStatus.indexOf('OK') !== -1 || contractStatus.includes('OK')) {
      console.log('契約状況にOKが含まれているため、各フィールドをチェックします');

      let warningFields = [];

      // 1. 契約書URL：契約書URL=空白、契約状況＝OK
      let contractUrl = record['契約書_URL'] ? record['契約書_URL'].value : '';
      console.log('契約書URL:', contractUrl);
      if (!contractUrl || contractUrl.trim() === '') {
        console.warn('警告: 契約書URLが空白です');
        warningFields.push('契約書URL');
      }

      // 2. 通常fee：通常fee=空白、契約状況＝OK
      let normalFee = record['通常fee'] ? record['通常fee'].value : '';
      console.log('通常fee:', normalFee);
      if (!normalFee || normalFee.trim() === '') {
        console.warn('警告: 通常feeが空白です');
        warningFields.push('通常fee');
      }

      // 3. 掲載許可：掲載許可＝未選択、契約状況＝OK
      let publicationPermissionValues = record['掲載許可'] ? record['掲載許可'].value : '';
      let publicationPermission = Array.isArray(publicationPermissionValues) ? 
        publicationPermissionValues : [publicationPermissionValues];
      console.log('掲載許可:', publicationPermission);
      if (publicationPermission.length === 0 || 
          (publicationPermission.length === 1 && publicationPermission[0] === '')) {
        console.warn('警告: 掲載許可が未選択です');
        warningFields.push('掲載許可');
      }

      // 4. 入金期限：契約状況＝OK、入金期限＝空白
      let paymentDeadline = record['入金期限'] ? record['入金期限'].value : '';
      console.log('入金期限:', paymentDeadline);
      if (!paymentDeadline || paymentDeadline.trim() === '') {
        console.warn('警告: 入金期限が空白です');
        warningFields.push('入金期限');
      }

      // 警告がある場合
      if (warningFields.length > 0) {
        console.warn('=== 入力不足フィールド検出 ===');
        console.warn('未入力フィールド数:', warningFields.length);
        console.warn('未入力フィールド:', warningFields.join(', '));
        console.warn('警告メッセージ:', warningFields.join(', ') + 'が未入力です');
      } else {
        console.log('すべての必須フィールドが入力されています');
      }
    } else {
      // 契約状況がOK以外の場合の逆チェック
      console.log('契約状況がOK以外のため、逆チェックを実施します');
      
      let filledFields = [];
      
      // 1. 契約書URL
      let contractUrl = record['契約書_URL'] ? record['契約書_URL'].value : '';
      console.log('契約書URL:', contractUrl);
      if (contractUrl && contractUrl.trim() !== '') {
        console.warn('警告: 契約状況がOKでないのに契約書URLが入力されています');
        filledFields.push('契約書URL');
      }

      // 2. 通常fee
      let normalFee = record['通常fee'] ? record['通常fee'].value : '';
      console.log('通常fee:', normalFee);
      if (normalFee && normalFee.trim() !== '') {
        console.warn('警告: 契約状況がOKでないのに通常feeが入力されています');
        filledFields.push('通常fee');
      }

      // 3. 掲載許可（「未選択」の場合は問題なし）
      let publicationPermissionValues = record['掲載許可'] ? record['掲載許可'].value : '';
      let publicationPermission = Array.isArray(publicationPermissionValues) ? 
        publicationPermissionValues : [publicationPermissionValues];
      console.log('掲載許可:', publicationPermission);
      
      // 掲載許可が「未選択」以外の値を持っている場合のみエラー
      let hasNonEmptyPermission = false;
      if (publicationPermission.length > 0) {
        for (let i = 0; i < publicationPermission.length; i++) {
          if (publicationPermission[i] !== '' && publicationPermission[i] !== '未選択') {
            hasNonEmptyPermission = true;
            break;
          }
        }
      }
      
      if (hasNonEmptyPermission) {
        console.warn('警告: 契約状況がOKでないのに掲載許可が選択されています');
        filledFields.push('掲載許可');
      }

      // 4. 入金期限
      let paymentDeadline = record['入金期限'] ? record['入金期限'].value : '';
      console.log('入金期限:', paymentDeadline);
      if (paymentDeadline && paymentDeadline.trim() !== '') {
        console.warn('警告: 契約状況がOKでないのに入金期限が入力されています');
        filledFields.push('入金期限');
      }

      // いずれかのフィールドに値が入っている場合のみ警告
      if (filledFields.length > 0) {
        let warningFields = ['契約状況', ...filledFields];
        console.warn('=== 不整合フィールド検出 ===');
        console.warn('不整合フィールド数:', warningFields.length);
        console.warn('不整合フィールド:', warningFields.join(', '));
        console.warn('警告メッセージ:', warningFields.join(', ') + 'が未入力です');
      } else {
        console.log('すべてのフィールドが空白（または掲載許可が未選択）のため、問題ありません');
      }
    }

    console.log('=== レコード編集表示時のバリデーション終了 ===');
    return event;
  });

})();
