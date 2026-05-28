(function() {
    'use strict';

    // スタイルの追加
    kintone.events.on('app.record.index.show', function(event) {
        const style = document.createElement('style');
        style.innerHTML = `
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-datetime-gaia.value-8404516 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-user_select-gaia.value-8404523 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-single_select-gaia.value-8404524 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-single_line_text-gaia.value-8404525 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia recordlist-single_line_text-gaia value-8404416 {
                width: 25% !important;
            }        
            .subtable-row-content-gaia .recordlist-cell-gaia recordlist-single_select-gaia value-8404417 {
                width: 25% !important;
            }    
            .subtable-row-content-gaia .recordlist-cell-gaia recordlist-single_select-gaia value-8404418 {
                width: 25% !important;
            }    
            .subtable-row-content-gaia .recordlist-cell-gaia recordlist-decimal-gaia value-8404419 {
                width: 25% !important;
            }        
        `;
        document.head.appendChild(style);
    });
})();


(function() {
    'use strict';

    // スタイルの追加
    kintone.events.on('app.record.index.show', function(event) {
        const style = document.createElement('style');
        style.innerHTML = `
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-single_line_text-gaia.value-8404416 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-single_select-gaia.value-8404417 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-single_select-gaia.value-8404418 {
                width: 25% !important;
            }
            .subtable-row-content-gaia .recordlist-cell-gaia.recordlist-decimal-gaia.value-8404419 {
                width: 25% !important;
            }
        `;
        document.head.appendChild(style);
    });
})();