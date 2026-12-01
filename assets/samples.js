/* Sample designs: small live websites drawn from data, a gallery and a phone/desktop viewer */
(function(){
  'use strict';
  var EH = window.EH;
  if (!EH) return;

  var SAMPLES = [
    {id:'bakery', hero:'big', tname:'Hearth', name:"Rosa's Bakery", group:'food', fits:'Bakeries and cafés', kind:'Food and drink', look:'Warm and friendly', layout:'split',
     open:'Open today 7am–3pm', h:'Fresh bread, baked every morning.', tag:'A neighborhood bakery on Main Street. Pastries, loaves and custom cakes.',
     cta:'Call to order', cta2:'See the menu', list:'Popular this week',
     items:[['Sourdough loaf','$8'],['Cinnamon buns','$4'],['Butter croissant','$3.50'],['Custom cakes','from $45']],
     visitH:'Come say hello', visit:['Main Street, next to the library','Tuesday to Sunday, 7am–3pm'], links:['Menu','Cakes','Visit'],
     v:{bg:'#F7F3EC',ink:'#2A2420',ac:'#8A5A3C',aci:'#F7F3EC',soft:'#E9E1D5',muted:'#6E645B',lc:'rgba(42,36,32,.12)',df:"'Fraunces',Georgia,serif",dw:'400',r:'999px',ra:'14px'}},
    {id:'barber', hero:'dark', tname:'Cut', name:'Northside Barber Co.', group:'beauty', fits:'Barbers and salons', kind:'Beauty and barber', look:'Bold and loud', layout:'stack',
     open:'Open today 9am–7pm', h:'Classic cuts. Walk-ins welcome.', tag:'Haircuts, fades and hot-towel shaves on the corner of Oak and 3rd.',
     cta:'Book a chair', cta2:'See prices', list:'Services',
     items:[['Haircut','$30'],['Skin fade','$35'],['Beard trim','$18'],['Cut and hot-towel shave','$45']],
     visitH:'Find the shop', visit:['Corner of Oak and 3rd','Monday to Saturday, 9am–7pm'], links:['Services','Barbers','Visit'],
     v:{bg:'#1E1E1C',ink:'#EDEAE3',ac:'#C2A574',aci:'#1E1E1C',soft:'#2C2B28',muted:'#A39F96',lc:'rgba(237,234,227,.12)',df:"'Geist',system-ui,sans-serif",dw:'500',r:'4px',ra:'6px'}},
    {id:'florist', hero:'arch', tname:'Bloom', name:'Petal & Stem', group:'shop', fits:'Florists and gift shops', kind:'Shop or florist', look:'Classic and elegant', layout:'flip',
     open:'Open today 10am–6pm', h:'Flowers for every occasion.', tag:'Seasonal bouquets, wedding flowers and same-day local delivery.',
     cta:'Order flowers', cta2:'Weddings', list:'This week',
     items:[['Market bouquet','$35'],['Potted orchid','$42'],['Wedding consultation','Free'],['Local delivery','$10']],
     visitH:'Visit the shop', visit:['Elm Street, across from the park','Every day, 10am–6pm'], links:['Bouquets','Weddings','Delivery'],
     v:{bg:'#F4F2EE',ink:'#2F332C',ac:'#5B6B55',aci:'#F4F2EE',soft:'#E2E3DA',muted:'#6A6F64',lc:'rgba(47,51,44,.12)',df:"'Fraunces',Georgia,serif",dw:'400',r:'2px',ra:'2px'}},
    {id:'repair', hero:'card', tname:'Fix', name:'FixIt Phone Repair', group:'services', fits:'Repair shops', kind:'Repairs and home services', look:'Clean and modern', layout:'split',
     open:'Open today 8am–5pm', h:'Your phone, fixed while you wait.', tag:'Screens, batteries and charging ports repaired in store. Free diagnostics.',
     cta:'Get a quote', cta2:'Directions', list:'Common fixes',
     items:[['Screen repair','from $79'],['Battery swap','$59'],['Charging port','$49'],['Diagnostics','Free']],
     visitH:'Drop in any time', visit:['Market Square, unit 4','Monday to Saturday, 8am–5pm'], links:['Repairs','Prices','Visit'],
     v:{bg:'#FFFFFF',ink:'#16181D',ac:'#1F3A5F',aci:'#FFFFFF',soft:'#EEF0F3',muted:'#5C6370',lc:'rgba(22,24,29,.1)',df:"'Geist',system-ui,sans-serif",dw:'600',r:'8px',ra:'12px'}},
    {id:'cafe', hero:'circle', tname:'Corner', name:'Corner Cup Café', group:'food', fits:'Cafés and restaurants', kind:'Food and drink', look:'Warm and friendly', layout:'stack',
     open:'Open today 6:30am–4pm', h:'Good coffee, and a seat by the window.', tag:'Espresso, pastries and slow mornings on the corner of 5th and Pine.',
     cta:'See the menu', cta2:'Find us', list:'Favorites',
     items:[['Latte','$5'],['Cold brew','$5.50'],['Breakfast sandwich','$9'],['Seasonal pastry','$4']],
     visitH:'Pull up a chair', visit:['Corner of 5th and Pine','Every day, 6:30am–4pm'], links:['Menu','About','Visit'],
     v:{bg:'#F1ECE4',ink:'#33291F',ac:'#33291F',aci:'#F1ECE4',soft:'#E2D8CA',muted:'#6F6458',lc:'rgba(51,41,31,.12)',df:"'Fraunces',Georgia,serif",dw:'400',r:'999px',ra:'18px'}},
    {id:'lawn', hero:'overlay', tname:'Field', name:'Greenline Lawn Care', group:'services', fits:'Lawn care and home services', kind:'Repairs and home services', look:'Clean and modern', layout:'flip',
     open:'Booking this week', h:'A tidy lawn without the weekend work.', tag:'Mowing, edging and seasonal cleanups for homes across town.',
     cta:'Get a quote', cta2:'Services', list:'Services',
     items:[['Weekly mowing','from $40'],['Edging and trimming','from $25'],['Spring cleanup','from $120'],['Leaf removal','from $90']],
     visitH:'Where we work', visit:['Homes across town and nearby','Monday to Saturday'], links:['Services','Pricing','Quote'],
     v:{bg:'#F3F4EF',ink:'#1F2A1F',ac:'#3D5A3A',aci:'#FFFFFF',soft:'#DDE3D6',muted:'#5E6A5C',lc:'rgba(31,42,31,.12)',df:"'Geist',system-ui,sans-serif",dw:'600',r:'6px',ra:'10px'}}
  ];
  var BY = {};
  SAMPLES.forEach(function(s){ BY[s.id] = s; });

  function el(tag, cls, text){ var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  var BASE = 'assets/templates/';
  function media(s, live){
    var poster = BASE + s.id + '-hero.jpg';
    if (live && !EH.reduceMotion){
      var v = document.createElement('video');
      v.className = 'ms-media';
      v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('preload', 'auto');
      v.poster = poster; v.src = BASE + s.id + '-hero.mp4';
      return v;
    }
    var im = document.createElement('img');
    im.className = 'ms-media'; im.alt = ''; im.src = poster; im.decoding = 'async';
    return im;
  }
  function pic(src){
    var p = el('div', 'ms-photo has-img');
    var im = document.createElement('img'); im.alt = ''; im.src = src; im.decoding = 'async';
    p.appendChild(im); return p;
  }
  function framed(s, live){ var p = el('div', 'ms-photo has-img'); p.appendChild(media(s, live)); return p; }
  function photo(label){ var p = el('div', 'ms-photo'); p.appendChild(el('span', null, label)); return p; }
  var uid = 0;
  function copyBlock(s, big){
    var copy = el('div', 'ms-copy');
    if (s.hero === 'dark') copy.appendChild(el('span', 'ms-chip', 'Walk-ins welcome'));
    else copy.appendChild(el('span', 'ms-open', s.open));
    copy.appendChild(el('h4', 'ms-h' + (big ? ' xl' : ''), s.h));
    var rest = el('div', 'ms-rest');
    rest.appendChild(el('p', 'ms-tag', s.tag));
    var ctas = el('div', 'ms-ctas');
    ctas.appendChild(el('span', 'ms-btn', s.cta)); ctas.appendChild(el('span', 'ms-link', s.cta2));
    rest.appendChild(ctas);
    return [copy, rest];
  }
  function heroFor(s, live){
    var h = el('div', 'ms-hero h-' + s.hero), parts;
    if (s.hero === 'dark' || s.hero === 'overlay'){ var bg = el('div', 'ms-bg'); bg.appendChild(media(s, live)); h.appendChild(bg); }
    if (s.hero === 'big'){
      parts = copyBlock(s, true);
      h.appendChild(parts[0]);
      var row = el('div', 'h-row'); row.appendChild(parts[1]); row.appendChild(framed(s, live));
      h.appendChild(row);
    } else if (s.hero === 'dark' || s.hero === 'overlay'){
      parts = copyBlock(s, false);
      var c = parts[0]; c.appendChild(parts[1]);
      h.appendChild(c);
      if (s.hero === 'overlay'){
        var q = el('div', 'ui-card quote');
        q.appendChild(el('b', null, 'Get a free quote'));
        ['Your address', 'Lawn size', 'Best day for a visit'].forEach(function(t){ q.appendChild(el('span', 'ui-field', t)); });
        q.appendChild(el('span', 'ms-btn', 'Send'));
        h.appendChild(q);
      }
    } else if (s.hero === 'arch'){
      parts = copyBlock(s, false);
      var c2 = parts[0]; c2.appendChild(parts[1]); h.appendChild(c2);
      var ar = el('div', 'arch-row');
      ar.appendChild(pic(BASE + s.id + '-1.jpg')); ar.appendChild(framed(s, live)); ar.appendChild(pic(BASE + s.id + '-2.jpg'));
      h.appendChild(ar);
    } else {
      parts = copyBlock(s, false);
      var c3 = parts[0]; c3.appendChild(parts[1]); h.appendChild(c3);
      var side = el('div', 'h-side');
      side.appendChild(framed(s, live));
      if (s.hero === 'card'){
        var card = el('div', 'ui-card status');
        card.appendChild(el('b', null, 'Repair status'));
        [['Checked in', 1], ['Screen replaced', 1], ['Ready for pickup', 2]].forEach(function(r){ var st = el('span', 'ui-step' + (r[1] === 2 ? ' now' : '')); st.textContent = r[0]; card.appendChild(st); });
        card.appendChild(el('small', null, 'Most repairs take under an hour'));
        side.appendChild(card);
      } else {
        uid++;
        var badge = el('div', 'ui-badge');
        badge.innerHTML = '<svg viewBox="0 0 120 120"><defs><path id="ring' + uid + '" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"/></defs><text><textPath href="#ring' + uid + '">fresh coffee, every morning, fresh coffee, every morning,</textPath></text></svg>';
        side.appendChild(badge);
      }
      h.appendChild(side);
    }
    return h;
  }
  function build(s, live){
    var ms = el('div', 'ms');
    ms.setAttribute('aria-hidden', 'true');
    var v = s.v;
    ['bg','ink','ac','aci','soft','muted','lc','df','dw','r','ra'].forEach(function(k){ ms.style.setProperty('--' + k, v[k]); });
    var nav = el('div', 'ms-nav');
    nav.appendChild(el('span', 'ms-logo', s.name));
    var links = el('span', 'ms-links');
    s.links.forEach(function(l){ links.appendChild(el('span', null, l)); });
    nav.appendChild(links);
    nav.appendChild(el('span', 'ms-btn', s.cta));
    ms.appendChild(nav);

    ms.appendChild(heroFor(s, live));

    var strip = el('div', 'ms-strip');
    [1, 2, 3].forEach(function(k){ strip.appendChild(pic(BASE + s.id + '-' + k + '.jpg')); });
    ms.appendChild(strip);

    var list = el('div', 'ms-list');
    list.appendChild(el('h5', null, s.list));
    var ul = el('ul');
    s.items.forEach(function(it){ var li = el('li'); li.appendChild(el('span', null, it[0])); li.appendChild(el('b', null, it[1])); ul.appendChild(li); });
    list.appendChild(ul);
    ms.appendChild(list);

    var visit = el('div', 'ms-visit');
    var vc = el('div');
    vc.appendChild(el('h5', null, s.visitH));
    s.visit.forEach(function(t){ vc.appendChild(el('p', null, t)); });
    visit.appendChild(vc);
    visit.appendChild(photo('Map'));
    ms.appendChild(visit);

    var foot = el('div', 'ms-foot');
    foot.appendChild(el('span', null, s.name));
    foot.appendChild(el('span', null, 'Website by Ember & Hue'));
    ms.appendChild(foot);
    return ms;
  }

  /* Scale the 1100px-wide previews down to fit each card */
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function(es){
    es.forEach(function(e){ e.target.style.setProperty('--s', ((e.target.clientWidth + 1) / 1100).toFixed(4)); });
  }) : null;

  var cards = [];
  document.querySelectorAll('[data-samples]').forEach(function(grid){
    var ids = grid.getAttribute('data-samples');
    var list = ids === 'all' ? SAMPLES : ids.split(',').map(function(id){ return BY[id]; }).filter(Boolean);
    list.forEach(function(s){
      var b = el('button', 'sample');
      b.type = 'button';
      b.setAttribute('data-id', s.id);
      b.setAttribute('data-group', s.group);
      b.setAttribute('aria-label', 'Open the ' + s.tname + ' template, for ' + s.fits.toLowerCase());
      var th = el('div', 'thumb');
      th.appendChild(build(s));
      b.appendChild(th);
      var meta = el('div', 'sample-meta');
      meta.appendChild(el('span', 'sample-name', s.tname));
      meta.appendChild(el('span', 'sample-kind', s.fits));
      b.appendChild(meta);
      b.addEventListener('click', function(){ openViewer(s.id, b); });
      grid.appendChild(b);
      cards.push(b);
      if (ro) ro.observe(th); else th.style.setProperty('--s', (th.clientWidth / 1100).toFixed(4));
    });
  });

  /* Filters */
  var filterBar = document.querySelector('[data-filters]');
  if (filterBar){
    filterBar.addEventListener('click', function(e){
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var f = b.getAttribute('data-filter');
      filterBar.querySelectorAll('button[data-filter]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      cards.forEach(function(c){ c.hidden = !(f === 'all' || c.getAttribute('data-group') === f); });
      var st = document.getElementById('filter-status');
      if (st){ var n = cards.filter(function(c){ return !c.hidden; }).length; st.textContent = 'Showing ' + n + (n === 1 ? ' template' : ' templates'); }
    });
  }

  /* Viewer */
  var vd = null, cur = null, device = 'desktop', opener = null;
  function makeViewer(){
    vd = document.createElement('dialog');
    vd.className = 'viewer';
    vd.setAttribute('aria-labelledby', 'viewer-name');
    vd.innerHTML =
      '<div class="viewer-inner">' +
        '<div class="viewer-top">' +
          '<div class="viewer-title"><h2 id="viewer-name"></h2><p id="viewer-kind"></p></div>' +
          '<div class="seg" role="group" aria-label="Preview size">' +
            '<button type="button" data-device="phone" aria-pressed="false">Phone</button>' +
            '<button type="button" data-device="desktop" aria-pressed="true">Desktop</button>' +
          '</div>' +
          '<button type="button" class="icon-btn" data-step="-1" aria-label="Previous template"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
          '<button type="button" class="icon-btn" data-step="1" aria-label="Next template"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>' +
          '<button type="button" class="icon-btn" data-close aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div>' +
        '<div class="viewer-stage" id="viewer-stage"></div>' +
        '<div class="viewer-foot">' +
          '<p>A template to start from. Your free demo uses your own name, photos and details.</p>' +
          '<button type="button" class="btn btn-ember" id="viewer-cta">Use this template</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(vd);
    vd.addEventListener('click', function(e){
      if (e.target === vd || e.target.closest('[data-close]')) return vd.close();
      var d = e.target.closest('[data-device]');
      if (d){ device = d.getAttribute('data-device'); render(); return; }
      var st = e.target.closest('[data-step]');
      if (st){ step(+st.getAttribute('data-step')); }
    });
    vd.addEventListener('keydown', function(e){
      if (e.target.closest('.seg') || e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    vd.addEventListener('close', function(){
      try { history.replaceState(null, '', location.pathname + location.hash); } catch(err){}
      if (opener && document.contains(opener)) opener.focus();
    });
    document.getElementById('viewer-cta').addEventListener('click', function(){
      var s = BY[cur];
      vd.close();
      EH.openFlow('demo', {kind: s.kind, look: s.look}, opener);
    });
    window.addEventListener('resize', function(){ if (vd.open && device === 'desktop') fit(); });
  }
  function visibleIds(){
    var ids = cards.filter(function(c){ return !c.hidden; }).map(function(c){ return c.getAttribute('data-id'); });
    return ids.length ? ids : SAMPLES.map(function(s){ return s.id; });
  }
  function step(d){
    var ids = visibleIds(), i = ids.indexOf(cur);
    cur = ids[(i + d + ids.length) % ids.length];
    render();
  }
  function fit(){
    var stage = document.getElementById('viewer-stage');
    var wrap = stage.querySelector('.frame-scale');
    if (!wrap) return;
    var ms = wrap.firstChild;
    var s = Math.min(1, (stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft)) / 1100);
    ms.style.transform = 'scale(' + s + ')';
    wrap.style.width = Math.round(1100 * s) + 'px';
    wrap.style.height = Math.ceil(ms.offsetHeight * s) + 'px';
  }
  function render(){
    var s = BY[cur];
    document.getElementById('viewer-name').textContent = s.tname + ' template';
    document.getElementById('viewer-kind').textContent = 'For ' + s.fits.toLowerCase();
    vd.querySelectorAll('[data-device]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-device') === device)); });
    var stage = document.getElementById('viewer-stage');
    stage.textContent = '';
    stage.scrollTop = 0;
    if (device === 'desktop'){
      var f = el('div', 'frame-desk');
      var bar = el('div', 'browser-bar');
      bar.appendChild(el('i')); bar.appendChild(el('i')); bar.appendChild(el('i'));
      bar.appendChild(el('span', null, 'Template preview'));
      f.appendChild(bar);
      var wrap = el('div', 'frame-scale');
      wrap.appendChild(build(s, true));
      f.appendChild(wrap);
      stage.appendChild(f);
      fit();
      f.querySelectorAll('img, video').forEach(function(m){ m.addEventListener(m.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', fit); });
    } else {
      var ph = el('div', 'frame-phone');
      var scr = el('div', 'phone-screen');
      scr.appendChild(build(s, true));
      ph.appendChild(scr);
      stage.appendChild(ph);
    }
    try { history.replaceState(null, '', '?s=' + cur + location.hash); } catch(err){}
  }
  function openViewer(id, from){
    if (!BY[id]) return;
    if (!vd) makeViewer();
    opener = from || document.activeElement;
    cur = id;
    device = window.innerWidth < 700 ? 'phone' : 'desktop';
    if (typeof vd.showModal === 'function') vd.showModal(); else vd.setAttribute('open', '');
    render();
    var pressed = vd.querySelector('[data-device][aria-pressed="true"]');
    if (pressed) pressed.focus();
  }

  var q = /[?&]s=([a-z]+)/.exec(location.search);
  if (q && BY[q[1]]) openViewer(q[1], cards.filter(function(c){ return c.getAttribute('data-id') === q[1]; })[0]);
})();
