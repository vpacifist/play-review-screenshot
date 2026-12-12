const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let listener,active=7,captures=0,fail=false;
const chrome={runtime:{onMessage:{addListener(fn){listener=fn;}}},tabs:{
 async query(){return [{id:active}];},
 async captureVisibleTab(){captures++;if(fail)throw Error('Capture denied');return 'data:image/png;base64,test';}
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
 assert.equal(listener({type:'other'},sender,()=>{}),undefined);
 console.log('PASS: capture authorization, inactive tab rejection, failure recovery');
})().catch(e=>{console.error(e);process.exit(1);});
