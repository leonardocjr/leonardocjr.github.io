{
const $ = id => document.getElementById(id);
const palco = $('palco'), slides = [...document.querySelectorAll('.s')], corpo = document.body;
const calmo = matchMedia('(prefers-reduced-motion:reduce)');

// ---------- Trajetória: [título, descrição, início, fim, 'est' = estudo e pesquisa, continua hoje]
const INI = 2019, FIM = 2027.4;
const passos = [
  ['Bot de conversa no Discord', 'Projeto próprio, 2019', 2019.3, 2019.9, '', 0],
  ['Engenharia de Computação', 'UTFPR, 2022 a 2026', 2022.17, 2026.56, 'est', 0],
  ['Pesquisa em saúde, dados e finanças', 'Iniciação científica, 2023 a 2025', 2023.6, 2025.6, 'est', 0],
  ['Consultoria em transformação digital', 'AutoU, 2023 a 2024', 2023.8, 2024.33, '', 0],
  ['Consultoria em dados e inovação', 'BIX Tecnologia, 2024', 2024.33, 2025, '', 0],
  ['Product Owner em saúde', 'Pedbot, 2025', 2025, 2026, '', 0],
  ['Mestrado em Informática', 'Bragança, Portugal, 2025 a 2026', 2025.6, 2026.56, 'est', 0],
  ['Produtos, IA e inovação para governo', 'Digix, desde 2026', 2026.1, FIM, '', 1],
  ['Pós em Finanças', 'USP/Esalq, desde 2026', 2026.7, FIM, 'est', 1],
  ['Mestrado em Engenharia de Produção', 'UTFPR, novo', 2026.95, FIM, 'est', 1],
];
const pct = v => (v / (FIM - INI) * 100).toFixed(2) + '%';
$('mapa').style.setProperty('--ano', pct(1));
$('mapa').innerHTML =
  '<div class="lin anos" aria-hidden="true"><span></span><div>' +
  Array.from({ length: 8 }, (_, i) => `<span style="left:${pct(i)}">${INI + i}</span>`).join('') + '</div></div>' +
  passos.map(([t, d, a, b, c, s], l) =>
    `<div class="lin"><div><b>${t}</b><small>${d}</small></div><div class="trilha" aria-hidden="true"><i class="${c}${s ? ' seg' : ''}" style="--l:${l};left:${pct(a - INI)};width:${pct(b - a)}"></i></div></div>`
  ).join('') +
  '<p class="chave"><span><i></i>Trabalho e projetos</span><span><i class="est"></i>Estudo e pesquisa</span></p>';

// ---------- Exemplo de report, com dados fictícios: [item, esforço, valor]
const itens = [
  ['Assinatura em lote', 5, 20], ['Busca por documento', 8, 24], ['Aviso de prazo', 3, 9],
  ['Painel do gestor', 8, 18], ['Integração com o ERP', 13, 21], ['Novo tema visual', 13, 8],
].sort((x, y) => y[2] / y[1] - x[2] / x[1]);
$('itens').innerHTML = itens.map(([n]) => `<li>${n}<span></span></li>`).join('');
const calcular = () => {
  let livre = +$('cap').value, valor = 0, uso = 0;
  [...$('itens').children].forEach((li, i) => {
    const [, p, v] = itens[i], entra = p <= livre;
    if (entra) { livre -= p; uso += p; valor += v; }
    li.className = entra ? '' : 'fora';
    li.lastChild.textContent = (entra ? '' : 'Depois, ') + p + ' pontos';
  });
  $('capv').textContent = $('cap').value;
  $('val').textContent = valor + '%';
  $('uso').textContent = uso;
};
$('cap').addEventListener('input', calcular);
calcular();

// ---------- Pontos: um só conjunto que se reorganiza em cada slide
const tela = $('pontos'), ctx = tela.getContext('2d'), N = 1500, foto = $('foto');
const P = Array.from({ length: N }, () => ({ x: 0, y: 0, r: 0, o: 0, sx: 0, sy: 0, sr: 0, so: 0, tx: 0, ty: 0, tr: 0, d: Math.random() }));
let L = 0, A = 0, t0 = 0, dur = 0, quadro = 0, cor = null, corDe = null, corPara = null, depois = 0, rolagem = 0, atual = -1;
const hex = h => [1, 3, 5].map(i => parseInt(h.trim().slice(i, i + 2), 16));
const cores = s => { const c = getComputedStyle(s); return [hex(c.getPropertyValue('--dot')), hex(c.getPropertyValue('--off'))]; };
const suave = k => k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

function pintar(agora) {
  const k = dur ? Math.min(1, (agora - t0) / dur) : 1, kc = Math.min(1, k * 1.8);
  cor = corPara.map((c, i) => c.map((v, j) => Math.round(corDe[i][j] + (v - corDe[i][j]) * kc)));
  ctx.clearRect(0, 0, L, A);
  const vias = [new Path2D(), new Path2D()];
  for (const p of P) {
    const e = suave(dur ? (agora - t0 - p.d * dur * .3) / (dur * .7) : 1);
    p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e; p.r = p.sr + (p.tr - p.sr) * e;
    if (p.r < .25) continue;
    const via = vias[e > .5 ? p.o : p.so], y = p.y - rolagem;
    via.moveTo(p.x + p.r, y); via.arc(p.x, y, p.r, 0, 7);
  }
  vias.forEach((v, i) => { ctx.fillStyle = `rgb(${cor[i]})`; ctx.fill(v); });
  quadro = k < 1 ? requestAnimationFrame(pintar) : 0;
}
function animar(ms) {
  for (const p of P) { p.sx = p.x; p.sy = p.y; p.sr = p.r; }
  corDe = cor || corPara; t0 = performance.now(); dur = calmo.matches ? 0 : ms;
  cancelAnimationFrame(quadro);
  pintar(t0);
}

// Distribui n pontos em uma caixa. "lado" força a mesma escala entre caixas.
const ladoDe = (n, w, h) => { let c = Math.sqrt(w * h / n); while (Math.floor(w / c) * Math.floor(h / c) < n) c *= .985; return Math.min(c, 46); };
function grade(n, b, lado) {
  const cols = Math.min(n, Math.floor(b.w / lado + .001)), lins = Math.ceil(n / cols);
  const x0 = b.x + (b.solta ? 0 : (b.w - cols * lado) / 2), y0 = b.y + (b.solta ? 0 : (b.h - lins * lado) / 2);
  return Array.from({ length: n }, (_, i) => ({ x: x0 + (i % cols + .5) * lado, y: y0 + (Math.floor(i / cols) + .5) * lado, r: lado * .36, o: 0 }));
}
let amostra = null;
function retrato(b) {
  if (!foto.complete || !foto.naturalWidth) return [];
  if (!amostra) {
    for (let cols = 56; cols > 20; cols -= 2) {
      const lins = Math.round(cols * .94), c = document.createElement('canvas');
      c.width = cols; c.height = lins;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(foto, 0, 0, cols, lins);
      let px; try { px = x.getImageData(0, 0, cols, lins).data; } catch { return []; }
      const v = [];
      for (let i = 0; i < cols * lins; i++) {
        const luz = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255;
        const fundo = Math.abs(px[i * 4] - 255) + Math.abs(px[i * 4 + 1] - 227) + Math.abs(px[i * 4 + 2] - 220) < 34;
        if (!fundo && luz < .86) v.push([(i % cols + .5) / cols, (Math.floor(i / cols) + .5) / lins, (1.02 - luz) * .56 / cols]);
      }
      if (v.length <= N) { amostra = v; break; }
    }
  }
  const w = Math.min(b.w, b.h / .94), h = w * .94, x = b.x + (b.w - w) / 2, y = b.y + b.h - h;
  return amostra.map(([u, v, r]) => ({ x: x + u * w, y: y + v * h, r: r * w, o: 0 }));
}
function balao(b) {
  const w = Math.min(b.w * .92, b.h * 1.25, 560), h = w * .66, x = b.x + (b.w - w) / 2, y = b.y + (b.h - h * 1.2) / 2, R = h * .3, c = w / 34, v = [];
  for (let j = 0; j * c < h * 1.24; j++) for (let i = 0; i * c < w; i++) {
    const u = (i + .5) * c, t = (j + .5) * c;
    const dx = Math.max(R - u, u - (w - R), 0), dy = Math.max(R - t, t - (h - R), 0);
    const corpo = t < h && dx * dx + dy * dy < R * R;
    const ponta = t >= h - c && u > w * .16 && u < w * .16 + (h * 1.24 - t) * .95;
    if (!corpo && !ponta) continue;
    const dig = [.29, .5, .71].some(q => (u - w * q) ** 2 + (t - h * .5) ** 2 < (w * .066) ** 2);
    v.push({ x: x + u, y: y + t, r: c * .37, o: dig ? 1 : 0 });
  }
  return v.slice(0, N);
}
const caixa = el => {
  const r = el.getBoundingClientRect(), p = palco.getBoundingClientRect();
  return { x: r.left - p.left, y: r.top - p.top + rolagem, w: r.width, h: r.height, solta: !!el.closest('.linhas,.grupos') };
};
function formar(s, final) {
  const campos = [...s.querySelectorAll('.campo')], cx = campos.map(caixa);
  let lados = campos.map((c, i) => c.dataset.n ? ladoDe(+c.dataset.n, cx[i].w, cx[i].h) : 0);
  if (s.querySelector('[data-mesma]')) lados = lados.map(() => Math.min(...lados));
  const v = []; let muda = false;
  campos.forEach((c, i) => {
    const { tipo, on, fica, cols } = c.dataset;
    const n = cols ? cols * Math.max(1, Math.floor(cx[i].h / (cx[i].w / cols))) : c.dataset.n;
    if (!cx[i].w || !cx[i].h) return;
    if (tipo === 'retrato') v.push(...retrato(cx[i]));
    else if (tipo === 'balao') v.push(...balao(cx[i]));
    else if (tipo === 'bot') {
      const R = Math.min(cx[i].w, cx[i].h, 420) * .42;
      c.style.setProperty('--olho', R * .42 + 'px');
      v.push({ x: cx[i].x + cx[i].w / 2, y: cx[i].y + cx[i].h / 2, r: R, o: 0 });
    } else grade(+n, cx[i], cols ? cx[i].w / cols : lados[i]).forEach((q, j) => {
      if (on && j >= +on) { muda = true; if (final) q.o = 1; }
      if (fica && j >= +fica) { muda = true; if (final) { q.o = 1; q.r *= .5; } }
      v.push(q);
    });
  });
  const sobra = v.length ? v : [{ x: L / 2, y: A / 2 }];
  P.forEach((p, i) => {
    const q = v[i], z = sobra[i % sobra.length];
    p.tx = q ? q.x : z.x; p.ty = q ? q.y : z.y; p.tr = q ? q.r : 0; p.so = p.o; p.o = q ? q.o : 0;
  });
  return muda;
}
function encenar(s, seco) {
  clearTimeout(depois);
  corPara = cores(s);
  if (seco || calmo.matches) { formar(s, true); cor = null; animar(0); s.classList.add('foto'); return; }
  s.classList.remove('foto');
  const muda = formar(s, false);
  animar(1250);
  depois = setTimeout(() => {
    if (muda) { formar(s, true); animar(1100); }
    s.classList.add('foto');
  }, muda ? 1750 : 1150);
}
function medir() {
  const r = palco.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2);
  L = r.width; A = r.height;
  tela.width = L * q; tela.height = A * q;
  ctx.setTransform(q, 0, 0, q, 0, 0);
}

