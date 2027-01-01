/* Tango for Life — tangofor.life */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- setlist (2025-03-22 Tsukuba Nova Hall, performance order) ----
  const SONGS = [
    ['el-choclo','El Choclo','エル・チョクロ','Ángel Villoldo',1903,'Trio','港町ブエノスアイレスで生まれた、最初期のタンゴのひとつ。軽やかに跳ねるリズムで幕を開ける。'],
    ['el-dia-que-me-quieras','El día que me quieras','想いの届く日','Carlos Gardel',1935,'Vocal','ガルデルが歌った永遠の愛の歌。星さえ嫉妬するほどの、想いが届く夜。'],
    ['desde-el-alma','Desde el Alma','心の底から','Rosita Melo',1911,'Vocal','三拍子のワルツで綴られる、心の底からの告白。'],
    ['cristal','Cristal','クリスタル','Mariano Mores',1944,'Vocal','透き通るガラスのように脆い恋。ひびが走る一瞬の美しさ。'],
    ['naranjo-en-flor','Naranjo en Flor','満開のオレンジの花','Virgilio & Homero Expósito',1944,'Vocal','満開のオレンジの花に重ねる、過ぎ去った日々への哀惜。'],
    ['libertango','Libertango','リベルタンゴ','Astor Piazzolla',1974,'Trio','「自由（リベルタ）」と「タンゴ」。ピアソラが伝統を打ち破った疾走のリズム。'],
    ['yo-soy-maria','Yo Soy María','私はマリア','Astor Piazzolla / Horacio Ferrer',1968,'Vocal','オペリータ『ブエノスアイレスのマリア』より。街灯の下に立つ、タンゴそのものの化身。'],
    ['chiquilin-de-bachin','Chiquilín de Bachín','バチン食堂の少年','Astor Piazzolla / Horacio Ferrer',1969,'Vocal','夜のレストランでバラを売る少年。胸を締めつける、街のひとこま。'],
    ['malena','Malena','マレーナ','Lucio Demare / Homero Manzi',1941,'Vocal','バンドネオンのように息づく歌声で、誰よりもタンゴを歌う女性の肖像。'],
    ['alfonsina-y-el-mar','Alfonsina y el Mar','アルフォンシーナと海','Ariel Ramírez / Félix Luna',1969,'Vocal','海へと歩み去った詩人アルフォンシーナに捧げる、静かな鎮魂の歌。'],
    ['jealousy','Jealousy','ジェラシー','Jacob Gade',1925,'Trio','デンマークで生まれ、世界を巡ったタンゴ。情熱と嫉妬が絡み合う。'],
    ['tu-palida-voz','Tu Pálida Voz','あなたの蒼い声','Charlo / Homero Manzi',1943,'Vocal','遠い記憶の中でかすれてゆく、あの人の蒼い声。'],
    ['nostalgias','Nostalgias','追憶','Juan Carlos Cobián / Enrique Cadícamo',1936,'Vocal','グラスの酒と立ちのぼる煙に溶けてゆく、忘れられない面影。'],
    ['adios-nonino','Adiós Nonino','アディオス・ノニーノ','Astor Piazzolla',1959,'Trio','父の訃報に接したピアソラが書いた哀歌。消えては灯る、別れの光。'],
    ['en-esta-tarde-gris','En Esta Tarde Gris','灰色の午後に','Mariano Mores / José María Contursi',1941,'Vocal','雨の灰色の午後、窓越しに思い出すひと。'],
    ['el-ultimo-cafe','El Último Café','最後のコーヒー','Héctor Stamponi / Cátulo Castillo',1963,'Vocal','最後の一杯のコーヒーが、静かに別れを告げる。'],
    ['los-pajaros-perdidos','Los Pájaros Perdidos','失われた小鳥たち','Astor Piazzolla / Mario Trejo',1973,'Encore','帰る場所を探して夜空をさまよう鳥たち。'],
    ['la-cumparsita','La Cumparsita','ラ・クンパルシータ','Gerardo Matos Rodríguez',1916,'Encore','世界でもっとも有名なタンゴ。祝祭の行列とともに迎えるフィナーレ。'],
  ];
  const TAG = { Trio:'Trío', Vocal:'Vocal', Encore:'Encore' };
  const pad = n => String(n).padStart(2, '0');

  const acts = document.getElementById('acts');
  if (acts) {
    const frag = document.createDocumentFragment();
    const prog = document.createElement('div');
    prog.className = 'acts__progress';
    frag.appendChild(prog);
    let alt = false;
    SONGS.forEach(([slug, es, ja, by, year, kind, line], i) => {
      const n = i + 1;
      if (n === 1 || n === 17) {
        const d = document.createElement('div');
        d.className = 'act-divider';
        d.innerHTML = `<span>${n === 1 ? 'Programa' : 'Bis — Encore'}</span>`;
        frag.appendChild(d);
      }
      const el = document.createElement('article');
      el.className = 'song' + (alt ? ' song--alt' : '');
      alt = !alt;
      el.dataset.i = i;
      el.innerHTML = `
        <div class="song__art" role="button" tabindex="0" aria-label="${es}（${ja}）を試聴">
          <object class="song__svg" type="image/svg+xml" data="assets/art/casas/${pad(n)}-${slug}.svg" aria-hidden="true" tabindex="-1"></object>
          <svg class="song__ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5" pathLength="1"/></svg>
          <span class="song__play" aria-hidden="true">▶</span>
        </div>
        <div class="song__text">
          <div class="song__no">${pad(n)}</div>
          <h3 class="song__es">${es}</h3>
          <p class="song__ja">${ja}</p>
          <p class="song__meta"><span class="tag">${TAG[kind]}</span>${by}・${year}</p>
          <p class="song__line">${line}</p>
        </div>`;
      frag.appendChild(el);
    });
    acts.appendChild(frag);
  }

  window.TFL = { SONGS, reduce };

  // ---- reveal on scroll ----
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  const gsapOn = window.gsap && window.ScrollTrigger && !reduce;
  if (gsapOn) document.documentElement.classList.add('gsap-on');
  document.querySelectorAll(gsapOn ? '.reveal:not(.poster)' : '.reveal, .song').forEach(el => io.observe(el));
  if (gsapOn) document.querySelectorAll('.song').forEach(el => el.classList.add('is-in'));

  // ---- setlist progress line + nav state ----
  const nav = document.getElementById('nav');
  const prog = document.querySelector('.acts__progress');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    nav.classList.toggle('is-solid', scrollY > 40);
    const st = document.getElementById('story');
    nav.classList.toggle('on-story', !!st && st.getBoundingClientRect().bottom > 60);
    if (prog && acts) {
      const r = acts.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
      prog.style.setProperty('--p', p.toFixed(4));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---- mobile nav ----
  const toggle = document.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false');
  }));

  // ---- preview player ----
  const audio = new Audio();
  audio.preload = 'none';
  const player = document.getElementById('player');
  const pBtn = document.getElementById('pBtn'), pNo = document.getElementById('pNo'),
        pTitle = document.getElementById('pTitle'), pBar = document.getElementById('pBar'),
        pNext = document.getElementById('pNext');
  let cur = -1;
  const songEls = () => document.querySelectorAll('.song');
  const setPlaying = () => songEls().forEach(el => {
    const on = +el.dataset.i === cur && !audio.paused;
    el.classList.toggle('is-playing', on);
    el.querySelector('.song__play').textContent = on ? '❚❚' : '▶';
  });
  const play = i => {
    if (i === cur) { audio.paused ? audio.play() : audio.pause(); return; }
    cur = i;
    audio.src = `assets/audio/${pad(i + 1)}.mp3`;
    audio.play().catch(() => {});
    pNo.textContent = pad(i + 1);
    pTitle.textContent = `${SONGS[i][1]} — ${SONGS[i][2]}`;
    player.hidden = false;
  };
  audio.addEventListener('play', () => { setPlaying(); pBtn.textContent = '❚❚'; pBtn.setAttribute('aria-label', '一時停止'); });
  audio.addEventListener('pause', () => { setPlaying(); pBtn.textContent = '▶'; pBtn.setAttribute('aria-label', '再生'); });
  audio.addEventListener('timeupdate', () => {
    const t = audio.duration ? audio.currentTime / audio.duration : 0;
    pBar.style.width = (t * 100) + '%';
    const el = document.querySelector(`.song[data-i="${cur}"]`);
    if (el) el.style.setProperty('--t', t.toFixed(4));
  });
  audio.addEventListener('ended', () => { if (cur < SONGS.length - 1) play(cur + 1); });
  pBtn.addEventListener('click', () => { if (cur >= 0) play(cur); });
  pNext.addEventListener('click', () => play((cur + 1) % SONGS.length));
  document.addEventListener('click', e => {
    const art = e.target.closest('.song__art');
    if (art) play(+art.closest('.song').dataset.i);
  });
  document.addEventListener('keydown', e => {
    const art = e.target.closest && e.target.closest('.song__art');
    if (art && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); play(+art.closest('.song').dataset.i); }
  });
  // pause previews when the highlight video plays
  const vid = document.querySelector('.clip video');
  if (vid) vid.addEventListener('play', () => audio.pause());

  // ---- lightbox ----
  const lb = document.getElementById('lightbox');
  if (lb && lb.showModal) {
    const img = lb.querySelector('img');
    document.querySelectorAll('.shot').forEach(b => b.addEventListener('click', () => {
      img.src = b.dataset.full; img.alt = b.querySelector('img').alt; lb.showModal();
    }));
    lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lightbox__close')) lb.close(); });
  }
})();

// Contact: the address is not in the page as text; the mail link is assembled on click.
document.querySelectorAll('.mail[data-u]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const r = v => [...v].reverse().join('');
  location.href = 'mailto:' + r(a.dataset.u) + '@' + r(a.dataset.d);
}));
