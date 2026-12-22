// Анимации сайта: буквы заголовка, появление блоков при прокрутке, витрина экранов бота.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Слово заголовка — по буквам, с пружинкой.
let k = 0;
document.querySelectorAll('[data-letters]').forEach((row) => {
  const t = row.textContent; row.textContent = ''; row.setAttribute('aria-hidden', 'true');
  for (const c of t) { const s = document.createElement('span'); s.className = 'l'; s.textContent = c; s.style.animationDelay = `${0.25 + 0.06 * k++}s`; row.append(s); }
});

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
