(function() {
    'use strict';

    // フィールドコード設定
    const TAG_FIELD_CODE = '統合タグ';
    const activeStatusFieldCode = 'ACT';
    const currentStatusFieldCode = '現状ステータス';

    // レコード詳細画面の表示イベント
    kintone.events.on('app.record.detail.show', function(event) {
        const record = event.record;
        const headerSpace = kintone.app.record.getHeaderMenuSpaceElement();
        
        if (!headerSpace) return event;

        // ヘッダー全体のコンテナ
        const headerContainer = document.createElement('div');
        headerContainer.style.cssText = 'display: flex; align-items: center; gap: 40px; padding: 15px 0;';

        // ========== ステータス表示エリア ==========
        const statusContainer = document.createElement('div');
        statusContainer.style.cssText = 'display: flex; align-items: center; gap: 30px;';

        // ACTステータス（シンプルな文字表示）
        const currentACT = record[activeStatusFieldCode].value;
        const actStatusText = document.createElement('div');
        actStatusText.style.cssText = `
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 20px;
            font-weight: 600;
            color: ${currentACT === 'ON' ? '#667eea' : '#999'};
        `;
        actStatusText.innerHTML = `
            <span style="color: #666; font-weight: 500;">ACT:</span>
            <span style="font-size: 22px;">${currentACT}</span>
        `;

        // 現状ステータス（モダンなバッジ）
        const currentStatusValue = record[currentStatusFieldCode] ? record[currentStatusFieldCode].value : '';
        const statusBadge = document.createElement('div');
        
        if (currentStatusValue === '成約') {
            statusBadge.style.cssText = `
                display: inline-flex;
                align-items: center;
                gap: 10px;
                padding: 10px 24px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-radius: 28px;
                font-size: 18px;
                font-weight: 600;
                letter-spacing: 0.5px;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
            `;
            statusBadge.innerHTML = `<span style="font-size: 20px;">✨</span> ${currentStatusValue}`;
        } else if (currentStatusValue) {
            const statusStyle = getModernStatusStyle(currentStatusValue);
            statusBadge.style.cssText = `
                display: inline-flex;
                align-items: center;
                padding: 8px 20px;
                background: ${statusStyle.bg};
                color: ${statusStyle.color};
                border-radius: 24px;
                font-size: 16px;
                font-weight: 500;
                letter-spacing: 0.3px;
                border: 1px solid ${statusStyle.border};
            `;
            statusBadge.textContent = currentStatusValue;
        }

        statusContainer.appendChild(actStatusText);
        if (currentStatusValue) {
            statusContainer.appendChild(statusBadge);
        }

        // ========== タグ表示・管理（モダンスタイル） ==========
        const tagWrapper = document.createElement('div');
        tagWrapper.style.cssText = 'flex: 1; display: flex; align-items: center; gap: 20px;';

        // タグ表示エリア
        const tagDisplay = document.createElement('div');
        tagDisplay.id = 'header-tag-display';
        tagDisplay.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px; align-items: center;';

        // アクションボタン群（モダンなフラットデザイン）
        const quickActions = document.createElement('div');
        quickActions.style.cssText = 'display: flex; gap: 10px; align-items: center;';

        // 重複ボタン
        const duplicateBtn = document.createElement('button');
        duplicateBtn.innerHTML = '+ 重複';
        duplicateBtn.style.cssText = `
            padding: 8px 16px;
            background: #fff;
            color: #e74c3c;
            border: 1.5px solid #e74c3c;
            border-radius: 20px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            transition: all 0.2s;
        `;
        duplicateBtn.onmouseover = () => {
            duplicateBtn.style.background = '#e74c3c';
            duplicateBtn.style.color = '#fff';
            duplicateBtn.style.transform = 'translateY(-1px)';
        };
        duplicateBtn.onmouseout = () => {
            duplicateBtn.style.background = '#fff';
            duplicateBtn.style.color = '#e74c3c';
            duplicateBtn.style.transform = 'translateY(0)';
        };
        duplicateBtn.onclick = () => addTag('重複');

        // カスタムタグ追加ボタン
        const addTagBtn = document.createElement('button');
        addTagBtn.innerHTML = '+ タグ追加';
        addTagBtn.style.cssText = `
            padding: 8px 16px;
            background: #fff;
            color: #667eea;
            border: 1.5px solid #667eea;
            border-radius: 20px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            transition: all 0.2s;
        `;
        addTagBtn.onmouseover = () => {
            addTagBtn.style.background = '#667eea';
            addTagBtn.style.color = '#fff';
            addTagBtn.style.transform = 'translateY(-1px)';
        };
        addTagBtn.onmouseout = () => {
            addTagBtn.style.background = '#fff';
            addTagBtn.style.color = '#667eea';
            addTagBtn.style.transform = 'translateY(0)';
        };

        // タグ入力ポップアップ（モダン）
        const inputPopup = document.createElement('div');
        inputPopup.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            margin-top: 8px;
            padding: 12px;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            display: none;
            z-index: 1000;
        `;

        const tagInput = document.createElement('input');
        tagInput.type = 'text';
        tagInput.placeholder = 'タグ名を入力';
        tagInput.style.cssText = `
            padding: 8px 12px;
            border: 1.5px solid #e0e0e0;
            border-radius: 8px;
            margin-right: 8px;
            width: 150px;
            font-size: 14px;
            outline: none;
            transition: border-color 0.2s;
        `;
        tagInput.onfocus = () => tagInput.style.borderColor = '#667eea';
        tagInput.onblur = () => tagInput.style.borderColor = '#e0e0e0';

        const submitBtn = document.createElement('button');
        submitBtn.textContent = '追加';
        submitBtn.style.cssText = `
            padding: 8px 16px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            transition: transform 0.2s, box-shadow 0.2s;
        `;
        submitBtn.onmouseover = () => {
            submitBtn.style.transform = 'translateY(-1px)';
            submitBtn.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
        };
        submitBtn.onmouseout = () => {
            submitBtn.style.transform = 'translateY(0)';
            submitBtn.style.boxShadow = 'none';
        };

        inputPopup.appendChild(tagInput);
        inputPopup.appendChild(submitBtn);

        // ポップアップの表示/非表示
        addTagBtn.onclick = (e) => {
            e.stopPropagation();
            inputPopup.style.display = inputPopup.style.display === 'none' ? 'block' : 'none';
            if (inputPopup.style.display === 'block') {
                tagInput.focus();
            }
        };

        // タグ追加処理
        const addCustomTag = () => {
            const newTag = tagInput.value.trim();
            if (newTag) {
                addTag(newTag);
                tagInput.value = '';
                inputPopup.style.display = 'none';
            }
        };

        submitBtn.onclick = addCustomTag;
        tagInput.onkeypress = (e) => {
            if (e.key === 'Enter') addCustomTag();
        };

        // ポップアップの外側クリックで閉じる
        document.addEventListener('click', (e) => {
            if (!addTagBtn.contains(e.target) && !inputPopup.contains(e.target)) {
                inputPopup.style.display = 'none';
            }
        });

        // 相対位置のコンテナ
        const actionContainer = document.createElement('div');
        actionContainer.style.position = 'relative';
        actionContainer.appendChild(addTagBtn);
        actionContainer.appendChild(inputPopup);

        quickActions.appendChild(duplicateBtn);
        quickActions.appendChild(actionContainer);

        tagWrapper.appendChild(tagDisplay);
        tagWrapper.appendChild(quickActions);

        // 全体を組み立て
        headerContainer.appendChild(statusContainer);
        headerContainer.appendChild(tagWrapper);
        headerSpace.appendChild(headerContainer);

        // 既存のタグを表示
        const currentTags = record[TAG_FIELD_CODE] ? record[TAG_FIELD_CODE].value : '';
        displayHeaderTags(currentTags);

        return event;
    });

    // モダンなステータススタイル
    function getModernStatusStyle(status) {
        const styles = {
            '割当': { bg: '#f5f5f5', color: '#666', border: '#ddd' },
            '接触(LINE、SMS)': { bg: '#e3f2fd', color: '#1976d2', border: '#90caf9' },
            '通電': { bg: '#e8f5e9', color: '#388e3c', border: '#81c784' },
            '面談': { bg: '#fff3e0', color: '#f57c00', border: '#ffb74d' },
            '仮提案': { bg: '#fce4ec', color: '#c2185b', border: '#f48fb1' },
            '本提案': { bg: '#f3e5f5', color: '#7b1fa2', border: '#ba68c8' },
            '設定': { bg: '#fff8e1', color: '#f9a825', border: '#ffd54f' },
            '面接': { bg: '#e0f2f1', color: '#00695c', border: '#4db6ac' },
            '合格': { bg: '#e8f5e9', color: '#2e7d32', border: '#66bb6a' },
            '不合格・辞退': { bg: '#ffebee', color: '#c62828', border: '#ef5350' },
            'フェードアウト(7日間未接触)': { bg: '#eceff1', color: '#455a64', border: '#90a4ae' },
            '着拒': { bg: '#fbe9e7', color: '#d84315', border: '#ff8a65' }
        };
        
        return styles[status] || { bg: '#f5f5f5', color: '#666', border: '#ddd' };
    }

    // ヘッダーにタグを表示（モダンスタイル）
    function displayHeaderTags(tagString) {
        const tagDisplay = document.getElementById('header-tag-display');
        if (!tagDisplay) return;
        
        tagDisplay.innerHTML = '';
        
        if (!tagString) {
            const noTag = document.createElement('span');
            noTag.textContent = 'タグなし';
            noTag.style.cssText = 'color: #999; font-size: 14px;';
            tagDisplay.appendChild(noTag);
            return;
        }
        
        const tags = tagString.split(',').map(tag => tag.trim()).filter(tag => tag);
        tags.forEach(tag => {
            const tagElement = createHeaderTagElement(tag);
            tagDisplay.appendChild(tagElement);
        });
    }

    // ヘッダー用のタグ要素作成（モダンスタイル）
    function createHeaderTagElement(tagText) {
        const tagSpan = document.createElement('span');
        const isImportant = tagText === '重複';
        
        tagSpan.style.cssText = `
            display: inline-flex;
            align-items: center;
            padding: 5px 14px;
            background: ${isImportant ? '#ffebee' : '#f5f5f5'};
            color: ${isImportant ? '#c62828' : '#555'};
            border: 1px solid ${isImportant ? '#ffcdd2' : '#e0e0e0'};
            border-radius: 18px;
            font-size: 13px;
            font-weight: 500;
            gap: 6px;
            transition: all 0.2s;
        `;
        
        const tagTextSpan = document.createElement('span');
        tagTextSpan.textContent = tagText;
        
        const deleteBtn = document.createElement('span');
        deleteBtn.textContent = '×';
        deleteBtn.style.cssText = `
            cursor: pointer;
            opacity: 0.5;
            font-size: 15px;
            transition: opacity 0.2s;
        `;
        deleteBtn.onmouseover = () => {
            deleteBtn.style.opacity = '1';
            tagSpan.style.background = isImportant ? '#ffcdd2' : '#e0e0e0';
        };
        deleteBtn.onmouseout = () => {
            deleteBtn.style.opacity = '0.5';
            tagSpan.style.background = isImportant ? '#ffebee' : '#f5f5f5';
        };
        deleteBtn.onclick = () => {
            if (confirm(`「${tagText}」を削除しますか？`)) {
                removeTag(tagText);
            }
        };
        
        tagSpan.appendChild(tagTextSpan);
        tagSpan.appendChild(deleteBtn);
        
        return tagSpan;
    }

    // タグ追加
    function addTag(newTag) {
        const recordId = kintone.app.record.getId();
        
        kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
            app: kintone.app.getId(),
            id: recordId
        }).then(resp => {
            const currentTags = resp.record[TAG_FIELD_CODE]?.value || '';
            const tagArray = currentTags ? currentTags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
            
            if (!tagArray.includes(newTag)) {
                tagArray.push(newTag);
                return updateTagField(recordId, tagArray.join(', '));
            } else {
                alert(`「${newTag}」は既に追加されています`);
            }
        }).catch(error => {
            console.error('タグ追加エラー:', error);
            alert('タグの追加に失敗しました。');
        });
    }

    // タグ削除
    function removeTag(tagToRemove) {
        const recordId = kintone.app.record.getId();
        
        kintone.api(kintone.api.url('/k/v1/record', true), 'GET', {
            app: kintone.app.getId(),
            id: recordId
        }).then(resp => {
            const currentTags = resp.record[TAG_FIELD_CODE]?.value || '';
            let tagArray = currentTags ? currentTags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
            tagArray = tagArray.filter(tag => tag !== tagToRemove);
            return updateTagField(recordId, tagArray.join(', '));
        }).catch(error => {
            console.error('タグ削除エラー:', error);
            alert('タグの削除に失敗しました。');
        });
    }

    // タグフィールド更新
    function updateTagField(recordId, newTagString) {
        return kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', {
            app: kintone.app.getId(),
            id: recordId,
            record: { [TAG_FIELD_CODE]: { value: newTagString } }
        }).then(() => {
            displayHeaderTags(newTagString);
        }).catch(error => {
            console.error('更新エラー:', error);
            alert('タグの更新に失敗しました。');
        });
    }
})();
