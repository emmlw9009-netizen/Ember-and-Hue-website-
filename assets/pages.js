/* Ember & Hue inner pages: the homepage's header, reveal, press ripple, card tilt and accordions,
   plus the process line and the privacy contents. Questionnaires come from assets/flow.js. */
(function(){
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){ return document.getElementById(id); }

  // header gets its glass once the page moves
  var head = $('head');
  function onScroll(){ if (head) head.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // staggered reveal
  var els = document.querySelectorAll('.reveal, .step');
  els.forEach(function(el){
    if (!el.classList.contains('reveal')) return;
    var sibs = Array.prototype.filter.call(el.parentNode.children, function(c){ return c.classList.contains('reveal'); });
    var i = sibs.indexOf(el); if (i > 0) el.style.transitionDelay = Math.min(i * 90, 450) + 'ms';
  });
  if ('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -12% 0px', threshold:.12});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  // ripple + a tiny haptic tap on everything you can press
  document.addEventListener('pointerdown', function(e){
    var el = e.target.closest('.btn, .acc-btn');
    if (!el) return;
    var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    var s = document.createElement('span'); s.className = 'rp';
    s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
    el.appendChild(s); setTimeout(function(){ s.remove(); }, 700);
    if (e.pointerType === 'touch' && navigator.vibrate) navigator.vibrate(8);
  });

  // cards tilt toward the pointer
  if (!reduce && window.matchMedia('(hover:hover)').matches){
    document.querySelectorAll('.tilt').forEach(function(el){
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add('tilting'); el.style.setProperty('--tx', (-y * 7).toFixed(2) + 'deg'); el.style.setProperty('--ty', (x * 9).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function(){ el.classList.remove('tilting'); el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
    });
  }

  // accordions
  document.querySelectorAll('.acc').forEach(function(acc){
    var items = acc.querySelectorAll('.acc-item');
    function set(item, open){
      item.classList.toggle('open', open);
      item.querySelector('.acc-btn').setAttribute('aria-expanded', open);
      item.querySelector('.acc-panel').inert = !open;
    }
    items.forEach(function(item){
      set(item, item.classList.contains('open'));
      item.querySelector('.acc-btn').addEventListener('click', function(){ set(item, !item.classList.contains('open')); });
    });
  });

  // process: the line between the steps fills as you read down
  var steps = $('steps'), line = steps && steps.querySelector('.steps-line');
  if (line){
    var tick = false;
    var fill = function(){
      tick = false;
      var r = line.getBoundingClientRect(), mid = window.innerHeight * .6;
      var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      line.style.setProperty('--p', reduce ? 1 : p.toFixed(3));
    };
    window.addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(fill); } }, {passive:true});
    window.addEventListener('resize', fill); fill();
  }

  // privacy: contents follow the section you're reading
  var toc = document.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window){
    var map = {}; toc.forEach(function(a){ map[a.getAttribute('href').slice(1)] = a; });
    toc[0].classList.add('on');
    var seen = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting && map[e.target.id]){ toc.forEach(function(a){ a.classList.remove('on'); a.removeAttribute('aria-current'); }); map[e.target.id].classList.add('on'); map[e.target.id].setAttribute('aria-current', 'true'); }
      });
    }, {rootMargin:'-30% 0px -60% 0px'});
    Object.keys(map).forEach(function(id){ var s = $(id); if (s) seen.observe(s); });
  }

  // copy email
  var copy = $('copy-email'), copied = $('copied'), email = 'emberandhue22@gmail.com';
  if (copy) copy.addEventListener('click', function(){
    var done = function(){ copied.textContent = 'Copied ' + email; };
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function(){ copied.textContent = email; });
    else copied.textContent = email;
  });
  var yr = $('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
