(function () {
  // 26 Nov: client gets calls/enquiries but can't tell which ad they came from. Remember how the
  // visitor FIRST arrived (ad click ids / utm / referrer) for this browser tab, and send it with the
  // enquiry as "came_from" so it shows in the Tradify enquiry text.
  var cameFrom = (function () {
    var KEY = 'bg_came_from';
    try { var saved = sessionStorage.getItem(KEY); if (saved) return saved; } catch (e) {}
    var q = new URLSearchParams(location.search), src = (q.get('utm_source') || '').toLowerCase();
    var med = (q.get('utm_medium') || '').toLowerCase(), ref = document.referrer || '', host = '';
    try { host = ref ? new URL(ref).hostname : ''; } catch (e) {}
    var v;
    if (q.get('gclid') || q.get('gbraid') || q.get('wbraid') || (src === 'google' && med === 'cpc')) v = 'Google Ad';
    else if (q.get('ttclid') || src === 'tiktok') v = 'TikTok ad';
    else if (q.get('fbclid') || src === 'facebook' || src === 'instagram') v = 'Facebook / Instagram';
    else if (src === 'google' && med === 'business_profile') v = 'Google Business Profile (Book button)';
    else if (src) v = src + (med ? ' / ' + med : '');
    else if (/(^|\.)google\./.test(host)) v = 'Google search (free listing)';
    else if (host && host !== location.hostname) v = 'Link on ' + host;
    else v = 'Direct (typed link, WhatsApp, text, flyer or email)';
    try { sessionStorage.setItem(KEY, v); } catch (e) {}
    return v;
  })();

  // big review box: rotate, arrows, dots; pause on hover/focus/touch
  var box = document.querySelector('.rv-box');
  if (box) {
    var slides = box.querySelectorAll('.rv-slide'), dots = box.querySelectorAll('.rv-dot');
    var cur = 0, timer = null, paused = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (sl, i) { sl.hidden = i !== cur; });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    };
    var start = function () {
      if (reduce) return;
      clearInterval(timer);
      timer = setInterval(function () { if (!paused && !document.hidden) show(cur + 1); }, 6000);
    };
    box.querySelectorAll('.rv-arrow').forEach(function (b) {
      b.addEventListener('click', function () { show(cur + Number(b.getAttribute('data-dir'))); start(); });
    });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); start(); }); });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { box.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { paused = false; }); });
    // phones have no mouseleave: resume a few seconds after the finger lifts
    box.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, 5000); }, { passive: true });
    show(0); start();
  }

  // 18 Dec: boiler brands strip - same steady speed on every screen, never stops
  var bst = document.querySelector('.bs-track');
  if (bst) {
    var setDur = function () { var sp = window.innerWidth < 640 ? 55 : 75; bst.style.animationDuration = ((bst.scrollWidth / 2) / sp).toFixed(1) + 's'; };
    setDur(); window.addEventListener('resize', setDur); window.addEventListener('load', setDur);
  }

  // install photos: a smooth, continuous roll to the right (15 Nov: "make the
  // images smooth roll, not flicking"). The photos are repeated once so the
  // strip can loop forever without a jump back to the start. Touch, hover,
  // wheel or the arrows pause it so people can look; it carries on after.
  var gal = document.querySelector('.gallery');
  if (gal) {
    var btns = document.querySelectorAll('.gal-btn');
    var originals = Array.prototype.slice.call(gal.children);
    var reduceG = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var step = function () { var li = gal.querySelector('li'); return li ? li.getBoundingClientRect().width + 16 : 300; };
    if (originals.length) {   // 18 Dec: client wants it to roll on EVERY phone (iPhones with Reduce Motion saw it stopped)
      originals.forEach(function (li) {
        var c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('img').forEach(function (im) { im.alt = ''; im.loading = 'eager'; });
        gal.appendChild(c);
      });
      gal.style.scrollSnapType = 'none';
      gal.style.scrollBehavior = 'auto';
      var loopW = function () { return gal.children[originals.length].offsetLeft - gal.children[0].offsetLeft; };
      var pos = 0, last = 0, hold = 0;
      var SPEED = function () { return window.innerWidth < 640 ? 55 : 75; };   // pixels per second (18 Dec: faster, steady)
      var holdOn = function () { hold = performance.now() + 1200; };          // only while someone swipes
      ['touchstart', 'touchmove', 'wheel'].forEach(function (ev) { gal.addEventListener(ev, holdOn, { passive: true }); });
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          holdOn();
          gal.scrollBy({ left: step() * Number(b.getAttribute('data-dir')), behavior: 'smooth' });
        });
      });
      var tick = function (t) {
        var dt = last ? Math.min(t - last, 64) : 0; last = t;
        var r = gal.getBoundingClientRect();
        var onScreen = r.bottom > 0 && r.top < window.innerHeight;
        if (t < hold || document.hidden) {
          pos = gal.scrollLeft;                                  // follow any manual swipe
        } else {
          pos += SPEED() * dt / 1000;
          var w = loopW();
          if (w > 0 && pos >= w) pos -= w;                       // seamless wrap
          gal.scrollLeft = pos;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } else {
      // reduced motion: plain swipe strip, arrows step one photo
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          gal.scrollBy({ left: step() * Number(b.getAttribute('data-dir')), behavior: 'smooth' });
        });
      });
    }
  }

  // big review box: rotate, arrows, dots; pause on hover/focus/touch
  var box = document.querySelector('.rv-box');
  if (box) {
    var slides = box.querySelectorAll('.rv-slide'), dots = box.querySelectorAll('.rv-dot');
    var cur = 0, timer = null, paused = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (sl, i) { sl.hidden = i !== cur; });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    };
    var start = function () {
      if (reduce) return;
      clearInterval(timer);
      timer = setInterval(function () { if (!paused && !document.hidden) show(cur + 1); }, 6000);
    };
    box.querySelectorAll('.rv-arrow').forEach(function (b) {
      b.addEventListener('click', function () { show(cur + Number(b.getAttribute('data-dir'))); start(); });
    });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); start(); }); });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { box.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { paused = false; }); });
    // phones have no mouseleave: resume a few seconds after the finger lifts
    box.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, 5000); }, { passive: true });
    show(0); start();
  }

  // 4 Dec: removed the old 15 Nov step-autoplay block that still ran on top of the smooth roll above;
  // on iPhone its smooth scrollBy dragged the whole page down to the gallery.

  // WhatsApp taps are counted as "Contact", never as a lead
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (window.fbq) window.fbq('track', 'Contact');
      if (window.gtag) window.gtag('event', 'contact', { method: 'whatsapp' });
      if (window.ttq) window.ttq.track('Contact');
    });
  });

  // card buttons pre-select the matching job type in the form
  document.querySelectorAll('[data-job]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = document.querySelector('input[name=job][value="' + a.getAttribute('data-job') + '"]');
      if (r) r.checked = true;
    });
  });

  var form = document.getElementById('qf');
  if (!form) return;
  var msg = document.getElementById('msg');
  function say(text, ok) {
    msg.textContent = text;
    msg.className = 'msg show ' + (ok ? 'ok' : 'err');
  }

  // 29 Nov: pay-now booking. Repair jobs inside the coverage area can pay the GBP 85 same-day call-out
  // (his Stripe payment link) straight after sending; installs get a free survey call; outside the area: call us.
  var PAY_URL = 'https://buy.stripe.com/dRmfZja7kcBraHoaFTcMM1H';   // 19 Dec: £85 call-out (was £110 link 8x28wR1AO30R02KdS5cMM03)
  var REPAIR = ['Boiler repair', 'No heating or hot water', 'Boiler leaking', 'Boiler breakdown', 'Boiler losing pressure',
    'Emergency plumbing', 'Leak or burst pipe', 'Blocked toilet or drain', 'Leak detection', 'Damp patch or stain',
    'General plumbing', 'Central heating repair', 'HIU repair', 'HIU service or repair', 'Heat pump service or repair'];
  var INSTALL = ['New boiler installation', 'Heat pump installation'];
  // 23 Dec: client - "add call-out pay now to ALL" (same-day booking). Only installs / quotes / cover questions stay free.
  var ADVICE_JOB = 'Phone advice only (\u00a325)', ADVICE_URL = 'https://buy.stripe.com/fZudRbbbo44VaHoaFTcMM1I';
  var NOPAY = INSTALL.concat(['New hot water cylinder', 'Not sure yet', 'New radiators', 'Question about cover plans', 'Cover for a rental property', 'Cover for several properties']);
  function payKind(job) { if (!job) return ''; if (job === ADVICE_JOB) return '25'; return NOPAY.indexOf(job) >= 0 ? '' : '85'; }
  function inArea(pc) {
    var o = pc.toUpperCase().replace(/\s+/g, '');
    o = o.slice(0, o.length - 3);
    var a = (o.match(/^[A-Z]+/) || [''])[0];
    if (['N', 'NW', 'E', 'EC', 'WC', 'W'].indexOf(a) >= 0) return true;
    return ['SW3', 'SW5', 'SW7', 'SW10', 'SW1X'].indexOf(o) >= 0;   // Kensington & Chelsea only
  }
  var whenf = document.getElementById('whenf');
  function jobVal() { var j = form.querySelector('input[name=job]:checked'); return j ? j.value : ''; }
  form.addEventListener('change', function (e) {
    if (!whenf || e.target.name !== 'job') return;
    var k = payKind(jobVal());
    whenf.hidden = !k;
    document.getElementById('paynote85').hidden = k !== '85';
    document.getElementById('paynote25').hidden = k !== '25';
  });
  function sayBox(text, payHref, urgent) {
    msg.textContent = text;
    if (payHref) {
      var a = document.createElement('a');
      a.className = 'btn btn-orange paynow'; a.href = payHref; a.rel = 'noopener';
      a.textContent = urgent === '25' ? 'Pay \u00a325 for phone advice' : 'Pay \u00a385 now to book';
      msg.appendChild(document.createElement('br')); msg.appendChild(a);
    }
    msg.className = 'msg show ' + (urgent ? 'urgent' : 'ok');   // urgent = '85' | '25' | true
    if (urgent && msg.scrollIntoView) msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = [];
    if (!form.querySelector('input[name=job]:checked')) missing.push('what you need');
    ['name', 'phone', 'postcode'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el.value.trim()) missing.push(el.previousElementSibling.textContent.replace(' *', '').toLowerCase());
    });
    if (missing.length) {
      say('Please add ' + missing.join(', ') + '.', false);
      return;
    }
    // 29 Nov: first TikTok lead was junk (phone 2012345678, postcode SW1A 1AA, qq.com email).
    // Real customers have a UK number, so ask for one before anything is sent.
    var ph = document.getElementById('phone').value.replace(/[\s().\-]/g, '');
    if (!/^(?:\+?44|0)\d{9,10}$/.test(ph)) {
      say('Please enter a UK phone number, e.g. 07123 456789 or 020 1234 5678.', false);
      return;
    }
    var pc = document.getElementById('postcode').value.trim();
    if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(pc)) {
      say('Please enter a full UK postcode, e.g. N19 3AS.', false);
      return;
    }
    // no inbox connected yet: say so, never pretend it went
    var endpoint = form.getAttribute('data-endpoint');
    if (!endpoint) {
      say('Preview only: this form is not connected yet, so nothing was sent. Please call 0800 059 9951.', false);
      return;
    }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Sending...';
    var data = new FormData(form);
    // 23 Nov: Tradify names each enquiry after the sender, so send the customer's name
    // (it showed every enquiry as "Better Gas website").
    var who = (data.get('name') || '').toString().trim();
    if (who) data.set('from_name', who + ' (website)');
    data.set('came_from', cameFrom);
    var job = jobVal();
    // 22 Dec: client - every repair booking is prompted to pay the call-out/diagnostics fee now (not only 'today')
    var pk = payKind(job);
    if (pk === '85') data.set('when', 'Asked to pay the \u00a385 call-out fee now (same-day booking)');
    if (pk === '25') data.set('when', 'Asked to pay \u00a325 for phone advice');
    var inside = inArea(pc), email = (data.get('email') || '').toString().trim();
    data.set('area', inside ? 'Inside coverage' : 'OUTSIDE coverage area');
    fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        // only a confirmed success counts; anything else is a failure
        if (!res.ok || !res.j || res.j.success !== true) throw new Error('not delivered');
        var tk = form.getAttribute('data-copy-key');
        if (tk) {
          data.set('access_key', tk);
          fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data }).catch(function () {});
        }
        form.reset();
        if (whenf) whenf.hidden = true;
        if (!inside) {
          sayBox('Thanks, we have your details. Your postcode is outside our usual coverage area, so please call us on 0800 059 9951 and we will see if we can help.');
        } else if (pk) {
          // 22-23 Dec: client - "we need to prompt them to pay immediately": urgent box + straight to the secure payment page
          var payHref = (pk === '25' ? ADVICE_URL : PAY_URL) + (email ? '?prefilled_email=' + encodeURIComponent(email) : '');
          sayBox(pk === '25'
            ? 'ONE MORE STEP: pay the \u00a325 phone advice fee now. As soon as your payment comes through, a qualified Gas Safe engineer will call you back.'
            : 'ONE MORE STEP: pay the \u00a385 call-out fee now to book your same-day engineer. As soon as your payment comes through, we will call you straight back.',
            payHref, pk);
          var left = 5, cd = document.createElement('p'); cd.className = 'paycount'; msg.appendChild(cd);
          (function tick() { cd.textContent = 'Taking you to secure payment in ' + left + '...'; if (left-- <= 0) { window.location.href = payHref; return; } setTimeout(tick, 1000); })();
        } else if (INSTALL.indexOf(job) >= 0) {
          sayBox('Thanks, we have your details. We will call you to book your free site survey.');
        } else {
          say('Thanks, we have your details and will be in touch soon.', true);
        }
        if (window.fbq) window.fbq('track', 'Lead');
        if (window.ttq) window.ttq.track('SubmitForm');
        if (window.gtag) { window.gtag('event', 'generate_lead'); if (window.BG_LEAD_SEND_TO) window.gtag('event', 'conversion', { send_to: window.BG_LEAD_SEND_TO, value: 1.0, currency: 'GBP' }); }
      })
      .catch(function () {
        say('Sorry, that did not go through. Please call us free on 0800 059 9951.', false);
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = 'Send my enquiry';
      });
  });
})();
