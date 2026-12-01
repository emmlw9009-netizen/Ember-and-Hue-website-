/* Sample designs: small live websites drawn from data, a gallery and a phone/desktop viewer */
(function(){
  'use strict';
  var EH = window.EH;
  if (!EH) return;

  var SAMPLES = [
    {id:'bakery', name:"Rosa's Bakery", group:'food', kind:'Food and drink', look:'Warm and friendly', art:'bake',
     open:'Open today 7am–3pm', h:'Fresh bread, baked every morning.', tag:'A neighborhood bakery on Main Street. Pastries, loaves and custom cakes.',
     cta:'Call to order', cta2:'See the menu', list:'Popular this week',
     items:[['Sourdough loaf','$8'],['Cinnamon buns','$4'],['Butter croissant','$3.50'],['Custom cakes','from $45']],
     visitH:'Come say hello', visit:['Main Street, next to the library','Tuesday to Sunday, 7am–3pm'],
     links:['Menu','Cakes','Visit'],
     v:{bg:'#FFF8F0',ink:'#2B1D14',ac:'#B4472F',aci:'#FFF8F0',ac2:'#F2A65A',soft:'#F6E3CF',soft2:'#FBEEE1',muted:'#6B5547',lc:'rgba(43,29,20,.12)',df:"'Fraunces',Georgia,serif",dw:'600',dt:'-0.02em',r:'999px',ra:'28px'}},
    {id:'barber', name:'Northside Barber Co.', group:'beauty', kind:'Beauty and barber', look:'Bold and loud', art:'stripe',
     open:'Open today 9am–7pm', h:'Sharp cuts. No appointment needed.', tag:'Classic cuts, fades and hot-towel shaves. Walk-ins welcome all day.',
     cta:'Book a chair', cta2:'See prices', list:'Services',
     items:[['Haircut','$30'],['Skin fade','$35'],['Beard trim','$18'],['Cut and hot-towel shave','$45']],
     visitH:'Find the chair', visit:['Corner of Oak and 3rd','Monday to Saturday, 9am–7pm'],
     links:['Services','Barbers','Visit'],
     v:{bg:'#15151A',ink:'#F5F1E8',ac:'#F6B042',aci:'#15151A',ac2:'#C8102E',soft:'#24242C',soft2:'#1C1C22',muted:'#B4AFA6',lc:'rgba(245,241,232,.14)',df:"'Bricolage Grotesque','Arial Black',sans-serif",dw:'800',dt:'-0.04em',r:'6px',ra:'8px'}},
    {id:'florist', name:'Petal & Stem', group:'shop', kind:'Shop or florist', look:'Classic and elegant', art:'petal',
     open:'Open today 10am–6pm', h:'Flowers for every occasion.', tag:'Seasonal bouquets, wedding flowers and same-day local delivery.',
     cta:'Order flowers', cta2:'Weddings', list:'This week',
     items:[['Market bouquet','$35'],['Potted orchid','$42'],['Wedding consultation','Free'],['Local delivery','$10']],
     visitH:'Visit the shop', visit:['Elm Street, across from the park','Every day, 10am–6pm'],
     links:['Bouquets','Weddings','Delivery'],
     v:{bg:'#F7F5F0',ink:'#2A2E26',ac:'#2F4A3A',aci:'#F7F5F0',ac2:'#D98C8C',soft:'#E8E4D8',soft2:'#EFECE4',muted:'#5F6359',lc:'rgba(42,46,38,.14)',df:"'Fraunces',Georgia,serif",dw:'400',dt:'-0.025em',r:'2px',ra:'2px'}},
    {id:'repair', name:'FixIt Phone Repair', group:'services', kind:'Repairs and home services', look:'Clean and modern', art:'phone',
     open:'Open today 8am–5pm', h:'Your phone, fixed while you wait.', tag:'Screens, batteries and charging ports repaired in store. Free diagnostics.',
     cta:'Get a quote', cta2:'Directions', list:'Common fixes',
     items:[['Screen repair','from $79'],['Battery swap','$59'],['Charging port','$49'],['Diagnostics','Free']],
     visitH:'Drop in any time', visit:['Market Square, unit 4','Monday to Saturday, 8am–5pm'],
     links:['Repairs','Prices','Visit'],
     v:{bg:'#FFFFFF',ink:'#0F172A',ac:'#2563EB',aci:'#FFFFFF',ac2:'#93C5FD',soft:'#EEF2F7',soft2:'#F6F8FB',muted:'#526078',lc:'rgba(15,23,42,.1)',df:"'Geist',system-ui,sans-serif",dw:'600',dt:'-0.045em',r:'10px',ra:'18px'}},
    {id:'cafe', name:'Corner Cup Café', group:'food', kind:'Food and drink', look:'Warm and friendly', art:'cup',
     open:'Open today 6:30am–4pm', h:'Good coffee. Better company.', tag:'Espresso, pastries and the best window seat on the block.',
     cta:'See the menu', cta2:'Find us', list:'Favorites',
     items:[['Latte','$5'],['Cold brew','$5.50'],['Breakfast sandwich','$9'],['Seasonal pastry','$4']],
     visitH:'Pull up a chair', visit:['Corner of 5th and Pine','Every day, 6:30am–4pm'],
     links:['Menu','About','Visit'],
     v:{bg:'#F4EFE6',ink:'#3B2A20',ac:'#3B2A20',aci:'#F4EFE6',ac2:'#C98A2E',soft:'#E7DCCB',soft2:'#EDE5D8',muted:'#6E5D50',lc:'rgba(59,42,32,.14)',df:"'Bricolage Grotesque',system-ui,sans-serif",dw:'700',dt:'-0.035em',r:'999px',ra:'32px'}},
    {id:'lawn', name:'Greenline Lawn Care', group:'services', kind:'Repairs and home services', look:'Clean and modern', art:'lawn',
     open:'Booking this week', h:'A great lawn without the weekend work.', tag:'Mowing, edging and seasonal cleanups for homes across town.',
     cta:'Get a free quote', cta2:'Services', list:'Services',
     items:[['Weekly mowing','from $40'],['Edging and trimming','from $25'],['Spring cleanup','from $120'],['Leaf removal','from $90']],
     visitH:'Where we work', visit:['Homes across town and nearby','Monday to Saturday'],
     links:['Services','Pricing','Quote'],
     v:{bg:'#F3F7EE',ink:'#1B2E1B',ac:'#2F7A32',aci:'#FFFFFF',ac2:'#4E9A3F',soft:'#DCEBCB',soft2:'#E9F2DE',muted:'#4F6350',lc:'rgba(27,46,27,.12)',df:"'Geist',system-ui,sans-serif",dw:'700',dt:'-0.045em',r:'12px',ra:'20px'}}
  ];
  var BY = {};
  SAMPLES.forEach(function(s){ BY[s.id] = s; });

  function el(tag, cls, text){ var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function build(s){
    var ms = el('div', 'ms');
    ms.setAttribute('aria-hidden', 'true');
    var v = s.v;
    ['bg','ink','ac','aci','ac2','soft','soft2','muted','lc','df','dw','dt','r','ra'].forEach(function(k){ ms.style.setProperty('--' + k, v[k]); });
    var nav = el('div', 'ms-nav');
    nav.appendChild(el('span', 'ms-logo', s.name));
    var links = el('span', 'ms-links');
    s.links.forEach(function(l){ links.appendChild(el('span', null, l)); });
    nav.appendChild(links);
    nav.appendChild(el('span', 'ms-btn', s.cta));
    ms.appendChild(nav);

    var hero = el('div', 'ms-hero');
    var copy = el('div');
    copy.appendChild(el('span', 'ms-open', s.open));
    copy.appendChild(el('h4', 'ms-h', s.h));
    copy.appendChild(el('p', 'ms-tag', s.tag));
    var ctas = el('div', 'ms-ctas');
    ctas.appendChild(el('span', 'ms-btn', s.cta)); ctas.appendChild(el('span', 'ms-btn2', s.cta2));
    copy.appendChild(ctas);
    hero.appendChild(copy);
    hero.appendChild(el('div', 'ms-art art-' + s.art));
    ms.appendChild(hero);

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
    visit.appendChild(el('div', 'ms-map'));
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
      b.setAttribute('aria-label', 'Open the ' + s.name + ' sample design, ' + s.kind.toLowerCase() + ', ' + s.look.toLowerCase());
      var th = el('div', 'thumb');
      th.appendChild(build(s));
      b.appendChild(th);
      var meta = el('div', 'sample-meta');
      meta.appendChild(el('span', 'sample-name', s.name));
      meta.appendChild(el('span', 'sample-kind', s.kind + ', ' + s.look.toLowerCase()));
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
      if (st){ var n = cards.filter(function(c){ return !c.hidden; }).length; st.textContent = 'Showing ' + n + (n === 1 ? ' design' : ' designs'); }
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
          '<button type="button" class="icon-btn" data-step="-1" aria-label="Previous sample"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
          '<button type="button" class="icon-btn" data-step="1" aria-label="Next sample"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>' +
          '<button type="button" class="icon-btn" data-close aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div>' +
        '<div class="viewer-stage" id="viewer-stage"></div>' +
        '<div class="viewer-foot">' +
          '<p>A sample design. Your free demo is made for your business, with your name, photos and details.</p>' +
          '<button type="button" class="btn btn-ember" id="viewer-cta">Get one like this</button>' +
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
    document.getElementById('viewer-name').textContent = s.name;
    document.getElementById('viewer-kind').textContent = 'Sample design: ' + s.kind.toLowerCase() + ', ' + s.look.toLowerCase();
    vd.querySelectorAll('[data-device]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-device') === device)); });
    var stage = document.getElementById('viewer-stage');
    stage.textContent = '';
    stage.scrollTop = 0;
    if (device === 'desktop'){
      var f = el('div', 'frame-desk');
      var bar = el('div', 'browser-bar');
      bar.appendChild(el('i')); bar.appendChild(el('i')); bar.appendChild(el('i'));
      bar.appendChild(el('span', null, 'Sample design'));
      f.appendChild(bar);
      var wrap = el('div', 'frame-scale');
      wrap.appendChild(build(s));
      f.appendChild(wrap);
      stage.appendChild(f);
      fit();
    } else {
      var ph = el('div', 'frame-phone');
      var scr = el('div', 'phone-screen');
      scr.appendChild(build(s));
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
