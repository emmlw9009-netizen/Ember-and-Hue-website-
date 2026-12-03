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
  function makeCard(s, copy){
    var b = el('button', 'sample');
    b.type = 'button';
    b.setAttribute('data-id', s.id);
    b.setAttribute('data-group', s.group);
    if (copy){
      /* Repeats that keep the band seamless: clickable, but hidden from screen readers and the tab order */
      b.setAttribute('aria-hidden', 'true');
      b.tabIndex = -1;
      b.setAttribute('data-copy', '');
    } else {
      b.setAttribute('aria-label', 'Open the ' + s.tname + ' template, for ' + s.fits.toLowerCase());
    }
    var th = el('div', 'thumb');
    th.appendChild(build(s));
    b.appendChild(th);
    var meta = el('div', 'sample-meta');
    meta.appendChild(el('span', 'sample-name', s.tname));
    meta.appendChild(el('span', 'sample-kind', s.fits));
    b.appendChild(meta);
    b.addEventListener('click', function(){ openViewer(s.id, b); });
    if (!copy) cards.push(b);
    return b;
  }
  function watch(b){
    var th = b.querySelector('.thumb');
    if (ro) ro.observe(th); else th.style.setProperty('--s', (th.clientWidth / 1100).toFixed(4));
  }

  document.querySelectorAll('[data-samples]').forEach(function(grid){
    var ids = grid.getAttribute('data-samples');
    var list = ids === 'all' ? SAMPLES : ids.split(',').map(function(id){ return BY[id]; }).filter(Boolean);
    list.forEach(function(s){ var b = makeCard(s); grid.appendChild(b); watch(b); });
  });

  /* Band: every template in one row that keeps gliding sideways.
     It eases to a stop on hover, keyboard focus, touch and while a preview is open,
     can be dragged or flung, and rests completely when it is off screen. */
  var bands = [];
  document.querySelectorAll('[data-band]').forEach(function(band){
    var track = el('div', 'band-track');
    band.appendChild(track);
    function addSet(copy, before){ SAMPLES.forEach(function(s){ var b = makeCard(s, copy); track.insertBefore(b, before || null); watch(b); }); }
    addSet(false);

    if (EH.reduceMotion){ band.classList.add('is-still'); return; }
    /* copies on both sides of the real cards, so any position of the loop looks the same */
    addSet(true, track.firstChild);
    addSet(true);

    var x = 0, v = 0, setW = 0, last = 0, raf = 0, onScreen = false;
    var hover = false, holding = false, focusHold = false, viewing = false;
    var drag = null, quietUntil = 0, aim = null;

    function speed(){ return window.innerWidth < 700 ? 30 : 42; }
    function measure(){
      var all = track.children, n = SAMPLES.length;
      setW = all[n].offsetLeft - all[0].offsetLeft;
      /* enough repeats to cover very wide screens */
      while (setW && track.scrollWidth - 2 * setW < band.clientWidth + 40) addSet(true);
    }
    /* rest the loop between one and two sets in; shifting by a whole set is invisible */
    function wrapX(){ if (!setW) return; while (x <= -2 * setW) x += setW; while (x > -setW) x -= setW; }
    function paint(){ track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; }
    function stopped(){ return hover || holding || focusHold || viewing || drag; }

    function frame(t){
      raf = 0;
      var dt = last ? Math.min(0.064, (t - last) / 1000) : 0;
      last = t;
      if (!drag){
        var goal = stopped() ? 0 : speed();
        v += (goal - v) * (1 - Math.exp(-dt * (Math.abs(v) > speed() * 1.5 ? 2.2 : 3.2)));
        x -= v * dt;
        if (aim !== null){
          var d = aim - x; x += d * (1 - Math.exp(-dt * 9));
          if (Math.abs(d) < 0.5){ x = aim; aim = null; }
        }
        /* while a real card has keyboard focus, keep it (not a copy) in view */
        if (!focusHold) wrapX();
        paint();
      }
      /* keep running while moving, settling, or on screen */
      if (onScreen && (Math.abs(v) > 0.05 || !stopped() || aim !== null || drag)) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function wake(){ if (!raf && onScreen){ last = 0; raf = requestAnimationFrame(frame); } }

    /* start with the first template lined up under the heading */
    function align(){
      var head = band.parentNode.querySelector('.section-head');
      measure();
      x = head ? Math.round(head.getBoundingClientRect().left - band.getBoundingClientRect().left) : 0;
      if (setW) x -= setW;
      wrapX(); paint();
    }
    align();
    if ('ResizeObserver' in window){
      var w0 = band.clientWidth;
      new ResizeObserver(function(){ if (Math.abs(band.clientWidth - w0) > 1){ w0 = band.clientWidth; measure(); wrapX(); paint(); } }).observe(band);
    }
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ onScreen = es[0].isIntersecting; if (onScreen) wake(); }, {rootMargin: '80px 0px'}).observe(band);
    } else { onScreen = true; wake(); }
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) wake(); });

    band.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse'){ hover = true; wake(); } });
    band.addEventListener('pointerleave', function(e){ if (e.pointerType === 'mouse'){ hover = false; wake(); } });

    /* keyboard: hold still while a card has visible focus, and slide it into view */
    band.addEventListener('focusin', function(e){
      var c = e.target.closest('.sample');
      if (!c || !c.matches(':focus-visible')) return;
      focusHold = true;
      var br = band.getBoundingClientRect(), cr = c.getBoundingClientRect(), pad = Math.min(96, br.width * 0.09), delta = 0;
      if (cr.left < br.left + pad) delta = br.left + pad - cr.left;
      else if (cr.right > br.right - pad) delta = (br.right - pad) - cr.right;
      if (delta && setW){
        /* jump by whole sets (looks identical), then ease the last stretch */
        var jump = Math.round(delta / setW) * setW;
        x += jump; paint();
        aim = x + (delta - jump);
      }
      wake();
    });
    band.addEventListener('focusout', function(e){
      if (!band.contains(e.relatedTarget)){ focusHold = false; wake(); }
    });

    /* drag and fling, with a tap still opening the template */
    band.addEventListener('pointerdown', function(e){
      if (e.button !== 0) return;
      holding = true; quietUntil = 0; aim = null;
      drag = {id: e.pointerId, touch: e.pointerType !== 'mouse', t0: e.timeStamp, x0: e.clientX, y0: e.clientY, px: e.clientX, pt: e.timeStamp, vel: 0, live: false};
      wake();
    });
    band.addEventListener('pointermove', function(e){
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.live){
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)){ end(e, true); return; }
        if (Math.abs(dx) < 8) return;
        drag.live = true;
        band.classList.add('is-dragging');
        try { band.setPointerCapture(e.pointerId); } catch(err){}
      }
      var step = e.clientX - drag.px, dtm = Math.max(1, e.timeStamp - drag.pt);
      drag.vel = 0.8 * (step / dtm * 1000) + 0.2 * drag.vel;
      drag.px = e.clientX; drag.pt = e.timeStamp;
      x += step; wrapX(); paint();
    });
    function end(e, cancelled){
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.live){
        var fresh = e && e.timeStamp - drag.pt < 80;
        v = fresh ? Math.max(-2400, Math.min(2400, -drag.vel)) : 0;
      }
      /* a drag, or a finger held down to stop the band, is not a tap */
      if (drag.live || (drag.touch && e && e.timeStamp - drag.t0 > 450)) quietUntil = (e ? e.timeStamp : performance.now()) + 400;
      drag = null; holding = false;
      band.classList.remove('is-dragging');
      wake();
    }
    band.addEventListener('pointerup', function(e){ end(e); });
    band.addEventListener('pointercancel', function(e){ end(e, true); });
    band.addEventListener('lostpointercapture', function(e){ end(e, true); });
    /* a drag is not a tap */
    band.addEventListener('click', function(e){ if (e.timeStamp < quietUntil){ e.preventDefault(); e.stopPropagation(); quietUntil = 0; } }, true);
    band.addEventListener('dragstart', function(e){ e.preventDefault(); });

    bands.push({setViewing: function(on){ viewing = on; if (!on) hover = band.matches(':hover'); wake(); }});
  });
  function bandsViewing(on){ bands.forEach(function(b){ b.setViewing(on); }); }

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
      if (e.target === vd || e.target.closest('[data-close]')) return shut();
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
    vd.addEventListener('cancel', function(e){ e.preventDefault(); shut(); });
    vd.addEventListener('close', function(){
      closing = false;
      clearZoom();
      bandsViewing(false);
      try { history.replaceState(null, '', location.pathname + location.hash); } catch(err){}
      var back = opener;
      /* a repeated band card is hidden from assistive tech, so return focus to the real one */
      if (back && back.hasAttribute('data-copy')){
        back = cards.filter(function(c){ return c.getAttribute('data-id') === back.getAttribute('data-id'); })[0] || null;
      }
      if (back && document.contains(back)) back.focus({preventScroll: true});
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
  /* Zoom: the tapped preview lifts out of the page and grows into the viewer; closing flies it back */
  var EASE = 'cubic-bezier(.16,1,.3,1)', anims = [], ghost = null, hiddenThumb = null, closing = false;
  function canZoom(){ return !EH.reduceMotion && typeof Element.prototype.animate === 'function'; }
  function onScreen(r){ return r.width > 0 && r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight; }
  function run(node, frames, opts){ if (!node) return null; var a = node.animate(frames, opts); anims.push(a); return a; }
  function clearZoom(){
    anims.forEach(function(a){ try { a.cancel(); } catch(err){} });
    anims = [];
    if (ghost){ ghost.remove(); ghost = null; }
    if (hiddenThumb){ hiddenThumb.style.visibility = ''; hiddenThumb = null; }
    if (vd) vd.classList.remove('is-zooming');
  }
  /* after a finished zoom: drop the ghost and show the card again; finished fades are left to end on their own */
  function settleZoom(){
    if (ghost){ ghost.remove(); ghost = null; }
    if (hiddenThumb){ hiddenThumb.style.visibility = ''; hiddenThumb = null; }
    anims = anims.filter(function(a){ return a.playState !== 'finished' || a.effect && a.effect.pseudoElement; });
  }
  function targetBox(){
    var t = vd.querySelector('.frame-scale') || vd.querySelector('.phone-screen');
    return t ? t.getBoundingClientRect() : null;
  }
  function makeGhost(th, r){
    var g = th.cloneNode(true);
    g.classList.add('zoom-ghost');
    g.setAttribute('aria-hidden', 'true');
    g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
    g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    g.style.visibility = 'visible';
    vd.appendChild(g);
    return g;
  }
  /* how much of the ghost's bottom to hide so it never spills past the preview area */
  function cutFor(from, to, k){
    var st = vd.querySelector('.viewer-stage'), sr = st && st.getBoundingClientRect();
    if (!sr) return 0;
    var bottom = Math.min(sr.bottom, window.innerHeight);
    return Math.max(0, from.height - (bottom - to.top) / k);
  }
  function chrome(){ return [vd.querySelector('.viewer-top'), vd.querySelector('.viewer-foot')]; }
  function fadeBackdrop(from, to, ms){
    try { anims.push(vd.animate({opacity: [from, to]}, {duration: ms, easing: 'ease-out', fill: 'forwards', pseudoElement: '::backdrop'})); } catch(err){}
  }
  function zoomIn(th, from){
    var to = targetBox();
    if (!to || !to.width){ clearZoom(); return; }
    var k = to.width / from.width, tx = to.left - from.left, ty = to.top - from.top, D = 640;
    var cs = getComputedStyle(vd);
    ghost = makeGhost(th, from);
    hiddenThumb = th; th.style.visibility = 'hidden';
    var cut = cutFor(from, to, k), rr = parseFloat(getComputedStyle(th).borderTopLeftRadius) || 0;
    var fly = run(ghost, [
      {transform: 'none', clipPath: 'inset(0px 0px 0px 0px round ' + rr + 'px)'},
      {transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')', clipPath: 'inset(0px 0px ' + cut.toFixed(1) + 'px 0px round ' + (rr / k).toFixed(2) + 'px)'}
    ], {duration: D, easing: EASE, fill: 'forwards'});
    var lift = run(ghost, [{opacity: 1}, {opacity: 0}], {duration: 70, delay: D, easing: 'linear', fill: 'forwards'});
    run(vd, {backgroundColor: ['rgba(27,26,33,0)', cs.backgroundColor], borderColor: ['rgba(0,0,0,0)', cs.borderTopColor], boxShadow: ['0 0 0 0 rgba(0,0,0,0)', cs.boxShadow]}, {duration: 380, easing: 'ease-out'});
    fadeBackdrop(0, 1, 380);
    run(vd.querySelector('.viewer-stage'), [{opacity: 0}, {opacity: 1}], {duration: 320, delay: 120, easing: 'ease-out', fill: 'backwards'});
    run(vd.querySelector('.frame-desk, .frame-phone'), [{opacity: 0}, {opacity: 1}], {duration: 240, delay: D - 300, easing: 'ease-out', fill: 'backwards'});
    chrome().forEach(function(c){ run(c, [{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 320, delay: 220, easing: EASE, fill: 'backwards'}); });
    lift.finished.then(function(){ if (!closing) settleZoom(); }).catch(function(){});
  }
  function cardFor(id){
    var best = null, bd = Infinity, cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    document.querySelectorAll('.sample[data-id="' + id + '"]').forEach(function(c){
      if (c.hidden || (vd && vd.contains(c))) return;
      var th = c.querySelector('.thumb'), r = th && th.getBoundingClientRect();
      if (!r || !onScreen(r) || r.left < 0 || r.right > window.innerWidth) return;
      var d = Math.abs(r.left + r.width / 2 - cx) + Math.abs(r.top + r.height / 2 - cy);
      if (d < bd){ bd = d; best = th; }
    });
    return best;
  }
  function shut(){
    if (!vd || !vd.open || closing) return;
    var th = canZoom() ? cardFor(cur) : null, fr = th && targetBox();
    if (!th || !fr || !fr.width){ vd.close(); return; }
    closing = true;
    clearZoom();
    vd.classList.add('is-zooming');
    var to = th.getBoundingClientRect(), k = fr.width / to.width, D = 460;
    ghost = makeGhost(th, to);
    hiddenThumb = th; th.style.visibility = 'hidden';
    var cut = cutFor(to, fr, k), rr = parseFloat(getComputedStyle(th).borderTopLeftRadius) || 0;
    var fly = run(ghost, [
      {transform: 'translate(' + (fr.left - to.left) + 'px,' + (fr.top - to.top) + 'px) scale(' + k + ')', clipPath: 'inset(0px 0px ' + cut.toFixed(1) + 'px 0px round ' + (rr / k).toFixed(2) + 'px)'},
      {transform: 'none', clipPath: 'inset(0px 0px 0px 0px round ' + rr + 'px)'}
    ], {duration: D, easing: EASE, fill: 'forwards'});
    run(vd.querySelector('.frame-scale, .phone-screen'), [{opacity: 0}, {opacity: 0}], {duration: D, fill: 'forwards'});
    run(vd.querySelector('.frame-desk, .frame-phone'), [{opacity: 1, backgroundColor: 'transparent'}, {opacity: 0, backgroundColor: 'transparent'}], {duration: 150, easing: 'ease-in', fill: 'forwards'});
    run(vd.querySelector('.viewer-stage'), [{opacity: 1}, {opacity: 0}], {duration: 200, easing: 'ease-in', fill: 'forwards'});
    chrome().forEach(function(c){ run(c, [{opacity: 1}, {opacity: 0}], {duration: 160, easing: 'ease-in', fill: 'forwards'}); });
    run(vd, {backgroundColor: ['rgba(27,26,33,0)'], borderColor: ['rgba(0,0,0,0)'], boxShadow: ['0 0 0 0 rgba(0,0,0,0)']}, {duration: 260, easing: 'ease-out', fill: 'forwards'});
    fadeBackdrop(1, 0, 320);
    fly.finished.then(function(){ if (vd.open) vd.close(); }, function(){ if (vd.open) vd.close(); });
  }

  function openViewer(id, from){
    if (!BY[id]) return;
    if (!vd) makeViewer();
    clearZoom(); closing = false;
    opener = from || document.activeElement;
    cur = id;
    device = window.innerWidth < 700 ? 'phone' : 'desktop';
    var th = from && from.querySelector && from.querySelector('.thumb');
    var fromBox = th && th.getBoundingClientRect();
    var zoom = canZoom() && fromBox && onScreen(fromBox);
    if (zoom) vd.classList.add('is-zooming');
    bandsViewing(true);
    if (typeof vd.showModal === 'function') vd.showModal(); else vd.setAttribute('open', '');
    render();
    if (zoom) zoomIn(th, fromBox);
    var pressed = vd.querySelector('[data-device][aria-pressed="true"]');
    if (pressed) pressed.focus({preventScroll: true});
  }

  var q = /[?&]s=([a-z]+)/.exec(location.search);
  if (q && BY[q[1]]) openViewer(q[1], cards.filter(function(c){ return c.getAttribute('data-id') === q[1]; })[0]);
})();
