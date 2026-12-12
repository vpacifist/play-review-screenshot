const {JSDOM}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'fixtures/reviews.json'),'utf8'));
async function test(failure,hiddenText=false,mode='list'){
 const dom=new JSDOM('<!doctype html><body></body>',{url:'https://play.google.com/console/reviews',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document;
 w.console.info=()=>{};
 function build(n){const e=d.createElement(n.tag);e.setAttribute('class',(n.classes||[]).join(' '));e.append(n.marker||(n.textKind==='cyrillic'?'Русский оригинал':n.textKind?'sample':''));for(const c of n.children||[])if(!['script','style'].includes(c.tag))e.append(build(c));return e;}
 for(const c of source.tree.children)d.body.append(build(c));
 let shadow,copies=0,draws=0,tick;
 w.setInterval=fn=>{tick=fn;return 1;};
 const attach=w.Element.prototype.attachShadow;w.Element.prototype.attachShadow=function(o){shadow=attach.call(this,o);return shadow;};
 w.scrollTo=()=>{};d.fonts={ready:Promise.resolve()};
 w.Range.prototype.getClientRects=()=>hiddenText?[]:[{top:170,bottom:200,left:48,right:600,width:552,height:30}];
 w.Element.prototype.getBoundingClientRect=function(){return {x:24,y:24,width:700,height:230,bottom:254};};
 w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){draws++;}});
 w.HTMLCanvasElement.prototype.toBlob=function(cb){cb(new w.Blob(['png'],{type:'image/png'}));};
 w.fetch=async()=>({blob:async()=>new w.Blob()});w.createImageBitmap=async()=>({width:1024,height:768,close(){}});
 w.ClipboardItem=class{};w.navigator.clipboard={async write(){copies++;}};
 let review=d.querySelector('reviews-list review');
 if(mode!=='list'){
   // Reuse the verified review subtree without inventing detail-page fields.
   // Remove every list/page wrapper to reproduce the original selector failure.
   d.body.append(review);
   d.querySelector('user-feedback-reviews-page').remove();
   if(mode==='container'){
     const container=review.querySelector('.review-container');
     review.replaceWith(container);review=container;
   }
   if(mode==='lazy')review.remove();
 }
 let parent=review.parentNode,next=review.nextSibling;
 const original=review.querySelector('.original-language-review-container');
 original.style.visibility='hidden';original.style.opacity='0';
 original.querySelector('text-with-highlights').style.visibility='hidden';
 const styles=[review,...review.querySelectorAll('*')].map(e=>[e,e.getAttribute('style')]);
 w.chrome={runtime:{async sendMessage(){
   assert.notEqual(review.parentNode,parent);
   assert.equal(review.querySelector('review-reply').style.display,'none');
   assert.equal(review.querySelector('.review-content > p.review-text').style.display,'none');
   assert.equal(review.querySelector('.second-description-row').style.display,'none');
   assert.notEqual(review.querySelector('.original-language-review-container').style.display,'none');
   assert.equal(original.style.visibility,'visible');assert.equal(original.style.opacity,'1');
   assert.equal(original.querySelector('text-with-highlights').style.visibility,'visible');
   if(failure)return {error:'test failure'};
   return {data:'data:image/png;base64,AA=='};
 }}};
 w.eval(fs.readFileSync('content.js','utf8'));
 const host=d.getElementById('prs-local-tool');
 if(mode==='lazy'){
   assert.equal(host.style.display,'none');
   w.history.pushState({},'', '/console/review/detail');
   d.body.append(review);parent=review.parentNode;next=review.nextSibling;tick();
 }
 assert.equal(host.style.display,'block');
 shadow.querySelector('#diag').click();
 assert.match(shadow.querySelector('.message').textContent,new RegExp('"reviews": '+(mode==='list'?2:1)));
 shadow.querySelector('#shot').click();
 if(mode==='list')review.querySelector('.author-display-name').click();
 await new Promise(r=>setTimeout(r,500));
 assert.equal(review.parentNode,parent);assert.equal(review.nextSibling,next);
 for(const [e,s]of styles)assert.equal(e.getAttribute('style'),s);
 assert.equal(copies,failure||hiddenText?0:1);assert.equal(draws,failure||hiddenText?0:1);
 if(hiddenText)assert.match(shadow.textContent,/скрыт или обрезан/);
 if(failure)assert.match(shadow.textContent,/test failure/);
 if(!failure&&!hiddenText)assert.match(shadow.querySelector('#shot').textContent,/Скопировано/);
 dom.window.close();
}
(async()=>{
 await test(false);await test(true);await test(false,true);
 await test(false,false,'detail');await test(false,false,'container');
 await test(true,false,'detail');await test(false,false,'lazy');
 console.log('PASS: list selection; standalone review and container without list/page ancestors; single-review direct capture; delayed SPA load; no duplicate cards; visibility, clipping guard and restoration on success/errors');
})().catch(e=>{console.error(e);process.exit(1);});
