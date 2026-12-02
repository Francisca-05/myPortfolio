const root = document.documentElement;
const fine = matchMedia('(pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== Theme =====
document.querySelectorAll('.theme-toggle').forEach(b => b.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
}));

// ===== Mobile menu =====
const burger = document.querySelector('.burger');
const menu = document.querySelector('.links');
if (burger) {
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
}

// ===== Nav hide on scroll down + progress bar =====
const nav = document.querySelector('.nav');
const bar = document.querySelector('.progress');
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  if (nav) nav.classList.toggle('hide', y > lastY && y > 300 && !(menu && menu.classList.contains('open')));
  lastY = y;
  if (bar) bar.style.width = (y / (document.documentElement.scrollHeight - innerHeight) * 100) + '%';
}, { passive: true });

// ===== Reveal + split headings =====
document.querySelectorAll('[data-split]').forEach(h => {
  h.innerHTML = h.innerHTML.split('<br>').map(l => `<span class="split-line"><span>${l}</span></span>`).join('');
  h.classList.add('reveal');
});
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { const t = e.target; t.classList.add('in'); io.unobserve(t); setTimeout(() => { t.style.transitionDelay = ''; }, 1700); }
}), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => {
  // stagger siblings that reveal together (grids of cards, badges, etc.)
  const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  const i = sibs.indexOf(el);
  if (sibs.length > 1 && !el.style.transitionDelay) el.style.transitionDelay = Math.min(i, 6) * 90 + 'ms';
  io.observe(el);
});

// ===== Scroll parallax ([data-speed]) =====
const par = [...document.querySelectorAll('[data-speed]')];
if (par.length && !calm) {
  const tick = () => par.forEach(el => {
    const r = el.parentElement.getBoundingClientRect();
    el.style.translate = `0 ${((r.top + r.height / 2) - innerHeight / 2) * -(+el.dataset.speed)}px`;
  });
  addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true }); tick();
}
// ring badge spins faster while scrolling
const ring = document.querySelector('.spin-badge');
if (ring && !calm) addEventListener('scroll', () => { ring.style.rotate = (scrollY * .25) + 'deg'; }, { passive: true });

// ===== Counters =====
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); cio.unobserve(el);
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

