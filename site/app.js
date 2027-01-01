// ---------- teclado virtual: se ilumina la tecla de cada carácter ----------
const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKLÑ', '⇧ZXCVBNM,.-', ' '];
function makeKb(root) {
  if (!root) return { hit() {} };
  // el color de cada tecla depende de su columna: del cian al magenta
  const hue = col => Math.round(188 + col * 14);
  root.innerHTML = ROWS.map((r, ri) => `<div class="row r${ri}">` + (r === ' '
    ? '<i class="sp" data-k=" " style="--h:262">espacio</i>'
    : [...r].map((k, ci) => k === '⇧'
      ? '<i class="sh" data-k="⇧" style="--h:200">⇧</i>'
      : `<i data-k="${k}" style="--h:${hue(ri === 3 ? ci - 1 : ci)}">${k}</i>`).join('')) + '</div>').join('');
  const keys = Object.fromEntries([...root.querySelectorAll('i')].map(i => [i.dataset.k, i]));
  const flash = el => { if (!el) return; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 130); };
  return {
    hit(ch) {
      if (ch === '\n') return;
      const base = ch === 'ñ' || ch === 'Ñ' ? 'Ñ' : ch.normalize('NFD')[0].toUpperCase();
      const k = keys[base];
      if (k) flash(k);
      if (!k || /[A-ZÑ]/.test(ch)) flash(keys['⇧']); // mayúsculas y símbolos llevan Mayús
    }
  };
}
const kb1 = makeKb(document.getElementById('kb1'));
const kb2 = makeKb(document.getElementById('kb2'));

// Demo de la portada: se reproduce UNA vez al verla y se queda en el estado final.
// «Volver a ver» la repite. Nada de bucles que se reinician solos.
(() => {
  const $ = id => document.getElementById(id);
  const demo = $('demo');
  if (!demo) return;
  const win = $('win'), keys = $('keys'), label = $('step-label'), replay = $('replay');
  const picker = $('picker'), pointer = $('pointer'), ripple = $('ripple'), countEl = $('count');
  const hud = $('hud'), hudCount = $('hud-count'), hudBar = $('hud-bar'), hudFoot = $('hud-foot');
  const out = $('typed');
  const lines = [
    'apt update && apt install -y qemu-guest-agent',
    'systemctl enable --now qemu-guest-agent',
    'ip -br addr show | grep -v "^lo"'
  ];
  const total = lines.join('\n').length;
  const avgMs = 55;
  $('pk-meta').textContent = `firefox.exe · ${total} caracteres · ≈ ${(total * avgMs / 1000).toFixed(1).replace('.', ',')} s`;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const promptHtml = '\n<span class="prompt">root@srv-backup-01:~#</span> ';
  const doneFoot = `<b>${total} caracteres tecleados</b> · sin perder ni una tecla`;

  const setProgress = n => {
    hudCount.textContent = `${n} / ${total}`;
    hudBar.style.width = `${(n / total) * 100}%`;
  };
  const place = (el, x, y) => { el.style.transform = `translate(${x}px, ${y}px)`; };
  const finalState = () => {
    out.innerHTML = lines.map((l, i) => (i ? promptHtml : '') + l.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('');
    win.classList.add('targeted');
    hud.classList.add('show', 'done');
    hudFoot.innerHTML = doneFoot;
    setProgress(total);
    label.textContent = 'Listo.';
  };

  if (reduce) { finalState(); return; }

  let running = false;
  async function play() {
    if (running) return;
    running = true;
    replay.hidden = true;
    out.innerHTML = '';
    win.classList.remove('targeted');
    hud.classList.remove('show', 'done');
    hudFoot.innerHTML = 'Perfil <b>Seguro VM</b> · Guardia de foco activa';
    setProgress(0);
    const W = demo.clientWidth, H = demo.clientHeight;
    pointer.style.transition = 'none';
    place(pointer, W * 0.92, H * 0.98);
    void pointer.offsetWidth;
    pointer.style.transition = '';
    pointer.style.opacity = '1';
    label.textContent = 'Copia un comando…';
    await sleep(900);

    // 1. atajo
    keys.classList.add('on');
    label.textContent = 'Elegir destino y teclear';
    await sleep(700);
    keys.classList.remove('on');

    // 2. el ratón va a la consola y se marca en verde
    const tx = W * 0.5, ty = 56 + (H - 56) * 0.5;
    place(pointer, tx, ty);
    await sleep(950);
    win.classList.add('targeted');
    picker.style.left = Math.min(Math.max(tx - 150, 0), W - 300) + 'px';
    picker.style.top = (ty + 30) + 'px';
    picker.classList.add('show');
    await sleep(1700);

    // 3. clic y cuenta atrás
    pointer.classList.add('press');
    ripple.style.left = tx + 'px'; ripple.style.top = ty + 'px';
    ripple.classList.remove('go'); void ripple.offsetWidth; ripple.classList.add('go');
    await sleep(160);
    pointer.classList.remove('press');
    picker.classList.remove('show');
    label.textContent = 'Suelta el ratón…';
    place(pointer, W * 0.86, H * 0.9);
    countEl.classList.add('show');
    for (const n of [3, 2, 1]) { countEl.querySelector('b').textContent = n; await sleep(420); }
    countEl.classList.remove('show');
    pointer.style.opacity = '0';

    // 4. teclea
    label.textContent = 'Tecleando…';
    hud.classList.add('show');
    let done = 0;
    for (let li = 0; li < lines.length; li++) {
      if (li) { out.insertAdjacentHTML('beforeend', promptHtml); done++; setProgress(done); await sleep(420); }
      const node = document.createTextNode('');
      out.appendChild(node);
      for (const ch of lines[li]) {
        node.data += ch; done++; setProgress(done); kb1.hit(ch);
        await sleep(22 + Math.random() * 40);
      }
    }
    setProgress(total);
    hud.classList.add('done');
    hudFoot.innerHTML = doneFoot;
    label.textContent = 'Listo.';
    replay.hidden = false;
    running = false;
  }

  replay.addEventListener('click', play);
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .35 });
    o.observe(demo);
  } else play();
})();

