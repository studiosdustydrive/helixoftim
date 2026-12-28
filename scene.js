/* The title screen, drawn from the game's own art. "Cut time" lets one of the dead out, as the dagger does. */
{
  const cv = document.getElementById('scene'), g = cv.getContext('2d'), hero = cv.parentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const art = {}, names = ['bg_sky', 'bg_far', 'bg_mid', 'tiles', 'title_hero', 'skull_run'];
  let W = 480, H = 270, small = false, ready = false, dead = [], rift = null, last = 0;
  const FLOOR = 226;                                   // rows as in the game, 270 tall

  function size() {
    const w = hero.clientWidth, h = hero.clientHeight;
    small = w <= 820;
    const s = small ? 2 : Math.max(2, Math.ceil(Math.max(h / 270, w / 480)));
    W = Math.ceil(w / s); H = Math.min(270, Math.ceil(h / s));
    cv.width = W; cv.height = H; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
    if (ready) draw(last / 1000);
  }
  const heroX = () => small ? Math.round(W / 2) - 92 : Math.max(2, Math.round(W * .24) - 92);

  function helix(t) {
    const x = small ? 22 : Math.round(W * .08), n = 64;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
      const u = i / (n - 1), a = t * .5 + u * 10, y = 272 - u * 280;
      if (!pass && i % 2) { g.fillStyle = 'rgba(110,130,230,.22)'; g.fillRect(Math.round(x - Math.abs(Math.cos(a)) * 20), Math.round(y), Math.round(Math.abs(Math.cos(a)) * 40), 1); }
      for (let k = 0; k < 2; k++) {
        const p = a + k * Math.PI, z = Math.sin(p);
        if ((z > 0) !== (pass === 1)) continue;
        g.globalAlpha = .55 + .4 * z * (z > 0); g.fillStyle = k ? '#ffb04a' : '#6cf0f0';
        const s = z > .3 ? 3 : 2; g.fillRect(Math.round(x + Math.cos(p) * 20), Math.round(y), s, s);
      }
      g.globalAlpha = 1;
    }
  }
  function draw(t) {
    g.imageSmoothingEnabled = false;
    g.setTransform(1, 0, 0, 1, 0, H - 270);
    const off = small ? Math.round(W / 2) - 345 + 20 : heroX() - 180;
    for (let x = (off % 480 + 480) % 480 - 480; x < W; x += 480) g.drawImage(art.bg_sky, x, 0);
    helix(t);
    for (let x = 0; x < W; x += 480) { g.drawImage(art.bg_far, x, 0); g.drawImage(art.bg_mid, x, 20); }
    for (let i = 0; i * 16 < W; i++) for (let j = 0; j < 3; j++) {
      const c = j ? (i * 5 + j) % 4 : 4 + i * 7 % 4; g.drawImage(art.tiles, c * 16, 0, 16, 16, i * 16, FLOOR + j * 16, 16, 16);
      g.fillStyle = `rgba(8,8,26,${.22 + j * .2})`; g.fillRect(i * 16, FLOOR + j * 16, 16, 16);
    }
    g.drawImage(art.title_hero, Math.floor(t * 8) % 8 * 176, 0, 176, 150, heroX(), 77, 176, 150);
    if (rift) {
      const k = Math.sin(Math.min(1, rift.t / .9) * Math.PI);
      for (let y = -22; y <= 22; y++) {
        const w = Math.sqrt(1 - (y / 23) ** 2) * 7 * k, o = Math.sin(y * 1.9 + t * 20) * 1.5, X = Math.round(rift.x + o - w);
        g.fillStyle = '#5a3cbe'; g.fillRect(X - 2, FLOOR - 24 + y, Math.round(w * 2) + 4, 1);
        g.fillStyle = '#aaffff'; g.fillRect(X - 1, FLOOR - 24 + y, Math.round(w * 2) + 2, 1);
        g.fillStyle = '#050412'; g.fillRect(X, FLOOR - 24 + y, Math.round(w * 2), 1);
      }
    }
    for (const d of dead) g.drawImage(art.skull_run, Math.floor(d.t * 18) % 12 * 64, 0, 64, 64, Math.round(d.x) - 32, FLOOR - 56, 64, 64);
  }
  function frame(ms) {
    const dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (rift && (rift.t += dt) > .9) rift = null;
    dead = dead.filter(d => { d.t += dt; if (d.t > .25) d.x += 105 * dt; return d.x < W + 40; });
    if (scrollY < hero.offsetHeight) draw(still && !dead.length && !rift ? 0 : ms / 1000);
    if (!still || dead.length || rift) requestAnimationFrame(frame); else running = false;
  }
  let running = false;
  const go = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  document.getElementById('cut').onclick = () => {
    if (!ready || dead.length > 5) return;
    const x = heroX() + 142; rift = { x, t: 0 }; dead.push({ x: x + 6, t: 0 }); go();
  };
  Promise.all(names.map(n => new Promise((ok, no) => { const i = art[n] = new Image(); i.onload = ok; i.onerror = no; i.src = `assets/${n}.png`; })))
    .then(() => { ready = true; size(); still ? draw(0) : go(); });
  addEventListener('resize', size); size();
}
