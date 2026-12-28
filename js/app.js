(function () {
  'use strict';

  var WHATSAPP = '966546977444';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!window.gsap;
  var hasST = hasGsap && !!window.ScrollTrigger;
  var root = document.documentElement;

  function unlock() { root.classList.remove('js-loading'); }

  if (hasST) { gsap.registerPlugin(ScrollTrigger); }

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (hasGsap && window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', function () { if (hasST) ScrollTrigger.update(); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- mobile menu ---------- */
  var menu = document.querySelector('.mobile-menu');
  var toggle = document.querySelector('.menu-toggle');
  var closeBtn = document.querySelector('.mm-close');

  function openMenu() {
    if (!menu) return;
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  if (toggle) toggle.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  /* ---------- anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { offset: -60, duration: 1.35 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- header scrolled state ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- lead form -> whatsapp ---------- */
  var form = document.getElementById('lead-form');
  if (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.fullName.value || '').trim();
      var phone = (form.elements.phone.value || '').trim();
      var digits = phone.replace(/\D/g, '');
      if (name.length < 2 || digits.length < 9) {
        note.textContent = 'فضلًا اكتب الاسم ورقم جوال صحيح.';
        note.className = 'form-note error';
        return;
      }
      var lines = [
        'السلام عليكم،',
        'معك ' + name,
        'الجوال: ' + phone,
        'نوع العقار: ' + form.elements.property.value,
        'الميزانية: ' + form.elements.budget.value
      ];
      var extra = (form.elements.notes.value || '').trim();
      if (extra) lines.push('ملاحظات: ' + extra);
      lines.push('وصلت من الموقع وأرغب في التواصل.');
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      note.className = 'form-note ok';
      note.innerHTML = '';
      note.appendChild(document.createTextNode('جاري تحويلك إلى واتساب… '));
      var link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'اضغط هنا إذا لم يفتح تلقائيًا';
      note.appendChild(link);
    });
  }

  /* ---------- custom cursor ---------- */
  var cursor = document.querySelector('.cursor');
  if (cursor && hasGsap && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
    var cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', function (e) {
      cursor.classList.add('visible');
      cx(e.clientX);
      cy(e.clientY);
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('a, button, .pcard, .amenity, input, select, textarea') : null;
      cursor.classList.toggle('hover', !!t);
    });
  }

  /* ---------- no motion / no gsap fallback ---------- */
  if (!hasGsap || reduce) {
    unlock();
    return;
  }

  /* ---------- header progress bar ---------- */
  if (hasST) {
    gsap.to('.progress i', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3, invalidateOnRefresh: true }
    });
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* ---------- hero ---------- */
  gsap.set('.hero-title .line > span', { yPercent: 118 });
  gsap.set('.hero-eyebrow', { opacity: 0, y: 24 });
  gsap.set('.hero-sub', { opacity: 0, y: 24 });
  gsap.set('.hero-ctas .btn', { opacity: 0, y: 24 });
  gsap.set('.hero-bottom', { opacity: 0, y: 26 });
  gsap.set('.hero-badge', { opacity: 0, x: -36 });
  gsap.set('.hero-side', { opacity: 0 });

  function runHero() {
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0)
      .to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.7 }, 0.25)
      .to('.hero-sub', { opacity: 1, y: 0, duration: 0.7 }, 0.5)
      .to('.hero-ctas .btn', { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.68)
      .to('.hero-bottom', { opacity: 1, y: 0, duration: 0.7 }, 0.82)
      .to('.hero-badge', { opacity: 1, x: 0, duration: 0.8 }, 0.92)
      .to('.hero-side', { opacity: 1, duration: 0.8 }, 1.05);
  }

  /* hero pointer parallax (background only) */
  if (window.matchMedia('(pointer:fine)').matches) {
    var heroEl = document.querySelector('.hero');
    var bgX = gsap.quickTo('.hero-bg', 'x', { duration: 0.9, ease: 'power3' });
    var bgY = gsap.quickTo('.hero-bg', 'y', { duration: 0.9, ease: 'power3' });
    if (heroEl) {
      heroEl.addEventListener('pointermove', function (e) {
        var r = heroEl.getBoundingClientRect();
        var nx = e.clientX / r.width - 0.5;
        var ny = e.clientY / r.height - 0.5;
        bgX(nx * -28);
        bgY(ny * -20);
      }, { passive: true });
    }
  }

  /* ---------- preloader ---------- */
  var preloader = document.querySelector('.preloader');
  if (!preloader) {
    unlock();
    runHero();
  } else {
    var countEl = preloader.querySelector('.preloader-count');
    var barEl = preloader.querySelector('.preloader-bar i');
    var state = { v: 0 };

    function preDone() {
      preloader.classList.remove('leaving');
      unlock();
    }
    function preOut() {
      preloader.classList.add('leaving');
      unlock();
      if (lenis) lenis.start();
    }

    try {
      if (lenis) lenis.stop();
      var intro = gsap.timeline();
      intro.to(state, {
        v: 100, duration: 1.7, ease: 'power2.inOut',
        onUpdate: function () { if (countEl) countEl.textContent = Math.round(state.v); }
      }, 0)
        .fromTo(barEl, { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'power2.inOut' }, 0)
        .to('.preloader-mark', { y: -18, opacity: 0, duration: 0.45, ease: 'power2.in' }, 1.8)
        .to(['.preloader-bar', '.preloader-count'], { opacity: 0, duration: 0.3 }, 1.8)
        .to(preloader, {
          yPercent: -100, duration: 1, ease: 'expo.inOut',
          onStart: preOut, onComplete: preDone
        }, 2.1)
        .add(function () { runHero(); }, 2.35);
    } catch (err) {
      preDone();
      runHero();
    }
  }

  if (!hasST) return;

  /* ---------- scroll-triggered reveals ---------- */
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    gsap.fromTo(el, { y: 46, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.95, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  gsap.utils.toArray('[data-reveal-group]').forEach(function (group) {
    var items = group.querySelectorAll('[data-reveal-item]');
    if (!items.length) return;
    gsap.fromTo(items, { y: 42, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.85, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: group, start: 'top 84%', once: true }
    });
  });

  gsap.utils.toArray('.eyebrow i').forEach(function (line) {
    if (line.closest('.hero')) return;
    gsap.fromTo(line, { scaleX: 0 }, {
      scaleX: 1, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: line, start: 'top 90%', once: true }
    });
  });

  /* ---------- hero bg scroll parallax ---------- */
  gsap.to('.hero-bg img', {
    yPercent: 14, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* ---------- manifesto word highlight ---------- */
  var mText = document.querySelector('[data-words]');
  if (mText) {
    var raw = mText.textContent.trim().split(/\s+/);
    mText.innerHTML = raw.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    var words = mText.querySelectorAll('.w');
    gsap.set(words, { color: 'rgba(244,239,230,.16)' });
    gsap.to(words, {
      color: '#f4efe6', stagger: 0.18, ease: 'none',
      scrollTrigger: { trigger: mText, start: 'top 80%', end: 'bottom 48%', scrub: 0.5 }
    });
  }

  /* ---------- parallax images ---------- */
  gsap.utils.toArray('[data-parallax]').forEach(function (img) {
    var speed = parseFloat(img.dataset.parallax || '0.1') * 100;
    gsap.fromTo(img, { yPercent: -speed }, {
      yPercent: speed, ease: 'none',
      scrollTrigger: { trigger: img.closest('.pwrap') || img, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- counters ---------- */
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var target = parseFloat(el.dataset.count || '0');
    if (!target) return;
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: function () {
        var obj = { v: 0 };
        gsap.to(obj, {
          v: target, duration: 1.9, ease: 'power2.out',
          onUpdate: function () { el.textContent = Math.round(obj.v); }
        });
      }
    });
  });

  /* ---------- flagship pinned timeline (CSS sticky + scrubbed timeline) ---------- */
  var flagship = document.querySelector('.flagship');
  if (flagship) {
    var fTl = gsap.timeline({
      scrollTrigger: { trigger: flagship, start: 'top top', end: 'bottom bottom', scrub: 1 }
    });
    fTl.fromTo('.flagship-media', { scale: 1, borderRadius: 0 }, { scale: 0.84, borderRadius: 26, ease: 'none' }, 0)
      .fromTo('.flagship-media img', { scale: 1.06 }, { scale: 1.2, ease: 'none' }, 0)
      .fromTo('.flagship-content > *', { y: 54, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, ease: 'power2.out' }, 0.18);
  }

  /* ---------- projects horizontal scroll ---------- */
  var projects = document.querySelector('.projects');
  var track = document.querySelector('.projects-track');
  var prog = document.querySelector('.projects-progress i');
  if (projects && track) {
    var mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', function () {
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      gsap.to(track, {
        x: function () { return -dist(); },
        ease: 'none',
        scrollTrigger: {
          trigger: projects,
          start: 'top top',
          end: function () { return '+=' + Math.max(dist(), 1); },
          pin: '.projects-pin',
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (self) { if (prog) gsap.set(prog, { scaleX: self.progress }); }
        }
      });
    });
  }

  /* ---------- refresh after assets ---------- */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