// ===== Desktop interactions =====
if (fine && !calm) {
  const cur = document.querySelector('.cursor'), dot = document.querySelector('.cursor-dot');
  if (cur) {
    document.body.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x - 3}px,${y - 3}px)`; });
    (function loop() { cx += (x - cx) * .18; cy += (y - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    dot.style.left = dot.style.top = '0'; cur.style.left = cur.style.top = '0';
    document.querySelectorAll('a,button,input,select,textarea,label').forEach(el => {
      el.addEventListener('pointerenter', () => document.body.classList.add('cur-link'));
      el.addEventListener('pointerleave', () => document.body.classList.remove('cur-link'));
    });
    document.querySelectorAll('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { cur.querySelector('span').textContent = el.dataset.cursor; document.body.classList.add('cur-view'); });
      el.addEventListener('pointerleave', () => document.body.classList.remove('cur-view'));
    });
  }
  document.querySelectorAll('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  document.querySelectorAll('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(1000px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
  const ph = document.querySelector('.portrait');
  if (ph) {
    const inner = ph.querySelector('.ph'), chips = ph.querySelectorAll('.chip');
    ph.addEventListener('pointermove', e => { const r = ph.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      inner.style.transform = `perspective(1200px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg)`;
      chips.forEach((c, i) => c.style.translate = `${px * (i + 2) * 12}px ${py * (i + 2) * 12}px`); });
    ph.addEventListener('pointerleave', () => { inner.style.transform = ''; chips.forEach(c => c.style.translate = ''); });
  }
  // light that follows the pointer across glass panels
  document.querySelectorAll('.glass').forEach(g => {
    g.addEventListener('pointermove', e => { const r = g.getBoundingClientRect(); g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px'); });
    g.addEventListener('pointerleave', () => { g.style.setProperty('--mx', '-600px'); g.style.setProperty('--my', '-600px'); });
  });
  document.querySelectorAll('.big-cta').forEach(b => b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); b.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }));
}

// ===== Before / after =====
document.querySelectorAll('.compare').forEach(c => {
  const r = c.querySelector('input'); const set = () => c.style.setProperty('--pos', r.value + '%');
  r.addEventListener('input', set); set();
});

// ===== Galleries =====
const pad = n => String(n).padStart(2, '0');
document.querySelectorAll('.gallery').forEach(g => {
  const track = g.querySelector('.g-track'); const slides = [...track.children];
  const dots = g.querySelector('.g-dots'), count = g.querySelector('.g-count');
  let cur = 0;
  slides.forEach((_, i) => { const d = document.createElement('button'); d.setAttribute('aria-label', 'Slide ' + (i + 1)); d.onclick = () => go(i); dots.appendChild(d); });
  const go = i => track.scrollTo({ left: Math.max(0, Math.min(i, slides.length - 1)) * track.clientWidth });
  const upd = () => { cur = Math.round(track.scrollLeft / track.clientWidth); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur)); count.textContent = `${pad(cur + 1)} / ${pad(slides.length)}`; };
  g.querySelector('.prev').onclick = () => go(cur - 1);
  g.querySelector('.next').onclick = () => go(cur + 1);
  track.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  g.tabIndex = 0; g.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
  if (slides.length < 2) g.querySelector('.g-nav').style.display = 'none';
  upd();
});

// ===== Work browse: industry dropdown + design type chips =====
const indSel = document.getElementById('ind-select');
if (indSel) {
  const cards = [...document.querySelectorAll('.w-card')];
  const chips = [...document.querySelectorAll('.filters.types button')];
  const countEl = document.querySelector('.browse-count');
  const more = document.querySelector('.more-work');
  let type = 'all';
  // hide industries/types that have no work yet
  [...indSel.options].forEach(o => { if (o.value !== 'all' && !cards.some(c => (c.dataset.ind || '').split(' ').includes(o.value))) o.remove(); });
  chips.forEach(b => { if (b.dataset.t !== 'all' && !cards.some(c => c.dataset.cat.split(' ').includes(b.dataset.t))) b.remove(); });
  const apply = (push) => {
    const ind = indSel.value;
    let n = 0;
    cards.forEach(c => {
      const ok = (ind === 'all' || (c.dataset.ind || '').split(' ').includes(ind)) && (type === 'all' || c.dataset.cat.split(' ').includes(type));
      c.classList.toggle('hide', !ok); c.classList.add('in'); if (ok) n++;
    });
    document.querySelectorAll('.filters.types button').forEach(x => x.classList.toggle('on', x.dataset.t === type));
    if (countEl) countEl.textContent = n + (n === 1 ? ' piece' : ' pieces');
    if (more) { more.querySelector('.w-grid').hidden = !n; more.querySelector('.w-empty').hidden = !!n; }
    if (push) {
      const q = new URLSearchParams(location.search);
      ind === 'all' ? q.delete('industry') : q.set('industry', ind);
      type === 'all' ? q.delete('type') : q.set('type', type);
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + '#browse');
    }
  };
  indSel.addEventListener('change', () => apply(true));
  document.querySelectorAll('.filters.types button').forEach(b => b.addEventListener('click', () => { type = b.dataset.t; apply(true); }));
  // shareable links, e.g. work.html?industry=coaching&type=presentations
  const q = new URLSearchParams(location.search);
  const qi = q.get('industry'), qt = q.get('type') || location.hash.slice(1);
  if (qi && [...indSel.options].some(o => o.value === qi)) indSel.value = qi;
  if (qt && chips.some(b => b.dataset.t === qt && b.isConnected)) type = qt;
  apply(false);
  if (qi || q.get('type')) setTimeout(() => document.getElementById('browse').scrollIntoView({ behavior: 'smooth' }), 400);
}

// ===== Lightbox =====
const lb = document.querySelector('.lightbox');
if (lb) {
  document.querySelectorAll('.g-slide').forEach(s => s.addEventListener('click', () => {
    const img = s.querySelector('[data-full]') || s.querySelector('img'); lb.querySelector('img').src = img.dataset.full || img.src; lb.hidden = false;
  }));
  // multi-image cards: arrows and a counter inside the lightbox
  let set = [], at = 0;
  const lbImg = lb.querySelector('img');
  const prevB = Object.assign(document.createElement('button'), { className: 'lb-nav lb-prev', innerHTML: '‹', ariaLabel: 'Previous' });
  const nextB = Object.assign(document.createElement('button'), { className: 'lb-nav lb-next', innerHTML: '›', ariaLabel: 'Next' });
  const cap = Object.assign(document.createElement('span'), { className: 'lb-cap' });
  lb.append(prevB, nextB, cap);
  const show = i => { at = (i + set.length) % set.length; lbImg.src = set[at]; const many = set.length > 1; prevB.hidden = nextB.hidden = cap.hidden = !many; cap.textContent = `${at + 1} / ${set.length}`; };
  prevB.onclick = e => { e.stopPropagation(); show(at - 1); };
  nextB.onclick = e => { e.stopPropagation(); show(at + 1); };
  document.querySelectorAll('.w-card').forEach(c => {
    const open = () => { set = c.dataset.imgs.split('|'); show(0); lb.hidden = false; };
    c.addEventListener('click', open);
    c.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
  });
  document.querySelectorAll('.g-slide').forEach(s => s.addEventListener('click', () => { set = []; prevB.hidden = nextB.hidden = cap.hidden = true; }));
  lb.addEventListener('click', e => { if (e.target.tagName !== 'IMG' && !e.target.classList.contains('lb-nav')) lb.hidden = true; });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') lb.hidden = true;
    if (!lb.hidden && set.length > 1) { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); }
  });
}

// ===== Video testimonial: plays the file named in data-src once it exists =====
document.querySelectorAll('.quote.video[data-src]').forEach(q => {
  if (!q.dataset.src) return;
  const name = q.dataset.name || '', role = q.dataset.role || '';
  q.classList.add('has-video');
  q.innerHTML = `<video controls preload="metadata" playsinline src="${q.dataset.src}"${q.dataset.poster ? ` poster="${q.dataset.poster}"` : ''}></video><cite><b>${name}</b>${role}</cite>`;
});

document.querySelectorAll('.yr').forEach(e => e.textContent = new Date().getFullYear());
