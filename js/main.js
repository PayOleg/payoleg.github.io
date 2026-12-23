// Сайт «БОТаника»: меню на телефоне и пакетики с работами.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Картинка не загрузилась или зависла на слабой связи: просим её ещё раз, до 4 попыток.
function keep(img) {
  if (img.dataset.kept) return;
  img.dataset.kept = '1';
  const src = img.getAttribute('src');
  let n = 0, timer;
  const bad = () => !img.complete || !img.naturalWidth;
  const again = () => { clearTimeout(timer); if (!bad() || n >= 4) return; n++; img.loading = 'eager'; img.src = `${src}?r=${n}`; wait(); };
  const wait = () => { timer = setTimeout(again, 6000 * (n + 1)); };
  img.addEventListener('error', () => { clearTimeout(timer); timer = setTimeout(again, 700 * (n + 1)); });
  addEventListener('online', () => { if (bad()) { n = 0; again(); } });
  if (img.complete && !img.naturalWidth) again(); else if (bad()) wait();
}
document.querySelectorAll('.pk img').forEach(keep);

// Заголовок: «бот» и «сайт» сменяют друг друга, пока первый экран видно.
(() => {
  const words = [...document.querySelectorAll('.swap i')];
  if (calm) return;
  let now = 0, timer;
  const next = () => { words[now].classList.remove('on'); now = 1 - now; setTimeout(() => words[now].classList.add('on'), 260); };
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(next, 3600); }).observe(words[0].parentElement);
})();

// Полоска разделов: подсвечивает тот, который сейчас на экране.
(() => {
  const links = [...document.querySelectorAll('.links a')], parts = links.map((a) => document.querySelector(a.hash));
  const bar = links[0].parentElement;
  let cur = -1, wait = false;
  const mark = () => {
    wait = false;
    const line = innerHeight * .4, end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const i = end ? parts.length - 1 : parts.findLastIndex((p) => p.getBoundingClientRect().top <= line);
    if (i === cur) return;
    links[cur]?.removeAttribute('aria-current');
    cur = i;
    if (!links[i]) return;
    links[i].setAttribute('aria-current', 'true');
    bar.scrollTo({ left: links[i].offsetLeft - bar.clientWidth / 2 + links[i].offsetWidth / 2 });
  };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark); mark();
})();