// ---------- Números que contam
let contagem = 0;
function contar(s) {
  cancelAnimationFrame(contagem);
  document.querySelectorAll('[data-conta]').forEach(b => { b.dataset.fim ||= b.textContent; b.textContent = b.dataset.fim; });
  const b = s.querySelector('[data-conta]');
  if (!b || calmo.matches) return;
  const fim = +b.dataset.conta, ini = performance.now(), [antes, apos] = [b.dataset.fim.match(/^\+?/)[0], b.dataset.fim.match(/%?$/)[0]];
  const passo = t => {
    const k = Math.min(1, (t - ini) / 1300);
    b.textContent = k < 1 ? antes + Math.max(0, Math.round(fim * (1 - Math.pow(1 - k, 3)))).toLocaleString('pt-BR') + apos : b.dataset.fim;
    if (k < 1) contagem = requestAnimationFrame(passo);
  };
  contagem = requestAnimationFrame(passo);
}

// ---------- Menu, trilho e navegação
const caps = [];
slides.forEach((s, i) => {
  const c = caps.find(c => c.nome === s.dataset.cap);
  c ? c.ate = i : caps.push({ nome: s.dataset.cap, de: i, ate: i });
  s.inert = true;
  [...s.querySelectorAll('.t>*,figcaption,.conversa p,.grupos p,.linhas p,.report,.pesq li,.form div,.chave')]
    .forEach((e, n) => { e.classList.add('e'); e.style.setProperty('--i', Math.min(n, 9)); });
});
$('momentos').innerHTML = caps.map(c => `<li><a href="#${slides[c.de].id}">${c.nome}</a></li>`).join('');
$('trilho').innerHTML = slides.map(() => '<i></i>').join('');
const antigos = { resultados: 'hoje', empresas: 'consultoria' };
const menu = aberto => { corpo.classList.toggle('aberto', aberto); $('abre').setAttribute('aria-expanded', aberto); $('abre').textContent = aberto ? 'Fechar' : 'Menu'; };

