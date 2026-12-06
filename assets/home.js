(function(){
  'use strict';
  var EH = window.EH;
  if (!EH) return;
  var MARK = EH.MARK, reduceMotion = EH.reduceMotion;

  /* Hero: the logo as 30 pieces you can drag, throw, break apart and recolor.
     It builds itself on load, then flows gently while idle. */
  (function(){
    var hero = document.getElementById('hero');
    var cv = document.getElementById('hero-canvas');
    var slot = document.getElementById('mark-slot');
    var breakBtn = document.getElementById('play-break');
    var colorBtn = document.getElementById('play-color');
    var palName = document.getElementById('pal-name');
    var dotsEl = document.getElementById('pal-dots');
    if (!hero || !cv || !slot || !breakBtn || !colorBtn) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var palDots = dotsEl ? dotsEl.children : [];

    /* ---------- colors ---------- */
    var PALETTES = [
      {name:'Ember & Hue'},
      {name:'Wildfire', warm:['#FFE29A','#B3261E'], seam:['#FFF4CC','#E85D04'], cool:['#FFC078','#C2410C']},
      {name:'Neon',     warm:['#FFB3F0','#C2189B'], seam:['#FFFFFF','#7B2CBF'], cool:['#9BF6FF','#0077B6']},
      {name:'Lagoon',   warm:['#B9FBC0','#2D6A4F'], seam:['#E9FFF9','#40916C'], cool:['#A0E7E5','#1F6F8B']},
      {name:'Sunrise',  warm:['#FFE5EC','#E63973'], seam:['#FFFFFF','#FF8FAB'], cool:['#FFF3B0','#E09F3E']},
      {name:'Midnight', warm:['#E0E1FF','#4C1DB8'], seam:['#F8F9FA','#4361EE'], cool:['#BDE0FE','#2952C9']},
      {name:'Ash',      warm:['#F3F1EC','#6E6A78'], seam:['#FFFFFF','#A9A5B3'], cool:['#D7D4DE','#5E5B66']}
    ];
    function hex(h){ h = h.replace('#',''); return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; }
    function mix(a, b, t){ return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; }
    function lighten(c, t){ return mix(c, [255,255,255], t); }
    function colorFor(pi, m){
      var P = PALETTES[pi];
      if (!P.warm) return hex(m[2]);
      var g = m[0] < 3 ? P.warm : (m[0] > 3 ? P.cool : P.seam);
      return mix(hex(g[0]), hex(g[1]), m[1] / 6);
    }
    function rgba(c, a){ return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }
    function clamp(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }

    /* ---------- tuning ---------- */
    var fine = window.matchMedia('(pointer:fine)').matches;
    var CALM = reduceMotion ? 0.5 : 1;      // how much the idle flow moves
    var REJOIN = 4500;                      // ms after the last touch before pieces fly home
    var MAX_SPARKS = fine ? 26 : 14;
    var SPARK_RATE = (fine ? 7 : 4) * CALM; // sparks per second while assembled

    /* ---------- state ---------- */
    var pal = 0, state = 'assembled', lastTouch = 0;
    var W = 0, H = 0, dpr = 1, pitch = 40, size = 34, cx = 0, cy = 0;
    var pointer = {x:0, y:0, in:false};
    var lean = {x:0, y:0};                  // eased lean toward the cursor
    var drag = null, down = null;
    var sparks = [], sparkDebt = 0;
    var laidOut = false;
    var t0 = performance.now();

    var pieces = MARK.map(function(m){
      var c = colorFor(0, m);
      return {m:m, x:0, y:0, vx:0, vy:0, a:0, va:0, free:false, rejoinAt:0,
              rgb:c.slice(), from:c.slice(), to:c.slice(), colorAt:0, colorT:1, born:0, hover:0};
    });

    function home(p){ return [cx + (p.m[0] - 3) * pitch, cy + (p.m[1] - 3) * pitch]; }

    /* ---------- layout ---------- */
    function layout(){
      var hr = hero.getBoundingClientRect(), sr = slot.getBoundingClientRect();
      if (!hr.width || !sr.width) return;
      var newDpr = Math.min(window.devicePixelRatio || 1, 2);
      var oldCx = cx, oldCy = cy;
      if (hr.width !== W || hr.height !== H || newDpr !== dpr){
        W = hr.width; H = hr.height; dpr = newDpr;
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      }
      pitch = sr.width / 8.2; size = pitch * 0.84;
      cx = sr.left - hr.left + sr.width / 2; cy = sr.top - hr.top + sr.height / 2;

      if (!laidOut){
        // start scattered across the visible hero, then build bottom row first
        laidOut = true;
        var vh = Math.min(H, window.innerHeight || H);
        pieces.forEach(function(p){
          p.x = size + Math.random() * Math.max(1, W - 2 * size);
          p.y = size + Math.random() * Math.max(1, vh - 2 * size);
          p.a = (Math.random() - 0.5) * 1.6;
          p.vx = (Math.random() - 0.5) * 0.8; p.vy = (Math.random() - 0.5) * 0.8;
          p.va = (Math.random() - 0.5) * 0.01;
          p.free = true;
          p.born = t0 + Math.random() * 200;
          p.rejoinAt = t0 + 500 + (6 - p.m[1]) * 120 + Math.abs(p.m[0] - 3) * 35 + Math.random() * 50;
        });
      } else {
        // the logo moved (resize, rotation): carry resting pieces with it
        var dx = cx - oldCx, dy = cy - oldCy;
        pieces.forEach(function(p){
          if (drag && drag.p === p) return;
          if (!p.free){ var h = home(p); p.x = h[0]; p.y = h[1]; p.vx = p.vy = 0; }
          else { p.x = clamp(p.x + dx, size / 2, W - size / 2); p.y = clamp(p.y + dy, size / 2, H - size / 2); }
        });
      }
      draw(performance.now(), 0);
      wake();
    }

    /* ---------- actions ---------- */
    function setPalette(next, ox, oy, now){
      pal = next;
      if (palName) palName.textContent = PALETTES[pal].name;
      pieces.forEach(function(p){
        p.from = p.rgb.slice();
        p.to = colorFor(pal, p.m);
        p.colorAt = now + Math.hypot(p.x - ox, p.y - oy) * 0.8;  // color spreads out from the click
        p.colorT = 0;
      });
      var sample = [MARK[12], MARK[14], MARK[16]];
      for (var k = 0; k < 3 && k < palDots.length; k++) palDots[k].style.background = rgba(colorFor(pal, sample[k]), 1);
    }

    function burst(ox, oy, now, strength){
      state = 'scattered'; lastTouch = now;
      breakBtn.textContent = 'Put it back together';
      var sc = pitch / 40;
      pieces.forEach(function(p){
        if (drag && drag.p === p) return;
        var dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy) || 1;
        var sp = (6 + Math.random() * 7) * sc * strength;
        p.vx += dx / d * sp + (Math.random() - 0.5) * 3 * sc;
        p.vy += dy / d * sp + (Math.random() - 0.5) * 3 * sc - 2 * sc;
        p.va += (Math.random() - 0.5) * 0.3;
        p.free = true; p.rejoinAt = 0;
      });
      wake();
    }
    function shock(ox, oy, now){
      lastTouch = now;
      var R = pitch * 6, sc = pitch / 40;
      pieces.forEach(function(p){
        if (drag && drag.p === p) return;
        var dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy) || 1;
        if (d < R){ var k = (1 - d / R) * 10 * sc; p.vx += dx / d * k; p.vy += dy / d * k; p.va += (Math.random() - 0.5) * 0.2; }
      });
      wake();
    }
    function reassemble(now){
      state = 'assembled';
      breakBtn.textContent = 'Break it apart';
      pieces.slice().sort(function(a, b){ return b.m[1] - a.m[1]; })
        .forEach(function(p, i){ if (p.free) p.rejoinAt = now + i * 25; });
      wake();
    }
    function remix(ox, oy){
      var now = performance.now();
      setPalette((pal + 1) % PALETTES.length, ox, oy, now);
      if (state === 'assembled') burst(ox, oy, now, 1); else shock(ox, oy, now);
    }

    /* ---------- drawing ---------- */
    function rrect(x, y, s, r){
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + s - r, y); ctx.quadraticCurveTo(x + s, y, x + s, y + r);
      ctx.lineTo(x + s, y + s - r); ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s);
      ctx.lineTo(x + r, y + s); ctx.quadraticCurveTo(x, y + s, x, y + s - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function step(now, f){
      if (state === 'scattered' && !drag && now - lastTouch > REJOIN) reassemble(now);
      var t = now - t0;

      // ease the lean toward the cursor so it never snaps
      var tx = 0, ty = 0;
      if (fine && pointer.in && !drag && state === 'assembled'){
        tx = clamp((pointer.x - cx) / (pitch * 8), -1, 1) * pitch * 0.3;
        ty = clamp((pointer.y - cy) / (pitch * 8), -1, 1) * pitch * 0.1;
      }
      var le = 1 - Math.pow(0.92, f);
      lean.x += (tx - lean.x) * le; lean.y += (ty - lean.y) * le;

      var R = pitch * 2.4;
      pieces.forEach(function(p){
        if (now < p.born) return;
        if (p.free && p.rejoinAt && now >= p.rejoinAt){ p.free = false; p.rejoinAt = 0; }

        // hover glow, eased
        var near = 0;
        if (fine && pointer.in && !drag){ var dd = Math.hypot(p.x - pointer.x, p.y - pointer.y); if (dd < R) near = 1 - dd / R; }
        p.hover += (near - p.hover) * (1 - Math.pow(0.8, f));

        // color fade
        if (p.colorT < 1 && now >= p.colorAt){
          p.colorT = Math.min(1, p.colorT + 0.06 * f);
          p.rgb = mix(p.from, p.to, p.colorT);
        }

        if (drag && drag.p === p) return;   // the pointer owns this one

        if (!p.free){
          var h = home(p), gx = h[0], gy = h[1];
          if (state === 'assembled'){
            var reach = (6 - p.m[1]) / 6;   // 0 at the base, 1 at the tip
            gx += Math.sin(t / 1700 - p.m[1] * 0.45) * pitch * 0.12 * reach * CALM + lean.x * reach;
            gy += Math.sin(t / 1300 - p.m[1] * 0.6 + p.m[0] * 0.3) * pitch * 0.04 * CALM + lean.y * reach;
            if (near > 0){
              // nearby pieces lean away from the cursor a touch
              var ddx = p.x - pointer.x, ddy = p.y - pointer.y, d2 = Math.hypot(ddx, ddy) || 1;
              gx += ddx / d2 * near * pitch * 0.12; gy += ddy / d2 * near * pitch * 0.12;
            }
          }
          p.vx += (gx - p.x) * 0.07 * f; p.vy += (gy - p.y) * 0.07 * f;
          var dmp = Math.pow(0.78, f); p.vx *= dmp; p.vy *= dmp;
          var ta = state === 'assembled' ? Math.sin(t / 1900 + p.m[0] * 0.7 + p.m[1] * 0.5) * 0.04 * CALM : 0;
          p.va += (ta - p.a) * 0.08 * f; p.va *= Math.pow(0.78, f);
        } else {
          var fr = Math.pow(0.985, f); p.vx *= fr; p.vy *= fr; p.va *= Math.pow(0.985, f);
          var ph = p.m[0] * 1.3 + p.m[1] * 2.1;   // slow drift so scattered pieces float
          p.vx += Math.sin(t / 1000 + ph) * 0.02 * f;
          p.vy += (Math.cos(t / 1200 + ph) * 0.02 - 0.006) * f;
        }
        p.x += p.vx * f; p.y += p.vy * f; p.a += p.va * f;
        if (p.free){
          var half = size / 2;
          if (p.x < half){ p.x = half; p.vx = Math.abs(p.vx) * 0.6; }
          if (p.x > W - half){ p.x = W - half; p.vx = -Math.abs(p.vx) * 0.6; }
          if (p.y < half){ p.y = half; p.vy = Math.abs(p.vy) * 0.6; }
          if (p.y > H - half){ p.y = H - half; p.vy = -Math.abs(p.vy) * 0.6; }
        }
      });

      // a few rising sparks from the tip
      var rate = state === 'assembled' ? SPARK_RATE : SPARK_RATE * 0.4;
      sparkDebt += rate * f / 60;
      while (sparkDebt >= 1){
        sparkDebt -= 1;
        if (sparks.length >= MAX_SPARKS) continue;
        var src = state === 'assembled' ? pieces[Math.floor(Math.random() * 11)] : pieces[Math.floor(Math.random() * pieces.length)];
        if (now < src.born) continue;
        var sc = pitch / 40;
        sparks.push({x: src.x + (Math.random() - 0.5) * size * 0.8, y: src.y - size * 0.4,
          vx: (Math.random() - 0.5) * 0.3 * sc, vy: -(0.5 + Math.random() * 0.7) * sc,
          r: (1.1 + Math.random() * 1.3) * Math.max(0.8, sc), life: 0, span: 90 + Math.random() * 80,
          ph: Math.random() * 6.28, c: src.rgb.slice()});
      }
      for (var i = sparks.length - 1; i >= 0; i--){
        var s = sparks[i];
        s.life += f;
        if (s.life >= s.span || s.y < -10){ sparks.splice(i, 1); continue; }
        s.x += (s.vx + Math.sin(t / 700 + s.ph) * 0.15) * f; s.y += s.vy * f;
      }
    }

    function draw(now){
      var t = now - t0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!laidOut) return;

      // steady, softly breathing glow behind the flame
      var breath = 1 + 0.05 * Math.sin(t / 2400) * CALM;
      var gr = pitch * (state === 'assembled' ? 4.6 : 3.6);
      [[-1.2, 0.6, pieces[12].rgb, 0.16], [1.2, 0.6, pieces[16].rgb, 0.16], [0, -1.2, pieces[0].rgb, 0.10]].forEach(function(g){
        var gx = cx + g[0] * pitch, gy = cy + g[1] * pitch;
        var grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grad.addColorStop(0, rgba(g[2], g[3] * breath));
        grad.addColorStop(1, rgba(g[2], 0));
        ctx.fillStyle = grad; ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
      });

      // outlines where pieces belong, while they are away
      var half = size / 2, rad = size * 0.24;
      if (state === 'scattered'){
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(243,241,236,0.10)';
        pieces.forEach(function(p){
          var h = home(p);
          if (Math.hypot(p.x - h[0], p.y - h[1]) > pitch * 0.6){ rrect(h[0] - half + 0.5, h[1] - half + 0.5, size - 1, rad); ctx.stroke(); }
        });
      }

      // the pieces (the dragged one last, so it sits on top)
      var order = drag ? pieces.filter(function(p){ return p !== drag.p; }).concat([drag.p]) : pieces;
      order.forEach(function(p){
        if (now < p.born) return;
        var alpha = Math.min(1, (now - p.born) / 300);
        var dragged = drag && drag.p === p;
        var col = p.rgb;
        if (state === 'assembled' && !p.free && p.m[1] <= 2){
          // the tip shimmers slowly
          col = lighten(col, 0.08 * (0.5 + 0.5 * Math.sin(t / 1100 + p.m[0] * 1.4 + p.m[1] * 1.9)) * CALM);
        }
        if (p.hover > 0.01) col = lighten(col, p.hover * 0.2);
        var breathe = (state === 'assembled' && !p.free) ? 1 + 0.02 * CALM * Math.sin(t / 1500 - p.m[1] * 0.5) : 1;
        var s = size * (dragged ? 1.1 : breathe * (1 + p.hover * 0.08));
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.shadowColor = rgba(p.rgb, 0.45);
        ctx.shadowBlur = size * (0.3 + p.hover * 0.35 + (dragged ? 0.3 : 0));
        ctx.fillStyle = rgba(col, alpha);
        rrect(-s / 2, -s / 2, s, s * 0.24); ctx.fill();
        ctx.restore();
      });

      // sparks: fade in and out smoothly, no flicker
      ctx.globalCompositeOperation = 'lighter';
      sparks.forEach(function(s){
        var k = s.life / s.span;
        var a = Math.sin(Math.PI * k) * 0.55;
        var r = s.r * 3;
        var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
        g.addColorStop(0, 'rgba(255,240,210,' + a + ')');
        g.addColorStop(0.35, rgba(s.c, a * 0.6));
        g.addColorStop(1, rgba(s.c, 0));
        ctx.fillStyle = g; ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
      });
      ctx.globalCompositeOperation = 'source-over';
    }

    /* ---------- loop: runs only while the hero is on screen ---------- */
    var raf = 0, last = 0, onScreen = true;
    function running(){ return onScreen && !document.hidden; }
    function wake(){ if (!raf && running()){ last = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(now){
      raf = 0;
      if (!running()) return;
      var f = clamp((now - last) / 16.67, 0, 2.5); last = now;
      step(now, f);
      draw(now);
      raf = requestAnimationFrame(frame);
    }

    /* ---------- input ---------- */
    function local(e){ var r = hero.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
    function hit(pt){
      var now = performance.now();
      for (var i = pieces.length - 1; i >= 0; i--){
        var p = pieces[i];
        if (now >= p.born && Math.abs(pt.x - p.x) < size * 0.7 && Math.abs(pt.y - p.y) < size * 0.7) return p;
      }
      return null;
    }
    function inCopy(e){ return !!(e.target.closest && e.target.closest('.hero-copy, .play-bar')); }

    hero.addEventListener('pointerdown', function(e){
      if (e.button > 0) return;
      if (e.target.closest && e.target.closest('a, button, input, label, select, textarea')) return;
      var pt = local(e), p = hit(pt);
      if (!p && inCopy(e)) return;
      var now = performance.now();
      down = {x: pt.x, y: pt.y, t: now};
      if (p){
        e.preventDefault();
        drag = {p: p, ox: p.x - pt.x, oy: p.y - pt.y, lt: now};
        p.vx = p.vy = 0;
        try { hero.setPointerCapture(e.pointerId); } catch(err){}
        hero.style.cursor = 'grabbing';
      }
      lastTouch = now;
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
        drag.p.x = nx; drag.p.y = ny; drag.p.a *= 0.85;
        drag.lt = now; lastTouch = now;
      } else if (fine){
        hero.style.cursor = hit(pt) ? 'grab' : (inCopy(e) ? '' : 'pointer');
      }
    });
    function release(e, cancelled){
      var pt = local(e), now = performance.now();
      var tap = down && !cancelled && Math.hypot(pt.x - down.x, pt.y - down.y) < 7 && now - down.t < 450;
      if (drag){
        var p = drag.p;
        if (now - drag.lt > 80){ p.vx = 0; p.vy = 0; }   // held still before letting go: no throw
        var cap = pitch * 0.9, sp = Math.hypot(p.vx, p.vy);
        if (sp > cap){ p.vx *= cap / sp; p.vy *= cap / sp; }
        p.free = state === 'scattered';
        p.va = (Math.random() - 0.5) * 0.2;
        drag = null;
        hero.style.cursor = fine ? 'grab' : '';
      }
      if (tap) remix(pt.x, pt.y);
      down = null; lastTouch = now;
      wake();
    }
    hero.addEventListener('pointerup', function(e){ release(e, false); });
    hero.addEventListener('pointercancel', function(e){ release(e, true); });
    hero.addEventListener('pointerleave', function(){ if (!drag) pointer.in = false; });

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
      new IntersectionObserver(function(es){ onScreen = es[0].isIntersecting; wake(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', wake);
    if ('ResizeObserver' in window){ var ro = new ResizeObserver(function(){ layout(); }); ro.observe(hero); ro.observe(slot); }
    else window.addEventListener('resize', layout);

    setPalette(0, 0, 0, 0);
    pieces.forEach(function(p){ p.colorT = 1; });
    layout();
  })();

})();
