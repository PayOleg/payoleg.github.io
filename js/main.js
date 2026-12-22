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

// Слайдер экранов: кнопки-«таблетки», стрелки и автопрокрутка.
const shots = [...document.querySelectorAll('#stage .shot')];
const chips = [...document.querySelectorAll('.chips button')];
const dots = [...document.querySelectorAll('.dots i')];
const texts = [
  'Вся неделя на одном экране: чистыми, всего, сколько осталось до премии.',
  'Смена — одним сообщением: бот сразу отвечает, сколько начислено и сколько ушло на бензин.',
  'Статистика: эта неделя против прошлой, «месяцы» и рекорды за всё время.',
];
let cur = 0, timer;
function show(i) {
  i = (i + shots.length) % shots.length; if (i === cur) return;
  shots[cur].classList.remove('on'); shots[cur].classList.add('out');
  const old = shots[cur]; setTimeout(() => old.classList.remove('out'), 700);
  shots[i].classList.add('on');
  chips.forEach((c, j) => c.setAttribute('aria-pressed', String(j === i)));
  dots.forEach((d, j) => d.classList.toggle('on', j === i));
  document.getElementById('slide-text').textContent = texts[i];
  cur = i;
}
const restart = () => { clearInterval(timer); if (!calm) timer = setInterval(() => show(cur + 1), 3200); };
chips.forEach((c, j) => c.addEventListener('click', () => { show(j); restart(); }));
document.querySelectorAll('.arrows button').forEach((b) => b.addEventListener('click', () => { show(cur + Number(b.dataset.dir)); restart(); }));
restart();