// Анимации сайта: буквы заголовка, появление блоков при прокрутке, витрина экранов бота.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Слово заголовка — по буквам, с пружинкой.
let k = 0;
function letters(row, text, delay) {
  row.textContent = '';
  for (const c of text) { const s = document.createElement('span'); s.className = 'l'; s.textContent = c; s.style.animationDelay = `${delay()}s`; row.append(s); }
}
document.querySelectorAll('[data-letters]').forEach((row) => {
  row.setAttribute('aria-hidden', 'true');
  letters(row, row.textContent, () => 0.25 + 0.06 * k++);
});

// Первый экран: «ботов» и «сайты» меняются раз в 5 секунд, вместе с ними плашки и картинка в круге.
// Второй вариант надписи или картинки — в data-alt. Меняется, только пока первый экран видно.
(() => {
  const hero = document.querySelector('.hero'), word = hero.querySelector('.row[data-alt]');
  const badges = [...hero.querySelectorAll('.badge[data-alt]')], disc = hero.querySelector('.disc'), pic = disc.querySelector('img');
  if (calm) return;
  new Image().src = pic.dataset.alt;
  const words = [word.textContent, word.dataset.alt], pics = [pic.getAttribute('src'), pic.dataset.alt];
  const labels = badges.map((b) => [b.textContent, b.dataset.alt]);
  // Подпись: без анимации в ней общий текст, а здесь — две сменные надписи.
  const sub = hero.querySelector('.sub');
  const lines = [sub.dataset.bots, sub.dataset.sites].map((t) => { const s = document.createElement('span'); s.textContent = t; return s; });
  sub.replaceChildren(...lines); lines[0].className = 'on';
  let now = 0, timer;
  function swap() {
    now = 1 - now;
    [...word.children].forEach((l, i) => l.animate({ opacity: [1, 0], transform: ['none', 'translateY(-40%) scale(.8)'] }, { duration: 220, delay: i * 30, fill: 'forwards' }));
    setTimeout(() => { let i = 0; letters(word, words[now], () => 0.05 * i++); }, 380);
    lines.forEach((l, i) => { l.className = i === now ? 'on' : 'gone'; });
    [...badges, disc].forEach((el, i) => {
      setTimeout(() => el.classList.add('swap'), i * 90);
      setTimeout(() => { if (el === disc) pic.src = pics[now]; else el.textContent = labels[i][now]; el.classList.remove('swap'); }, i * 90 + 280);
    });
  }
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(swap, 5000); }, { threshold: .3 }).observe(hero);
})();

// Появление при прокрутке.
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Витрины работ: у каждой свои экраны, кнопки-«таблетки», стрелки и автопрокрутка.
// Подпись к экрану — в его data-text. Листается только витрина, которую сейчас видно.
document.querySelectorAll('.show').forEach((box) => {
  const shots = [...box.querySelectorAll('.stage .shot')];
  const chips = [...box.querySelectorAll('.chips button')];
  const dots = [...box.querySelectorAll('.dots i')];
  const text = box.querySelector('.slide-text');
  let cur = 0, timer, visible = false;
  function show(i) {
    i = (i + shots.length) % shots.length; if (i === cur) return;
    const old = shots[cur]; old.classList.remove('on'); old.classList.add('out');
    setTimeout(() => old.classList.remove('out'), 700);
    shots[i].classList.add('on');
    chips.forEach((c, j) => c.setAttribute('aria-pressed', String(j === i)));
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
    if (text && shots[i].dataset.text) text.textContent = shots[i].dataset.text;
    cur = i;
  }
  // Сам листает раз в 7 секунд, чтобы успеть прочитать. После нажатия кнопки или стрелки ждёт 20 секунд,
  // а пока мышь над витриной (на компьютере) — не листает совсем.
  let hover = false, pause;
  const restart = (wait = 7000) => {
    clearInterval(timer); clearTimeout(pause);
    if (calm || !visible || hover) return;
    pause = setTimeout(() => { show(cur + 1); timer = setInterval(() => show(cur + 1), 7000); }, wait);
  };
  chips.forEach((c, j) => c.addEventListener('click', () => { show(j); restart(20000); }));
  box.querySelectorAll('.arrows button').forEach((b) => b.addEventListener('click', () => { show(cur + Number(b.dataset.dir)); restart(20000); }));
  if (matchMedia('(hover: hover)').matches) {
    box.addEventListener('mouseenter', () => { hover = true; restart(); });
    box.addEventListener('mouseleave', () => { hover = false; restart(); });
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); }, { threshold: .4 }).observe(box);
});
