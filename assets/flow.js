/* Ember & Hue click-through flows: free demo, buy a website, waitlist.
   One question per screen, answers saved after every step (people can leave and pick up where they left off),
   and a live preview of their demo site that fills in as they answer.
   Delivery is the same as the current emberandhue.com site: FormSubmit to emberandhue22@gmail.com,
   with the site's own PHP mailer (/api/send.php on the Hostinger server) as the backup, retries,
   and an outbox that re-sends anything that failed the next time the visitor opens the site. */
(function(){
  'use strict';

  // FormSubmit's private alias for emberandhue22@gmail.com (already activated for emberandhue.com).
  var ENDPOINT = 'https://formsubmit.co/ajax/692f753dd37952cdff36dddc3716bd4c';
  var BACKUP = '/api/send.php';
  var KEY = 'eh2-flow-';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var GOAL_STEP = {id:'goal', label:'Goals', type:'multi', q:'What should your new site do best?', hint:'Pick all that apply.', options:['Get more phone calls','Take bookings and appointments','Show my menu or services','Sell products online','Show up on Google','Look more professional',{v:'Something else', other:true, placeholder:'Tell us what else it should do'}]};
  var LOOK_STEP = {id:'look', label:'Look', type:'choice', q:'Which look feels like you?', options:[
    {v:'Warm and friendly', pic:{bg:'#FFF4E8', ink:'#3B2418', ac:'#D9622B', f:"'Fraunces',Georgia,serif", r:'999px', w:'400'}},
    {v:'Clean and modern', pic:{bg:'#FFFFFF', ink:'#111827', ac:'#2563EB', f:"'Geist',system-ui,sans-serif", r:'6px', w:'600'}},
    {v:'Bold and loud', pic:{bg:'#15151A', ink:'#F5F1E8', ac:'#F6B042', f:"'Bricolage Grotesque','Arial Black',sans-serif", r:'3px', w:'800'}},
    {v:'Classic and elegant', pic:{bg:'#F5F2EA', ink:'#2A2E26', ac:'#2F4A3A', f:"'Fraunces',Georgia,serif", r:'0', w:'400'}},
    {v:'Something else', other:true, placeholder:'Describe the look you want'}
  ]};
  var KIND_STEP = {id:'kind', label:'Type of business', type:'choice', typeFirst:true, q:'What kind of business is it?', placeholder:'For example: dog grooming, auto shop', hint:'Type it in your own words, or tap one below.', options:['Restaurant or café','Salon or barber','Home services','Retail shop']};
  var CURRENT_STEP = {id:'current', label:'Current website', type:'choice', q:'Do you have a website right now?', options:['No, not yet','Yes, but it needs work','Yes, and I want a new one']};
  var BIZ_STEP = {id:'business', label:'Business', type:'text', q:"What's your business called?", placeholder:"Rosa's Bakery", autocomplete:'organization', err:'Enter your business name to continue.'};

  var FLOWS = {
    demo: {
      title: 'Your free demo site', request: 'Free demo site', subject: 'New demo site request', review: true, submitLabel: 'Send my request',
      steps: [
        BIZ_STEP, KIND_STEP, CURRENT_STEP, GOAL_STEP, LOOK_STEP,
        {id:'notes', label:'Notes', type:'textarea', optional:true, q:'Anything else we should know?', hint:'Optional. Ideas, colors, websites you like, or anything on your mind.', placeholder:'Type your notes here'},
        {id:'name', label:'Your name', type:'text', q:"Nice. What's your name?", placeholder:'First and last name', autocomplete:'name', err:'Enter your name so we know who to address.'},
        {id:'email', label:'Email', type:'email', q:'Where should we send your demo?', hint:"We'll email your demo site to this address.", placeholder:'you@business.com', autocomplete:'email'},
        {id:'phone', label:'Phone', type:'tel', q:"Want a text when it's ready?", hint:"Optional. We'll email you either way.", placeholder:'(555) 555-0123', autocomplete:'tel', optional:true}
      ],
      done: function(a){ return {title:'Your demo is on the way', body:'Thanks, ' + firstWord(a.name) + ". We'll start on a demo site for " + a.business + ' and send it to ' + a.email + '.'}; }
    },
    buy: {
      title: 'Buy a website', request: 'Website order', subject: 'New website order', review: true, submitLabel: 'Place my order',
      steps: [
        {id:'plan', label:'Plan', type:'choice', q:'Which plan would you like?', hint:'Not sure? Pick the last option and we will help you choose.', options:[
          {v:'Starter', sub:'$299.99 one-time'},
          {v:'Full site', sub:'$499.99 one-time'},
          {v:'Full site + Care', sub:'$499.99, then $25 a month. Most chosen'},
          {v:'Help me choose', sub:"We'll recommend the right plan"}
        ]},
        BIZ_STEP, KIND_STEP, CURRENT_STEP, GOAL_STEP, LOOK_STEP,
        {id:'timing', label:'Timeline', type:'choice', q:'When would you like your site live?', options:['As soon as possible','Within a month','In one to three months','No set date yet']},
        {id:'notes', label:'Notes', type:'textarea', optional:true, q:'Anything else we should know?', hint:'Optional. Pages you need, colors, websites you like, or anything else.', placeholder:'Type your notes here'},
        {id:'name', label:'Your name', type:'text', q:"What's your name?", placeholder:'First and last name', autocomplete:'name', err:'Enter your name so we know who to address.'},
        {id:'email', label:'Email', type:'email', q:'Where should we send your estimate?', hint:"We'll email your full estimate and cost breakdown to this address.", placeholder:'you@business.com', autocomplete:'email'},
        {id:'phone', label:'Phone', type:'tel', q:'Best phone number to reach you?', hint:'Optional, but it helps if we have a quick question.', placeholder:'(555) 555-0123', autocomplete:'tel', optional:true}
      ],
      done: function(a){ return {title:'Thank you for your order', body:'Thanks, ' + firstWord(a.name) + ". We've received your order for " + a.business + " and we're getting started. We'll be in touch soon at " + a.email + ' with a full estimate and a clear breakdown of all costs. Nothing is charged until you have reviewed and approved it.', ref:a.ref}; }
    },
    waitlist: {
      title: 'Join the waitlist', request: 'Waitlist', subject: 'New waitlist signup', review: false, submitLabel: 'Join the waitlist',
      steps: [
        {id:'name', label:'Name', type:'text', q:"What's your first name?", placeholder:'Your first name', autocomplete:'given-name', err:'Enter your first name to continue.'},
        {id:'email', label:'Email', type:'email', q:'What email should we use?', hint:"We'll only email you about Ember & Hue openings and news.", placeholder:'you@business.com', autocomplete:'email'},
        {id:'interest', label:'Interested in', type:'choice', q:'What are you most interested in?', options:['A new website','Updating my current site','Monthly site care','Just curious for now']}
      ],
      done: function(a){ return {title:"You're on the list", body:'Thanks, ' + firstWord(a.name) + ". We'll email " + a.email + ' when there is news.'}; }
    }
  };

  /* ---------- helpers ---------- */
  function $(id){ return document.getElementById(id); }
  function el(tag, attrs, text){
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function(k){ if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  function load(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }
  function store(k, v){ try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function firstWord(s){ return String(s || '').trim().split(/\s+/)[0] || 'friend'; }
  function optV(o){ return typeof o === 'string' ? o : o.v; }
  function findOpt(st, v){ for (var i = 0; i < st.options.length; i++) if (optV(st.options[i]) === v) return st.options[i]; return null; }
  function isOther(st, v){ var o = findOpt(st, v); return !!(o && o.other); }

  /* ---------- state ---------- */
  var S = {flow:null, cfg:null, i:0, a:{}, mode:'step', dir:1, sending:false, opener:null, done:null};
  var root, card, stage, errBox, backBtn, nextBtn, countEl, titleEl, barEl, savedEl, hp, pill;

  function save(){
    if (!S.flow || S.mode === 'done') return;
    store(KEY + S.flow, {i:S.i, a:S.a, t:Date.now()});
    if (savedEl){ savedEl.classList.remove('on'); void savedEl.offsetWidth; savedEl.classList.add('on'); }
  }
  function answered(st){
    var v = S.a[st.id];
    if (Array.isArray(v)) return v.length > 0;
    return v != null && String(v).trim() !== '';
  }
  function answerText(st){
    var v = S.a[st.id], other = (S.a[st.id + '_other'] || '').trim();
    if (st.type === 'multi'){
      var list = (Array.isArray(v) ? v : []).map(function(x){ return isOther(st, x) && other ? x + ': ' + other : x; });
      return list.join(', ') || '(none)';
    }
    if (st.type === 'choice' && v && isOther(st, v)) return other ? v + ': ' + other : v;
    if (v == null || String(v).trim() === '') return st.optional ? '(skipped)' : '';
    return String(v).trim();
  }
  function validate(st){
    var v = S.a[st.id], s = typeof v === 'string' ? v.trim() : v;
    if (st.type === 'email'){
      if (!s) return 'Enter your email address to continue.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return "That email address doesn't look complete. Check it for typos.";
      return '';
    }
    if (st.type === 'tel'){
      if (!s) return st.optional ? '' : 'Enter a phone number to continue.';
      if (s.replace(/\D/g, '').length < 7) return 'Enter a phone number with the area code, or skip this step.';
      return '';
    }
    if (st.type === 'multi'){
      if (!Array.isArray(v) || !v.length) return 'Pick at least one to continue.';
      if (v.some(function(x){ return isOther(st, x); }) && !(S.a[st.id + '_other'] || '').trim()) return 'Tell us a little about "Something else", or untick it.';
      return '';
    }
    if (st.type === 'choice'){
      if (!s) return st.typeFirst ? 'Type your kind of business, or tap one below.' : 'Pick one to continue.';
      if (isOther(st, s) && !(S.a[st.id + '_other'] || '').trim()) return 'Describe it in a few words to continue.';
      return '';
    }
    if (!s && !st.optional) return st.err || 'Please answer to continue.';
    return '';
  }

  /* ---------- live preview of their demo ---------- */
  var PHOTOS = {
    food:'1604908552986-eb22824b2150', cafe:'1598959652545-c0230cdbb01f', beauty:'1585747860715-2ba37e788b70',
    home:'1764969370921-7c8df49171cd', repair:'1639776738932-956082f0b704', shop:'1523693916903-027d144a2b7d'
  };
  function photoFor(kind){
    var k = String(kind || '').toLowerCase();
    if (/caf|coffee|tea|juice/.test(k)) return PHOTOS.cafe;
    if (/rest|food|bak|pizza|deli|bar\b|grill|kitchen|cater|truck/.test(k)) return PHOTOS.food;
    if (/salon|barb|hair|nail|beauty|spa|lash|brow|tattoo|groom/.test(k)) return PHOTOS.beauty;
    if (/repair|phone|computer|auto|mechanic|tech|fix/.test(k)) return PHOTOS.repair;
    if (/home|lawn|clean|plumb|roof|paint|landscap|hvac|electric|handy|pest|pool|tree/.test(k)) return PHOTOS.home;
    if (/retail|shop|store|flor|flower|boutique|gift|book|cloth/.test(k)) return PHOTOS.shop;
    return k ? PHOTOS.cafe : PHOTOS.food;
  }
  function ctasFor(goals, kind){
    var food = /rest|caf|food|bak|coffee|pizza|deli/i.test(kind || '');
    var map = {'Get more phone calls':'Call now', 'Take bookings and appointments':'Book online', 'Show my menu or services': food ? 'See the menu' : 'Our services', 'Sell products online':'Shop online', 'Show up on Google':'Get directions'};
    var out = []; (goals || []).forEach(function(g){ if (map[g] && out.indexOf(map[g]) < 0) out.push(map[g]); });
    if (!out.length) out = ['Call now', 'Visit us'];
    if (out.length < 2) out.push(out[0] === 'Call now' ? 'Visit us' : 'Call now');
    return out.slice(0, 2);
  }
  function slug(s){ return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 26); }
  function updatePreview(){
    var a = S.a, page = $('fp-page'); if (!page) return;
    var name = (a.business || '').trim() || (S.flow === 'waitlist' ? 'Ember & Hue' : 'Your business');
    var kindTxt = (a.kind && isOther(KIND_STEP, a.kind) ? a.kind_other : a.kind) || '';
    $('fp-name').textContent = name; $('fp-h').textContent = name;
    $('fp-url').textContent = (slug(a.business) || 'yourbusiness') + '.com';
    $('fp-kind').textContent = kindTxt ? kindTxt : 'Open today';
    var img = $('fp-img'), want = 'https://images.unsplash.com/photo-' + photoFor(kindTxt) + '?auto=format&fit=crop&w=760&h=420&q=70';
    if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    var c = ctasFor(a.goal, kindTxt);
    $('fp-b1').textContent = c[0]; $('fp-b2').textContent = c[1]; $('fp-cta').textContent = c[0];
    var o = a.look && findOpt(LOOK_STEP, a.look), pic = (o && o.pic) || LOOK_STEP.options[0].pic;
    page.style.setProperty('--pbg', pic.bg); page.style.setProperty('--pink', pic.ink); page.style.setProperty('--pac', pic.ac);
    page.style.setProperty('--pf', pic.f); page.style.setProperty('--pr', pic.r); page.style.setProperty('--pw', pic.w || '600');
    $('fp-map').hidden = !(a.goal || []).some(function(g){ return g === 'Show up on Google'; });
    // how far along: answered required steps
    var steps = S.cfg ? S.cfg.steps : [], got = 0;
    steps.forEach(function(st, k){ if (answered(st) || (st.optional && (k < S.i || S.mode === 'review'))) got++; });
    var pct = S.mode === 'done' ? 100 : Math.min(S.mode === 'review' ? 96 : 92, Math.round(got / Math.max(1, steps.length) * 100));
    $('fp-pct').textContent = pct + '% ready';
    root.querySelector('.fp-top b').textContent = S.flow === 'buy' ? 'Your site, taking shape' : 'Your demo, taking shape';
    $('fp-ring').style.setProperty('--p', pct);
    var checks = $('fp-list').children;
    var map = [['business'], ['kind'], ['goal'], ['look'], ['name', 'email']];
    for (var i = 0; i < checks.length; i++){
      var ok = map[i].every(function(id){ var st = steps.filter(function(x){ return x.id === id; })[0]; return st ? answered(st) : false; });
      checks[i].classList.toggle('ok', ok);
    }
  }

  /* ---------- building the dialog ---------- */
  function build(){
    if (root) return;
    var fl = document.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap';
    document.head.appendChild(fl);
    root = el('div', {'class':'fl', id:'fl', hidden:''});
    root.innerHTML =
      '<div class="fl-scrim" data-close></div>' +
      '<div class="fl-card glass" role="dialog" aria-modal="true" aria-labelledby="fl-title">' +
        '<div class="fl-head"><b id="fl-title"></b><span class="fl-count" id="fl-count"></span><button type="button" class="fl-x" data-close>Close</button></div>' +
        '<div class="fl-bar" aria-hidden="true"><i id="fl-bar"></i></div>' +
        '<div class="fl-body">' +
          '<div class="fl-main"><div class="fl-stage" id="fl-stage"></div><p class="fl-err" id="fl-err" role="alert"></p></div>' +
          '<aside class="fp" aria-hidden="true">' +
            '<div class="fp-top"><span class="fp-ring" id="fp-ring"></span><div><b>Your demo, taking shape</b><span id="fp-pct">0% ready</span></div></div>' +
            '<div class="fp-win"><div class="fp-bar"><i></i><i></i><i></i><span id="fp-url">yourbusiness.com</span></div>' +
              '<div class="fp-page" id="fp-page"><div class="fp-nav"><b id="fp-name">Your business</b><em id="fp-cta">Call now</em></div>' +
                '<div class="fp-hero"><img id="fp-img" alt=""><div class="fp-copy"><small id="fp-kind">Open today</small><strong id="fp-h">Your business</strong><div class="fp-btns"><em id="fp-b1">Call now</em><em id="fp-b2" class="ln">Visit us</em></div></div></div>' +
                '<div class="fp-row"><span>Hours</span><span>Photos</span><span id="fp-map" hidden>On Google Maps</span></div>' +
              '</div></div>' +
            '<ul class="fp-list" id="fp-list"><li>Your name on it</li><li>Built for your trade</li><li>Buttons for what matters</li><li>Your look</li><li>Where to send it</li></ul>' +
          '</aside>' +
        '</div>' +
        '<div class="fl-foot"><button type="button" class="fl-back" id="fl-back">Back</button><span class="fl-saved" id="fl-saved">Progress saved</span><button type="button" class="fl-next" id="fl-next">Continue</button></div>' +
        '<label class="fl-hp" aria-hidden="true">Leave this empty <input type="text" id="fl-hp" tabindex="-1" autocomplete="off"></label>' +
      '</div>';
    document.body.appendChild(root);
    card = root.querySelector('.fl-card'); stage = $('fl-stage'); errBox = $('fl-err'); backBtn = $('fl-back'); nextBtn = $('fl-next');
    countEl = $('fl-count'); titleEl = $('fl-title'); barEl = $('fl-bar'); savedEl = $('fl-saved'); hp = $('fl-hp');
    root.addEventListener('click', function(e){ if (e.target.closest('[data-close]')) close(); });
    backBtn.addEventListener('click', back);
    nextBtn.addEventListener('click', function(){ if (S.mode === 'review') submit(); else next(); });
    root.addEventListener('keydown', function(e){
      if (e.key === 'Escape'){ e.preventDefault(); close(); return; }
      if (e.key === 'Tab'){
        var f = Array.prototype.filter.call(card.querySelectorAll('button, input, textarea, a[href]'), function(n){ return n.offsetParent !== null && n.id !== 'fl-hp'; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); }
      }
    });
  }

  function focusSoon(n){ setTimeout(function(){ if (n && root && !root.hidden) n.focus({preventScroll:true}); }, reduce ? 0 : 60); }
  function showErr(msg){ errBox.textContent = msg || ''; errBox.classList.toggle('on', !!msg); }

  function render(){
    var cfg = S.cfg, n = cfg.steps.length;
    titleEl.textContent = cfg.title;
    showErr('');
    stage.innerHTML = '';
    var wrap = el('div', {'class':'fl-pane ' + (S.dir < 0 ? 'from-l' : 'from-r')});
    stage.appendChild(wrap);
    var foot = true;
    if (S.mode === 'step'){
      countEl.textContent = 'Question ' + (S.i + 1) + ' of ' + n + (S.i === 0 && n > 5 ? ' · about a minute' : '');
      barEl.style.width = (S.i / n * 100) + '%';
      renderStep(cfg.steps[S.i], wrap);
    } else if (S.mode === 'review'){
      countEl.textContent = 'Last step: check your answers'; barEl.style.width = '96%';
      renderReview(wrap);
    } else if (S.mode === 'resume'){
      countEl.textContent = ''; barEl.style.width = (S.i / n * 100) + '%';
      renderResume(wrap); foot = false;
    } else if (S.mode === 'done'){
      countEl.textContent = ''; barEl.style.width = '100%';
      renderDone(wrap); foot = false;
    } else if (S.mode === 'error'){
      countEl.textContent = ''; renderError(wrap); foot = false;
    }
    root.querySelector('.fl-foot').hidden = !foot;
    if (foot){
      backBtn.style.visibility = (S.mode === 'review' || S.i > 0) ? 'visible' : 'hidden';
      var st = cfg.steps[S.i], last = S.i === n - 1;
      if (S.mode === 'review') nextBtn.textContent = cfg.submitLabel;
      else if (st.optional && !answered(st)) nextBtn.textContent = last && !cfg.review ? cfg.submitLabel : 'Skip';
      else nextBtn.textContent = last ? (cfg.review ? 'Review my answers' : cfg.submitLabel) : 'Continue';
      nextBtn.disabled = false;
    }
    updatePreview();
  }

  function refreshNext(){
    if (S.mode !== 'step') return;
    var cfg = S.cfg, st = cfg.steps[S.i], last = S.i === cfg.steps.length - 1;
    if (st.optional) nextBtn.textContent = answered(st) ? (last ? (cfg.review ? 'Review my answers' : cfg.submitLabel) : 'Continue') : (last && !cfg.review ? cfg.submitLabel : 'Skip');
  }

  function renderStep(st, wrap){
    var q = el('h3', {'class':'fl-q', id:'fl-q', tabindex:'-1'}, st.q);
    wrap.appendChild(q);
    if (st.hint) wrap.appendChild(el('p', {'class':'fl-hint', id:'fl-hint'}, st.hint));
    var first = null;

    function textInput(type){
      var inp = el(type === 'textarea' ? 'textarea' : 'input', {
        'class':'fl-in', id:'fl-in', 'aria-labelledby':'fl-q', 'aria-describedby': st.hint ? 'fl-hint' : null,
        type: type === 'textarea' ? null : (type === 'email' ? 'email' : (type === 'tel' ? 'tel' : 'text')),
        inputmode: type === 'email' ? 'email' : (type === 'tel' ? 'tel' : null),
        autocomplete: st.autocomplete || 'off', placeholder: st.placeholder || null, maxlength: type === 'textarea' ? 1500 : 120, rows: type === 'textarea' ? 5 : null
      });
      inp.value = S.a[st.id] || '';
      inp.addEventListener('input', function(){ S.a[st.id] = inp.value; showErr(''); refreshNext(); updatePreview(); });
      inp.addEventListener('change', save);
      if (type !== 'textarea') inp.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); next(); } });
      return inp;
    }

    if (st.type === 'text' || st.type === 'email' || st.type === 'tel' || st.type === 'textarea'){
      first = textInput(st.type); wrap.appendChild(first);
    } else if (st.type === 'choice' && st.typeFirst){
      first = textInput('text'); wrap.appendChild(first);
      var chips = el('div', {'class':'fl-chips', role:'group', 'aria-label':'Common answers'});
      st.options.forEach(function(o){
        var v = optV(o), b = el('button', {type:'button', 'class':'fl-chip', 'aria-pressed': String(S.a[st.id] === v)}, v);
        b.addEventListener('click', function(){
          S.a[st.id] = v; first.value = v; save(); updatePreview();
          chips.querySelectorAll('.fl-chip').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
          setTimeout(next, reduce ? 0 : 240);
        });
        chips.appendChild(b);
      });
      first.addEventListener('input', function(){ chips.querySelectorAll('.fl-chip').forEach(function(x){ x.setAttribute('aria-pressed', String(x.textContent === first.value)); }); });
      wrap.appendChild(chips);
    } else {
      var multi = st.type === 'multi';
      var grid = el('div', {'class':'fl-opts' + (st.id === 'look' ? ' looks' : ''), role: multi ? 'group' : 'radiogroup', 'aria-labelledby':'fl-q'});
      var otherBox = null;
      var cur = function(){ return multi ? (Array.isArray(S.a[st.id]) ? S.a[st.id] : []) : S.a[st.id]; };
      var isOn = function(v){ var c = cur(); return multi ? c.indexOf(v) >= 0 : c === v; };
      st.options.forEach(function(o){
        var v = optV(o);
        var b = el('button', {type:'button', 'class':'fl-opt', role: multi ? null : 'radio'});
        if (multi) b.setAttribute('aria-pressed', String(isOn(v))); else b.setAttribute('aria-checked', String(isOn(v)));
        if (typeof o === 'object' && o.pic){
          var sw = el('span', {'class':'fl-look'});
          sw.style.cssText = '--lbg:' + o.pic.bg + ';--link:' + o.pic.ink + ';--lac:' + o.pic.ac + ';--lf:' + o.pic.f + ';--lr:' + o.pic.r + ';--lw:' + (o.pic.w || '600');
          sw.innerHTML = '<b>Aa</b><i></i><i class="s"></i><em></em>';
          b.appendChild(sw);
        }
        var txt = el('span', {'class':'fl-opt-t'}); txt.appendChild(el('b', null, v));
        if (typeof o === 'object' && o.sub) txt.appendChild(el('small', null, o.sub));
        b.appendChild(txt);
        b.appendChild(el('span', {'class':'fl-tick', 'aria-hidden':'true'}));
        b.addEventListener('click', function(){
          showErr('');
          if (multi){
            var list = cur().slice(), at = list.indexOf(v);
            if (at >= 0) list.splice(at, 1); else list.push(v);
            S.a[st.id] = list; b.setAttribute('aria-pressed', String(at < 0));
            if (o.other && otherBox){ otherBox.hidden = at >= 0; if (at < 0) otherBox.querySelector('input').focus(); }
            save(); updatePreview();
          } else {
            S.a[st.id] = v;
            grid.querySelectorAll('.fl-opt').forEach(function(x){ x.setAttribute('aria-checked', String(x === b)); });
            if (otherBox) otherBox.hidden = !o.other;
            save(); updatePreview();
            if (o.other) otherBox.querySelector('input').focus();
            else setTimeout(next, reduce ? 0 : 260);
          }
        });
        grid.appendChild(b);
        if (!first) first = b;
      });
      wrap.appendChild(grid);
      var oo = st.options.filter(function(o){ return o.other; })[0];
      if (oo){
        otherBox = el('div', {'class':'fl-other'});
        var oi = el('input', {'class':'fl-in', type:'text', placeholder:oo.placeholder, 'aria-label':oo.placeholder, maxlength:200, autocomplete:'off'});
        oi.value = S.a[st.id + '_other'] || '';
        oi.addEventListener('input', function(){ S.a[st.id + '_other'] = oi.value; showErr(''); });
        oi.addEventListener('change', save);
        oi.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); next(); } });
        otherBox.appendChild(oi);
        otherBox.hidden = !isOn(oo.v);
        wrap.appendChild(otherBox);
      }
      var on = grid.querySelector('[aria-checked="true"],[aria-pressed="true"]'); if (on) first = on;
    }
    focusSoon(first || q);
  }

  function renderReview(wrap){
    var q = el('h3', {'class':'fl-q', id:'fl-q', tabindex:'-1'}, 'Does this look right?');
    wrap.appendChild(q);
    wrap.appendChild(el('p', {'class':'fl-hint'}, 'Tap Edit to change anything. Nothing is sent until you press ' + S.cfg.submitLabel + '.'));
    var dl = el('dl', {'class':'fl-review'});
    S.cfg.steps.forEach(function(st, k){
      var row = el('div', {'class':'fl-row'});
      row.appendChild(el('dt', null, st.label));
      row.appendChild(el('dd', null, answerText(st)));
      var ed = el('button', {type:'button', 'class':'fl-edit', 'aria-label':'Edit ' + st.label}, 'Edit');
      ed.addEventListener('click', function(){ S.i = k; S.mode = 'step'; S.dir = -1; render(); });
      row.appendChild(ed);
      dl.appendChild(row);
    });
    wrap.appendChild(dl);
    focusSoon(q);
  }

  function renderResume(wrap){
    var who = S.a.business || S.a.name;
    var q = el('h3', {'class':'fl-q', id:'fl-q', tabindex:'-1'}, 'Welcome back' + (S.a.name ? ', ' + firstWord(S.a.name) : '') + '.');
    wrap.appendChild(q);
    var left = S.cfg.steps.length - S.i;
    wrap.appendChild(el('p', {'class':'fl-hint'}, 'We kept your answers' + (who ? ' for ' + who : '') + '. You were on question ' + (S.i + 1) + ' of ' + S.cfg.steps.length + ', so there ' + (left === 1 ? 'is 1 question' : 'are ' + left + ' questions') + ' left.'));
    var acts = el('div', {'class':'fl-acts'});
    var go = el('button', {type:'button', 'class':'fl-next'}, 'Pick up where I left off');
    go.addEventListener('click', function(){ S.mode = 'step'; S.dir = 1; render(); });
    var over = el('button', {type:'button', 'class':'fl-back'}, 'Start over');
    over.addEventListener('click', function(){ S.a = {}; S.i = 0; S.mode = 'step'; store(KEY + S.flow, null); render(); });
    acts.appendChild(go); acts.appendChild(over); wrap.appendChild(acts);
    focusSoon(go);
  }

  function renderDone(wrap){
    var d = el('div', {'class':'fl-done'});
    d.appendChild(el('span', {'class':'fl-burst', 'aria-hidden':'true'}));
    var q = el('h3', {'class':'fl-q', id:'fl-q', tabindex:'-1'}, S.done.title);
    d.appendChild(q);
    d.appendChild(el('p', {'class':'fl-hint'}, S.done.body));
    if (S.done.ref) d.appendChild(el('p', {'class':'fl-ref'}, 'Order number ' + S.done.ref));
    var acts = el('div', {'class':'fl-acts'});
    var ok = el('button', {type:'button', 'class':'fl-next'}, 'Back to the site');
    ok.addEventListener('click', close); acts.appendChild(ok);
    if (S.flow === 'waitlist'){
      var carry = {name:S.a.name, email:S.a.email};
      var demo = el('button', {type:'button', 'class':'fl-back'}, 'Get a free demo too');
      demo.addEventListener('click', function(){ open('demo', carry, S.opener); });
      acts.appendChild(demo);
    }
    d.appendChild(acts); wrap.appendChild(d);
    focusSoon(q);
  }

  function renderError(wrap){
    var q = el('h3', {'class':'fl-q', id:'fl-q', tabindex:'-1'}, "We couldn't send that yet");
    wrap.appendChild(q);
    var hint = el('p', {'class':'fl-hint'}, "Your answers are saved. Tap Send again and they'll go straight to our inbox. If your connection is down, we'll send them automatically the next time you open this site.");
    wrap.appendChild(hint);
    var acts = el('div', {'class':'fl-acts'});
    var retry = el('button', {type:'button', 'class':'fl-next'}, 'Send again');
    retry.addEventListener('click', function(){
      retry.disabled = true; retry.textContent = 'Sending…';
      var p = payload();
      deliver(p).then(function(){ unqueue(p); finish(); }, function(){
        retry.disabled = false; retry.textContent = 'Send again';
        hint.textContent = "Still not through. Your answers stay saved here, and we'll keep trying automatically. You can also email us at emberandhue22@gmail.com.";
      });
    });
    acts.appendChild(retry); wrap.appendChild(acts);
    focusSoon(q);
  }

  /* ---------- moving through ---------- */
  function next(){
    if (S.mode !== 'step') return;
    var cfg = S.cfg, st = cfg.steps[S.i], err = validate(st);
    if (err){ showErr(err); var f = stage.querySelector('.fl-in, .fl-opt'); if (f) f.focus(); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); return; }
    if (S.i < cfg.steps.length - 1){ S.i++; S.dir = 1; save(); render(); }
    else if (cfg.review){ S.mode = 'review'; S.dir = 1; save(); render(); }
    else submit();
  }
  function back(){
    if (S.mode === 'review'){ S.mode = 'step'; S.i = S.cfg.steps.length - 1; }
    else if (S.i > 0) S.i--;
    S.dir = -1; save(); render();
  }

  /* ---------- sending ---------- */
  function payload(){
    if (S.flow === 'buy' && !S.a.ref){ S.a.ref = 'EH-' + Date.now().toString(36).slice(-6).toUpperCase(); save(); }
    var a = S.a;
    var p = {_subject: S.cfg.subject + (a.business ? ': ' + a.business : (a.name ? ': ' + a.name : '')) + (a.ref ? ' (' + a.ref + ')' : ''), _template:'table', _captcha:'false', Request: S.cfg.request};
    if (a.ref) p['Order number'] = a.ref;
    if (a.planClicked && !S.cfg.steps.some(function(s){ return s.id === 'plan'; })) p['Plan clicked'] = a.planClicked;
    S.cfg.steps.forEach(function(st){ p[st.label] = answerText(st); });
    p['Sent from'] = location.hostname ? location.hostname + location.pathname : 'emberandhue.com';
    if (a.email) p._replyto = String(a.email).trim();
    return p;
  }
  function post(url, p){
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 12000);
    return fetch(url, {method:'POST', headers:{'Content-Type':'application/json', 'Accept':'application/json'}, body: JSON.stringify(p), signal: ctrl ? ctrl.signal : undefined})
      .then(function(res){
        clearTimeout(timer);
        return res.json().catch(function(){ return {}; }).then(function(data){
          if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Request failed');
          return data;
        });
      }, function(err){ clearTimeout(timer); throw err; });
  }
  // FormSubmit lands in the inbox; the site's own PHP mailer is the backup.
  function sendOnce(p){ return post(ENDPOINT, p).catch(function(){ return post(BACKUP, p); }); }
  function deliver(p){
    return new Promise(function(resolve, reject){
      var tries = 0;
      (function attempt(){ sendOnce(p).then(resolve, function(){ tries++; if (tries < 3) setTimeout(attempt, tries * 1200); else reject(); }); })();
    });
  }
  function queue(p){ var box = load('eh-outbox') || []; if (!box.some(function(x){ return JSON.stringify(x) === JSON.stringify(p); })) box.push(p); store('eh-outbox', box); }
  function unqueue(p){ var box = (load('eh-outbox') || []).filter(function(x){ return JSON.stringify(x) !== JSON.stringify(p); }); store('eh-outbox', box.length ? box : null); }
  (function flushOutbox(){
    var box = load('eh-outbox'); if (!box || !box.length) return;
    box.reduce(function(chain, p){ return chain.then(function(){ return sendOnce(p).then(function(){ unqueue(p); }, function(){}); }); }, Promise.resolve());
  })();

  function submit(){
    if (S.sending) return;
    var cfg = S.cfg;
    for (var k = 0; k < cfg.steps.length; k++){
      if (validate(cfg.steps[k])){ S.i = k; S.mode = 'step'; S.dir = -1; render(); setTimeout(next, 60); return; }
    }
    if (hp.value) return finish();     // bots fill the hidden field; pretend it worked
    S.sending = true; nextBtn.disabled = true; nextBtn.textContent = 'Sending…'; backBtn.disabled = true;
    var p = payload();
    deliver(p).then(function(){ S.sending = false; backBtn.disabled = false; finish(); })
      .catch(function(){ S.sending = false; backBtn.disabled = false; queue(p); S.mode = 'error'; S.dir = 1; render(); });
  }
  function finish(){
    S.done = S.cfg.done(S.a);
    S.mode = 'done'; S.dir = 1;
    store(KEY + S.flow, null);
    render(); updatePill();
  }

  /* ---------- open / close ---------- */
  function open(flow, preset, opener){
    build();
    if (!FLOWS[flow]) flow = 'demo';
    S.flow = flow; S.cfg = FLOWS[flow]; S.opener = opener || document.activeElement; S.dir = 1; S.done = null;
    var saved = load(KEY + flow);
    if (saved && saved.a && typeof saved.i === 'number' && Object.keys(saved.a).length){
      S.a = saved.a; S.i = Math.min(saved.i, S.cfg.steps.length - 1); S.mode = 'resume';
    } else { S.a = {}; S.i = 0; S.mode = 'step'; }
    preset = preset || {};
    ['name', 'email', 'business', 'kind', 'look'].forEach(function(k){ if (preset[k] && !S.a[k]) S.a[k] = preset[k]; });
    if (preset.plan){
      if (S.cfg.steps[0].id === 'plan'){ S.a.plan = preset.plan; if (S.mode === 'step') S.i = 1; }
      else S.a.planClicked = preset.plan;
    }
    root.hidden = false;
    document.documentElement.classList.add('fl-lock');
    if (pill) pill.hidden = true;
    render();
  }
  function close(){
    if (!root || root.hidden) return;
    if (S.mode === 'step' || S.mode === 'review') save();
    root.classList.add('closing');
    setTimeout(function(){
      root.hidden = true; root.classList.remove('closing');
      document.documentElement.classList.remove('fl-lock');
      updatePill();
      if (S.opener && S.opener.focus) S.opener.focus({preventScroll:true});
    }, reduce ? 0 : 220);
  }

  /* a small reminder to finish, if someone left part-way */
  function updatePill(){
    if (!pill){
      pill = el('div', {'class':'fl-pill', hidden:''});
      pill.innerHTML = '<button type="button" class="fl-pill-go"><b></b><span></span></button><button type="button" class="fl-pill-x" aria-label="Hide this reminder">Hide</button>';
      document.body.appendChild(pill);
      pill.querySelector('.fl-pill-go').addEventListener('click', function(){ open(pill.dataset.flow, null, this); });
      pill.querySelector('.fl-pill-x').addEventListener('click', function(){ pill.hidden = true; try { sessionStorage.setItem('eh2-pill-off', '1'); } catch(e){} });
    }
    var off = false; try { off = sessionStorage.getItem('eh2-pill-off') === '1'; } catch(e){}
    var pick = null;
    ['buy', 'demo'].forEach(function(f){ var s = load(KEY + f); if (s && s.a && Object.keys(s.a).length && !pick) pick = {f:f, s:s}; });
    if (!pick || off || (root && !root.hidden)){ pill.hidden = true; return; }
    var left = FLOWS[pick.f].steps.length - pick.s.i;
    pill.dataset.flow = pick.f;
    pill.querySelector('b').textContent = pick.f === 'buy' ? 'Finish your order' : 'Finish your free demo';
    pill.querySelector('span').textContent = left <= 1 ? 'Almost done' : left + ' quick questions left';
    pill.hidden = false;
  }

  /* any link or button with data-flow opens a flow: data-flow="demo|buy|waitlist", optional data-plan */
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('[data-flow]');
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(t.getAttribute('data-flow'), {plan: t.getAttribute('data-plan')}, t);
  });
  function fromHash(){
    var h = location.hash.replace('#', '');
    if (h === 'start' || h === 'demo') open('demo');
    else if (h === 'buy' || h === 'order') open('buy');
    else if (h === 'waitlist') open('waitlist');
  }
  window.addEventListener('hashchange', fromHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ fromHash(); updatePill(); });
  else { fromHash(); updatePill(); }

  window.EHFlow = {open: open, close: close};
})();
