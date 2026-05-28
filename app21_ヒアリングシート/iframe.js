(() => {
　'use strict';
　kintone.events.on(['app.record.create.show','app.record.edit.show','app.record.detail.show'], (event) => {
　　let iframeText = '<iframe src="https://api-sdk.navitime.co.jp/api/specs/examples/sample/node_around_search/node_around_search.html" width="1500" height="700"></iframe>';
　　const iframeSpace = kintone.app.record.getSpaceElement('iframeSpace');
　　iframeSpace.insertAdjacentHTML( 'beforeend', iframeText);
　});
})();