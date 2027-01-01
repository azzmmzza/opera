/* Tsukuba Tango Club — landing story.
   Flow clips s2 → s3 → s4 (trio → Luna → Mari) run as one continuous shot: each clip's last
   frame is the next clip's first keyframe, so the sequences are simply concatenated. A chapter
   with data-fade="N" (s6, the bow) starts with N frames' worth of scroll given to an iris
   transition: it closes on the previous clip's last frame and opens on the new clip. Each .story__chapter[data-clip] owns one clip: while the chapter scrolls past,
   its progress picks the frame, painted on one sticky canvas.
   Frames: assets/story/seq/sN/{lg,sm}/f_NNN.webp, built by scripts/build-story.sh. */
(() => {
  'use strict';
  const story = document.querySelector('.story');
  if (!story) return;
  const canvas = story.querySelector('.story__canvas');
  const poster = story.querySelector('.story__poster');
  const ctx = canvas.getContext('2d');
  const chapters = [...story.querySelectorAll('.story__chapter[data-clip]')];
  const cards = [...story.querySelectorAll('.story__card')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PORTRAIT = matchMedia('(max-aspect-ratio: 4/5)');
  const variant = innerWidth < 900 || PORTRAIT.matches ? 'sm' : 'lg';
  const MAX_DPR = 2, IN_FLIGHT = 6;

  // Portrait camera per clip: [start, end] centre x of the crop window (fraction of the frame).
  // On tall screens the picture fills the whole height, so the window is narrow and pans
  // to follow the action (along the line of performers during the bow).
  const CAM = {
    s2: [.36, .55], s3: [.55, .58], s4: [.58, .58], s6: [.18, .82],
  };
  // The cut from Mari (s4) to the bow (s6) is an iris: it closes on her, holds on ink,
  // then opens on the bow. Centres in frame coordinates.
  const IRIS = { out: { x: .585, y: .40 }, in: { x: .5, y: .48 } };
  const INK = '#1f1915';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);

  let seqs = [];        // [{name, v, frames, images[], loaded[]}]
  let target = 0, shown = -1, current = 0; // global frame position (float)
  let total = 0;

  const url = (s, i) => `assets/story/seq/${s.name}/${variant}/f_${String(i + 1).padStart(3, '0')}.webp?v=${s.v}`;

  // ---- loading: frames of the clip being watched first, then onwards, then backwards ----
  const queue = [];
  let inFlight = 0;
  const pump = () => {
    while (inFlight < IN_FLIGHT && queue.length) {
      const [s, i] = queue.shift();
      if (s.loaded[i] || s.images[i]) continue;
      const img = new Image();
      img.decoding = 'async';
      s.images[i] = img;
      inFlight++;
      img.onload = () => { s.loaded[i] = true; inFlight--; if (Math.abs(globalIndex(s, i) - current) < 3) paint(true); pump(); };
      img.onerror = () => { s.images[i] = null; inFlight--; pump(); };
      img.src = url(s, i);
    }
  };
  const globalIndex = (s, i) => s.offset + s.lead + i;
  const enqueueFrom = k => {
    queue.length = 0;
    const order = [...seqs.slice(k), ...seqs.slice(0, k).reverse()];
    order.forEach(s => {
      // coarse pass first (every 4th frame) so a fast scroll always has something to show
      for (let i = 0; i < s.frames; i += 4) queue.push([s, i]);
      for (let i = 0; i < s.frames; i++) if (i % 4) queue.push([s, i]);
    });
    pump();
  };

  const nearest = (s, i) => {
    i = clamp(Math.round(i), 0, s.frames - 1);
    for (let d = 0; d < s.frames; d++) {
      if (s.loaded[i - d]) return { s, img: s.images[i - d], t: (i - d) / (s.frames - 1) };
      if (s.loaded[i + d]) return { s, img: s.images[i + d], t: (i + d) / (s.frames - 1) };
    }
    return null;
  };
  // → {s, img, t} to draw, plus the iris radius phase while crossing into a data-fade chapter
  const frameAt = g => {
    let k = seqs.findIndex(s => g < s.offset + s.lead + s.frames);
    if (k < 0) k = seqs.length - 1;
    const s = seqs[k], local = g - s.offset - s.lead;
    if (local >= 0 || !k) { const f = nearest(s, local); return f && { ...f, iris: null }; }
    const u = clamp(1 + local / s.lead);           // 0 → 1 across the transition
    if (u < .5) {
      const prev = seqs[k - 1], f = nearest(prev, prev.frames - 1);
      return f && { ...f, iris: { at: IRIS.out, r: ease(clamp(1 - u / .42)) } };
    }
    const f = nearest(s, 0);
    return f && { ...f, iris: { at: IRIS.in, r: ease(clamp((u - .58) / .42)) } };
  };

  // ---- painting ----
  const size = () => {
    const dpr = Math.min(MAX_DPR, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    shown = -1; paint(true);
  };
  const paint = force => {
    if (!seqs.length) return;
    const crossing = seqs.some(s => s.lead && current > s.offset - 1 && current < s.offset + s.lead);
    const g = crossing ? current : Math.round(current);
    if (!force && g === shown) return;
    const f = frameAt(g);
    if (!f) return;
    shown = g;
    const { img, s, t, iris } = f;
    const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    // cover the canvas; on tall screens the crop window pans with CAM, on wide ones it is
    // anchored a little below centre so the stage floor stays in view
    const sc = Math.max(cw / iw, ch / ih), w = iw * sc, h = ih * sc;
    let dx = (cw - w) / 2;
    const dy = (ch - h) * (cw / ch >= 1.05 ? .6 : .5);
    if (w > cw * 1.05 && CAM[s.name]) {
      const [p, q] = CAM[s.name], xf = lerp(p, q, ease(t));
      dx = clamp(cw / 2 - w * xf, cw - w, 0);
    }
    ctx.imageSmoothingQuality = 'high';
    if (!iris) { ctx.drawImage(img, dx, dy, w, h); }
    else {
      ctx.fillStyle = INK; ctx.fillRect(0, 0, cw, ch);
      if (iris.r > 0) {
        const cx = clamp(dx + w * iris.at.x, 0, cw), cy = clamp(dy + h * iris.at.y, 0, ch);
        const R = iris.r * Math.hypot(Math.max(cx, cw - cx), Math.max(cy, ch - cy)) * 1.02;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(img, dx, dy, w, h);
        ctx.restore();
        ctx.lineWidth = Math.max(2, cw / 500); ctx.strokeStyle = '#efe3c8';
        ctx.beginPath(); ctx.arc(cx, cy, R + ctx.lineWidth, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (poster && !poster.hidden) poster.hidden = true;
  };

  // ---- scroll → frame ----
  const measure = () => {
    const y = -story.getBoundingClientRect().top;
    const vh = innerHeight;
    let pos = 0;
    chapters.forEach((c, k) => {
      const s = seqs[k]; if (!s) return;
      const top = c.offsetTop, len = c.offsetHeight - (k === chapters.length - 1 ? vh : 0);
      const p = clamp((y - top) / Math.max(1, len));
      if (y >= top) pos = s.offset + p * (s.lead + s.frames - 1);
    });
    target = clamp(pos, 0, total - 1);
    // cards: fade by distance from the middle of the screen
    cards.forEach(el => {
      const r = el.getBoundingClientRect();
      // portrait: cards live in the band below the picture and fade before they reach it
      const tall = PORTRAIT.matches;
      const d = Math.abs(r.top + r.height / 2 - vh * (tall ? .76 : .5)) / (vh * (tall ? .22 : .55));
      el.style.setProperty('--in', clamp(1.25 - d).toFixed(3));
    });
  };

  let raf = 0, lastK = -1;
  const tick = () => {
    raf = 0;
    measure();
    current = reduce ? target : current + (target - current) * .18;
    if (Math.abs(target - current) < .05) current = target;
    const k = seqs.findIndex(s => current < s.offset + s.lead + s.frames);
    if (k !== lastK && k >= 0) { lastK = k; enqueueFrom(k); }
    paint(false);
    if (current !== target) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  fetch('assets/story/manifest.json', { cache: 'no-cache' })
    .then(r => r.json())
    .then(m => {
      let off = 0;
      seqs = chapters.map(c => {
        const e = m[c.dataset.clip];
        const lead = +c.dataset.fade || 0;
        const s = { name: c.dataset.clip, v: e.v, frames: e.frames, lead, offset: off, images: [], loaded: [] };
        off += lead + e.frames;
        return s;
      });
      total = off;
      size();
      addEventListener('scroll', kick, { passive: true });
      addEventListener('resize', () => { size(); kick(); });
      kick();
    })
    .catch(() => { /* poster image stays */ });
})();
