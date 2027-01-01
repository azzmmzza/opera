/* Tango for Life — scroll-driven scenes (GSAP + ScrollTrigger).
   Without GSAP, or with reduced motion, the page keeps its CSS-only behaviour from main.js. */
(() => {
  'use strict';
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];

  /* ------------------------------------------------------------------
     3. SETLIST — each song's own SVG animation is scrubbed by scroll.
        The SVGs are <object> embeds (own document, own styles), so their
        CSS animations can be paused and driven through the Web Animations API.
  ------------------------------------------------------------------ */
  const songs = qa('.song');
  const SCRUB_SPAN = 14;           // seconds of SVG time mapped onto one pass through the viewport

  const svgAnims = obj => {
    try {
      const doc = obj.contentDocument;
      return doc && doc.getAnimations ? doc.getAnimations() : [];
    } catch { return []; }
  };

  songs.forEach((song, i) => {
    const art = q('.song__art', song), text = q('.song__text', song), no = q('.song__no', song);
    const obj = q('.song__svg', song);
    const alt = song.classList.contains('song--alt');
    let anims = [];

    const grab = () => {
      anims = svgAnims(obj);
      anims.forEach(a => a.pause());
    };
    obj.addEventListener('load', grab);
    if (obj.contentDocument && obj.contentDocument.readyState === 'complete') grab();

    // scrubbed SVG time, smoothed
    const state = { t: 0 };
    ScrollTrigger.create({
      trigger: song, start: 'top bottom', end: 'bottom top',
      onUpdate: self => {
        gsap.to(state, {
          t: self.progress * SCRUB_SPAN, duration: .6, ease: 'power2.out', overwrite: true,
          onUpdate: () => {
            if (song.classList.contains('is-playing')) return;   // playing songs run free
            if (!anims.length) grab();
            const ms = state.t * 1000;
            anims.forEach(a => { a.currentTime = ms; });
          },
        });
      },
    });

    // entrance + exit choreography
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: song, start: 'top 95%', end: 'bottom 5%', scrub: .8 },
    });
    tl.fromTo(art, { scale: .62, rotation: alt ? 14 : -14, opacity: 0, filter: 'blur(6px)' },
                   { scale: 1, rotation: 0, opacity: 1, filter: 'blur(0px)', duration: .35, ease: 'power2.out' }, 0)
      .fromTo(text, { x: alt ? -70 : 70, opacity: 0 }, { x: 0, opacity: 1, duration: .3, ease: 'power2.out' }, .08)
      .fromTo(no, { yPercent: 60 }, { yPercent: -60, duration: 1 }, 0)
      .to(art, { scale: .9, rotation: alt ? -8 : 8, opacity: .35, duration: .3, ease: 'power1.in' }, .7)
      .to(text, { opacity: .25, y: -30, duration: .3, ease: 'power1.in' }, .72);
  });

  // when a preview plays, let its SVG run in real time from where the scroll left it
  document.addEventListener('click', e => {
    const art = e.target.closest('.song__art');
    if (!art) return;
    setTimeout(() => songs.forEach(s => {
      const anims = svgAnims(q('.song__svg', s));
      anims.forEach(a => (s.classList.contains('is-playing') ? a.play() : a.pause()));
    }), 60);
  });

  /* ------------------------------------------------------------------
     4. ARTISTS — charcoal sketch → colour, dealt onto the table,
        with a slow drift inside each poster.
  ------------------------------------------------------------------ */
  mm.add({ wide: '(min-width: 761px)', narrow: '(max-width: 760px)' }, ctx => {
    const { wide } = ctx.conditions;
    qa('.poster').forEach((p, i) => {
      const paper = q('.poster__paper', p), cap = q('figcaption', p);
      const img = qa('img, .poster__vid', p);
      const dir = i % 2 ? 1 : -1;
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: p, start: wide ? 'top 92%' : 'top 95%', end: wide ? 'top 35%' : 'top 45%', scrub: .8 },
      })
        .fromTo(paper, { y: 140, rotation: dir * 10, opacity: 0 }, { y: 0, rotation: dir * 1.2, opacity: 1, ease: 'power2.out' }, 0)
        .fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', filter: 'grayscale(1) contrast(1.6) brightness(1.15)' },
                     { clipPath: 'inset(0% 0% 0% 0%)', filter: 'grayscale(0) contrast(1) brightness(1)' }, .1)
        .fromTo(cap, { y: 30, opacity: 0 }, { y: 0, opacity: 1 }, .45);

      // the illustration breathes as it passes through the viewport
      gsap.fromTo(img, { scale: 1.12, yPercent: -4 }, {
        scale: 1, yPercent: 4, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });

  /* ------------------------------------------------------------------
     5. ARTISTS — the Flow clips (all-keyframe encodes) are scrubbed by scroll:
        the performers move as the page moves.
  ------------------------------------------------------------------ */
  qa('.poster__vid').forEach(v => {
    const p = v.closest('.poster');
    const state = { t: 0 };
    let ready = false;
    const load = () => {
      if (v.src) return;
      v.src = v.dataset.src; v.preload = 'auto'; v.load();
      v.addEventListener('loadeddata', () => {
        // iOS only honours seeks on a video that has started once
        const pr = v.play(); if (pr) pr.then(() => v.pause()).catch(() => {});
        ready = true; v.classList.add('is-ready');
      }, { once: true });
    };
    ScrollTrigger.create({
      trigger: p, start: 'top bottom+=600', end: 'bottom top',
      onEnter: load, onEnterBack: load,
    });
    ScrollTrigger.create({
      trigger: p, start: 'top bottom', end: 'bottom top',
      onUpdate: self => {
        if (!ready || !v.duration) return;
        gsap.to(state, {
          t: self.progress * (v.duration - .05), duration: .5, ease: 'power2.out', overwrite: true,
          onUpdate: () => { if (Math.abs(v.currentTime - state.t) > .02) v.currentTime = state.t; },
        });
      },
    });
  });

  // fonts / images change heights after load
  addEventListener('load', () => ScrollTrigger.refresh());
})();