function ir(i, primeira) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  menu(false);
  if (i === atual) return;
  const s = slides[i], velho = slides[atual];
  corpo.style.setProperty('--dir', i > atual ? 1 : -1);
  if (velho) { velho.classList.remove('on', 'foto'); velho.inert = true; for (const p of P) p.y -= rolagem; }
  s.scrollTop = 0; rolagem = 0; atual = i;
  void s.offsetWidth;
  s.classList.add('on'); s.inert = false;
  corpo.dataset.cor = s.dataset.cor;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(s).getPropertyValue('--bg').trim();
  if (primeira) for (const p of P) { p.x = Math.random() * L; p.y = Math.random() * A; }
  encenar(s); contar(s); avisar();
  [...$('momentos').querySelectorAll('a')].forEach((a, k) => {
    const c = caps[k], aqui = i >= c.de && i <= c.ate;
    aqui ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current');
    a.className = i > c.ate ? 'visto' : '';
  });
  [...$('trilho').children].forEach((t, k) => t.className = k <= i ? 'on' : '');
  $('conta').textContent = `${i + 1} de ${slides.length}`;
  $('volta').disabled = i === 0; $('vai').disabled = i === slides.length - 1;
  if (!primeira) {
    history.replaceState(null, '', '#' + s.id);
    $('aviso').textContent = `Slide ${i + 1} de ${slides.length}: ${s.querySelector('h1,h2').textContent}`;
  }
  if (tocando) agendar();
}
const doEndereco = () => { const h = location.hash.slice(1); return Math.max(0, slides.findIndex(s => s.id === (antigos[h] || h))); };

