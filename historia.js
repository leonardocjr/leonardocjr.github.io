{
const $ = id => document.getElementById(id);
const palco = $('palco'), slides = [...document.querySelectorAll('.s')], corpo = document.body;
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
let atual = -1;

// ---------- Trajetória: [título, descrição, início, fim, 'est' = formação, continua hoje]
const INI = 2022, FIM = 2027.2;
const passos = [
  ['Engenharia de Computação', 'UTFPR, 2022 a 2026', 2022.17, 2026.56, 'est', 0],
  ['Consultor em transformação digital', 'AutoU, 2023 a 2024', 2023.8, 2024.33, '', 0],
  ['Consultor em dados e inovação', 'BIX Tecnologia, 2024', 2024.33, 2025, '', 0],
  ['Product Owner em saúde e varejo', 'Pedbot, 2025', 2025, 2026, '', 0],
  ['Mestrado em Informática', 'Politécnico de Bragança, Portugal, 2025 a 2026', 2025.6, 2026.56, 'est', 0],
  ['Líder de Produtos e IA para governos', 'Digix, desde 2026', 2026.1, FIM, '', 1],
];
const pct = v => (v / (FIM - INI) * 100).toFixed(2) + '%';
$('mapa').style.setProperty('--ano', pct(1));
$('mapa').innerHTML =
  '<div class="lin anos" aria-hidden="true"><span></span><div>' +
  Array.from({ length: 6 }, (_, i) => `<span style="left:${pct(i)}">${INI + i}</span>`).join('') + '</div></div>' +
  passos.map(([t, d, a, b, c, s], l) =>
    `<div class="lin"><div><b>${t}</b><small>${d}</small></div><div class="trilha" aria-hidden="true"><i class="${c}${s ? ' seg' : ''}" style="--l:${l};left:${pct(a - INI)};width:${pct(b - a)}"></i></div></div>`
  ).join('') +
  '<p class="chave"><span><i></i>Trabalho</span><span><i class="est"></i>Formação</span></p>';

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

// ---------- Cor de fundo que atravessa a tela a cada troca
let onda = null;
function trocarCor(s, dir, seco) {
  const c = $('cortina'), nova = getComputedStyle(s).getPropertyValue('--bg').trim();
  if (onda) onda.cancel();
  corpo.style.backgroundColor = seco || calmo.matches ? nova : getComputedStyle(corpo).getPropertyValue('--bg');
  corpo.dataset.cor = s.dataset.cor;
  document.querySelector('meta[name=theme-color]').content = nova;
  if (seco || calmo.matches) return;
  c.style.background = nova;
  onda = c.animate([{ clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620, easing: 'cubic-bezier(.65,0,.2,1)' });
  onda.onfinish = () => { corpo.style.backgroundColor = nova; };
}

// ---------- Números que contam
let contagem = 0;
function contar(s) {
  cancelAnimationFrame(contagem);
  document.querySelectorAll('[data-conta]').forEach(b => { b.dataset.fim ||= b.textContent; b.textContent = b.dataset.fim; });
  const bs = [...s.querySelectorAll('[data-conta]')];
  if (!bs.length || calmo.matches) return;
  const ini = performance.now();
  const passo = t => {
    const k = Math.min(1, Math.max(0, (t - ini) / 1300));
    bs.forEach(b => {
      b.textContent = k < 1 ? b.dataset.fim.replace(/[\d.]+/, Math.round(b.dataset.conta * (1 - Math.pow(1 - k, 3))).toLocaleString('pt-BR')) : b.dataset.fim;
    });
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
  [...s.querySelectorAll('.t>*,figcaption,.placar li,.placar h3,.par h3,.duo h3,.duo h4,.duo>div>p,.duo li,.resto li,.cols p,.blocos>div,.report,.degraus>li,.chave')]
    .forEach((e, n) => { e.classList.add('e'); e.style.setProperty('--i', Math.min(n, 9)); });
});
$('momentos').innerHTML = caps.map(c => `<li><a href="#${slides[c.de].id}">${c.nome}</a></li>`).join('');
$('trilho').innerHTML = slides.map(() => '<i></i>').join('');
const antigos = { hoje: 'resultados', empresas: 'consultoria', pessoas: 'consultoria', comeco: 'trajetoria', teste: 'farmacias', inovacao: 'governo', atendimento: 'governo', pesquisa: 'formacao' };
const menu = aberto => { corpo.classList.toggle('aberto', aberto); $('abre').setAttribute('aria-expanded', aberto); $('abre').textContent = aberto ? 'Fechar' : 'Menu'; };

function ir(i, primeira) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  menu(false);
  if (i === atual) return;
  const s = slides[i], velho = slides[atual];
  const dir = i > atual ? 1 : -1;
  corpo.style.setProperty('--dir', dir);
  if (velho) { velho.classList.remove('on'); velho.inert = true; }
  s.scrollTop = 0; atual = i;
  void s.offsetWidth;
  s.classList.add('on'); s.inert = false;
  trocarCor(s, dir, primeira); contar(s); avisar();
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
slides.forEach(s => s.addEventListener('scroll', () => { if (s === slides[atual]) avisar(); }, { passive: true }));

new ResizeObserver(() => { if (atual >= 0) avisar(); }).observe(palco);
const abrir = () => ir(doEndereco(), true);
Promise.race([Promise.all([document.fonts.ready, document.querySelector('#inicio img').decode().catch(() => 0)]), new Promise(r => setTimeout(r, 1500))]).then(abrir);
}
