(() => {
  const page = document.querySelector('#page');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const colors = ['#CE5A43','#F09367','#D9B552','#F0A599','#889063','#6A1F3A'];
  const ratios = ['4/5','1/1','3/4','5/4','2/3','4/5','1/1','3/2','3/4','4/5'];
  let data;
  const ph = (label, i=0, ratio='5/7', extra='') => `<div class="ph ${i%6===5?'dark':''} ${extra}" style="--c:${colors[i%6]};--r:${ratio};aspect-ratio:${ratio}"><span>${esc(label)}</span></div>`;
  const embed = url => {
    const v = String(url||'').match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (v) return `https://player.vimeo.com/video/${v[1]}`;
    const y = String(url||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/))([\w-]{11})/);
    return y ? `https://www.youtube.com/embed/${y[1]}` : '';
  };
  const credits = items => items?.length ? `<p class="credits">${items.map(x=>`<span>${esc(x)}</span>`).join(', ')}</p>` : '';
  const mediaImage = (photo, { thumbnail=false, fallbackAlt='' } = {}) => {
    const src = thumbnail ? (photo.thumb || photo.src) : photo.src;
    const width = thumbnail && photo.thumbWidth ? photo.thumbWidth : photo.width;
    const height = thumbnail && photo.thumbHeight ? photo.thumbHeight : photo.height;
    const dimensions = Number(width) > 0 && Number(height) > 0
      ? ` width="${esc(width)}" height="${esc(height)}" style="aspect-ratio:auto ${esc(width)}/${esc(height)}"`
      : '';
    return `<img class="media" src="${esc(src)}" alt="${esc(photo.alt || fallbackAlt)}"${dimensions} loading="lazy" decoding="async">`;
  };
  function makeSide(label, items) {
    const selected=items[0];
    return `<aside class="side" id="side"><button class="toggle" id="side-toggle" aria-expanded="false"><span>${esc(selected.title)}</span><span class="toggle-mark" aria-hidden="true">+</span></button><h2>${esc(label)}</h2><ul class="list">${items.map((item,i)=>`<li style="animation-delay:${120+i*90}ms"><button type="button" data-id="${esc(item.id)}" ${i===0?'aria-current="true"':''}><span class="nn">${String(i+1).padStart(2,'0')}</span><span>${esc(item.title)}</span></button></li>`).join('')}</ul></aside>`;
  }
  function wireSide(items, render) {
    const side=document.querySelector('#side'),toggle=document.querySelector('#side-toggle');
    toggle.addEventListener('click',()=>{const open=side.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.querySelector('.toggle-mark').textContent=open?'−':'+'});
    side.querySelectorAll('.list button').forEach(button=>button.addEventListener('click',()=>{side.querySelectorAll('.list button').forEach(row=>row.removeAttribute('aria-current'));button.setAttribute('aria-current','true');const item=items.find(x=>x.id===button.dataset.id);toggle.querySelector('span').textContent=item.title;side.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.querySelector('.toggle-mark').textContent='+';render(item)}));
  }
  const mediaFrame = (url,title,ratio='16/9',max='640px') => { const [w,h]=String(ratio).split('/').map(Number), frameWidth=`width:min(100%,${max});max-width:${max}`; if(!url)return `<div style="${frameWidth}">${ph('Video',0,ratio,'media-frame')}</div>`; const player=embed(url); return player?`<div class="frame media-frame" style="--r:${ratio};${frameWidth}"><iframe src="${esc(player)}" title="${esc(title)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`:`<video class="media" src="${esc(url)}" controls playsinline preload="metadata" width="${esc(w)}" height="${esc(h)}" style="${frameWidth};height:auto"></video>`; };
  function printsMarkup(project, group, n) {
    const items=group.items||[], ratios=items.map(item=>Number(item.width)>0&&Number(item.height)>0?item.width/item.height:Number(String(item.ratio||'5/7').split('/')[0])/Number(String(item.ratio||'5/7').split('/')[1])).sort((a,b)=>a-b);
    const middle=Math.floor(ratios.length/2), R=ratios.length?(ratios.length%2?ratios[middle]:(ratios[middle-1]+ratios[middle])/2):5/7;
    const content=items.map((item,i)=>{
      if(!item.src)return ph('Print ad',n+i,item.ratio||'5/7');
      const ratio=Number(item.width)>0&&Number(item.height)>0?item.width/item.height:R;
      const fit=Math.abs(ratio/R-1)<=.08?'cover':'contain';
      return `<div class="pf" style="--R:${R};--fit:${fit}"><img src="${esc(item.src)}" width="${esc(item.width)}" height="${esc(item.height)}" alt="${esc(item.alt||`${project.title} print ad ${i+1}`)}" loading="lazy" decoding="async"></div>`;
    }).join('');
    return `<div class="prints${group.wide?' wide':''}" style="--R:${R}">${content}</div>`;
  }
  function drawAdlab() {
    const items=data.adlab;
    const render=project=>{
      let n=0;
      const groups=project.groups.map(group=>{
        const delay=`animation-delay:${200+n++*140}ms`;
        if(group.kind==='video') return `<section class="grp" style="${delay}"><div class="lab">${esc(group.label||'Video')}</div>${mediaFrame(group.url,project.title)}</section>`;
        if(group.kind==='row') return `<section class="grp" style="${delay}"><div class="row dura">${group.parts.map(part=>{const player=part.type==='video'?embed(part.src):'';return `<figure class="${esc(part.kind||'')}"><figcaption class="lab">${esc(part.label)}</figcaption>${part.src?(part.type==='video'?(player?`<div class="frame row-video" style="--r:${esc(part.ratio||'16/9')}"><iframe src="${esc(player)}" title="${esc(`${project.title} ${part.label}`)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`:`<video class="media" src="${esc(part.src)}" controls playsinline preload="metadata"${part.width&&part.height?` width="${esc(part.width)}" height="${esc(part.height)}"`:''} style="max-height:340px;width:auto;max-width:100%;height:auto"></video>`):mediaImage(part,{fallbackAlt:part.label})):ph(part.label,n++,part.ratio||'4/5')}</figure>`}).join('')}</div></section>`;
        if(group.kind==='single') return `<section class="grp" style="${delay}"><div class="lab">${esc(group.label||'Transit')}</div><div class="single">${group.src?mediaImage(group,{fallbackAlt:`${project.title} ${group.label||'image'}`}):ph('Transit placeholder',n++,group.ratio||'4/3')}</div></section>`;
        if(group.kind==='digital') { const host=String(group.url||'').replace(/^https?:\/\//,'').replace(/\/$/,''); return `<section class="grp" style="${delay}"><div class="lab">${esc(group.label||'Digital')}</div><a class="dlink" href="${esc(group.url)}" target="_blank" rel="noopener noreferrer">${esc(host)} ↗</a><a class="shot" href="${esc(group.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open the Digital project">${group.src?mediaImage(group,{fallbackAlt:`${project.title} digital screenshot`}):ph('Digital screenshot placeholder',n++,'16/10')}</a></section>`; }
        return `<section class="grp" style="${delay}"><div class="lab">${esc(group.label||'Print Ads')}</div>${printsMarkup(project,group,n)}</section>`;
      }).join('');
      const insight=project.insight?`<div class="insight"><span class="nn">Insight</span><p>${esc(project.insight)}</p></div>`:'';
      const cr=project.credits?.length?`<p class="credits adlab-credits">${project.credits.map(x=>`<span>${esc(x)}</span>`).join(', ')}</p>`:'';
      document.querySelector('#stage').innerHTML=`<div class="swap"><h1>${esc(project.title)}</h1>${insight?insight.replace('class="insight"',`class="insight${cr?'':' insight-solo'}"`):''}${cr}<div class="adl">${groups}</div></div>`;
    };
    page.innerHTML=`<div class="split">${makeSide(data.labels.projects,items)}<div class="stage" id="stage"></div></div>`;wireSide(items,render);render(items[0]);
  }
  function drawVideography() {
    const items=data.videos||[];
    const render=video=>{
      const ratio=video.width&&video.height?`${video.width}/${video.height}`:'16/9';
      const description=String(video.description||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
      document.querySelector('#stage').innerHTML=`<div class="swap video-swap">${mediaFrame(video.url,video.title,ratio,'720px')}<div class="vcap"><h1>${esc(video.title)}</h1>${credits(video.credits)}${description?`<div class="video-description">${description}</div>`:''}</div></div>`;
    };
    page.innerHTML=`<div class="split">${makeSide(data.labels.videos,items)}<div class="stage" id="stage"></div></div>`;wireSide(items,render);render(items[0]);
  }
  let photos=[],lightboxIndex=0,returnFocus=null;const lb=document.querySelector('#lightbox'),lbFrame=document.querySelector('#lightbox-frame');
  function showLightbox(){const photo=photos[lightboxIndex];lbFrame.innerHTML=photo.placeholder?ph(String(lightboxIndex+1).padStart(2,'0'),lightboxIndex,photo.ratio,'lightbox-placeholder'):mediaImage(photo);document.querySelector('#lightbox-count').textContent=`${String(lightboxIndex+1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}`;}
  function openLightbox(i,trigger){lightboxIndex=i;returnFocus=trigger;showLightbox();lb.classList.add('open');document.body.classList.add('lightbox-open');document.querySelector('#lightbox-close').focus();}
  function closeLightbox(){lb.classList.remove('open');document.body.classList.remove('lightbox-open');returnFocus?.focus();}
  const stepLightbox=d=>{lightboxIndex=(lightboxIndex+d+photos.length)%photos.length;showLightbox()};
  function drawPhotography(){
    const items=data.photoSessions||[];
    const render=session=>{
      const list=session.photos?.length?session.photos.map(photo=>({...photo,placeholder:false})):Array.from({length:36},(_,i)=>({placeholder:true,ratio:ratios[i%ratios.length]}));photos=list;
      document.querySelector('#stage').innerHTML=`<div class="swap"><h1>${esc(session.title)}</h1><p class="lede">${list.length} ${esc(data.labels.photoLede)}</p><div class="masonry">${list.map((photo,i)=>`<button class="tile" data-index="${i}" style="animation-delay:${Math.min(i*40,1000)}ms" aria-label="${esc(data.labels.photoOpen)} ${i+1}">${photo.placeholder?ph(String(i+1).padStart(2,'0'),i,photo.ratio,'tile-placeholder'):mediaImage(photo,{thumbnail:true})}</button>`).join('')}</div></div>`;
      document.querySelectorAll('.tile').forEach(tile=>tile.addEventListener('click',()=>openLightbox(Number(tile.dataset.index),tile)));
    };
    page.innerHTML=`<div class="split">${makeSide(data.labels.photographyProjects,items)}<div class="stage" id="stage"></div></div>`;wireSide(items,render);render(items[0]);
  }
  const PASSION_SLOTS=[[12,14,-8],[88,12,7],[24,28,6],[76,30,-9],[11,44,-5],[89,46,10],[25,60,8],[75,62,-6],[12,76,-10],[88,78,5],[26,91,-7],[74,92,7],[50,5,-4],[22,5,9],[78,5,-9],[8,60,12]];
  function initDress(){
    const box=document.querySelector('#dress'),pp=document.querySelector('#pp');if(!box)return;
    const els=[...box.querySelectorAll('.it')],state=[];let z=10;
    const long=()=>parseFloat(getComputedStyle(box).getPropertyValue('--item-long'))||150;
    function size(el){
      const img=el.querySelector('img'),w=Number(img.naturalWidth||img.getAttribute('width')),h=Number(img.naturalHeight||img.getAttribute('height')),L=long();
      if(w&&h){el.style.width=`${w>=h?L:L*w/h}px`;el.style.height=`${w>=h?L*h/w:L}px`}
    }
    function place(i,scale=1,resetSlot=false){
      const el=els[i],s=state[i];
      if(!el.style.width)return;
      const r=box.getBoundingClientRect();
      if(r.width<200||r.height<50)return;
      if(resetSlot&&!s.moved){s.fx=s.sx;s.fy=s.sy}
      const w=el.offsetWidth,h=el.offsetHeight,angle=(s.rot||0)*Math.PI/180;
      const hw=(Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*h)*scale/2,hh=(Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*h)*scale/2;
      const topB=-box.offsetTop;
      const x=Math.min(Math.max(s.fx*r.width,hw),r.width-hw),y=Math.min(Math.max(s.fy*r.height,topB+hh),r.height-hh);
      el.style.left=`${x}px`;el.style.top=`${y}px`;s.fx=x/r.width;s.fy=y/r.height;
    }
    const reflow=()=>{els.forEach(size);els.forEach((_,i)=>place(i,1,true))};
    els.forEach((el,i)=>{
      const slot=PASSION_SLOTS[i%PASSION_SLOTS.length],sx=(slot[0]+(i>=PASSION_SLOTS.length?3:0))/100,sy=slot[1]/100;
      state.push({sx,sy,fx:sx,fy:sy,rot:slot[2],moved:false});el.style.setProperty('--rot',`${slot[2]}deg`);el.style.zIndex=z++;size(el);
      el.querySelector('img').addEventListener('load',reflow,{once:true});
    });
    const person=box.querySelector('.person');
    if(person){
      if(person.complete&&person.naturalWidth)requestAnimationFrame(reflow);
      else person.addEventListener('load',()=>requestAnimationFrame(reflow),{once:true});
    }
    reflow();
    addEventListener('resize',reflow);
    els.forEach((el,i)=>{
      el.addEventListener('pointerdown',event=>{if(event.button!==undefined&&event.button!==0)return;event.preventDefault();el.setPointerCapture(event.pointerId);pp.classList.add('touched');el.classList.add('drag');el.style.zIndex=++z;state[i].rot=0;state[i].moved=true;el.style.setProperty('--rot','0deg');
        const move=pointer=>{const r=box.getBoundingClientRect();state[i].fx=(pointer.clientX-r.left)/r.width;state[i].fy=(pointer.clientY-r.top)/r.height;place(i,1.12)};
        const finish=()=>{el.classList.remove('drag');place(i);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',finish);el.removeEventListener('pointercancel',finish)};
        el.addEventListener('pointermove',move);el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);
      });
      el.addEventListener('keydown',event=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];if(!d)return;event.preventDefault();pp.classList.add('touched');state[i].moved=true;const r=box.getBoundingClientRect(),step=event.shiftKey?48:12;state[i].fx+=d[0]*step/r.width;state[i].fy+=d[1]*step/r.height;el.style.zIndex=++z;place(i)});
    });
  }
  function drawPassionProject(){
    const paragraphs=data.PASSION_TEXT||[],person=data.PASSION_PERSON||{},items=[...(data.PASSION_ITEMS||[])].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}));
    page.innerHTML=`<div class="pp" id="pp"><div class="ptext"><h1>Passion Project</h1>${paragraphs.map(text=>`<p>${esc(text)}</p>`).join('')}</div><div class="pright"><p class="styleme" aria-hidden="true">Style us!</p><div class="dress" id="dress">${person.src?`<img class="person" src="${esc(person.src)}" width="${esc(person.width)}" height="${esc(person.height)}" alt="Two people sitting in a chair. Drag the items onto them." loading="lazy" decoding="async" draggable="false">`:'<div class="person-placeholder" role="img" aria-label="Two people sitting in a chair.">People placeholder</div>'}${items.map(item=>`<div class="it" role="button" tabindex="0" aria-label="${esc(item.name)}. Drag to move, or use the arrow keys."><img src="${esc(item.src)}" width="${esc(item.width)}" height="${esc(item.height)}" alt="" draggable="false"></div>`).join('')}</div></div></div>`;
    initDress();
  }
  function drawAbout(){
    const text=esc(data.aboutText).replace(/\[\[(.+?)\|(\w+)\]\]/g,(_,phrase,key)=>`<span class="pop" role="button" tabindex="0" data-key="${esc(key)}" aria-pressed="false">${phrase}</span>`), keys=Object.keys(data.aboutPhrases);
    const film=data.ABOUT_FILM||{title:'For the Hopeless Romantic',subtitle:'Directed and Edited by Maija Grayson',url:''};
    const player=embed(film.url);
    page.innerHTML=`<div class="about"><div class="atext"><h1>About Me</h1><p>${text}</p></div><section class="film" aria-labelledby="about-film-title"><h2 id="about-film-title">${esc(film.title)}</h2><p class="sub">${esc(film.subtitle)}</p><div class="vid">${player?`<div class="frame" style="--r:16/9"><iframe src="${esc(player)}" title="${esc(film.title)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`:`<div class="ph" style="aspect-ratio:16/9"><span>Video</span></div>`}</div></section><div class="pic" id="about-photo"><div class="hint">${esc(data.labels.aboutHint)}</div>${keys.map(key=>{const photo=data.aboutPhrases[key];return `<div class="layer" data-key="${esc(key)}">${mediaImage(photo)}</div>`}).join('')}</div></div>`;
    let selected=null;const activate=button=>{const key=button.dataset.key;page.querySelectorAll('.pop').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');x.style.removeProperty('--pc');x.style.removeProperty('--pt')});page.querySelectorAll('.layer').forEach(x=>x.classList.remove('on'));if(selected===key){selected=null;document.querySelector('#about-photo').classList.remove('has');return}selected=key;const phrase=data.aboutPhrases[key];button.classList.add('on');button.setAttribute('aria-pressed','true');button.style.setProperty('--pc',phrase.bg);button.style.setProperty('--pt',phrase.fg);document.querySelector(`.layer[data-key="${CSS.escape(key)}"]`).classList.add('on');document.querySelector('#about-photo').classList.add('has')};
    page.querySelectorAll('.pop').forEach(button=>{button.addEventListener('click',()=>activate(button));button.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(button)}})});
  }
  function drawLogbook(){
    const entries=[...(data.entries||[])].sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
    const fmt=d=>new Date(`${d}T12:00:00`).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
    const renderBts=item=>item.type==='video'
      ? item.src
        ? (embed(item.src)
          ? `<div class="bts-embed"><iframe src="${esc(embed(item.src))}" title="${esc(data.labels.btsVideo)}" loading="lazy" allowfullscreen></iframe></div>`
          : `<video class="media" src="${esc(item.src)}" controls playsinline preload="metadata"${item.width&&item.height?` width="${esc(item.width)}" height="${esc(item.height)}" style="aspect-ratio:auto ${esc(item.width)}/${esc(item.height)}"`:''} aria-label="Behind the scenes video"></video>`)
        : ph('BTS video',0)
      : item.src ? mediaImage(item,{thumbnail:true,fallbackAlt:'Behind the scenes'}) : ph('BTS photo',0);
    page.innerHTML=`<div class="log"><h1>What have I been up to?</h1>${entries.length?entries.map(entry=>`<article class="entry"><div class="etext"><span class="date nn">${esc(fmt(entry.date))}</span><h2>${esc(entry.project)}</h2><p class="role">${esc(entry.role)}</p><p class="txt">${esc(entry.text)}</p></div>${entry.bts?.length?`<div class="bts">${entry.bts.map(renderBts).join('')}</div>`:''}</article>`).join(''):`<p class="empty">First entry coming soon.</p>`}</div>`;
    if(!('IntersectionObserver'in window)){page.querySelectorAll('.entry').forEach(x=>x.classList.add('in'));return}
    const observer=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');observer.unobserve(x.target)}}),{threshold:.12});
    page.querySelectorAll('.entry').forEach(x=>observer.observe(x));
  }
  document.querySelector('#lightbox-close').addEventListener('click',closeLightbox);document.querySelector('#lightbox-prev').addEventListener('click',()=>stepLightbox(-1));document.querySelector('#lightbox-next').addEventListener('click',()=>stepLightbox(1));lb.addEventListener('click',e=>{if(e.target===lb)closeLightbox()});document.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLightbox();if(e.key==='ArrowLeft')stepLightbox(-1);if(e.key==='ArrowRight')stepLightbox(1);if(e.key==='Tab'){const controls=[...lb.querySelectorAll('button')],first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});let touchX=null;lb.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{if(touchX===null)return;const delta=e.changedTouches[0].clientX-touchX;if(Math.abs(delta)>45)stepLightbox(delta<0?1:-1);touchX=null},{passive:true});
  const views={adlab:drawAdlab,videography:drawVideography,photography:drawPhotography,'passion-project':drawPassionProject,about:drawAbout,logbook:drawLogbook};
  async function init(){try{const res=await fetch('/api/content',{cache:'no-store'});if(!res.ok)throw Error();data=await res.json()}catch{try{const res=await fetch('/content/seed-content.json');data=await res.json()}catch{data={sections:[],labels:{},adlab:[],videos:[],photoSessions:[],entries:[],aboutText:'',aboutPhrases:{}}}}
    const section=data.sections.find(x=>x.id===page.dataset.section)||data.sections[0];document.documentElement.style.setProperty('--accent',section.color);document.querySelector('#nav').innerHTML=data.sections.map(x=>`<a href="${esc(x.route)}" ${x.id===section.id?'aria-current="page"':''}>${esc(x.title)}</a>`).join('')+'<a class="studio-signin" href="/studio">Studio Sign-in</a>';views[section.id]?.();
  }
  init();
})();
