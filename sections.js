(() => {
  const data = window.MAIJA_CONTENT;
  const page = document.querySelector('#page');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const palette = Object.values(data.colors);
  const ratios = ['4/5', '1/1', '3/4', '5/4', '2/3', '4/5', '1/1', '3/2', '3/4', '4/5'];

  function placeholder(label, index = 0, extra = '', ratio = '') {
    const color = palette[index % palette.length];
    const dark = color === data.colors.red || color === data.colors.cobalt;
    return `<div class="ph${dark ? ' dark' : ''} ${extra}" style="--c:${color}${ratio ? `;aspect-ratio:${ratio}` : ''}"><span>${esc(label)}</span></div>`;
  }

  function embed(url) {
    if (!url) return '';
    let match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (match) return `https://player.vimeo.com/video/${match[1]}`;
    match = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  }

  function makeSide(label, items) {
    const selected = items[0];
    return `<aside class="side" id="side">
      <button class="toggle" id="side-toggle" aria-expanded="false"><span>${esc(selected.title)}</span><span class="toggle-mark" aria-hidden="true">+</span></button>
      <h2>${esc(label)}</h2>
      <ul class="list">${items.map((item, i) => `<li style="animation-delay:${120 + i * 90}ms"><button type="button" data-id="${esc(item.id)}" ${i === 0 ? 'aria-current="true"' : ''}><span class="nn">${String(i + 1).padStart(2, '0')}</span><span>${esc(item.title)}</span></button></li>`).join('')}</ul>
    </aside>`;
  }

  function wireSide(items, render) {
    const side = document.querySelector('#side');
    const toggle = document.querySelector('#side-toggle');
    toggle.addEventListener('click', () => {
      const open = side.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.toggle-mark').textContent = open ? '−' : '+';
    });
    side.querySelectorAll('.list button').forEach(button => button.addEventListener('click', () => {
      side.querySelectorAll('.list button').forEach(row => row.removeAttribute('aria-current'));
      button.setAttribute('aria-current', 'true');
      const item = items.find(entry => entry.id === button.dataset.id);
      toggle.querySelector('span').textContent = item.title;
      side.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.querySelector('.toggle-mark').textContent = '+';
      render(item);
    }));
  }

  function drawAdlab() {
    const items = data.adlab;
    const render = project => {
      const empty = project.items.length === 0;
      const slots = empty ? [{ type: 'video' }, { type: 'print' }, { type: 'print' }, { type: 'print' }] : project.items;
      let slotIndex = 0;
      let printRun = [];
      let output = '';
      const renderSlot = item => {
        const delay = `style="animation-delay:${200 + slotIndex++ * 120}ms"`;
        if (item.type === 'print') {
          const media = item.src
            ? `<img src="${esc(item.src)}" alt="${esc(item.alt || '')}" loading="lazy" style="aspect-ratio:${esc(item.ratio || '5/7')}">`
            : placeholder(empty ? data.labels.printEmpty : data.labels.printLabel, 2, '', '5/7');
          printRun.push(`<div class="slot" ${delay}>${media}</div>`);
          return;
        }
        if (printRun.length) {
          output += `<div class="prints">${printRun.join('')}</div>`;
          printRun = [];
        }
        const media = item.url
          ? `<div class="video"><iframe src="${esc(embed(item.url))}" allowfullscreen title="${esc(project.title)} ${esc(data.labels.videoTitle)}"></iframe></div>`
          : placeholder(empty ? data.labels.videoEmpty : data.labels.videoLabel, 0, 'video', '16/9');
        output += `<div class="slot" ${delay}>${media}</div>`;
      };
      slots.forEach(renderSlot);
      if (printRun.length) output += `<div class="prints">${printRun.join('')}</div>`;
      document.querySelector('#stage').innerHTML = `<div class="swap"><h1>${esc(project.title)}</h1><p class="lede">${esc(data.labels.adlabCategory)}</p><div class="slots">${output}</div></div>`;
    };
    page.innerHTML = `<div class="split">${makeSide(data.labels.projects, items)}<div class="stage" id="stage"></div></div>`;
    wireSide(items, render);
    render(items[0]);
  }

  function drawVideography() {
    const items = data.videos;
    const render = video => {
      const media = video.url
        ? `<div class="video"><iframe src="${esc(embed(video.url))}" allowfullscreen title="${esc(video.title)}"></iframe></div>`
        : placeholder(data.labels.videoPreviewEmpty, 1, 'video');
      document.querySelector('#stage').innerHTML = `<div class="swap"><h1>${esc(video.title)}</h1><p class="lede">${esc(data.labels.videoCategory)}</p>${media}</div>`;
    };
    page.innerHTML = `<div class="split">${makeSide(data.labels.videos, items)}<div class="stage" id="stage"></div></div>`;
    wireSide(items, render);
    render(items[0]);
  }

  let photos = [];
  let lightboxIndex = 0;
  let returnFocus = null;
  const lb = document.querySelector('#lightbox');
  const lbFrame = document.querySelector('#lightbox-frame');
  const lbCount = document.querySelector('#lightbox-count');

  function showLightbox() {
    const photo = photos[lightboxIndex];
    lbFrame.innerHTML = photo.placeholder
      ? placeholder(String(lightboxIndex + 1).padStart(2, '0'), lightboxIndex, 'lightbox-placeholder', photo.ratio)
      : `<img src="${esc(photo.src)}" alt="${esc(photo.alt || '')}">`;
    lbCount.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
  }

  function openLightbox(index, trigger) {
    lightboxIndex = index;
    returnFocus = trigger;
    showLightbox();
    lb.classList.add('open');
    document.body.classList.add('lightbox-open');
    document.querySelector('#lightbox-close').focus();
  }

  function closeLightbox() {
    lb.classList.remove('open');
    document.body.classList.remove('lightbox-open');
    if (returnFocus) returnFocus.focus();
  }

  function stepLightbox(direction) {
    lightboxIndex = (lightboxIndex + direction + photos.length) % photos.length;
    showLightbox();
  }

  function drawPhotography() {
    const items = data.photoSessions;
    const render = session => {
      const list = session.photos.length
        ? session.photos.map(photo => ({ ...photo, placeholder: false }))
        : Array.from({ length: 36 }, (_, i) => ({ placeholder: true, ratio: ratios[i % ratios.length] }));
      photos = list;
      document.querySelector('#stage').innerHTML = `<div class="swap"><h1>${esc(session.title)}</h1><p class="lede">${list.length} ${esc(data.labels.photoLede)}</p><div class="masonry">${list.map((photo, i) => {
        const tileLabel = `${data.labels.photoOpen} ${i + 1}`;
        const image = photo.placeholder
          ? placeholder(String(i + 1).padStart(2, '0'), i, 'tile-placeholder', photo.ratio)
          : `<img loading="lazy" src="${esc(photo.src)}" alt="${esc(photo.alt || '')}"${photo.width && photo.height ? ` width="${esc(photo.width)}" height="${esc(photo.height)}"` : ''}>`;
        return `<button type="button" class="tile" data-index="${i}" style="animation-delay:${Math.min(i * 40, 1000)}ms" aria-label="${esc(tileLabel)}">${image}</button>`;
      }).join('')}</div></div>`;
      document.querySelectorAll('.tile').forEach(tile => tile.addEventListener('click', () => openLightbox(Number(tile.dataset.index), tile)));
    };
    page.innerHTML = `<div class="split">${makeSide(data.labels.photographyProjects, items)}<div class="stage" id="stage"></div></div>`;
    wireSide(items, render);
    render(items[0]);
  }

  function drawPassionProject() {
    page.innerHTML = `<div class="stage"><h1>${esc(data.labels.passionTitle)}</h1><p class="lede">${esc(data.labels.passionEmpty)}</p></div>`;
  }

  function drawAbout() {
    const text = esc(data.aboutText).replace(/\[\[(.+?)\|(\w+)\]\]/g, (_, phrase, key) => `<span class="pop" role="button" tabindex="0" data-key="${esc(key)}" aria-pressed="false">${phrase}</span>`);
    const keys = Object.keys(data.aboutPhrases);
    page.innerHTML = `<div class="about"><div class="about-copy"><h1>${esc(data.labels.aboutTitle)}</h1><p>${text}</p></div><div class="pic" id="about-photo"><div class="hint">${esc(data.labels.aboutHint)}</div>${keys.map(key => {
      const phrase = data.aboutPhrases[key];
      const media = phrase.src
        ? `<img src="${esc(phrase.src)}" alt="${esc(phrase.alt || '')}" loading="lazy">`
        : `<div class="ph about-placeholder ${phrase.fg === '#FFF9EC' ? 'dark' : ''}" style="--c:${esc(phrase.bg)}"><span>${esc(data.labels.photoLabel)}: ${esc(key)}</span></div>`;
      return `<div class="layer" data-key="${esc(key)}">${media}</div>`;
    }).join('')}</div></div>`;
    let selected = null;
    const activate = button => {
      const key = button.dataset.key;
      page.querySelectorAll('.pop').forEach(phrase => {
        phrase.classList.remove('on');
        phrase.setAttribute('aria-pressed', 'false');
        phrase.style.removeProperty('--pc');
        phrase.style.removeProperty('--pt');
      });
      page.querySelectorAll('.layer').forEach(layer => layer.classList.remove('on'));
      if (selected === key) {
        selected = null;
        document.querySelector('#about-photo').classList.remove('has');
        return;
      }
      selected = key;
      const colors = data.aboutPhrases[key];
      button.classList.add('on');
      button.setAttribute('aria-pressed', 'true');
      button.style.setProperty('--pc', colors.bg);
      button.style.setProperty('--pt', colors.fg);
      document.querySelector(`.layer[data-key="${CSS.escape(key)}"]`).classList.add('on');
      document.querySelector('#about-photo').classList.add('has');
    };
    page.querySelectorAll('.pop').forEach(button => {
      button.addEventListener('click', () => activate(button));
      button.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate(button);
        }
      });
    });
  }

  function drawLogbook() {
    const entries = [...data.entries].sort((a, b) => b.date.localeCompare(a.date));
    const dateFormat = date => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    page.innerHTML = `<div class="log"><h1>${esc(data.labels.logTitle)}</h1>${entries.length ? entries.map(entry => `<article class="entry"><span class="date nn">${esc(dateFormat(entry.date))}</span><h2>${esc(entry.project)}</h2><p class="role">${esc(entry.role)}</p><p class="txt">${esc(entry.text)}</p><div class="bts">${entry.bts.map((item, i) => item.src
      ? item.type === 'video'
        ? `<video src="${esc(item.src)}" controls playsinline aria-label="${esc(data.labels.btsVideo)}"></video>`
        : `<img src="${esc(item.src)}" alt="${esc(item.alt || data.labels.btsAlt)}" loading="lazy">`
      : placeholder(item.type === 'video' ? data.labels.btsVideo : data.labels.btsPhoto, i + 3)).join('')}</div></article>`).join('') : `<p class="empty">${esc(data.labels.logEmpty)}</p>`}</div>`;
    if (!('IntersectionObserver' in window)) {
      page.querySelectorAll('.entry').forEach(entry => entry.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(item => {
      if (item.isIntersecting) {
        item.target.classList.add('in');
        observer.unobserve(item.target);
      }
    }), { threshold: 0.12 });
    page.querySelectorAll('.entry').forEach(entry => observer.observe(entry));
  }

  document.querySelector('#lightbox-close').addEventListener('click', closeLightbox);
  document.querySelector('#lightbox-prev').addEventListener('click', () => stepLightbox(-1));
  document.querySelector('#lightbox-next').addEventListener('click', () => stepLightbox(1));
  lb.addEventListener('click', event => { if (event.target === lb) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lb.classList.contains('open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
    if (event.key === 'Tab') {
      const controls = [...lb.querySelectorAll('button')];
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  let touchX = null;
  lb.addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', event => {
    if (touchX === null) return;
    const delta = event.changedTouches[0].clientX - touchX;
    if (Math.abs(delta) > 45) stepLightbox(delta < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  const views = {
    adlab: drawAdlab,
    videography: drawVideography,
    photography: drawPhotography,
    'passion-project': drawPassionProject,
    about: drawAbout,
    logbook: drawLogbook
  };
  const section = data.sections.find(item => item.id === page.dataset.section) || data.sections[0];
  document.documentElement.style.setProperty('--accent', section.color);
  document.title = `${section.title} | Maija Grayson Portfolio`;
  views[section.id]();
})();
