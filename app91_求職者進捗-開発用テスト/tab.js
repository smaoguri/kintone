/* -----------------------------------------------------------------------------
 * tab.js 
 *
 * Code copyright (c) 2023 smile-up
 *
 * Code released under the MIT license
 * http://opensource.org/licenses/mit-license.php
 * -------------------------------------------------------------------------- */
(() => {
	const url = "https://smile-up.jp/kintone/tab/tab.mod.js";
	let mod = null;
	(async () => {
		mod = await import(url);
	})();
	kintone.events.on([
		'mobile.app.record.detail.show',
		'mobile.app.record.create.show',
		'mobile.app.record.edit.show'
	], async event => {
		if (mod === null) {
			mod = await import(url);
		}
		new mod.Tab(event.type);
		return event;
	});
})();
