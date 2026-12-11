const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// mobile menu
const menu = $('#menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = () => setMenu(false);

// cards slide in
const show = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); }
}), { threshold: .12 });
$$('.reveal').forEach(el => show.observe(el));

// numbers count up
const count = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, digits = (el.dataset.count.split('.')[1] || '').length;
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(Math.max((t - t0) / 1200, 0), 1);
    el.textContent = (end * (1 - (1 - k) ** 3)).toFixed(digits) + (el.dataset.suffix || '');
    if (k < 1) requestAnimationFrame(step);
  };
  if (!calm) requestAnimationFrame(step);
  count.unobserve(el);
}), { threshold: .6 });
$$('[data-count]').forEach(el => count.observe(el));

// scroll: progress bar, active link, journey line, dial
const links = $$('nav a'), sections = $$('main section');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  let current = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) current = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === current));
  if (calm) return;
  const seen = el => Math.min(Math.max((innerHeight - el.getBoundingClientRect().top) / (innerHeight * .9), 0), 1);
  $('#trail').style.setProperty('--off', 1 - seen($('.road')));
  $('.dial').style.setProperty('--p', seen($('.dial')) * .75);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// marquee: always moving, faster while scrolling
if (!calm) {
  const tracks = $$('.track').map(el => {
    const unit = el.innerHTML;
    el.innerHTML = `<span>${unit}</span>`;
    const width = el.firstChild.offsetWidth || 1000;
    el.innerHTML = `<span>${unit}</span>`.repeat(Math.ceil(2600 / width) + 1);
    return { el, x: 0 };
  });
  let last = scrollY, boost = 0;
  (function run() {
    boost = boost * .92 + Math.abs(scrollY - last) * .08;
    last = scrollY;
    tracks.forEach(t => {
      const width = t.el.firstChild.offsetWidth;
      t.x = (t.x + .8 + boost) % width;
      t.el.style.transform = `translateX(${-t.x}px)`;
    });
    requestAnimationFrame(run);
  })();
}

// drag the sticky notes
$$('.drag').forEach(el => {
  let x = 0, y = 0, from;
  el.onpointerdown = e => { from = [e.clientX - x, e.clientY - y]; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => {
    if (!from) return;
    x = e.clientX - from[0]; y = e.clientY - from[1];
    el.style.translate = `${x}px ${y}px`;
  };
  el.onpointerup = el.onpointercancel = () => from = null;
});

// custom cursor and ring parallax
if (mouse && !calm) {
  const dot = $('#dot'), ring = $('#ring'), label = ring.firstChild, rings = $('.rings');
  let mx = 0, my = 0, rx = 0, ry = 0;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    document.body.classList.add('cursor');
    dot.style.transform = `translate(${mx}px,${my}px)`;
    rings.style.setProperty('--px', `${(mx - innerWidth / 2) * -.02}px`);
    rings.style.setProperty('--py', `${(my - innerHeight / 2) * -.02}px`);
    const named = e.target.closest('[data-cursor]'), drag = e.target.closest('.drag');
    const text = named ? named.dataset.cursor : drag ? 'DRAG' : '';
    label.textContent = text;
    ring.classList.toggle('label', !!text);
    ring.classList.toggle('big', !text && !!e.target.closest('a,button,input,textarea,.l'));
  });
  document.documentElement.addEventListener('pointerleave', () => document.body.classList.remove('cursor'));
  (function follow() {
    rx += (mx - rx) * .18; ry += (my - ry) * .18;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();
}

if (calm) $('.board svg').pauseAnimations();

// contact form opens the visitor's email app
$('form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = encodeURIComponent(`Portfolio message from ${f.get('name')}`);
  const body = encodeURIComponent(`${f.get('message')}\n\n${f.get('name')} (${f.get('email')})`);
  location.href = `mailto:ayushchaudhari562@gmail.com?subject=${subject}&body=${body}`;
};
