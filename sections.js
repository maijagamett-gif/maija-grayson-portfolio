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
  function drawAdlab() {
    const items=data.adlab;
    const render=project=>{
      let n=0;
      const groups=project.groups.map(group=>{
        const delay=`animation-delay:${200+n++*140}ms`;
        if(group.kind==='video') return `<section class="grp" style="${delay}"><div class="lab">${esc(group.label||'Video')}</div>${mediaFrame(group.url,project.title)}</section>`;
        if(group.kind==='row') return `<section class="grp" style="${delay}"><div class="row">${group.parts.map(part=>{const player=part.type==='video'?embed(part.src):'';return `<figure><figcaption class="lab">${esc(part.label)}</figcaption>${part.src?(part.type==='video'?(player?`<div class="frame row-video" style="--r:${esc(part.ratio||'16/9')}"><iframe src="${esc(player)}" title="${esc(`${project.title} ${part.label}`)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`:`<video class="media" src="${esc(part.src)}" controls playsinline preload="metadata"${part.width&&part.height?` width="${esc(part.width)}" height="${esc(part.height)}"`:''} style="max-height:420px;width:auto;max-width:100%;height:auto"></video>`):mediaImage(part,{fallbackAlt:part.label})):ph(part.label,n++,part.ratio||'4/5')}</figure>`}).join('')}</div></section>`;
        const prints=(group.items||[]).map((item,i)=>item.src?mediaImage(item,{fallbackAlt:`${project.title} print ad ${i+1}`}):ph('Print ad',n++,item.ratio||'5/7')).join('');
        return `<section class="grp" style="${delay}"><div class="lab">${esc(group.label||'Print Ads')}</div><div class="prints${group.wide?' wide':''}">${prints}</div></section>`;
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
  function drawPassionProject(){page.innerHTML=`<div class="stage"><h1>Passion Project</h1><p class="lede">${esc(data.labels.passionEmpty)}</p></div>`;}
  function drawAbout(){
    const text=esc(data.aboutText).replace(/\[\[(.+?)\|(\w+)\]\]/g,(_,phrase,key)=>`<span class="pop" role="button" tabindex="0" data-key="${esc(key)}" aria-pressed="false">${phrase}</span>`), keys=Object.keys(data.aboutPhrases);
    const film=data.ABOUT_FILM||{title:'For the Hopeless Romantic',subtitle:'Directed and Edited by Maija Grayson',url:''};
    const player=embed(film.url);
    page.innerHTML=`<div class="about"><div class="about-copy"><h1>About Me</h1><p>${text}</p></div><div class="pic" id="about-photo"><div class="hint">${esc(data.labels.aboutHint)}</div>${keys.map(key=>{const photo=data.aboutPhrases[key];return `<div class="layer" data-key="${esc(key)}">${mediaImage(photo)}</div>`}).join('')}</div></div><section class="film" aria-labelledby="about-film-title"><h2 id="about-film-title">${esc(film.title)}</h2><p class="sub">${esc(film.subtitle)}</p><div class="vid">${player?`<div class="frame" style="--r:16/9"><iframe src="${esc(player)}" title="${esc(film.title)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`:`<div class="ph" style="aspect-ratio:16/9"><span>Video</span></div>`}</div></section>`;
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
