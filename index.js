(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // Reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));

  // Header border on scroll
  const header = $('header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (reduce) return;

  // Cursor glow + hero tilt (rAF-throttled, transform only)
  const glow = $('#glow'), tilt = $('#tilt');
  let mx = innerWidth / 2, my = innerHeight / 3, gx = mx, gy = my, tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    tx = (e.clientX / innerWidth - .5) * 14;
    ty = (e.clientY / innerHeight - .5) * -10;
  }, { passive: true });
  (function loop() {
    gx += (mx - gx) * .08; gy += (my - gy) * .08;
    cx += (tx - cx) * .06; cy += (ty - cy) * .06;
    glow.style.transform = `translate3d(${gx}px,${gy}px,0)`;
    if (tilt) tilt.style.transform = `rotateY(${cx}deg) rotateX(${cy}deg)`;
    requestAnimationFrame(loop);
  })();

  // Screen showcase: tabs auto-advance with a progress bar
  const tabs = $$('.tab'), imgs = $$('#viewer img');
  const DUR = 5000; let cur = 0, timer;
  const show = i => {
    cur = i;
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', k === i);
      t.style.setProperty('--dur', DUR + 'ms');
      const bar = $('i', t); bar.style.animation = 'none'; bar.offsetWidth; bar.style.animation = '';
    });
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    clearTimeout(timer); timer = setTimeout(() => show((i + 1) % tabs.length), DUR);
  };
  tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
  const viewer = $('#viewer');
  new IntersectionObserver(([e]) => e.isIntersecting ? show(cur) : clearTimeout(timer), { threshold: .3 }).observe(viewer);
})();
