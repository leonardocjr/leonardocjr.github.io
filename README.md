# Portfólio de Leonardo Canuto

Site em [leonardocjr.github.io](https://leonardocjr.github.io/): uma história guiada, em slides, para computador e celular.

Cada envio para a branch `main` publica o site automaticamente pelo GitHub Pages.

- `index.html`: textos dos slides
- `historia.js`: navegação, transições, trajetória e exemplo de report
- `historia.css`: visual
- `resumo/`: resumo executivo em uma página A4, origem de `leonardo-canuto-resumo.pdf`
- `lp/`: versão anterior do site, em página única

Ao mudar `historia.css` ou `historia.js`, troque o número depois de `?v=` no `index.html`, para o navegador buscar a versão nova.

Para ver no computador: `python -m http.server` nesta pasta.

Para gerar o PDF de novo, abra `resumo/` no navegador e imprima em A4, sem margens.
