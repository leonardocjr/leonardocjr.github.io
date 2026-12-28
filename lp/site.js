{
// Trajetória: [título, descrição, início, fim, 'est' = estudo e pesquisa, continua hoje]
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
const mapa = document.getElementById('mapa');
mapa.style.setProperty('--ano', pct(1));
mapa.innerHTML =
  '<div class="anos" aria-hidden="true"><span></span><div>' +
  Array.from({ length: 9 }, (_, i) => `<span style="left:${pct(i)}">${i === 8 ? '' : INI + i}</span>`).join('') +
  '</div></div>' +
  passos.map(([t, d, a, b, c, s]) =>
    `<div class="lin"><div><b>${t}</b><small>${d}</small></div><div class="trilha" aria-hidden="true"><i class="${c}${s ? ' seg' : ''}" style="left:${pct(a - INI)};width:${pct(b - a)}"></i></div></div>`
  ).join('') +
  '<p class="chave"><span><i></i>Trabalho e projetos</span><span><i class="est"></i>Estudo e pesquisa</span></p>';

// Exemplo de report dinâmico, com dados fictícios: [item, esforço, valor]
const itens = [
  ['Assinatura em lote', 5, 20], ['Busca por documento', 8, 24], ['Aviso de prazo', 3, 9],
  ['Painel do gestor', 8, 18], ['Integração com o ERP', 13, 21], ['Novo tema visual', 13, 8],
].sort((x, y) => y[2] / y[1] - x[2] / x[1]);
const cap = document.getElementById('cap');
const calcular = () => {
  let livre = +cap.value, valor = 0, uso = 0;
  document.getElementById('itens').innerHTML = itens.map(([n, p, v]) => {
    const entra = p <= livre;
    if (entra) { livre -= p; uso += p; valor += v; }
    return `<li class="${entra ? '' : 'fora'}">${n}<span>${entra ? '' : 'Depois, '}${p} pontos</span></li>`;
  }).join('');
  document.getElementById('capv').textContent = cap.value;
  document.getElementById('val').textContent = valor + '%';
  document.getElementById('uso').textContent = uso;
};
cap.addEventListener('input', calcular);
calcular();
}