// Passagem automática, só quando a pessoa pede
let tocando = false, relogio = 0;
const agendar = () => {
  clearTimeout(relogio);
  relogio = setTimeout(() => atual < slides.length - 1 ? ir(atual + 1) : tocar(false), Math.min(15000, 5500 + slides[atual].innerText.length * 17));
};
const tocar = v => { tocando = v; $('toca').setAttribute('aria-pressed', v); clearTimeout(relogio); if (v) atual === slides.length - 1 ? ir(0) : agendar(); };
const mao = i => { if (tocando) tocar(false); ir(i); };

$('toca').onclick = () => tocar(!tocando);
$('vai').onclick = () => mao(atual + 1);
$('volta').onclick = () => mao(atual - 1);
$('abre').onclick = () => menu(!corpo.classList.contains('aberto'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a) { e.preventDefault(); mao(slides.findIndex(s => '#' + s.id === a.getAttribute('href'))); }
});
addEventListener('hashchange', () => ir(doEndereco()));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && corpo.classList.contains('aberto')) { menu(false); $('abre').focus(); return; }
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input')) return;
  const espaco = e.key === ' ' && !e.target.closest('a,button');
  const s = slides[atual], rola = s.scrollHeight - s.clientHeight > 4;
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || (espaco && !e.shiftKey) || (e.key === 'ArrowDown' && !rola)) mao(atual + 1);
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (espaco && e.shiftKey) || (e.key === 'ArrowUp' && !rola)) mao(atual - 1);
  else if (e.key === 'Home') mao(0);
  else if (e.key === 'End') mao(slides.length - 1);
  else return;
  e.preventDefault();
});

