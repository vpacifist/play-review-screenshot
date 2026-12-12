const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let listener,active=7,captures=0,fail=false;
const handlers=new Set();
let duringCapture=()=>{};
function activate(tabId,windowId=1){
 if(windowId===1)active=tabId;
 for(const fn of handlers)fn({tabId,windowId});
}
const chrome={runtime:{onMessage:{addListener(fn){listener=fn;}}},tabs:{
 onActivated:{addListener:fn=>handlers.add(fn),removeListener:fn=>handlers.delete(fn)},
 async query(){return [{id:active}];},
 async captureVisibleTab(){captures++;duringCapture();if(fail)throw Error('Capture denied');return 'data:image/png;base64,test';}
}};
vm.runInNewContext(fs.readFileSync('background.js','utf8'),{chrome});
const sender={url:'https://play.google.com/console/reviews',tab:{id:7,windowId:1}};
const call=(s=sender)=>new Promise(resolve=>listener({type:'capture'},s,resolve));
(async()=>{
 assert.ok((await call()).data);
 assert.ok((await call({...sender,url:'https://example.com'})).error);assert.equal(captures,1);
 active=8;assert.ok((await call()).error);assert.equal(captures,1);
 active=7;fail=true;assert.equal((await call()).error,'Capture denied');
 fail=false;assert.ok((await call()).data);
 assert.equal(handlers.size,0);
 duringCapture=()=>{activate(8);activate(7);};
 const interrupted=await call();
 assert.equal(interrupted.data,undefined);
 assert.match(interrupted.error,/Вкладка/);
 assert.equal(handlers.size,0);
 duringCapture=()=>activate(8,2);
 assert.ok((await call()).data);
 assert.equal(handlers.size,0);
 assert.equal(listener({type:'other'},sender,()=>{}),undefined);
 console.log('PASS: capture authorization, inactive tab rejection, failure recovery, switch away and back, unrelated window');
})().catch(e=>{console.error(e);process.exit(1);});
