(function(){
  'use strict';
  var EH = window.EH;
  if (!EH) return;
  var MARK = EH.MARK, reduceMotion = EH.reduceMotion, open = EH.openFlow;

  /* Hero: the logo as 30 physical pieces you can break, throw and recolor */
  (function(){
    var hero = document.getElementById('hero');
    var cv = document.getElementById('hero-canvas');
    var slot = document.getElementById('mark-slot');
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var breakBtn = document.getElementById('play-break');
    var colorBtn = document.getElementById('play-color');
    var palName = document.getElementById('pal-name');
    var palDots = document.getElementById('pal-dots').children;

    var PALETTES = [
      {name:'Ember & Hue'},
      {name:'Wildfire', warm:['#FFE29A','#B3261E'], seam:['#FFF4CC','#E85D04'], cool:['#FFC078','#C2410C']},
      {name:'Neon', warm:['#FFB3F0','#C2189B'], seam:['#FFFFFF','#7B2CBF'], cool:['#9BF6FF','#0077B6']},
      {name:'Lagoon', warm:['#B9FBC0','#2D6A4F'], seam:['#E9FFF9','#40916C'], cool:['#A0E7E5','#1F6F8B']},
      {name:'Sunrise', warm:['#FFE5EC','#E63973'], seam:['#FFFFFF','#FF8FAB'], cool:['#FFF3B0','#E09F3E']},
      {name:'Midnight', warm:['#E0E1FF','#4C1DB8'], seam:['#F8F9FA','#4361EE'], cool:['#BDE0FE','#2952C9']},
      {name:'Ash', warm:['#F3F1EC','#6E6A78'], seam:['#FFFFFF','#A9A5B3'], cool:['#D7D4DE','#5E5B66']}
    ];
    function hex(h){ h = h.replace('#',''); return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; }
    function mixHex(a, b, t){ var x = hex(a), y = hex(b); return [x[0]+(y[0]-x[0])*t, x[1]+(y[1]-x[1])*t, x[2]+(y[2]-x[2])*t]; }
    function colorFor(pi, m){
      var P = PALETTES[pi];
      if (!P.warm) return hex(m[2]);
      var g = m[0] < 3 ? P.warm : (m[0] > 3 ? P.cool : P.seam);
      return mixHex(g[0], g[1], m[1] / 6);
    }
    function rgb(c, a){ return 'rgba(' + (c[0]|0) + ',' + (c[1]|0) + ',' + (c[2]|0) + ',' + a + ')'; }

    var pal = 0, state = 'assembled', lastTouch = 0, REJOIN = 5200;
    var W = 0, H = 0, dpr = 1, pitch = 40, size = 34, cx = 0, cy = 0;
    var pointer = {x:-9999, y:-9999, in:false, fine:window.matchMedia('(pointer:fine)').matches};
    var drag = null, down = null;
    var start = performance.now();
    var pieces = MARK.map(function(m, i){
      var c = colorFor(0, m);
      return {m:m, x:0, y:0, vx:0, vy:0, a:0, va:0, free:false, rejoinAt:0,
              rgb:c.slice(), to:c.slice(), colorAt:0, born: reduceMotion ? 0 : start + (6 - m[1]) * 70 + Math.random() * 160, placed:false};
    });

    function home(p){ return [cx + (p.m[0] - 3) * pitch, cy + (p.m[1] - 3) * pitch]; }

    function layout(){
      var hr = hero.getBoundingClientRect(), sr = slot.getBoundingClientRect();
      if (!hr.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hr.width; H = hr.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      pitch = sr.width / 8.2; size = pitch * 0.86;
      cx = sr.left - hr.left + sr.width / 2; cy = sr.top - hr.top + sr.height / 2;
      pieces.forEach(function(p){
        if (!p.placed){
          var h = home(p);
          if (reduceMotion){ p.x = h[0]; p.y = h[1]; }
          else {
            var ang = Math.random() * Math.PI * 2, r = Math.max(W, H) * (0.45 + Math.random() * 0.35);
            p.x = h[0] + Math.cos(ang) * r; p.y = h[1] + Math.sin(ang) * r;
            p.a = (Math.random() - 0.5) * 3;
          }
          p.placed = true;
        }
      });
      wake();
    }

    function setPalette(next, ox, oy, now){
      pal = next;
      var P = PALETTES[pal];
      palName.textContent = P.name;
      pieces.forEach(function(p){
        p.to = colorFor(pal, p.m);
        p.colorAt = now + Math.hypot(p.x - ox, p.y - oy) * 0.9;
      });
      var sample = [MARK[12], MARK[14], MARK[16]];
      for (var k = 0; k < 3; k++) palDots[k].style.background = rgb(colorFor(pal, sample[k]), 1);
    }

    function burst(ox, oy, now, strength){
      state = 'scattered'; lastTouch = now;
      breakBtn.textContent = 'Put it back together';
      var sc = pitch / 40;
      pieces.forEach(function(p){
        if (p === (drag && drag.p)) return;
        var dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy) || 1;
        var sp = (9 + Math.random() * 12) * sc * strength;
        p.vx += dx / d * sp + (Math.random() - 0.5) * 6 * sc;
        p.vy += dy / d * sp + (Math.random() - 0.5) * 6 * sc - 3 * sc;
        p.va += (Math.random() - 0.5) * 0.6;
        p.free = true; p.rejoinAt = 0;
      });
      wake();
    }
    function shock(ox, oy, now){
      lastTouch = now;
      var R = pitch * 7, sc = pitch / 40;
      pieces.forEach(function(p){
        var dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy) || 1;
        if (d < R){ var k = (1 - d / R) * 16 * sc; p.vx += dx / d * k; p.vy += dy / d * k; p.va += (Math.random() - 0.5) * 0.4; }
      });
      wake();
    }
    function reassemble(now){
      state = 'assembled';
      breakBtn.textContent = 'Break it apart';
      pieces.slice().sort(function(a, b){ return b.m[1] - a.m[1]; }).forEach(function(p, i){ p.rejoinAt = now + i * 28; });
      wake();
    }
    function remix(ox, oy){
      var now = performance.now();
      setPalette((pal + 1) % PALETTES.length, ox, oy, now);
      if (state === 'assembled') burst(ox, oy, now, 1); else shock(ox, oy, now);
    }

    function rrect(x, y, s, r){
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + s - r, y); ctx.quadraticCurveTo(x + s, y, x + s, y + r);
      ctx.lineTo(x + s, y + s - r); ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s);
      ctx.lineTo(x + r, y + s); ctx.quadraticCurveTo(x, y + s, x, y + s - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    var raf = 0, last = 0, visible = true;
    function wake(){ if (!raf && visible){ last = performance.now(); raf = requestAnimationFrame(frame); } }

    function frame(now){
      raf = 0;
      var f = Math.min(3, (now - last) / 16.67); last = now;
      if (state === 'scattered' && !drag && now - lastTouch > REJOIN) reassemble(now);
      var half = size / 2, rad = size * 0.24, R = pitch * 2.4;
      var anyFree = false;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // where each piece belongs, shown while it is away
      ctx.lineWidth = 1;
      pieces.forEach(function(p){
        var h = home(p);
        if (Math.hypot(p.x - h[0], p.y - h[1]) > pitch * 0.6){
          ctx.strokeStyle = 'rgba(243,241,236,0.10)';
          rrect(h[0] - half + 0.5, h[1] - half + 0.5, size - 1, rad); ctx.stroke();
        }
      });

      pieces.forEach(function(p){
        if (now < p.born) return;
        var h = home(p);
        if (p.free && p.rejoinAt && now >= p.rejoinAt){ p.free = false; p.rejoinAt = 0; }
        if (drag && drag.p === p){
          // position is set by the pointer
        } else if (!p.free){
          p.vx += (h[0] - p.x) * 0.05 * f; p.vy += (h[1] - p.y) * 0.05 * f;
          if (pointer.in && pointer.fine && !drag && !reduceMotion){
            var dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy);
            if (d < R && d > 0.01){ var k = (1 - d / R) * 1.5 * f; p.vx += dx / d * k; p.vy += dy / d * k; }
          }
          var dmp = Math.pow(0.8, f); p.vx *= dmp; p.vy *= dmp;
          p.va += -p.a * 0.08 * f; p.va *= Math.pow(0.78, f);
        } else {
          anyFree = true;
          var fr = Math.pow(0.986, f); p.vx *= fr; p.vy *= fr; p.va *= Math.pow(0.985, f);
        }
        if (!(drag && drag.p === p)){
          p.x += p.vx * f; p.y += p.vy * f; p.a += p.va * f;
          if (p.free){
            if (p.x < half){ p.x = half; p.vx = Math.abs(p.vx) * 0.72; }
            if (p.x > W - half){ p.x = W - half; p.vx = -Math.abs(p.vx) * 0.72; }
            if (p.y < half){ p.y = half; p.vy = Math.abs(p.vy) * 0.72; }
            if (p.y > H - half){ p.y = H - half; p.vy = -Math.abs(p.vy) * 0.72; }
          }
        }
        if (now >= p.colorAt){ var t = Math.min(1, 0.14 * f); for (var c = 0; c < 3; c++) p.rgb[c] += (p.to[c] - p.rgb[c]) * t; }

        var alpha = reduceMotion ? 1 : Math.min(1, (now - p.born) / 260);
        var col = p.rgb, flare = 0;
        if (state === 'assembled' && !reduceMotion && p.m[1] <= 2 && !p.free){
          flare = Math.max(0, Math.sin(now / 420 + p.m[0] * 1.7 + p.m[1] * 2.3));
          col = [p.rgb[0] + (255 - p.rgb[0]) * flare * 0.22, p.rgb[1] + (255 - p.rgb[1]) * flare * 0.22, p.rgb[2] + (255 - p.rgb[2]) * flare * 0.22];
        }
        var speed = Math.hypot(p.vx, p.vy);
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.shadowColor = rgb(p.rgb, 0.55 + flare * 0.3);
        ctx.shadowBlur = size * (0.25 + flare * 0.55 + Math.min(0.6, speed / 30));
        ctx.fillStyle = rgb(col, alpha);
        var s = (drag && drag.p === p) ? size * 1.12 : size;
        rrect(-s / 2, -s / 2, s, s * 0.24); ctx.fill();
        ctx.restore();
      });

      wake();
    }

    function local(e){ var r = hero.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
    function hit(pt){
      for (var i = pieces.length - 1; i >= 0; i--){
        var p = pieces[i];
        if (Math.abs(pt.x - p.x) < size * 0.7 && Math.abs(pt.y - p.y) < size * 0.7) return p;
      }
      return null;
    }
    function inCopy(e){ return !!(e.target.closest && e.target.closest('.hero-copy, .play-bar')); }

    hero.addEventListener('pointerdown', function(e){
      if (e.button > 0) return;
      if (e.target.closest && e.target.closest('a, button, input, label')) return;
      var pt = local(e), p = hit(pt);
      if (!p && inCopy(e)) return;
      down = {x: pt.x, y: pt.y, t: performance.now(), id: e.pointerId};
      if (p){
        e.preventDefault();
        drag = {p: p, ox: p.x - pt.x, oy: p.y - pt.y, lx: pt.x, ly: pt.y, lt: performance.now()};
        p.vx = p.vy = 0;
        try { hero.setPointerCapture(e.pointerId); } catch(err){}
        hero.style.cursor = 'grabbing';
      }
      lastTouch = performance.now();
      wake();
    });
    hero.addEventListener('pointermove', function(e){
      var pt = local(e);
      pointer.x = pt.x; pointer.y = pt.y; pointer.in = true;
      if (drag){
        var now = performance.now(), dt = Math.max(1, now - drag.lt) / 16.67;
        var nx = pt.x + drag.ox, ny = pt.y + drag.oy;
        drag.p.vx = drag.p.vx * 0.4 + ((nx - drag.p.x) / dt) * 0.6;
        drag.p.vy = drag.p.vy * 0.4 + ((ny - drag.p.y) / dt) * 0.6;
        drag.p.x = nx; drag.p.y = ny; drag.p.a = drag.p.a * 0.85;
        drag.lt = now; lastTouch = now;
      } else if (pointer.fine){
        hero.style.cursor = hit(pt) ? 'grab' : (inCopy(e) ? '' : 'pointer');
      }
      wake();
    });
    function release(e, cancelled){
      var pt = local(e), now = performance.now();
      var tap = down && !cancelled && Math.hypot(pt.x - down.x, pt.y - down.y) < 7 && now - down.t < 450;
      if (drag){
        var p = drag.p;
        if (now - drag.lt > 80){ p.vx = 0; p.vy = 0; }
        var cap = pitch * 1.2, sp = Math.hypot(p.vx, p.vy);
        if (sp > cap){ p.vx *= cap / sp; p.vy *= cap / sp; }
        p.free = state === 'scattered';
        p.va = (Math.random() - 0.5) * 0.3;
        drag = null;
        hero.style.cursor = pointer.fine ? 'grab' : '';
      }
      if (tap) remix(pt.x, pt.y);
      down = null; lastTouch = now;
      wake();
    }
    hero.addEventListener('pointerup', function(e){ release(e, false); });
    hero.addEventListener('pointercancel', function(e){ release(e, true); });
    hero.addEventListener('pointerleave', function(){ pointer.in = false; });

    breakBtn.addEventListener('click', function(){
      var now = performance.now();
      if (state === 'assembled') burst(cx, cy + pitch, now, 1.1); else reassemble(now);
    });
    colorBtn.addEventListener('click', function(){
      var now = performance.now();
      setPalette((pal + 1) % PALETTES.length, cx, cy, now);
      if (state === 'scattered') lastTouch = now;
      wake();
    });

    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if (visible) wake(); }).observe(hero);
    }
    if ('ResizeObserver' in window){ var ro = new ResizeObserver(layout); ro.observe(hero); ro.observe(slot); }
    else window.addEventListener('resize', layout);
    setPalette(0, 0, 0, 0);
    layout();
  })();

  /* Phone sketch */
  var TYPES = {
    bakery:  {bg:'#E8743B', ink:'#2B2A33', open:'Open today 7am–3pm', tag:'Fresh bread and pastries, baked every morning on Main Street.', cta:'Call to order', h:'Popular',
              list:[['Sourdough loaf','$8'],['Cinnamon buns','$4'],['Custom cakes','from $45']], kind:'Food and drink'},
    barber:  {bg:'#2B2A33', ink:'#F6B042', open:'Open today 9am–7pm', tag:'Classic cuts and hot-towel shaves. Walk-ins welcome.', cta:'Book a chair', h:'Services',
              list:[['Haircut','$30'],['Beard trim','$18'],['Cut + shave','$45']], kind:'Beauty and barber'},
    florist: {bg:'#C8D9B8', ink:'#2B2A33', open:'Open today 10am–6pm', tag:'Seasonal bouquets, wedding flowers and same-day delivery.', cta:'Order flowers', h:'This week',
              list:[['Market bouquet','$35'],['Potted orchid','$42'],['Local delivery','$10']], kind:'Shop or florist'},
    repair:  {bg:'#3F5C7A', ink:'#ECEBF0', open:'Open today 8am–5pm', tag:'Phones, laptops and small appliances fixed while you wait.', cta:'Get a quote', h:'Common fixes',
              list:[['Screen repair','from $79'],['Battery swap','$59'],['Diagnostics','Free']], kind:'Repairs and home services'},
    cafe:    {bg:'#F6B042', ink:'#2B2A33', open:'Open today 6:30am–4pm', tag:'Good coffee, good company, and the best window seat on the block.', cta:'See the menu', h:'Favorites',
              list:[['Latte','$5'],['Breakfast sandwich','$9'],['Cold brew','$5.50']], kind:'Food and drink'}
  };
  var bizName = document.getElementById('biz-name');
  var screen = document.getElementById('screen');
  function currentType(){ var c = document.querySelector('input[name="type"]:checked'); return TYPES[c ? c.value : 'bakery']; }
  function renderPhone(){
    var t = currentType();
    screen.style.setProperty('--s-bg', t.bg);
    screen.style.setProperty('--s-ink', t.ink);
    document.getElementById('s-name').textContent = bizName.value.trim() || 'Your business';
    document.getElementById('s-open').textContent = t.open;
    document.getElementById('s-tag').textContent = t.tag;
    document.getElementById('s-a1').textContent = t.cta;
    document.getElementById('s-h').textContent = t.h;
    var ul = document.getElementById('s-list'); ul.textContent = '';
    t.list.forEach(function(r){
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = r[0]; b.textContent = r[1]; li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
  }
  bizName.addEventListener('input', renderPhone);
  document.querySelectorAll('input[name="type"]').forEach(function(r){ r.addEventListener('change', renderPhone); });
  renderPhone();

  document.getElementById('make-real').addEventListener('click', function(e){
    var c = document.querySelector('input[name="type"]:checked');
    open('demo', {business: bizName.value.trim(), kind: TYPES[c ? c.value : 'bakery'].kind}, e.currentTarget);
  });
})();
