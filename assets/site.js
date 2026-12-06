(function(){
  'use strict';
  // FormSubmit's private alias for our inbox (activated for emberandhue.com).
  var ENDPOINT = 'https://formsubmit.co/ajax/692f753dd37952cdff36dddc3716bd4c';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* The C logo, cell by cell: [column, row, color] on its 7 x 7 grid */
  var MARK = [
    [3,0,'#FFE7B0'],[3,1,'#FFD27A'],[4,1,'#C6BEFC'],[2,2,'#F6B042'],[3,2,'#FBC260'],[4,2,'#B3A8FA'],
    [1,3,'#F29A3E'],[2,3,'#F29A3E'],[3,3,'#F6B042'],[4,3,'#A194F8'],[5,3,'#A194F8'],
    [0,4,'#E8743B'],[1,4,'#E8743B'],[2,4,'#E8743B'],[3,4,'#F6B042'],[4,4,'#8B7CF6'],[5,4,'#8B7CF6'],[6,4,'#8B7CF6'],
    [0,5,'#D25A2C'],[1,5,'#D25A2C'],[2,5,'#D25A2C'],[3,5,'#F29A3E'],[4,5,'#6F5FE8'],[5,5,'#6F5FE8'],[6,5,'#6F5FE8'],
    [1,6,'#A3421A'],[2,6,'#A3421A'],[3,6,'#E8843B'],[4,6,'#5241C4'],[5,6,'#5241C4']
  ];
  var SVGNS = 'http://www.w3.org/2000/svg';

  function markSVG(opts){
    opts = opts || {};
    var minRow = opts.minRow || 0, c0 = opts.c0 == null ? 0 : opts.c0, c1 = opts.c1 == null ? 6 : opts.c1;
    var svg = document.createElementNS(SVGNS, 'svg');
    var w = (c1 - c0 + 1) * 14;
    svg.setAttribute('viewBox', (c0 * 14) + ' 0 ' + w + ' 98');
    svg.setAttribute('aria-hidden', 'true');
    MARK.forEach(function(m){
      if (m[0] < c0 || m[0] > c1) return;
      var r = document.createElementNS(SVGNS, 'rect');
      r.setAttribute('x', m[0] * 14 + 1); r.setAttribute('y', m[1] * 14 + 1);
      r.setAttribute('width', 12); r.setAttribute('height', 12); r.setAttribute('rx', 3);
      if (m[1] >= minRow) { r.setAttribute('fill', m[2]); }
      else { r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#3A3844'); r.setAttribute('stroke-width', '1'); }
      svg.appendChild(r);
    });
    return svg;
  }
  document.querySelectorAll('[data-mark-rows]').forEach(function(el){
    el.appendChild(markSVG({minRow: +el.getAttribute('data-mark-rows')}));
  });
  document.querySelectorAll('[data-mark-cols]').forEach(function(el){
    var p = el.getAttribute('data-mark-cols').split('-');
    el.appendChild(markSVG({c0: +p[0], c1: +p[1]}));
  });

  /* The click-through dialog is added to every page from here, so each page stays identical */
  (function(){
    var d = document.createElement('dialog');
    d.className = 'flow'; d.id = 'flow'; d.setAttribute('aria-labelledby', 'flow-title');
    d.innerHTML =
      '<div class="flow-inner">' +
        '<h2 class="sr-only" id="flow-title">Get started</h2>' +
        '<div class="flow-top">' +
          '<div class="flow-bar" aria-hidden="true"><span id="flow-bar"></span></div>' +
          '<div class="flow-nav">' +
            '<button type="button" class="icon-btn" id="flow-back" aria-label="Previous question"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
            '<span class="flow-count" id="flow-count" aria-live="polite"></span>' +
            '<button type="button" class="icon-btn" id="flow-close" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<div class="flow-body" id="flow-body"></div>' +
        '<div class="flow-foot" id="flow-foot"></div>' +
        '<label class="hp" aria-hidden="true">Leave this empty <input type="text" id="flow-hp" tabindex="-1" autocomplete="off"></label>' +
      '</div>';
    document.body.appendChild(d);
  })();

  /* Click-through flow */
  var KINDS = ['Food and drink','Beauty and barber','Shop or florist','Repairs and home services','Health and fitness','Something else'];
  var GOAL_STEP = {id:'goal', label:'Goals', type:'multi', q:'What should your new site do best?', hint:'Pick all that apply.', options:['Get more phone calls','Take bookings and appointments','Show my menu or services','Sell products online','Show up on Google','Look more professional',{v:'Something else', other:true, placeholder:'Tell us what else it should do'}]};
  var LOOK_STEP = {id:'look', label:'Look', type:'choice', q:'Which look feels like you?', options:[
    {v:'Warm and friendly', pic:{bg:'#FFF4E8', ink:'#3B2418', ac:'#D9622B', f:"'Fraunces',Georgia,serif", r:'999px'}},
    {v:'Clean and modern', pic:{bg:'#FFFFFF', ink:'#111827', ac:'#2563EB', f:"'Geist',system-ui,sans-serif", r:'6px'}},
    {v:'Bold and loud', pic:{bg:'#15151A', ink:'#F5F1E8', ac:'#F6B042', f:"'Bricolage Grotesque','Arial Black',sans-serif", r:'3px', w:'800'}},
    {v:'Classic and elegant', pic:{bg:'#F5F2EA', ink:'#2A2E26', ac:'#2F4A3A', f:"'Fraunces',Georgia,serif", r:'0', w:'400'}},
    {v:'Something else', other:true, placeholder:'Describe the look you want'}
  ]};
  var FLOWS = {
    buy: {
      title: 'Buy a website',
      request: 'Website order',
      subject: 'New website order',
      review: true,
      submitLabel: 'Place my order',
      steps: [
        {id:'plan', label:'Plan', type:'choice', q:'Which plan would you like?', hint:'Not sure? Pick the last option and we will help you choose.', options:[
          {v:'Starter', sub:'$299.99 one-time'},
          {v:'Full site', sub:'$499.99 one-time'},
          {v:'Full site + Care', sub:'$499.99, then $25 a month. Most chosen'},
          {v:'Help me choose', sub:"We'll recommend the right plan"}
        ]},
        {id:'business', label:'Business', type:'text', q:"What's your business called?", placeholder:"Rosa's Bakery", autocomplete:'organization', err:'Enter your business name to continue.'},
        {id:'kind', label:'Type of business', type:'choice', typeFirst:true, q:'What kind of business is it?', placeholder:'For example: dog grooming, auto shop', hint:'Type it in your own words, or tap one below.', options:['Restaurant or café','Salon or barber','Home services','Retail shop']},
        {id:'current', label:'Current website', type:'choice', q:'Do you have a website right now?', options:['No, not yet','Yes, but it needs work','Yes, and I want a new one']},
        GOAL_STEP,
        LOOK_STEP,
        {id:'timing', label:'Timeline', type:'choice', q:'When would you like your site live?', options:['As soon as possible','Within a month','In one to three months','No set date yet']},
        {id:'notes', label:'Notes', type:'textarea', optional:true, q:'Anything else we should know?', hint:'Optional. Pages you need, colors, websites you like, or anything else.', placeholder:'Type your notes here'},
        {id:'name', label:'Your name', type:'text', q:"What's your name?", placeholder:'First and last name', autocomplete:'name', err:'Enter your name so we know who to address.'},
        {id:'email', label:'Email', type:'email', q:'Where should we send your estimate?', hint:"We'll email your full estimate and cost breakdown to this address.", placeholder:'you@business.com', autocomplete:'email'},
        {id:'phone', label:'Phone', type:'tel', q:'Best phone number to reach you?', hint:'Optional, but it helps if we have a quick question.', placeholder:'(555) 555-0123', autocomplete:'tel', optional:true}
      ],
      done: function(a){ return {title:'Thank you for your order', body:'Thanks, ' + firstWord(a.name) + ". We've received your order for " + a.business + " and we're getting started. We'll be in touch soon at " + a.email + ' with a full estimate and a clear breakdown of all costs. Nothing is charged until you have reviewed and approved it.', ref: a.ref}; }
    },
    demo: {
      title: 'Order a free demo site',
      request: 'Free demo site',
      subject: 'New demo site request',
      review: true,
      submitLabel: 'Send my request',
      steps: [
        {id:'business', label:'Business', type:'text', q:"What's your business called?", placeholder:"Rosa's Bakery", autocomplete:'organization', err:'Enter your business name to continue.'},
        {id:'kind', label:'Type of business', type:'choice', typeFirst:true, q:'What kind of business is it?', placeholder:'For example: dog grooming, auto shop', hint:'Type it in your own words, or tap one below.', options:['Restaurant or café','Salon or barber','Home services','Retail shop']},
        {id:'current', label:'Current website', type:'choice', q:'Do you have a website right now?', options:['No, not yet','Yes, but it needs work','Yes, and I want a new one']},
        GOAL_STEP,
        LOOK_STEP,
        {id:'notes', label:'Notes', type:'textarea', optional:true, q:'Anything else we should know?', hint:'Optional. Ideas, colors, websites you like, or anything on your mind.', placeholder:'Type your notes here'},
        {id:'name', label:'Your name', type:'text', q:"Nice. What's your name?", placeholder:'First and last name', autocomplete:'name', err:'Enter your name so we know who to address.'},
        {id:'email', label:'Email', type:'email', q:'Where should we send your demo?', hint:"We'll email your demo site to this address.", placeholder:'you@business.com', autocomplete:'email'},
        {id:'phone', label:'Phone', type:'tel', q:"Want a text when it's ready?", hint:"Optional. We'll email you either way.", placeholder:'(555) 555-0123', autocomplete:'tel', optional:true}
      ],
      done: function(a){ return {title:'Your demo is on the way', body:'Thanks, ' + firstWord(a.name) + ". We'll start on a demo site for " + a.business + ' and send it to ' + a.email + '.'}; }
    },
    waitlist: {
      title: 'Join the waitlist',
      request: 'Waitlist',
      subject: 'New waitlist signup',
      review: false,
      submitLabel: 'Join the waitlist',
      steps: [
        {id:'name', label:'Name', type:'text', q:"What's your first name?", placeholder:'Your first name', autocomplete:'given-name', err:'Enter your first name to continue.'},
        {id:'email', label:'Email', type:'email', q:'What email should we use?', hint:"We'll only email you about Ember & Hue openings and news.", placeholder:'you@business.com', autocomplete:'email'},
        {id:'interest', label:'Interested in', type:'choice', q:'What are you most interested in?', options:['A new website','Updating my current site','Monthly site care','Just curious for now']}
      ],
      done: function(a){ return {title:"You're on the list", body:'Thanks, ' + firstWord(a.name) + ". We'll email " + a.email + ' when there is news.'}; }
    }
  };
  function firstWord(s){ return String(s || '').trim().split(/\s+/)[0] || 'friend'; }
  // Multi-select answers are kept as a list; older saved answers may still be plain text.
  function multiVal(id){
    var v = S.a[id];
    if (Array.isArray(v)) return v.slice();
    if (typeof v === 'string' && v){ S.a[id + 'Other'] = S.a[id + 'Other'] || v; return ['__other']; }
    return [];
  }
  function answerText(st){
    if (st.type === 'multi'){
      var other = String(S.a[st.id + 'Other'] || '').trim();
      return multiVal(st.id).map(function(x){ return x === '__other' ? other : x; }).filter(Boolean).join(', ');
    }
    return S.a[st.id] ? String(S.a[st.id]) : '';
  }
  function hasStep(id){ return S.cfg.steps.some(function(st){ return st.id === id; }); }

  var dlg = document.getElementById('flow');
  var body = document.getElementById('flow-body');
  var foot = document.getElementById('flow-foot');
  var bar = document.getElementById('flow-bar');
  var count = document.getElementById('flow-count');
  var backBtn = document.getElementById('flow-back');
  var hp = document.getElementById('flow-hp');
  var S = {flow:null, cfg:null, i:0, a:{}, dir:1, mode:'step', returnToReview:false, opener:null, sending:false};

  function store(key, val){ try { if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(val)); } catch(e){} }
  function load(key){ try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch(e){ return null; } }
  function save(){ store('eh-flow-' + S.flow, S.a); }

  function el(tag, attrs, text){
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs){ if (attrs[k] != null) n.setAttribute(k, attrs[k]); }
    if (text != null) n.textContent = text;
    return n;
  }
  function tickSVG(){
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('width', '12'); s.setAttribute('height', '12'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', 'M5 12.5l4.5 4.5L19 7.5'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#141318');
    p.setAttribute('stroke-width', '3'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    s.appendChild(p); return s;
  }

  function total(){ return S.cfg.steps.length + (S.cfg.review ? 1 : 0); }

  function open(flow, prefill, opener){
    if (dlg.open) dlg.close();
    S.flow = flow; S.cfg = FLOWS[flow]; S.opener = opener || document.activeElement;
    S.a = load('eh-flow-' + flow) || {};
    if (prefill) for (var k in prefill){ if (prefill[k]) S.a[k] = prefill[k]; }
    save();
    S.mode = 'step'; S.dir = 1; S.returnToReview = false; S.sending = false;
    S.i = 0;
    var steps = S.cfg.steps;
    while (S.i < steps.length && S.a[steps[S.i].id] !== undefined) S.i++;
    if (S.i >= steps.length) S.i = S.cfg.review ? steps.length : steps.length - 1;
    dlg.setAttribute('data-flow', flow);
    document.getElementById('flow-title').textContent = S.cfg.title;
    hp.value = '';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    render();
  }
  function close(){
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  }
  dlg.addEventListener('close', function(){
    if (S.opener && document.contains(S.opener)) { try { S.opener.focus(); } catch(e){} }
  });
  dlg.addEventListener('click', function(e){ if (e.target === dlg) close(); });
  document.getElementById('flow-close').addEventListener('click', close);
  backBtn.addEventListener('click', back);

  function setProgress(){
    var n = total(), done = S.mode === 'done';
    bar.style.width = (done ? 100 : Math.round((S.i / n) * 100)) + '%';
    var isReview = S.cfg.review && S.i === S.cfg.steps.length;
    if (S.mode === 'done' || S.mode === 'error') count.textContent = '';
    else count.textContent = isReview ? 'Review' : (S.i + 1) + ' of ' + S.cfg.steps.length;
    backBtn.classList.toggle('is-hidden', S.i === 0 || S.mode !== 'step');
  }

  function render(){
    body.textContent = ''; foot.textContent = '';
    setProgress();
    var wrap = el('div', {'class': 'flow-step' + (S.dir < 0 ? ' is-back' : '')});
    body.appendChild(wrap);
    body.scrollTop = 0;
    if (S.mode === 'done') return renderDone(wrap);
    if (S.mode === 'error') return renderError(wrap);
    if (S.cfg.review && S.i === S.cfg.steps.length) return renderReview(wrap);
    var st = S.cfg.steps[S.i];
    var q = el('h3', {'class': 'flow-q', id: 'fq', tabindex: '-1'}, st.q);
    wrap.appendChild(q);
    if (st.hint) wrap.appendChild(el('p', {'class': 'flow-hint', id: 'fh'}, st.hint));
    var focusTarget = q;

    if (st.type === 'choice'){
      var opts = st.options.map(function(o){ return typeof o === 'string' ? {v:o} : o; });
      var known = opts.filter(function(o){ return !o.other; }).map(function(o){ return o.v; });
      var cur = S.a[st.id];
      var typed = !!cur && known.indexOf(cur) < 0;
      var otherOn = st.typeFirst || typed || S.otherOn === st.id;
      var otherOpt = opts.filter(function(o){ return o.other; })[0];
      var box = el('input', {'class': 'flow-input', id: 'fi', type: 'text', placeholder: st.placeholder || (otherOpt && otherOpt.placeholder) || '',
        'aria-labelledby': 'fq', 'aria-describedby': (st.hint ? 'fh ' : '') + 'fe', enterkeyhint: 'next', maxlength: '120', autocomplete: 'off', autocapitalize: 'sentences'});
      box.value = typed ? cur : '';
      box.addEventListener('input', function(){
        S.a[st.id] = box.value; save();
        group.querySelectorAll('.choice').forEach(function(x){ x.setAttribute('aria-pressed', String(!!x.otherBtn)); });
        if (box.getAttribute('aria-invalid') === 'true'){ box.removeAttribute('aria-invalid'); document.getElementById('fe').textContent = ''; }
      });
      box.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.isComposing){ e.preventDefault(); next(); } });
      if (st.typeFirst){ box.classList.add('is-first'); wrap.appendChild(box); }
      var group = el('div', {'class': 'choices' + (st.typeFirst ? ' quick' : '') + (opts.some(function(o){ return o.pic; }) ? ' pics' : ''), role: 'group', 'aria-labelledby': 'fq'});
      opts.forEach(function(o){
        var v = o.v;
        var on = o.other ? (typed || S.otherOn === st.id) : cur === v;
        var b = el('button', {type: 'button', 'class': 'choice', 'aria-pressed': String(on)});
        if (o.other) b.otherBtn = true;
        if (o.pic){
          var pc = el('span', {'class': 'lookpic', 'aria-hidden': 'true'});
          pc.style.background = o.pic.bg; pc.style.color = o.pic.ink;
          var bar = el('i', {'class': 'lp-bar'}); bar.style.background = o.pic.ink;
          var h = el('b', {'class': 'lp-h'}, 'Aa'); h.style.fontFamily = o.pic.f; h.style.fontWeight = o.pic.w || '700';
          var l1 = el('i', {'class': 'lp-line'}); l1.style.background = o.pic.ink;
          var l2 = el('i', {'class': 'lp-line short'}); l2.style.background = o.pic.ink;
          var btn = el('i', {'class': 'lp-btn'}); btn.style.background = o.pic.ac; btn.style.borderRadius = o.pic.r;
          [bar, h, l1, l2, btn].forEach(function(n){ pc.appendChild(n); });
          b.appendChild(pc);
        } else if (o.other && st.options.some(function(x){ return x.pic; })){
          var pe = el('span', {'class': 'lookpic lp-other', 'aria-hidden': 'true'}, '+');
          b.appendChild(pe);
        }
        var row = el('span', {'class': 'choice-row'});
        var lab = el('span', null, v);
        if (o.sub){ lab.appendChild(el('small', {'class': 'choice-sub'}, o.sub)); }
        row.appendChild(lab);
        var t = el('span', {'class': 'tick', 'aria-hidden': 'true'}); t.appendChild(tickSVG()); row.appendChild(t);
        b.appendChild(row);
        b.addEventListener('click', function(){
          clearTimeout(S.autoT);
          if (o.other){
            S.otherOn = st.id;
            if (known.indexOf(S.a[st.id]) >= 0) { S.a[st.id] = ''; save(); }
            render(); return;
          }
          S.otherOn = null;
          S.a[st.id] = v; save();
          box.value = '';
          group.querySelectorAll('.choice').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
          var fe = document.getElementById('fe'); if (fe) fe.textContent = '';
        });
        group.appendChild(b);
      });
      if (st.typeFirst) wrap.appendChild(el('p', {'class': 'flow-or'}, 'Or tap one:'));
      wrap.appendChild(group);
      if (!st.typeFirst && otherOn) wrap.appendChild(box);
      wrap.appendChild(el('p', {'class': 'flow-err', id: 'fe', 'aria-live': 'polite'}));
      var sel = group.querySelector('[aria-pressed="true"]');
      focusTarget = (st.typeFirst || otherOn) ? box : (sel || q);
    } else if (st.type === 'multi'){
      var mopts = st.options.map(function(o){ return typeof o === 'string' ? {v:o} : o; });
      var picked = multiVal(st.id);
      var otherKey = st.id + 'Other';
      var mOtherOn = picked.indexOf('__other') >= 0;
      var mgroup = el('div', {'class': 'choices multi', role: 'group', 'aria-labelledby': 'fq'});
      var obox = el('input', {'class': 'flow-input', id: 'fi', type: 'text', placeholder: '', 'aria-labelledby': 'fq',
        'aria-describedby': (st.hint ? 'fh ' : '') + 'fe', enterkeyhint: 'next', maxlength: '160', autocomplete: 'off', autocapitalize: 'sentences'});
      mopts.forEach(function(o){
        var key = o.other ? '__other' : o.v;
        var b = el('button', {type: 'button', 'class': 'choice', 'aria-pressed': String(picked.indexOf(key) >= 0)});
        var row = el('span', {'class': 'choice-row'});
        row.appendChild(el('span', null, o.v));
        var t = el('span', {'class': 'tick', 'aria-hidden': 'true'}); t.appendChild(tickSVG()); row.appendChild(t);
        b.appendChild(row);
        if (o.other) obox.placeholder = o.placeholder || '';
        b.addEventListener('click', function(){
          var cur = multiVal(st.id), at = cur.indexOf(key);
          if (at >= 0) cur.splice(at, 1); else cur.push(key);
          S.a[st.id] = cur; save();
          b.setAttribute('aria-pressed', String(at < 0));
          var fe = document.getElementById('fe'); if (fe) fe.textContent = '';
          if (o.other){ render(); }
        });
        mgroup.appendChild(b);
      });
      wrap.appendChild(mgroup);
      if (mOtherOn){
        obox.value = S.a[otherKey] || '';
        obox.addEventListener('input', function(){
          S.a[otherKey] = obox.value; save();
          if (obox.getAttribute('aria-invalid') === 'true'){ obox.removeAttribute('aria-invalid'); document.getElementById('fe').textContent = ''; }
        });
        obox.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.isComposing){ e.preventDefault(); next(); } });
        wrap.appendChild(obox);
      }
      wrap.appendChild(el('p', {'class': 'flow-err', id: 'fe', 'aria-live': 'polite'}));
      focusTarget = mOtherOn ? obox : q;
    } else if (st.type === 'textarea'){
      var ta = el('textarea', {'class': 'flow-input flow-area', id: 'fi', placeholder: st.placeholder || '', 'aria-labelledby': 'fq',
        'aria-describedby': (st.hint ? 'fh ' : '') + 'fe', maxlength: '1500', rows: '4'});
      ta.value = S.a[st.id] || '';
      ta.addEventListener('input', function(){ S.a[st.id] = ta.value; save(); });
      ta.addEventListener('keydown', function(e){ if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)){ e.preventDefault(); next(); } });
      wrap.appendChild(ta);
      wrap.appendChild(el('p', {'class': 'flow-err', id: 'fe', 'aria-live': 'polite'}));
      focusTarget = ta;
    } else {
      var inp = el('input', {
        'class': 'flow-input', id: 'fi', type: st.type, placeholder: st.placeholder || '',
        autocomplete: st.autocomplete || 'off', 'aria-labelledby': 'fq',
        'aria-describedby': (st.hint ? 'fh ' : '') + 'fe', enterkeyhint: 'next', maxlength: '120',
        inputmode: st.type === 'email' ? 'email' : (st.type === 'tel' ? 'tel' : null),
        autocapitalize: st.type === 'text' ? 'words' : 'off', spellcheck: 'false'
      });
      inp.value = S.a[st.id] || '';
      inp.addEventListener('input', function(){
        S.a[st.id] = inp.value; save();
        if (inp.getAttribute('aria-invalid') === 'true'){ inp.removeAttribute('aria-invalid'); document.getElementById('fe').textContent = ''; }
      });
      inp.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.isComposing){ e.preventDefault(); next(); } });
      wrap.appendChild(inp);
      wrap.appendChild(el('p', {'class': 'flow-err', id: 'fe', 'aria-live': 'polite'}));
      focusTarget = inp;
    }

    var last = !S.cfg.review && S.i === S.cfg.steps.length - 1;
    var go = el('button', {type: 'button', 'class': 'btn btn-go'}, S.returnToReview ? 'Save and review' : (last ? S.cfg.submitLabel : 'Continue'));
    go.addEventListener('click', next);
    foot.appendChild(go);
    if (st.optional){
      var skip = el('button', {type: 'button', 'class': 'link-btn'}, 'Skip');
      skip.addEventListener('click', function(){ S.a[st.id] = ''; save(); advance(); });
      foot.appendChild(skip);
    }
    if (st.type !== 'choice' && st.type !== 'textarea'){
      var hint = el('span', {'class': 'flow-enter'}); hint.appendChild(document.createTextNode('or press '));
      hint.appendChild(el('kbd', null, 'Enter')); foot.appendChild(hint);
    }
    focusSoon(focusTarget);
  }

  function focusSoon(n){ setTimeout(function(){ try { n.focus({preventScroll: true}); } catch(e){ n.focus(); } }, 30); }

  function validate(st){
    if (st.type === 'multi'){
      var m = multiVal(st.id), other = String(S.a[st.id + 'Other'] || '').trim();
      var real = m.filter(function(x){ return x !== '__other'; });
      if (m.indexOf('__other') >= 0 && !other && !real.length) return 'Tell us what else it should do, or pick one of the options.';
      if (!real.length && !other) return 'Pick at least one to continue.';
      return '';
    }
    var v = String(S.a[st.id] == null ? '' : S.a[st.id]).trim();
    if (st.type === 'choice'){
      if (v) return '';
      if (st.typeFirst) return 'Type what your business does, or tap one of the options.';
      if (S.otherOn === st.id) return 'Describe it in a few words, or pick one of the options.';
      return 'Pick one of the options to continue.';
    }
    if (st.type === 'textarea') return '';
    if (st.type === 'email'){
      if (!v) return 'Enter your email address to continue.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "That email address doesn't look complete. Check it for typos.";
      return '';
    }
    if (st.type === 'tel'){
      if (!v) return '';
      if (v.replace(/\D/g, '').length < 7) return 'Enter a phone number with the area code, or skip this step.';
      return '';
    }
    if (!v && !st.optional) return st.err || 'Fill this in to continue.';
    return '';
  }

  function next(){
    if (S.mode !== 'step') return;
    var st = S.cfg.steps[S.i];
    if (!st) return;
    var msg = validate(st);
    if (msg){
      var fe = document.getElementById('fe'); if (fe) fe.textContent = msg;
      var fi = document.getElementById('fi'); if (fi){ fi.setAttribute('aria-invalid', 'true'); fi.focus(); }
      return;
    }
    if (typeof S.a[st.id] === 'string') S.a[st.id] = S.a[st.id].trim();
    save();
    advance();
  }
  function advance(){
    S.dir = 1;
    if (S.returnToReview){ S.returnToReview = false; S.i = S.cfg.steps.length; return render(); }
    if (S.i < S.cfg.steps.length - 1){ S.i++; return render(); }
    if (S.cfg.review && S.i === S.cfg.steps.length - 1){ S.i++; return render(); }
    submit();
  }
  function back(){
    if (S.i === 0 || S.mode !== 'step') return;
    clearTimeout(S.autoT);
    S.returnToReview = false; S.dir = -1; S.i--; render();
  }

  function renderReview(wrap){
    var q = el('h3', {'class': 'flow-q', id: 'fq', tabindex: '-1'}, 'Does this look right?');
    wrap.appendChild(q);
    wrap.appendChild(el('p', {'class': 'flow-hint'}, 'Check your answers, then send. You can change anything.'));
    var dl = el('dl', {'class': 'review'});
    if (S.a.plan && !hasStep('plan')){
      var pr = el('div', {'class': 'review-row'});
      pr.appendChild(el('dt', null, 'Plan you clicked')); pr.appendChild(el('dd', null, S.a.plan));
      dl.appendChild(pr);
    }
    S.cfg.steps.forEach(function(st, idx){
      var row = el('div', {'class': 'review-row'});
      row.appendChild(el('dt', null, st.label));
      row.appendChild(el('dd', null, answerText(st) || 'Not given'));
      var ed = el('button', {type: 'button', 'class': 'link-btn', 'aria-label': 'Change ' + st.label.toLowerCase()}, 'Change');
      ed.addEventListener('click', function(){ S.returnToReview = true; S.dir = -1; S.i = idx; render(); });
      row.appendChild(ed);
      dl.appendChild(row);
    });
    wrap.appendChild(dl);
    var go = el('button', {type: 'button', 'class': 'btn btn-go', id: 'send'}, S.cfg.submitLabel);
    go.addEventListener('click', submit);
    foot.appendChild(go);
    focusSoon(q);
  }

  function payload(){
    if (S.flow === 'buy' && !S.a.ref){ S.a.ref = 'EH-' + Date.now().toString(36).slice(-6).toUpperCase(); save(); }
    var p = {_subject: S.cfg.subject + (S.a.business ? ': ' + S.a.business : (S.a.name ? ': ' + S.a.name : '')) + (S.a.ref ? ' (' + S.a.ref + ')' : ''), _template: 'table', _captcha: 'false', Request: S.cfg.request};
    if (S.a.ref) p['Order number'] = S.a.ref;
    if (S.a.plan && !hasStep('plan')) p['Plan clicked'] = S.a.plan;
    S.cfg.steps.forEach(function(st){ p[st.label] = answerText(st); });
    if (S.a.email) p._replyto = S.a.email;
    return p;
  }

  function submit(){
    if (S.sending) return;
    var cfg = S.cfg;
    for (var k = 0; k < cfg.steps.length; k++){
      if (validate(cfg.steps[k])){ S.i = k; S.dir = -1; S.mode = 'step'; render(); setTimeout(next, 60); return; }
    }
    if (hp.value){ return finish(); }
    S.sending = true;
    var btn = foot.querySelector('.btn-go');
    if (btn){ btn.disabled = true; btn.textContent = 'Sending…'; }
    var p = payload();
    deliver(p).then(function(){
      S.sending = false; finish();
    }).catch(function(){
      S.sending = false; queue(p); S.mode = 'error'; S.dir = 1; render();
    });
  }

  /* Delivery: straight to our inbox, with retries. Nothing opens an email app. */
  function postJSON(p){
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 12000);
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify(p),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function(res){
      clearTimeout(timer);
      return res.json().catch(function(){ return {}; }).then(function(data){
        if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Request failed');
      });
    }, function(err){ clearTimeout(timer); throw err; });
  }
  /* Backup: our own server (api/send.php on Hostinger). */
  function postLocal(p){
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 12000);
    return fetch('/api/send.php', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify(p),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function(res){
      clearTimeout(timer);
      return res.json().catch(function(){ return {}; }).then(function(data){
        if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Local send failed');
      });
    }, function(err){ clearTimeout(timer); throw err; });
  }
  // FormSubmit lands in the inbox; the site's own PHP mailer is the backup.
  function sendOnce(p){ return postJSON(p).catch(function(){ return postLocal(p); }); }
  function deliver(p){
    return new Promise(function(resolve, reject){
      var tries = 0;
      (function attempt(){
        sendOnce(p).then(resolve, function(){
          tries++;
          if (tries < 3) setTimeout(attempt, tries * 1200); else reject();
        });
      })();
    });
  }
  function queue(p){
    var box = load('eh-outbox') || [];
    if (!box.some(function(x){ return JSON.stringify(x) === JSON.stringify(p); })) box.push(p);
    store('eh-outbox', box);
  }
  (function flushOutbox(){
    var box = load('eh-outbox');
    if (!box || !box.length) return;
    var left = box.slice();
    box.reduce(function(chain, p){
      return chain.then(function(){ return sendOnce(p).then(function(){ left.splice(left.indexOf(p), 1); store('eh-outbox', left.length ? left : null); }, function(){}); });
    }, Promise.resolve());
  })();

  function finish(){
    S.done = S.cfg.done(S.a);
    S.mode = 'done'; S.dir = 1;
    store('eh-flow-' + S.flow, null);
    render();
  }

  function renderDone(wrap){
    var d = el('div', {'class': 'flow-done'});
    d.appendChild(markSVG());
    var q = el('h3', {'class': 'flow-q', id: 'fq', tabindex: '-1'}, S.done.title);
    d.appendChild(q);
    d.appendChild(el('p', {'class': 'flow-hint'}, S.done.body));
    if (S.done.ref) d.appendChild(el('p', {'class': 'flow-ref'}, 'Order number ' + S.done.ref));
    var acts = el('div', {'class': 'flow-actions'});
    var ok = el('button', {type: 'button', 'class': 'btn btn-go'}, 'Back to the site');
    ok.style.background = 'var(--accent)'; ok.style.color = 'var(--coal)';
    ok.addEventListener('click', close);
    acts.appendChild(ok);
    if (S.flow === 'waitlist'){
      var demo = el('button', {type: 'button', 'class': 'btn btn-ghost'}, 'Get a free demo too');
      var carry = {name: S.a.name, email: S.a.email};
      demo.addEventListener('click', function(){ open('demo', carry, S.opener); });
      acts.appendChild(demo);
    }
    d.appendChild(acts);
    wrap.appendChild(d);
    focusSoon(q);
  }

  function renderError(wrap){
    var q = el('h3', {'class': 'flow-q', id: 'fq', tabindex: '-1'}, "We couldn't send that yet");
    wrap.appendChild(q);
    wrap.appendChild(el('p', {'class': 'flow-hint'}, "Your answers are saved. Tap Send again and they'll go straight to our inbox. If your connection is down, we'll send them automatically the next time you open this site."));
    var retry = el('button', {type: 'button', 'class': 'btn btn-go'}, 'Send again');
    retry.addEventListener('click', function(){
      retry.disabled = true; retry.textContent = 'Sending…';
      var p = payload();
      deliver(p).then(function(){
        var box = (load('eh-outbox') || []).filter(function(x){ return JSON.stringify(x) !== JSON.stringify(p); });
        store('eh-outbox', box.length ? box : null);
        finish();
      }, function(){ retry.disabled = false; retry.textContent = 'Send again'; var h = wrap.querySelector('.flow-hint'); if (h) h.textContent = "Still not through. Your answers stay saved here, and we'll keep trying automatically. You can also tap Send again in a moment."; });
    });
    foot.appendChild(retry);
    focusSoon(q);
  }

  /* How it works: click through the steps while the flame grows */
  document.querySelectorAll('ol.steps, ol.process').forEach(function(ol, n){
    var items = Array.prototype.slice.call(ol.children);
    if (items.length < 2) return;
    var rows = items.map(function(li){ var m = li.querySelector('[data-mark-rows]'); return m ? +m.getAttribute('data-mark-rows') : 0; });
    var wrap = document.createElement('div');
    wrap.className = 'stepper';
    var flame = document.createElement('button');
    flame.type = 'button'; flame.className = 'stepper-flame';
    var svg = markSVG();
    svg.querySelectorAll('rect').forEach(function(r, i){
      var m = MARK[i];
      r.setAttribute('data-row', m[1]); r.setAttribute('data-color', m[2]);
      r.style.transitionDelay = ((6 - m[1]) * 70 + Math.abs(m[0] - 3) * 25) + 'ms';
      r.style.animationDelay = (-(6 - m[1]) * 0.18 - m[0] * 0.05) + 's';
    });
    flame.appendChild(svg);
    var meter = document.createElement('span'); meter.className = 'stepper-meter';
    meter.innerHTML = '<span class="pct"><b>0</b>%</span><span class="pct-label">website built</span><span class="pct-bar"><i></i></span>';
    flame.appendChild(meter);
    var pctNum = meter.querySelector('b'), pctBar = meter.querySelector('i'), pctNow = 0, pctRaf = 0;
    function countTo(target){
      cancelAnimationFrame(pctRaf);
      pctBar.style.width = target + '%';
      if (reduceMotion){ pctNow = target; pctNum.textContent = target; return; }
      var from = pctNow, t0 = performance.now(), dur = 900;
      (function tick(now){
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        pctNow = Math.round(from + (target - from) * e);
        pctNum.textContent = pctNow;
        if (k < 1) pctRaf = requestAnimationFrame(tick);
      })(t0);
    }
    var body = document.createElement('div'); body.className = 'stepper-body';
    var tabs = document.createElement('div'); tabs.className = 'stepper-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Steps');
    var panel = document.createElement('div'); panel.className = 'stepper-panel'; panel.setAttribute('role', 'tabpanel'); panel.id = 'stepper-panel-' + n; panel.tabIndex = -1;
    var navRow = document.createElement('div'); navRow.className = 'stepper-nav';
    var nextBtn = document.createElement('button'); nextBtn.type = 'button'; nextBtn.className = 'btn btn-ember';
    var demoBtn = document.createElement('button'); demoBtn.type = 'button'; demoBtn.className = 'btn btn-ember'; demoBtn.textContent = 'Get a free demo site'; demoBtn.setAttribute('data-open', 'demo');
    var againBtn = document.createElement('button'); againBtn.type = 'button'; againBtn.className = 'btn btn-ghost'; againBtn.textContent = 'Start over';
    var tabBtns = items.map(function(li, i){
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'stepper-tab-' + n + '-' + i; b.setAttribute('aria-controls', panel.id);
      b.textContent = 'Step ' + (i + 1);
      b.addEventListener('click', function(){ go(i, true); });
      tabs.appendChild(b);
      return b;
    });
    tabs.addEventListener('keydown', function(e){
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = cur + (e.key === 'ArrowRight' ? 1 : -1);
      if (i < 0 || i >= items.length) return;
      e.preventDefault(); go(i, false); tabBtns[i].focus();
    });
    var cur = 0;
    function go(i, focusPanel){
      cur = i;
      tabBtns.forEach(function(b, k){ b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; b.classList.toggle('done', k < i); });
      panel.setAttribute('aria-labelledby', tabBtns[i].id);
      var c = items[i].cloneNode(true);
      c.querySelectorAll('[data-mark-rows], .step-mark, .step-n').forEach(function(x){ x.remove(); });
      panel.innerHTML = '';
      var inner = document.createElement('div'); inner.className = 'stepper-content';
      while (c.firstChild) inner.appendChild(c.firstChild);
      panel.appendChild(inner);
      svg.querySelectorAll('rect').forEach(function(r){
        var lit = +r.getAttribute('data-row') >= rows[i];
        r.setAttribute('fill', lit ? r.getAttribute('data-color') : 'transparent');
        r.setAttribute('stroke', lit ? 'transparent' : '#3A3844');
        r.classList.toggle('lit', lit);
      });
      navRow.innerHTML = '';
      if (i < items.length - 1){ nextBtn.textContent = 'Next: step ' + (i + 2); navRow.appendChild(nextBtn); }
      else { navRow.appendChild(demoBtn); navRow.appendChild(againBtn); }
      var pct = Math.round((i + 1) / items.length * 100);
      countTo(pct);
      flame.classList.toggle('complete', i === items.length - 1);
      flame.style.setProperty('--heat', String((i + 1) / items.length));
      flame.setAttribute('aria-label', i < items.length - 1 ? 'Grow the flame: go to step ' + (i + 2) : 'Start the steps over');
      if (focusPanel) { try { panel.focus({preventScroll: true}); } catch(e){} }
    }
    nextBtn.addEventListener('click', function(){ go(Math.min(cur + 1, items.length - 1), true); });
    againBtn.addEventListener('click', function(){ go(0, true); tabBtns[0].focus(); });
    flame.addEventListener('click', function(){ go(cur < items.length - 1 ? cur + 1 : 0, false); });
    body.appendChild(tabs); body.appendChild(panel); body.appendChild(navRow);
    wrap.appendChild(flame); wrap.appendChild(body);
    ol.parentNode.insertBefore(wrap, ol);
    ol.hidden = true;
    go(0, false);
  });

  /* Press feedback: a soft ripple from where you tap */
  document.addEventListener('pointerdown', function(e){
    if (reduceMotion || e.button > 0) return;
    var t = e.target.closest && e.target.closest('.btn, .choice, .chip, .seg button, .stepper-tabs button, .sample');
    if (!t) return;
    var r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    var rip = document.createElement('span');
    rip.className = 'ripple';
    rip.style.width = rip.style.height = d + 'px';
    rip.style.left = (e.clientX - r.left - d / 2) + 'px';
    rip.style.top = (e.clientY - r.top - d / 2) + 'px';
    t.appendChild(rip);
    setTimeout(function(){ rip.remove(); }, 650);
  });

  /* Anything with data-open starts a flow; data-plan, data-kind and data-look carry answers in */
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('[data-open]');
    if (!t) return;
    e.preventDefault();
    var pre = {};
    if (t.getAttribute('data-plan')) pre.plan = t.getAttribute('data-plan');
    if (t.getAttribute('data-kind')) pre.kind = t.getAttribute('data-kind');
    if (t.getAttribute('data-look')) pre.look = t.getAttribute('data-look');
    closeMenu();
    open(t.getAttribute('data-open'), pre, t);
  });

  /* Mobile menu */
  var menuBtn = document.getElementById('menu-btn');
  var menuPanel = document.getElementById('nav-panel');
  function closeMenu(){
    if (!menuBtn || menuBtn.getAttribute('aria-expanded') !== 'true') return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    menuPanel.hidden = true;
  }
  if (menuBtn && menuPanel){
    menuBtn.addEventListener('click', function(){
      var openNow = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', String(openNow));
      menuBtn.setAttribute('aria-label', openNow ? 'Close menu' : 'Open menu');
      menuPanel.hidden = !openNow;
      if (openNow){ var first = menuPanel.querySelector('a'); if (first) first.focus(); }
    });
    menuPanel.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ closeMenu(); menuBtn.focus(); } });
    menuPanel.addEventListener('click', function(e){ if (e.target.closest('a')) closeMenu(); });
    window.addEventListener('resize', function(){ if (window.innerWidth > 760) closeMenu(); });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  window.EH = {MARK: MARK, markSVG: markSVG, reduceMotion: reduceMotion, openFlow: open, SVGNS: SVGNS};
})();
