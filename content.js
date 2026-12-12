(() => {
  'use strict';
  if(document.getElementById('prs-local-tool'))return;
  const host=document.createElement('div');host.id='prs-local-tool';document.documentElement.append(host);
  const ui=host.attachShadow({mode:'closed'});
  ui.innerHTML=`<style>:host{all:initial}.bar{display:flex;gap:5px;font:13px Arial}button{font:inherit;border:1px solid #c4c7c5;border-radius:18px;background:#e8f0fe;color:#174ea6;padding:9px 12px;cursor:pointer}.message{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);max-width:650px;background:#202124;color:white;padding:12px 18px;border-radius:8px;z-index:2147483647;font:14px Arial;white-space:pre-wrap}.outline{position:fixed;pointer-events:none;border:2px solid #1a73e8;box-sizing:border-box;z-index:2147483646;background:#1a73e810}</style><div class="bar"><button id="shot">Скриншот отзыва</button><button id="diag" title="Диагностика">?</button></div>`;
  const shot=ui.querySelector('#shot');
  let selecting=false,busy=false,notice,highlight,lastError='',lastReport=null;
  // Both wrappers occur in the verified DOM. A detail page need not have a
  // reviews-list ancestor. Normalize nested containers to one review root.
  function reviewRoot(element){
    if(!(element instanceof Element))return null;
    const root=element.closest('review')||element.closest('.review-container');
    return root?.querySelector('review-header')&&root.querySelector('.review-content')?root:null;
  }
  function reviews(){
    return [...new Set([...document.querySelectorAll('review, .review-container')].map(reviewRoot).filter(Boolean))];
  }
  function say(text,timeout=7000){notice?.remove();const n=document.createElement('div');n.className='message';n.textContent=text;ui.append(n);notice=n;if(timeout)setTimeout(()=>n.remove(),timeout);}
  let page,layout='';
  function place(){
    if(busy)return;
    // Pagination replaces cards, but usually keeps the page and header.
    if(!page?.isConnected)page=document.querySelector('user-feedback-reviews-page');
    const visible=!!page||!!document.querySelector('review .review-content, .review-container .review-content');
    const row=document.querySelector('header.material-header .main-row'),spacer=row?.querySelector('.material-spacer');
    if(spacer){
      if(host.parentElement!==row)row.insertBefore(host,spacer);
    }else if(host.parentElement!==document.documentElement)document.documentElement.append(host);
    const next=spacer?'inline':'fixed';
    if(layout!==next){
      layout=next;
      host.style.cssText=spacer?'flex:0 0 auto;margin-left:24px;z-index:1000':'position:fixed;left:260px;top:12px;z-index:2147483647';
    }
    const display=visible?'block':'none';
    if(host.style.display!==display)host.style.display=display;
  }
  function stop(){selecting=false;highlight?.remove();highlight=null;shot.textContent='Скриншот отзыва';}
  function fields(review){
    const author=review.querySelector('review-header .author-display-name')?.closest('li');
    const date=review.querySelector('review-header .last-update-time');
    const stars=review.querySelector('.review-content > star-rating > div');
    const translation=review.querySelector('.review-content > .review-translation-container');
    const text=translation?translation.querySelector('.original-language-review-container > p.pc-emphasized'):review.querySelector('.review-content > p.review-text');
    if(!text?.textContent.trim())throw Error('Не найден оригинал отзыва. Откройте «Показать оригинал» и повторите.');
    if(!author||!date||!stars)throw Error('Не найдены имя, дата или звёзды. Нужна новая диагностика DOM.');
    return {author,date,stars,text};
  }
  const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  async function capture(review){
    if(busy)return;
    stop();notice?.remove();busy=true;shot.disabled=true;
    const changes=new Map();let placeholder,overlay,originalParent,nextSibling;
    const url=location.href;
    const scrolls=[...document.querySelectorAll('*')].filter(e=>e.scrollTop||e.scrollLeft).map(e=>[e,e.scrollLeft,e.scrollTop]);
    const windowScroll=[scrollX,scrollY];
    const set=(e,p,v)=>{if(!changes.has(e))changes.set(e,e.getAttribute('style'));e.style.setProperty(p,v,'important');};
    let switched=document.hidden;
    const onVisibility=()=>{if(document.hidden)switched=true;};
    const checkTab=()=>{
      if(switched||document.hidden)throw Error('Вкладка изменилась во время захвата. Повторите выбор.');
    };
    document.addEventListener('visibilitychange',onVisibility);
    try{
      checkTab();
      const f=fields(review),keep=Object.values(f),paths=new Set();
      // Inherited console styles can depend on ancestors outside <review>.
      // Read them before moving the original node into the capture layer.
      const appearance=keep.flatMap(e=>[e,...e.querySelectorAll('*')]).map(e=>{
        const c=getComputedStyle(e);
        return [e,{color:c.color,direction:c.direction,'font-family':c.fontFamily,'font-size':c.fontSize,'font-weight':c.fontWeight,'font-style':c.fontStyle,'line-height':c.lineHeight,'letter-spacing':c.letterSpacing}];
      });
      for(const leaf of keep)for(let e=leaf;e&&e!==review;e=e.parentElement)paths.add(e);
      const oldWidth=review.getBoundingClientRect().width,computed=getComputedStyle(review),font=computed.font,color=computed.color;
      originalParent=review.parentNode;nextSibling=review.nextSibling;
      placeholder=document.createElement('div');placeholder.style.height=review.getBoundingClientRect().height+'px';originalParent.insertBefore(placeholder,review);
      overlay=document.createElement('div');overlay.style.cssText='position:fixed!important;inset:0!important;background:white!important;z-index:2147483646!important;display:flex!important;align-items:flex-start!important;justify-content:center!important;padding:24px!important;box-sizing:border-box!important;overflow:hidden!important;';
      document.body.append(overlay);overlay.append(review);
      function prune(parent){for(const child of parent.children){
        if(keep.includes(child))continue;
        if(paths.has(child)){
          for(const [p,v] of Object.entries({display:'block',height:'auto','min-height':'0','max-height':'none',overflow:'visible',position:'static',transform:'none',margin:'0',padding:'0',border:'0',visibility:'visible',opacity:'1',clip:'auto','clip-path':'none','content-visibility':'visible',transition:'none',animation:'none'}))set(child,p,v);
          prune(child);
        }else set(child,'display','none');
      }}
      prune(review);
      for(const [e,styles] of appearance)for(const [p,v] of Object.entries(styles))if(v)set(e,p,v);
      // Collapsed expandable-area descendants may keep visibility/opacity rules
      // even when their ancestors' height has been restored.
      for(const e of [review,...keep.flatMap(e=>[e,...e.querySelectorAll('*')])]){
        for(const [p,v] of Object.entries({visibility:'visible',opacity:'1','content-visibility':'visible',clip:'auto','clip-path':'none',transition:'none',animation:'none'}))set(e,p,v);
      }
      for(const [p,v] of Object.entries({display:'block',position:'relative',width:Math.min(760,oldWidth,innerWidth-48)+'px','box-sizing':'border-box',height:'auto','min-height':'0','max-height':'none',margin:'0',padding:'24px',background:'white',border:'0','box-shadow':'none',font,color}))set(review,p,v);
      const list=f.author.parentElement;set(list,'display','flex');set(list,'align-items','baseline');set(list,'flex-wrap','wrap');set(list,'gap','0');
      for(const leaf of [f.author,f.date]){set(leaf,'display','list-item');set(leaf,'list-style','none');}
      set(f.date,'margin-left','12px');set(f.stars,'margin-top','16px');set(f.stars,'margin-bottom','12px');
      for(const [p,v] of Object.entries({display:'block',margin:'0','white-space':'pre-wrap',height:'auto','max-height':'none',overflow:'visible'}))set(f.text,p,v);
      host.style.visibility='hidden';await document.fonts.ready;await frame();
      const rect=review.getBoundingClientRect();
      if(rect.bottom>innerHeight-8||rect.height<40||rect.width<80)throw Error('Отзыв не помещается на экране. Уменьшите масштаб Chrome и повторите.');
      const range=document.createRange();range.selectNodeContents(f.text);
      const textRects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);
      if(!textRects.length||textRects.some(r=>r.top<rect.top-1||r.bottom>rect.bottom+1||r.left<rect.left-1||r.right>rect.right+1))throw Error('Оригинальный текст скрыт или обрезан. Снимок отменён; откройте оригинал и повторите.');
      const originalText=f.text.textContent;
      checkTab();
      const response=await chrome.runtime.sendMessage({type:'capture'});
      checkTab();
      if(response?.error)throw Error(response.error);
      if(location.href!==url||!review.isConnected||f.text.textContent!==originalText)throw Error('Страница изменилась во время захвата. Повторите выбор.');
      const after=review.getBoundingClientRect();
      if(['x','y','width','height'].some(k=>Math.abs(after[k]-rect[k])>1))throw Error('Размер отзыва изменился во время захвата. Повторите.');
      const bitmap=await createImageBitmap(await(await fetch(response.data)).blob());
      try{
        const sx=bitmap.width/innerWidth,sy=bitmap.height/innerHeight,canvas=document.createElement('canvas');canvas.width=Math.round(rect.width*sx);canvas.height=Math.round(rect.height*sy);
        // Exactly one crop of the cleaned DOM card; no fragment stitching.
        canvas.getContext('2d').drawImage(bitmap,rect.x*sx,rect.y*sy,rect.width*sx,rect.height*sy,0,0,canvas.width,canvas.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Не удалось создать PNG');
        checkTab();
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);lastReport={width:canvas.width,height:canvas.height,original:true};
      }finally{bitmap.close();}
      shot.textContent='Скопировано';say('Скопировано — PNG отзыва в буфере.');setTimeout(()=>{if(!selecting)shot.textContent='Скриншот отзыва';},2500);
    }catch(e){lastError=e.message;say('Не скопировано: '+e.message,12000);}
    finally{
      document.removeEventListener('visibilitychange',onVisibility);
      // Restore exact inline styles and original DOM position on every exit.
      for(const [e,style] of changes){if(style===null)e.removeAttribute('style');else e.setAttribute('style',style);}
      if(placeholder?.parentNode)placeholder.replaceWith(review);
      else if(originalParent?.isConnected)originalParent.insertBefore(review,nextSibling?.parentNode===originalParent?nextSibling:null);
      overlay?.remove();for(const [e,x,y] of scrolls){e.scrollLeft=x;e.scrollTop=y;}window.scrollTo(...windowScroll);
      host.style.visibility='';busy=false;shot.disabled=false;place();
    }
  }
  shot.onclick=()=>{
    if(busy)return;
    if(selecting){stop();notice?.remove();return;}
    const available=reviews();
    if(available.length===1){void capture(available[0]);return;}
    if(!available.length){say('Отзыв ещё не загружен или структура страницы изменилась. Дождитесь загрузки и повторите.');return;}
    selecting=true;shot.textContent='Отмена выбора';say('Наведите на нужный отзыв и нажмите на него. Esc — отмена.',0);
  };
  document.addEventListener('pointermove',event=>{
    if(!selecting)return;const review=reviewRoot(event.target);
    if(!review){highlight?.remove();highlight=null;return;}
    if(!highlight){highlight=document.createElement('div');highlight.className='outline';ui.append(highlight);}
    const r=review.getBoundingClientRect();Object.assign(highlight.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});
  },true);
  document.addEventListener('click',event=>{
    if(!selecting||event.composedPath().includes(host))return;
    event.preventDefault();event.stopImmediatePropagation();
    const review=reviewRoot(event.target);if(review)void capture(review);
  },true);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&selecting){stop();notice?.remove();}},true);
  document.addEventListener('scroll',()=>{highlight?.remove();highlight=null;},true);
  ui.querySelector('#diag').onclick=()=>{const report={version:chrome.runtime.getManifest().version,reviews:reviews().length,viewport:[innerWidth,innerHeight],lastError,lastReport};say(JSON.stringify(report,null,2),20000);console.info('[Play Review Screenshot]',report);};
  let url=location.href;setInterval(()=>{if(url!==location.href){url=location.href;stop();notice?.remove();}place();},1000);place();
})();
