/* Growth Skill Academy — landing page behaviour. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Weak CPUs, low memory or data saver: keep reveals, drop the continuous and scrubbed effects.
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || navigator.connection?.saveData === true;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (lowEnd) document.documentElement.classList.add('low-end');
  let lenis = null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- Content ----------
  const MODULES = [
    { t: 'Digital marketing foundations', s: 'Funnels, audiences and channels', m: 'Month 01 · Weeks 1–2', late: false,
      b: 'How brands find, win and keep customers online, and where every channel fits in the funnel. You finish the module with a simple marketing plan for a real business.',
      tags: ['Funnels', 'Audiences', 'Channels', 'Brand basics'] },
    { t: 'SEO, social media and content', s: 'Rank, post and write with a plan', m: 'Month 01 · Weeks 3–4', late: false,
      b: 'Get found on Google, grow on social media and plan content people actually read. You finish with an optimised page and a month of planned posts.',
      tags: ['SEO', 'Social media', 'Content calendar', 'Copywriting'] },
    { t: 'Google Ads', s: 'Search campaigns on a live budget', m: 'Month 02 · Weeks 5–6', late: false,
      b: 'Pick keywords, write ads and manage a real budget. You set up and run a search campaign from scratch.',
      tags: ['Keywords', 'Search ads', 'Bidding', 'Budgets'] },
    { t: 'Meta Ads and analytics', s: 'Run, measure and report, plus your paid tool', m: 'Month 02 · Weeks 7–8', late: false,
      b: 'Run Facebook and Instagram campaigns, track results in analytics and report on what worked, using the paid tool included in the program.',
      tags: ['Meta Ads', 'Audiences', 'Analytics', 'Reporting'] },
    { t: 'Paid internship', s: 'Real client accounts, and you get paid', m: 'Month 03 · Weeks 9–12', late: true,
      b: 'Work on real client accounts at Turain Software as a paid intern, with a mentor reviewing your work.',
      tags: ['Client work', 'Mentor reviews', 'Paid'] },
    { t: 'Portfolio and placement', s: 'Reviews, mock interviews and referrals', m: 'Month 03 · Alongside', late: true,
      b: 'Turn your campaigns into a portfolio, practise interviews and get referrals through our placement assistance.',
      tags: ['Portfolio', 'Mock interviews', 'Referrals'] },
  ];

  const FAQS = [
    ['Do I need a marketing or tech background?', 'No. We start from the basics. If you can use a phone and a laptop, you can follow every class.'],
    ['How long is the program, and where are classes held?', 'Three months. Classes are live, in our Kolkata classroom or online.'],
    ['What does the program cost?', 'The regular fee is ₹7,500. Book your slot instantly and you pay ₹6,500.'],
    ['Is the internship really paid?', 'Yes. In month 3 you work on real client accounts at Turain Software and get paid for it.'],
    ['Which paid tool is included?', 'One paid marketing tool is included for the length of the program. Your counsellor can tell you which one your batch uses.'],
    ['Do you guarantee a job?', 'No. We do not promise placement. You get placement assistance: portfolio reviews, mock interviews and referrals.'],
    ['When does the next batch start?', 'The next batch starts on 24th March.'],
  ];

  // ---------- Render accordions from templates ----------
  const pad = (n) => String(n).padStart(2, '0');

  function renderModules() {
    const host = $('[data-modules]');
    const tpl = $('#tpl-module');
    if (!host || !tpl) return;
    MODULES.forEach((mod, i) => {
      const node = tpl.content.firstElementChild.cloneNode(true);
      const num = $('.m-num', node);
      num.textContent = pad(i + 1);
      num.classList.add(mod.late ? 'text-[#C2410C]' : 'text-brand');
      $('.m-title', node).textContent = mod.t;
      $('.m-sub', node).textContent = mod.s;
      const badge = $('.m-badge', node);
      badge.textContent = mod.m;
      badge.classList.add(...(mod.late ? ['bg-[#FFF1E6]', 'text-[#C25400]'] : ['bg-[#EAF2FF]', 'text-brand']));
      $('.m-body', node).textContent = mod.b;
      $('.m-tags', node).append(...mod.tags.map((t) => {
        const li = document.createElement('li');
        li.className = 'rounded-full px-3 py-1 text-xs text-[#C25400] shadow-[inset_0_0_0_1px_rgba(239,123,33,.45)]';
        li.textContent = t;
        return li;
      }));
      host.append(node);
    });
  }

  function renderFaqs() {
    const host = $('[data-faq]');
    const tpl = $('#tpl-faq');
    if (!host || !tpl) return;
    FAQS.forEach(([q, a], i) => {
      const node = tpl.content.firstElementChild.cloneNode(true);
      $('.f-num', node).textContent = pad(i + 1);
      $('.f-q', node).textContent = q;
      $('.f-a', node).textContent = a;
      host.append(node);
    });
  }

  // Single-open accordions; first item starts open.
  function initAccordions() {
    $$('[data-accordion]').forEach((acc, a) => {
      const items = $$('.acc-item', acc);
      items.forEach((item, i) => {
        const btn = $('button', item);
        const panel = $('.acc-panel', item);
        const id = `acc-${a}-${i}`;
        panel.id = id;
        btn.setAttribute('aria-controls', id);
        btn.addEventListener('click', () => {
          const open = !item.classList.contains('is-open');
          items.forEach((other) => setOpen(other, false));
          setOpen(item, open);
        });
      });
      if (items[0]) setOpen(items[0], true);
    });
  }

  function setOpen(item, open) {
    item.classList.toggle('is-open', open);
    const btn = $('button', item);
    btn.setAttribute('aria-expanded', String(open));
    const use = $('.acc-toggle use', item);
    if (use) use.setAttribute('href', open ? '#i-minus' : '#i-plus');
  }

  // ---------- Price reveal with a 5-minute offer window ----------
  // One offer per visitor, shared by every price box and kept across reloads.
  // shortcut: client-side only (clearing storage resets it); the counsellor/back-end must honour the real price.
  const OFFER_MS = 5 * 60 * 1000;
  const OFFER_KEY = 'gsa-offer-start';
  let offerTimer = null;

  const offerStart = () => { try { return Number(localStorage.getItem(OFFER_KEY)) || 0; } catch { return 0; } };
  const offerState = () => { const t = offerStart(); if (!t) return 'locked'; return Date.now() - t < OFFER_MS ? 'open' : 'expired'; };

  function renderOffer(animate) {
    const state = offerState();
    $$('.price-box').forEach((box) => {
      const was = box.dataset.state;
      box.dataset.state = state;
      $('[data-reveal]', box)?.toggleAttribute('disabled', state === 'expired');
      if (animate && state === 'open' && was !== 'open' && window.gsap && !reduceMotion) {
        gsap.from($$('.p-open', box), { y: 8, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
      }
    });
    if (state !== 'open') { clearInterval(offerTimer); offerTimer = null; return; }
    const left = Math.max(0, OFFER_MS - (Date.now() - offerStart()));
    const txt = `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
    $$('[data-timer]').forEach((el) => { el.textContent = txt; });
    if (!offerTimer) offerTimer = setInterval(() => renderOffer(false), 1000);
  }

  function unlock() {
    if (offerState() !== 'locked') return;
    try { localStorage.setItem(OFFER_KEY, String(Date.now())); } catch { /* storage blocked: offer lasts for this page view only */ }
    renderOffer(true);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-reveal]')) unlock();
  });
  renderOffer(false);

  // ---------- Lead form ----------
  // shortcut: no backend yet — resolve immediately; replace with a real POST (e.g. fetch('/api/lead')) before launch.
  const submitLead = (data) => Promise.resolve(data);

  const RULES = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    phone: (v) => (/^[6-9]\d{9}$/.test(v.replace(/\D/g, '')) ? '' : 'Enter a 10-digit Indian mobile number.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address.'),
  };

  function setError(input, msg) {
    const field = input.closest('.field');
    const err = field.nextElementSibling;
    if (msg) { field.setAttribute('data-invalid', ''); input.setAttribute('aria-invalid', 'true'); }
    else { field.removeAttribute('data-invalid'); input.removeAttribute('aria-invalid'); }
    if (err) err.textContent = msg;
  }

  function initForm(form) {
    // Back from the thank-you page restores a disabled button from bfcache; reset it.
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      const btn = $('button[type="submit"]', form);
      btn.disabled = false;
      $('[data-submit-label]', btn).textContent = 'Submit Your Query';
    });
    const inputs = $$('input', form);
    // Read-only until touched keeps browser autofill from offering saved details.
    inputs.forEach((input) => {
      const arm = () => input.removeAttribute('readonly');
      input.addEventListener('pointerdown', arm);
      input.addEventListener('focus', arm);
    });
    inputs.forEach((input) => input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid')) setError(input, RULES[input.dataset.rule](input.value));
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      inputs.forEach((input) => {
        const msg = RULES[input.dataset.rule](input.value);
        setError(input, msg);
        if (msg && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }

      const btn = $('button[type="submit"]', form);
      const label = $('[data-submit-label]', btn);
      unlock();
      btn.disabled = true;
      label.textContent = 'Submitting…';
      const data = Object.fromEntries(inputs.map((i) => [i.dataset.rule, i.value.trim()]));
      data.phone = data.phone.replace(/\D/g, '');
      data.price = offerState() === 'open' ? 6500 : 7500; // what the visitor was shown at submit time
      submitLead(data)
        .then(() => {
          label.textContent = 'Submitted. We’ll call you shortly';
          setTimeout(() => { window.location.href = 'thank-you.html'; }, 1200);
        })
        .catch(() => {
          btn.disabled = false;
          label.textContent = 'Something went wrong. Try again';
        });
    });
  }

  // ---------- Enquiry modal / bottom sheet ----------
  function initModal() {
    const modal = $('#enquiry-modal');
    if (!modal) return;
    const panel = $('.modal-panel', modal);
    let lastFocus = null;
    const focusables = () => $$('button, a[href], input', panel).filter((el) => el.offsetParent !== null);

    const open = () => {
      lastFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      lenis?.stop();
      // Focus the dialog, not the first field: focusing a field would invite browser autofill.
      panel.setAttribute('tabindex', '-1');
      setTimeout(() => panel.focus({ preventScroll: true }), 350);
    };
    const close = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      lenis?.start();
      lastFocus?.focus?.({ preventScroll: true });
    };

    // Back from the thank-you page restores the page from bfcache with the sheet still open; close it.
    window.addEventListener('pageshow', (e) => { if (e.persisted && modal.classList.contains('is-open')) close(); });

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-enquire]')) { e.preventDefault(); open(); }
      else if (e.target.closest('[data-close]')) close();
    });
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // keep focus inside the dialog
        const f = focusables(); const first = f[0]; const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // ---------- Header: glass bar after 30vh ----------
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;
    let ticking = false;
    const update = () => { header.classList.toggle('is-stuck', window.scrollY > window.innerHeight * 0.3); ticking = false; };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // ---------- Motion: Lenis + GSAP on one loop ----------
  function initMotion() {
    const hasGsap = window.gsap && window.ScrollTrigger;

    // Lenis on desktop only; tablets, phones and low-end devices keep native scrolling.
    if (!reduceMotion && !lowEnd && !touch && window.innerWidth >= 1024 && window.Lenis) {
      lenis = new Lenis({ lerp: 0.1 });
      if (hasGsap) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }

    // In-page links go through Lenis when it is running.
    $$('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.2 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }));

    if (!hasGsap) { $$('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (reduceMotion) return;

    // onLeave covers elements already scrolled past on load (deep links, restored scroll).
    const show = (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 });
    ScrollTrigger.batch('.reveal', { start: 'top 90%', once: true, onEnter: show, onLeave: show, onEnterBack: show });

    // Gentle float on decorative tiles, paused while their section is off-screen.
    if (!lowEnd && !touch) {
      $$('.float-tile').forEach((el, i) => {
        const tween = gsap.to(el, { y: '+=10', duration: 2.6 + (i % 3) * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
        ScrollTrigger.create({ trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? tween.play() : tween.pause()) });
      });
    }

    const mm = gsap.matchMedia();

    // Hero deck: fanned, then settles into a grid as it scrolls up.
    mm.add('(min-width: 640px)', () => {
      if (lowEnd) return;
      const cards = $$('.deck-card');
      gsap.set(cards, { willChange: 'transform' });
      gsap.fromTo(cards,
        { xPercent: (i) => [16, 0, -16][i], yPercent: (i) => [6, 0, 6][i], rotate: (i) => [-8, 0, 8][i] },
        { xPercent: 0, yPercent: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.deck', start: 'top 95%', end: 'top 35%', scrub: 0.6 } });
    });

    // Learning path: cards grow into a staircase once.
    mm.add('(min-width: 1024px)', () => {
      const stairs = $$('.stair');
      let st;
      // Measure after Sora loads, or the fixed heights clip the text on a cold load.
      document.fonts.ready.then(() => {
        const base = Math.max(...stairs.map((s) => s.offsetHeight));
        // Height tweens re-run layout every frame; low-end devices get the final staircase straight away.
        if (lowEnd) { gsap.set(stairs, { height: (i) => base + i * 48 }); ScrollTrigger.refresh(); return; }
        gsap.set(stairs, { height: base });
        st = ScrollTrigger.create({
          trigger: '.stairs', start: 'top 75%', once: true,
          onEnter: () => gsap.to(stairs, { height: (i) => base + i * 48, duration: 1.1, ease: 'power3.out', stagger: 0.08, onComplete: () => ScrollTrigger.refresh() }),
        });
      });
      return () => { st?.kill(); gsap.set(stairs, { clearProps: 'height' }); };
    });

    // Closing CTA: draw the growth curve, then pop the milestones.
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.closing', start: 'top 65%', once: true } });
    tl.fromTo('.curve-line', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' })
      .from('.milestones li', { opacity: 0, y: 14, duration: 0.5, stagger: 0.18, ease: 'back.out(2)' }, 0.5);
  }

  // ---------- Boot ----------
  renderModules();
  renderFaqs();
  initAccordions();
  $$('form[data-lead]').forEach(initForm);
  initModal();
  initHeader();
  initMotion();
})();
