// NexWeal site. Small, dependency-free interactions.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Header: solid background after scrolling; mobile menu.
  var top = $('.top');
  var hasHero = !!$('.hero');
  function onScroll() { if (top && hasHero) top.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var menuBtn = $('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', open);
      if (open) top.classList.add('scrolled'); else onScroll();
    });
    $$('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        onScroll();
      });
    });
  }

  // Ripple on buttons.
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn');
    if (!b || reduce) return;
    var r = b.getBoundingClientRect();
    var d = Math.max(r.width, r.height);
    var s = document.createElement('span');
    s.className = 'ripple';
    s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px';
    s.style.top = (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  });

  // Soft glow that follows the pointer on feature cards.
  $$('.feat').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Reveal on scroll.
  var watched = $$('.reveal, #bars, #chart');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in-view'); io.unobserve(en.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
    watched.forEach(function (el) { io.observe(el); });
  } else {
    watched.forEach(function (el) { el.classList.add('in-view'); });
  }

  // Indian digit grouping (12,34,567).
  function inr(n) {
    var s = Math.round(Math.abs(n)).toString();
    var last = s.slice(-3), rest = s.slice(0, -3);
    if (rest) last = ',' + last;
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + last;
  }

  // Hero: net worth count-up, then an SMS turns into a transaction.
  var nw = $('#nw');
  if (nw) {
    var to = +nw.dataset.to;
    if (reduce) { nw.textContent = '₹' + inr(to); }
    else {
      var t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1400);
        nw.textContent = '₹' + inr(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      setTimeout(function () { requestAnimationFrame(step); }, 300);
    }
    var toast = $('#toast'), txs = $('#txs'), spent = $('#spent');
    var played = false;
    var play = function () {
      if (played) return; played = true;
      toast.classList.add('show');
      setTimeout(function () {
        toast.classList.remove('show');
        var row = document.createElement('div');
        row.className = 'tx new';
        row.innerHTML = '<div class="ic">🍔</div><div class="nm"><b>Swiggy</b><span>Food · Just now</span></div><div class="amt out">−₹249</div>';
        txs.insertBefore(row, txs.firstChild);
        var rows = $$('.tx', txs);
        if (rows.length > 4) rows[rows.length - 1].remove();
        spent.textContent = '₹18,669';
        nw.dataset.to = to - 249;
        nw.textContent = '₹' + inr(to - 249);
      }, 2200);
    };
    var phone = $('.phone');
    if ('IntersectionObserver' in window && !reduce) {
      var po = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { po.disconnect(); setTimeout(play, 1800); }
      }, { threshold: 0.6 });
      po.observe(phone);
    } else { play(); }
  }

  // Auto-capture demo.
  var demo = $('#demo');
  if (demo) {
    var msgs = [
      [
        { from: 'HDFCBK', html: 'Sent Rs.<mark>1,250.00</mark> from HDFC Bank A/c <mark>**4021</mark> to <mark>ZOMATO LTD</mark> on 07/12/26. Ref 634112987654. Not you? Call 18002586161', amt: '₹1,250', payee: 'Zomato', acct: 'HDFC ··4021', ic: '🍽️', cat: 'Food' },
        { from: 'SBIUPI', html: 'Dear UPI user A/C X<mark>7788</mark> debited by <mark>540.0</mark> on date 06Dec26 trf to <mark>Metro Card</mark> Refno 512398765432.', amt: '₹540', payee: 'Metro Card', acct: 'SBI ··7788', ic: '🚇', cat: 'Travel' },
        { from: 'ICICIB', html: 'INR <mark>3,199.00</mark> spent using ICICI Bank Card <mark>XX9012</mark> on 05-Dec-26 on <mark>DECATHLON</mark>. Avl Limit: INR 1,12,450.', amt: '₹3,199', payee: 'Decathlon', acct: 'ICICI card ··9012', ic: '🏸', cat: 'Shopping' }
      ],
      [
        { from: 'Google Pay', html: 'You paid <mark>₹180</mark> to <mark>Chai Point</mark> · from <mark>Axis ··3310</mark>', amt: '₹180', payee: 'Chai Point', acct: 'Axis ··3310', ic: '☕', cat: 'Food' },
        { from: 'PhonePe', html: 'Paid <mark>₹2,400</mark> to <mark>Ravi Kirana Store</mark> · Debited from <mark>Kotak ··5521</mark>', amt: '₹2,400', payee: 'Kirana store', acct: 'Kotak ··5521', ic: '🛒', cat: 'Groceries' },
        { from: 'Paytm', html: 'Payment of <mark>₹99</mark> to <mark>Cloud Storage</mark> successful · <mark>HDFC ··4021</mark>', amt: '₹99', payee: 'Cloud Storage', acct: 'HDFC ··4021', ic: '☁️', cat: 'Subscriptions' }
      ]
    ];
    var tab = 0, idx = 0, busy = false, count = 0;
    var from = $('#demo-from'), text = $('#demo-text');
    var fa = $('#f-amt'), fp = $('#f-payee'), fc = $('#f-acct');
    var nextBtn = $('#next-btn');
    var readBtn = $('#read-btn'), inbox = $('#inbox'), countEl = $('#inbox-count');
    function show() {
      var m = msgs[tab][idx];
      demo.classList.remove('reading', 'parsed');
      from.textContent = m.from;
      text.innerHTML = m.html;
      fa.textContent = fp.textContent = fc.textContent = '—';
      readBtn.disabled = false;
      readBtn.textContent = 'Read it';
      nextBtn.hidden = false;
    }
    function read() {
      if (busy) return;
      var m = msgs[tab][idx];
      if (demo.classList.contains('parsed')) { next(); return; }
      busy = true;
      demo.classList.add('reading');
      setTimeout(function () {
        fa.textContent = m.amt; fp.textContent = m.payee; fc.textContent = m.acct;
        demo.classList.add('parsed');
        var row = document.createElement('div');
        row.className = 'tx new';
        row.innerHTML = '<div class="ic"></div><div class="nm"><b></b><span></span></div><div class="amt out"></div>';
        row.querySelector('.ic').textContent = m.ic;
        row.querySelector('b').textContent = m.payee;
        row.querySelector('.nm span').textContent = m.cat + ' · ' + m.acct;
        row.querySelector('.amt').textContent = '−' + m.amt;
        inbox.insertBefore(row, inbox.firstChild);
        var rows = $$('.tx', inbox);
        if (rows.length > 3) rows[rows.length - 1].remove();
        count++;
        countEl.textContent = '· ' + count + ' new';
        readBtn.textContent = 'Next message';
        nextBtn.hidden = true;
        busy = false;
      }, reduce ? 0 : 650);
    }
    function next() { idx = (idx + 1) % msgs[tab].length; show(); }
    readBtn.addEventListener('click', read);
    nextBtn.addEventListener('click', next);
    $$('.tabs button', demo).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.tabs button', demo).forEach(function (o) { o.setAttribute('aria-selected', o === b); });
        tab = +b.dataset.tab; idx = 0; show();
      });
    });
    show();
  }

  // Currency switcher (sample rates, INR per unit).
  var cur = $('#cur');
  if (cur) {
    var base = 842650;
    var fx = { INR: [1, '₹', 0, 'en-IN'], USD: [84.2, '$', 0, 'en-US'], EUR: [91.5, '€', 0, 'de-DE'], GBP: [107.3, '£', 0, 'en-GB'], AED: [22.9, 'AED ', 0, 'en-US'], JPY: [0.56, '¥', 0, 'ja-JP'] };
    var out = $('#cur-out');
    $$('button', cur).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', cur).forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        var f = fx[b.dataset.c];
        var v = base / f[0];
        out.classList.add('fade');
        setTimeout(function () {
          out.textContent = f[1] + (b.dataset.c === 'INR' ? inr(v) : Math.round(v).toLocaleString(f[3]));
          out.classList.remove('fade');
        }, reduce ? 0 : 160);
      });
    });
  }
})();
