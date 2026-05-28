(function() {
  "use strict";

  // 表示内容（HTML）
  // メールと電話のルールのみ
  const popupContent = `
    <div style="text-align: left; font-size: 14px; line-height: 1.6; color: #333;">
      <h3 style="border-bottom: 2px solid #3498db; padding-bottom: 5px; margin-top:0;">【メール対応時のルール】</h3>
      <p><strong>① メール送付前に、内容確認依頼(業務チャットの内容引用)</strong></p>
      <div style="background: #f4f4f4; padding: 10px; border-radius: 5px; font-family: monospace; margin-bottom: 15px;">
        To：肥田さん ・石﨑さん<br>
        以下の内容で、メール送付したいと考えております。<br>
        内容ご確認お願い致します。
      </div>
      
      <p><strong>② メール送付時に、Cc：石﨑・肥田さんを入れる。</strong></p>
      <p style="color: red; font-weight: bold; background: #fff0f0; padding: 5px;">⚠️ 相手から返信きても、自分の判断で対応しない。<br>
      上長に許可をもらってから対応する。</p>

      <hr style="margin: 20px 0; border: 0; border-top: 1px solid #eee;">

      <h3 style="border-bottom: 2px solid #3498db; padding-bottom: 5px;">【電話対応時のルール】</h3>
      <ol style="padding-left: 20px;">
        <li style="margin-bottom: 8px;">電話は、Zoom phoneで対応。(録音が残るため)</li>
        <li style="margin-bottom: 8px;">法人から電話があった際に、伝える内容は<br>
          <strong>【上長の判断が必要となるため、追ってご連絡させていただきます。】</strong><br>
          <span style="color: #e74c3c; font-size: 12px;">※その場で、勝手に自分の判断で内容を伝えてしまうと、取り返しのつかないことになる可能性あり</span>
        </li>
        <li>外出時は電話対応しない。もしくは、折り返す旨を伝える。<br>
          (外出時の状態で、即座に最適な判断はできません。)
        </li>
      </ol>
    </div>
  `;

  // モーダルを表示する関数（ライブラリ不使用）
  function showModal() {
    const overlay = document.createElement('div');
    overlay.id = 'custom-modal-overlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:10000; display:flex; justify-content:center; align-items:center;';

    const modal = document.createElement('div');
    modal.style.cssText = 'background:#fff; padding:30px; border-radius:8px; width:800px; max-width:90%; max-height:90vh; overflow-y:auto; box-shadow:0 4px 15px rgba(0,0,0,0.2); position:relative;';

    const closeBtn = document.createElement('button');
    closeBtn.innerText = '×';
    closeBtn.style.cssText = 'position:absolute; top:10px; right:15px; border:none; background:none; font-size:24px; cursor:pointer; color:#666;';
    
    const confirmBtn = document.createElement('button');
    confirmBtn.innerText = '確認しました';
    confirmBtn.style.cssText = 'display:block; margin:20px auto 0; padding:10px 30px; background:#3498db; color:#fff; border:none; border-radius:4px; cursor:pointer; font-size:16px;';

    const contentDiv = document.createElement('div');
    contentDiv.innerHTML = popupContent;

    modal.appendChild(closeBtn);
    modal.appendChild(contentDiv);
    modal.appendChild(confirmBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const closeModal = () => {
        if(document.body.contains(overlay)) {
            document.body.removeChild(overlay);
        }
    };
    closeBtn.onclick = closeModal;
    confirmBtn.onclick = closeModal;
    overlay.onclick = (e) => {
      if (e.target === overlay) closeModal();
    };
  }

  // 対象イベント：詳細、追加、編集画面
  const events = [
    'app.record.detail.show',
    'app.record.create.show',
    'app.record.edit.show'
  ];

  kintone.events.on(events, function(event) {
    // スペースフィールドを取得（IDは'button'）
    const spaceElement = kintone.app.record.getSpaceElement('button');
    
    // スペースがない、または既にボタンがある場合はスキップ
    if (!spaceElement || document.getElementById('btn-rule-check')) return event;

    const btn = document.createElement('button');
    btn.id = 'btn-rule-check';
    btn.innerText = '対応フロー・ルール確認';
    
    // ボタンのデザイン
    btn.style.height = '48px';
    btn.style.padding = '0 16px';
    btn.style.border = '1px solid #e3e7e8';
    btn.style.backgroundColor = '#f7f9fa';
    btn.style.color = '#3498db';
    btn.style.fontWeight = 'bold';
    btn.style.cursor = 'pointer';
    btn.style.borderRadius = '4px';
    btn.style.outline = 'none';
    btn.style.marginLeft = '16px'; // 入力フォームとの余白調整

    btn.onmouseover = function() { this.style.backgroundColor = '#e2f2fe'; };
    btn.onmouseout = function() { this.style.backgroundColor = '#f7f9fa'; };

    btn.onclick = function(e) {
        e.preventDefault(); // 作成・編集画面でのサブミット防止
        showModal();
    };

    spaceElement.appendChild(btn);
    return event;
  });
})();