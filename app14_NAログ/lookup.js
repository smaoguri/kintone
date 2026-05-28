(function(){
'use strict';
kintone.events.on('app.record.create.show', (event)=>{
  event.record['ID'].lookup = true; //ルックアップ名を環境に合わせて変更
  return event;
});
})();