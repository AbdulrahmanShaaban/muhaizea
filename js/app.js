(function () {
  'use strict';

  var WHATSAPP = '966546977444';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!window.gsap;
  var hasST = hasGsap && !!window.ScrollTrigger;
  var root = document.documentElement;
  var preloader = document.querySelector('.preloader');
  var heroStarted = false;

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

  /* ---------- amenity spotlight follows pointer ---------- */
  document.querySelectorAll('.amenity').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });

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

  /* ---------- WebGL hero: wireframe north-Riyadh skyline ---------- */
  function initHeroScene() {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas || reduce) return;

    import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js').then(function (THREE) {
      try {
        var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 140);
        camera.position.set(0, 6.2, 18);

        var city = new THREE.Group();
        scene.add(city);

        var lineWide = new THREE.LineBasicMaterial({ color: 0x96c0b2, transparent: true, opacity: 0.34 });
        var lineDim = new THREE.LineBasicMaterial({ color: 0x5f8579, transparent: true, opacity: 0.2 });
        var lineAccent = new THREE.LineBasicMaterial({ color: 0xef7952, transparent: true, opacity: 0.82 });

        var grid = new THREE.GridHelper(32, 32, 0x3f655a, 0x1b372f);
        grid.material.transparent = true;
        grid.material.opacity = 0.22;
        grid.position.set(-0.2, 0, -0.4);
        city.add(grid);

        var seed = 11;
        function rnd() {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        }

        var towers = [];
        var count = 26;
        for (var i = 0; i < count; i++) {
          var t = (i / (count - 1)) - 0.5;
          var x = t * 11.2 + (rnd() - 0.5) * 0.45;
          var z = (rnd() - 0.5) * 4.4 - 0.5;
          var w = 0.58 + rnd() * 0.56;
          var d = 0.58 + rnd() * 0.5;
          var core = 1 - Math.min(1, Math.abs(t) * 1.75);
          var h = 1.5 + core * 7.3 + rnd() * 2.2;
          var geo = new THREE.BoxGeometry(w, h, d);
          var edgeGeo = new THREE.EdgesGeometry(geo);
          var tower = new THREE.LineSegments(edgeGeo, (i % 3 === 0) ? lineWide : lineDim);
          tower.position.set(x, h / 2, z);
          city.add(tower);
          towers.push({ h: h, x: x, z: z });

          if (h > 5.0 && (i % 4 === 1 || i === 11)) {
            var crownGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.08, 0.07, d + 0.08));
            var crown = new THREE.LineSegments(crownGeo, lineAccent);
            crown.position.set(x, h + 0.035, z);
            city.add(crown);
          }
          geo.dispose();
        }

        var tallest = towers[0];
        for (var k = 1; k < towers.length; k++) {
          if (towers[k].h > tallest.h) tallest = towers[k];
        }
        var antenna = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(tallest.x, tallest.h, tallest.z),
            new THREE.Vector3(tallest.x, tallest.h + 1.65, tallest.z)
          ]),
          lineAccent
        );
        city.add(antenna);

        var pCount = 140;
        var pPos = new Float32Array(pCount * 3);
        for (var p = 0; p < pCount; p++) {
          pPos[p * 3] = -8.2 + rnd() * 13.4;
          pPos[p * 3 + 1] = rnd() * 10.5;
          pPos[p * 3 + 2] = -5 + rnd() * 9;
        }
        var pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));

        var sprite = document.createElement('canvas');
        sprite.width = 64;
        sprite.height = 64;
        var sctx = sprite.getContext('2d');
        var grad = sctx.createRadialGradient(32, 32, 1, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.45, 'rgba(255,255,255,.7)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 64, 64);

        var dust = new THREE.Points(pGeo, new THREE.PointsMaterial({
          color: 0xef7952, size: 0.2, sizeAttenuation: true, transparent: true,
          opacity: 0.78, map: new THREE.CanvasTexture(sprite), depthWrite: false
        }));
        city.add(dust);

        var sizes = { w: 1, h: 1 };
        function resize() {
          var w = canvas.clientWidth || window.innerWidth;
          var h = canvas.clientHeight || window.innerHeight;
          sizes.w = w;
          sizes.h = h;
          renderer.setSize(w, h, false);
          var narrow = (w / h) < 0.85;
          camera.aspect = w / h;
          camera.fov = narrow ? 46 : 38;
          camera.position.set(0, narrow ? 6.9 : 6.2, narrow ? 20 : 18);
          camera.updateProjectionMatrix();
          city.position.x = narrow ? -1.15 : -4.7;
          city.scale.setScalar(narrow ? 0.72 : 1);
        }
        resize();
        window.addEventListener('resize', resize, { passive: true });

        var px = 0, py = 0, tx = 0, ty = 0;
        window.addEventListener('pointermove', function (e) {
          px = (e.clientX / window.innerWidth - 0.5) * 2;
          py = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });

        var running = false;
        var rafId = 0;
        var active = true;
        var start = performance.now();

        function loop(now) {
          if (!running) return;
          rafId = requestAnimationFrame(loop);
          var t = (now - start) / 1000;
          tx += (px - tx) * 0.055;
          ty += (py - ty) * 0.055;
          var narrow = (sizes.w / sizes.h) < 0.85;
          var sp = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));

          city.rotation.y = (narrow ? -0.25 : -0.42) + tx * 0.12 + sp * 0.22;
          city.rotation.x = ty * 0.028;
          city.rotation.z = Math.sin(t * 0.22) * 0.007;
          camera.position.y = (narrow ? 6.9 : 6.2) - ty * 0.45 + sp * 1.9;
          camera.lookAt(0, 3.1, 0);

          var posAttr = pGeo.getAttribute('position');
          for (var j = 0; j < pCount; j++) {
            var y = posAttr.getY(j) + 0.004;
            if (y > 10.5) y = 0;
            posAttr.setY(j, y);
          }
          posAttr.needsUpdate = true;

          renderer.render(scene, camera);
        }

        function startLoop() {
          if (running || !active) return;
          running = true;
          rafId = requestAnimationFrame(loop);
        }
        function stopLoop() {
          running = false;
          cancelAnimationFrame(rafId);
        }

        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              active = en.isIntersecting;
              if (active) startLoop(); else stopLoop();
            });
          }, { threshold: 0.02 });
          io.observe(canvas);

          var heroEl = document.querySelector('.hero');
          var vis = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              active = en.isIntersecting;
              if (active) startLoop(); else stopLoop();
            });
          }, { threshold: 0.02 });
          if (heroEl) vis.observe(heroEl);
        }
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) stopLoop();
          else if (active) startLoop();
        });
        startLoop();
      } catch (err) {
        canvas.style.display = 'none';
      }
    }).catch(function () {});
  }
  initHeroScene();

  /* ---------- no motion / no gsap fallback ---------- */
  if (!hasGsap || reduce) {
    unlock();
    return;
  }

  /* ---------- hero intro preparation ---------- */
  function prepHero() {
    gsap.set('.hero-title .line > span', { yPercent: 118 });
    gsap.set('.hero-eyebrow', { opacity: 0, y: 24 });
    gsap.set('.hero-sub', { opacity: 0, y: 24 });
    gsap.set('.hero-ctas .btn', { opacity: 0, y: 24 });
    gsap.set('.hero-bottom', { opacity: 0, y: 26 });
    gsap.set('.hero-badge', { opacity: 0, x: -36 });
    gsap.set('.hero-side', { opacity: 0 });
    gsap.set('.hero-canvas', { opacity: 0 });
  }

  function runHero() {
    if (heroStarted) return;
    heroStarted = true;
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero-canvas', { opacity: 0.95, duration: 1.5, ease: 'power2.out' }, 0)
      .to('.hero-title .line > span', { yPercent: 0, duration: 1.2, stagger: 0.12 }, 0.05)
      .to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.7 }, 0.28)
      .to('.hero-sub', { opacity: 1, y: 0, duration: 0.7 }, 0.5)
      .to('.hero-ctas .btn', { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.68)
      .to('.hero-bottom', { opacity: 1, y: 0, duration: 0.7 }, 0.82)
      .to('.hero-badge', { opacity: 1, x: 0, duration: 0.8 }, 0.92)
      .to('.hero-side', { opacity: 1, duration: 0.8 }, 1.05);
  }

  /* ---------- hero pointer parallax (background only) ---------- */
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
  prepHero();
  var safeTimer = setTimeout(function () {
    if (preloader) preloader.classList.remove('leaving');
    unlock();
    runHero();
  }, 4400);

  if (!preloader) {
    clearTimeout(safeTimer);
    unpreloader();
  } else {
    var countEl = preloader.querySelector('.preloader-count');
    var barEl = preloader.querySelector('.preloader-bar i');
    var state = { v: 0 };

    function preDone() {
      clearTimeout(safeTimer);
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
        v: 100, duration: 1.45, ease: 'power2.inOut',
        onUpdate: function () { if (countEl) countEl.textContent = Math.round(state.v); }
      }, 0)
        .fromTo(barEl, { scaleX: 0 }, { scaleX: 1, duration: 1.45, ease: 'power2.inOut' }, 0)
        .to('.preloader-mark', { y: -18, opacity: 0, duration: 0.4, ease: 'power2.in' }, 1.55)
        .to(['.preloader-bar', '.preloader-count'], { opacity: 0, duration: 0.3 }, 1.55)
        .to(preloader, {
          yPercent: -100, duration: 0.9, ease: 'expo.inOut',
          onStart: preOut, onComplete: preDone
        }, 1.8)
        .add(function () { runHero(); }, 2.0);
    } catch (err) {
      preDone();
      runHero();
    }
  }

  function unpreloader() {
    unlock();
    runHero();
  }

  if (!hasST) return;

  /* ---------- header progress bar ---------- */
  gsap.to('.progress i', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3, invalidateOnRefresh: true }
  });
  ScrollTrigger.config({ ignoreMobileResize: true });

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
    gsap.set(words, { color: 'rgba(242,237,227,.16)' });
    gsap.to(words, {
      color: '#f2ede3', stagger: 0.18, ease: 'none',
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

  /* ---------- journey timeline ---------- */
  var stepsWrap = document.querySelector('.journey-steps-wrap');
  if (stepsWrap) {
    var jLine = stepsWrap.querySelector('.journey-line i');
    if (jLine) {
      gsap.fromTo(jLine, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: stepsWrap, start: 'top 66%', end: 'bottom 68%', scrub: 0.6 }
      });
    }
    gsap.utils.toArray('.jstep').forEach(function (step) {
      ScrollTrigger.create({
        trigger: step, start: 'top 66%', end: 'bottom 58%',
        onToggle: function (self) { step.classList.toggle('is-active', self.isActive); }
      });
    });
  }

  /* ---------- refresh after assets ---------- */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