// Разрыв пакетика. Он вылетает на середину экрана, верх отрывается слева направо и закручивается,
// сыплются семена, из пакетика выезжает экран, и открывается работа. Нажатие по экрану пропускает анимацию.
function rip(pack, done) {
  if (document.querySelector('.rip')) return;
  const mk = (cls, parent, tag = 'div') => { const el = document.createElement(tag); el.className = cls; parent.append(el); return el; };
  const clamp = (v) => Math.min(1, Math.max(0, v)), out = (v) => 1 - (1 - v) ** 3, io = (v) => v < .5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2;
  const from = pack.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  const W = Math.min(300, vw * .68, vh * .6 / 1.88), H = Math.max(352, W * 1.88), X = (vw - W) / 2, Y = Math.max(vh * .26, (vh - H) * .72);
  const layer = mk('rip', document.body), dark = mk('dark', layer), fly = mk('fly', layer), tilt = mk('tilt', fly);
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = pack.style.cssText;
  fly.style.cssText = `left:${X}px;top:${Y}px;width:${W}px;height:${H}px`;

  // Неровная линия разрыва: общая для пакетика и оторванной полоски.
  const N = 14, sub = 4, line = 31, w = W / N, jag = Array.from({ length: N * sub + 1 }, (_, i) => line + Math.sin(i * 1.7) * 1.6 + (Math.random() - .5) * 5);
  const edge = (dy, rough = 0) => jag.map((y, i) => `${(i * w / sub).toFixed(1)}px ${(y + dy + Math.random() * rough).toFixed(1)}px`).join();
  const foot = Array.from({ length: 25 }, (_, i) => `${(100 - i / 24 * 100).toFixed(2)}% calc(100% - ${i % 2 ? 0 : 8}px)`).join();
  mk('back', tilt).style.clipPath = `polygon(${edge(-7)}, ${foot})`;
  // Из пакетика выезжает целый экран. Не успел загрузиться — выезжает карточка с пакетика.
  const phone = mk('slot', tilt), full = new Image();
  phone.style.cssText = 'position:absolute;inset:0';
  const small = pack.querySelector('.card').cloneNode(true); small.style.top = 0; phone.append(small);
  let shown = false;
  full.className = 'out'; full.alt = '';
  full.onload = () => { if (!shown) small.replaceWith(full); };
  full.src = document.querySelector(pack.hash + ' .shots img').getAttribute('src');
  mk('fibre', tilt).style.clipPath = `polygon(${edge(-4, 3)}, ${foot})`;
  const front = pack.cloneNode(true); front.removeAttribute('href'); front.className = 'pk'; tilt.append(front);
  front.querySelector('.body').style.cssText = `height:${H}px;clip-path:polygon(${edge(0)}, ${foot})`;

  // Полоска: цепочка кусочков, каждый держится за соседа справа, поэтому она закручивается как бумага.
  const strip = mk('strip', tilt), segs = [];
  for (let k = N - 1, parent = strip; k >= 0; k--) {
    const s = mk('seg', parent), white = mk('', s, 'u'), paper = mk('', s, 'i');
    s.style.cssText = `width:${w + .7}px;height:${line + 12}px;left:${k === N - 1 ? k * w : -w}px;transform-origin:${w}px ${line}px`;
    const top = [0, 1, 2].map((i) => `${i * w / 2}px ${(k * 2 + i) * 24 / (N * 2) % 2 < 1 ? 8 : 0}px`).join();
    const low = (dy) => Array.from({ length: sub + 1 }, (_, i) => sub - i).map((i) => `${(i * w / sub + (i === sub ? .7 : 0)).toFixed(1)}px ${(jag[k * sub + i] + dy).toFixed(1)}px`).join();
    paper.style.clipPath = `polygon(${top}, ${low(0)})`; paper.style.backgroundPosition = `${-(k * w) % 9}px 0, 0 0`;
    white.style.clipPath = `polygon(${top}, ${low(3)})`;
    segs[k] = s; parent = s;
  }
  const colors = ['#ffc71f', '#fff', '#2c0d3a', '#ff8a3c'];
  const seeds = Array.from({ length: 22 }, (_, i) => {
    const el = mk('seed', layer); el.style.background = colors[i % 4]; el.style.opacity = 0;
    const u = i / 21; return { el, x: X + W * (.08 + .84 * u), at: 640 + u * 480, vx: (Math.random() - .5) * 420, vy: 420 + Math.random() * 420, r: Math.random() * 900 - 450 };
  });

  const s0 = from.width / W, END = 1560;
  let t0, opened = false, over = false;
  const open = () => { if (!opened) { opened = true; done(); } };
  const finish = () => { if (over) return; over = true; open(); layer.remove(); pack.classList.remove('gone'); };
  function frame(now) {
    if (over) return;
    t0 ??= now; const t = now - t0;
    const a = io(clamp(t / 420)), p = io(clamp((t - 500) / 640)), z = 1 - a, f = clamp((t - 1120) / 480), up = out(clamp((t - 980) / 480));
    dark.style.opacity = a;
    fly.style.transform = `translate(${(from.left - X) * z}px, ${(from.top - Y) * z}px) scale(${1 + (s0 - 1) * z})`;
    // пакетик чуть упирается, пока его рвут
    tilt.style.transform = `rotate(${-2.5 * a * (1 - p) + 2.5 * p * (1 - f) + (p > 0 && p < 1 ? Math.sin(t / 22) * .5 : 0)}deg)`;
    segs.forEach((s, k) => { const q = clamp((p * (N + 5) - k) / 5); s.style.transform = `rotate(${(q * (k === N - 1 ? 24 : 12.5)).toFixed(2)}deg)`; });
    strip.style.transform = `translate(${f * 130}px, ${-150 * f + 420 * f * f}px)`; strip.style.opacity = 1 - clamp(f * 2.2 - 1.2);
    if (up > 0) shown = true;
    phone.style.transform = `translateY(${line + 12 - up * H * .36}px)`;
    seeds.forEach((s) => { const c = (t - s.at) / 1000; if (c < 0) return; s.el.style.opacity = 1; s.el.style.transform = `translate(${s.x + s.vx * c}px, ${Y + line - s.vy * c + 950 * c * c}px) rotate(${s.r * c}deg)`; });
    if (t >= END) { open(); layer.style.opacity = 1 - clamp((t - END) / 220); }
    if (t >= END + 220) finish(); else requestAnimationFrame(frame);
  }
  pack.classList.add('gone');
  layer.addEventListener('click', finish);
  requestAnimationFrame(frame);
}

// Работы. Адрес вида /#nail открывает нужный пакетик, кнопка «назад» в телефоне закрывает его.
(() => {
  const pops = [...document.querySelectorAll('.pop')];
  const sync = () => {
    const id = location.hash.slice(1);
    pops.forEach((d) => {
      if (d.id === id && !d.open) { d.showModal(); d.scrollTop = 0; d.querySelectorAll('.shots img').forEach((i) => { i.loading = 'eager'; keep(i); }); }
      if (d.id !== id && d.open) d.close();
    });
  };
  document.querySelectorAll('.pk[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || calm) return;
    e.preventDefault();
    rip(a, () => { location.hash = a.hash; });
  }));
  pops.forEach((d) => {
    d.querySelector('.close').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search); });

    // Экраны листаются пальцем или кнопками, подпись меняется вместе с экраном.
    const strip = d.querySelector('.shots'), shots = [...strip.children], chips = [...d.querySelectorAll('.chips button')], cap = d.querySelector('.cap');
    let cur = 0;
    const mark = (i) => {
      if (i === cur || !shots[i]) return;
      cur = i; cap.textContent = shots[i].dataset.text;
      chips.forEach((c, j) => c.setAttribute('aria-pressed', String(j === i)));
    };
    strip.addEventListener('scroll', () => mark(Math.round(strip.scrollLeft / strip.clientWidth)), { passive: true });
    chips.forEach((c, j) => c.addEventListener('click', () => strip.scrollTo({ left: j * strip.clientWidth, behavior: calm ? 'auto' : 'smooth' })));
  });
  addEventListener('hashchange', sync); sync();
})();