// Aparición suave de tarjetas al hacer scroll (una vez).
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    setTimeout(() => e.target.classList.remove('reveal', 'in'), 800); // libera el hover
  }), { threshold: .12 });
  document.querySelectorAll('.vs, .steps li, .shot, .bx, .timeline li, .silent, .stats').forEach(el => {
    el.classList.add('reveal'); io.observe(el);
  });
})();

document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', async () => {
  const t = document.getElementById(b.dataset.copy).textContent;
  try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; }
  catch { b.textContent = 'Selecciónalo'; }
  setTimeout(() => (b.textContent = 'Copiar'), 1600);
}));

// ---------- «Pruébalo tú»: simulación con tu propio texto ----------
(() => {
  const ta = document.getElementById('pl-text'), go = document.getElementById('pl-go');
  const term = document.getElementById('pl-term'), count = document.getElementById('pl-count');
  if (!ta || !go) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pills = [...document.querySelectorAll('.speed button')];
  let ms = 48, running = false;
  const updCount = () => { count.textContent = ta.value.length; };
  ta.addEventListener('input', updCount); updCount();
  pills.forEach(b => b.addEventListener('click', () => {
    pills.forEach(x => x.classList.toggle('on', x === b)); ms = +b.dataset.ms;
  }));
  go.addEventListener('click', async () => {
    if (running) return;
    const text = ta.value;
    if (!text) { ta.focus(); return; }
    term.textContent = '';
    if (reduce) { term.textContent = text; return; }
    running = true; go.disabled = true; go.textContent = 'Tecleando…';
    for (const ch of text) {
      term.textContent += ch; kb2.hit(ch);
      await new Promise(r => setTimeout(r, ms * (0.7 + Math.random() * 0.6)));
    }
    running = false; go.disabled = false; go.textContent = 'Volver a teclear';
  });
})();

// ---------- desfile: duplica las pistas para que el bucle sea continuo ----------
document.querySelectorAll('.marquee .track').forEach(t => { t.innerHTML += t.innerHTML; });

// ---------- foco que sigue al ratón en las tarjetas ----------
document.querySelectorAll('.bx, .steps li').forEach(el => el.addEventListener('pointermove', e => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  el.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

// ---------- teclas flotantes: siguen al ratón, flotan con suavidad y se pulsan solas ----------
(() => {
  const hero = document.querySelector('.hero');
  const fks = [...document.querySelectorAll('.fk')];
  if (!hero || !fks.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alts = { 0: ['Ñ', '¿', 'ñ'], 1: ['@', '#', '&'], 4: ['{ }', '[ ]', '( )'], 5: ['~', '^', '|'] };
  const depth = [.9, 1.15, .8, 1.25, .45, .4, .55];
  const baseScale = [1, 1, 1, 1, .8, 1, 1];
  const S = fks.map((el, i) => ({
    el, i, depth: depth[i] ?? .7, scale: baseScale[i] ?? 1,
    rot: parseFloat(el.style.getPropertyValue('--r')) || 0,
    ph: Math.random() * 6.28, sp: .45 + Math.random() * .45,
    x: 0, y: 0, dip: 0, alt: 0
  }));
  const press = s => {
    s.el.classList.add('press'); s.dip = 1;
    const list = alts[s.i];
    if (list) { s.alt = (s.alt + 1) % list.length; s.el.textContent = list[s.alt]; }
    setTimeout(() => s.el.classList.remove('press'), 260);
  };
  S.forEach(s => s.el.addEventListener('pointerdown', () => press(s)));
  // cualquier tecla real que pulses hace saltar una tecla flotante
  document.addEventListener('keydown', e => { if (e.key.length === 1) press(S[Math.floor(Math.random() * S.length)]); });
  if (reduce) return;

  let mx = 0, my = 0;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - .5) * 2;
    my = ((e.clientY - r.top) / 700 - .5) * 2;
  });
  hero.addEventListener('pointerleave', () => { mx = 0; my = 0; });

  // una tecla se pulsa sola de vez en cuando
  setInterval(() => { if (!document.hidden) press(S[Math.floor(Math.random() * S.length)]); }, 1900);

  let last = performance.now();
  (function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    const t = now / 1000;
    for (const s of S) {
      const tx = -mx * s.depth * 38 + Math.cos(t * s.sp * .9 + s.ph) * 7;
      const ty = -my * s.depth * 24 + Math.sin(t * s.sp + s.ph) * 12;
      const k = 1 - Math.pow(.002, dt);       // suavizado independiente de los fps
      s.x += (tx - s.x) * k; s.y += (ty - s.y) * k;
      s.dip = Math.max(0, s.dip - dt * 4);
      const sc = s.scale * (1 - s.dip * .12);
      const rot = s.rot + Math.sin(t * s.sp * .8 + s.ph) * 3 + mx * s.depth * 4;
      s.el.style.transform = `translate3d(${s.x.toFixed(2)}px,${(s.y + s.dip * 4).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    }
    requestAnimationFrame(frame);
  })(last);
})();

// ---------- tu teclado real también enciende los teclados de la página ----------
document.addEventListener('keydown', e => {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
  (e.target && e.target.id === 'pl-text' ? kb2 : kb1).hit(e.key);
});