// Roda do mouse e toque: a rolagem interna do slide vem primeiro
const podeRolar = d => { const s = slides[atual]; return d > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 3 : s.scrollTop > 3; };
const avisar = () => { const s = slides[atual]; $('mais').hidden = s.scrollHeight - s.clientHeight < 60 || s.scrollTop > 30; };
$('mais').onclick = () => slides[atual].scrollBy({ top: slides[atual].clientHeight * .75, behavior: calmo.matches ? 'auto' : 'smooth' });
let soma = 0, trava = 0, ultima = 0;
palco.addEventListener('wheel', e => {
  if (e.ctrlKey) return;
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, agora = performance.now();
  if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && podeRolar(d)) { trava = agora + 350; return; }
  if (agora - ultima > 220) soma = 0;
  ultima = agora;
  if (agora < trava) return;
  soma += d;
  if (Math.abs(soma) > 45) { trava = agora + 950; const v = soma > 0 ? 1 : -1; soma = 0; mao(atual + v); }
}, { passive: true });
let toque = null;
palco.addEventListener('touchstart', e => {
  toque = e.touches.length === 1 && !e.target.closest('input') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, cima: podeRolar(-1), baixo: podeRolar(1) } : null;
}, { passive: true });
palco.addEventListener('touchend', e => {
  if (!toque) return;
  const dx = e.changedTouches[0].clientX - toque.x, dy = e.changedTouches[0].clientY - toque.y;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) mao(atual + (dx < 0 ? 1 : -1));
  else if (dy < -60 && !toque.baixo) mao(atual + 1);
  else if (dy > 60 && !toque.cima) mao(atual - 1);
  toque = null;
}, { passive: true });
slides.forEach(s => s.addEventListener('scroll', () => { if (s === slides[atual]) { rolagem = s.scrollTop; avisar(); if (!quadro) pintar(performance.now()); } }, { passive: true }));

let largura = '';
const observa = new ResizeObserver(() => {
  const nova = palco.clientWidth + 'x' + palco.clientHeight;
  if (nova === largura) return;
  largura = nova; medir();
  if (atual >= 0) { encenar(slides[atual], true); avisar(); }
});
largura = palco.clientWidth + 'x' + palco.clientHeight;
medir();
observa.observe(palco);
const abrir = () => ir(doEndereco(), true);
Promise.race([Promise.all([document.fonts.ready, foto.decode().catch(() => 0)]), new Promise(r => setTimeout(r, 1500))]).then(abrir);
}
