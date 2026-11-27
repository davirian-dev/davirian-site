# Portal da Comunidade & Bio Links (`davirian-site`) — Arquitetura

> Documento em Markdown (compatível com Obsidian e agentes de IA).

## 1. Visão Geral
- **Nome:** Comunidade Davirian Fut e Gamer / Seletor de Links (`davirian-site`)
- **Stack:** HTML5, CSS (`style.css`), JavaScript Vanilla (`script.js`), Vercel (`vercel.json`).

## 2. Estrutura de Arquivos
- `index.html`: Portal principal da comunidade oficial.
- `links/index.html`: Página seletora de links (`https://davirian-site.vercel.app/links/`).
- `painel.html`, `preview.html`, `recomendacoes.html`, `privacidade.html`, `termos.html`.
- `style.css` e `script.js`: Estilos e interações compartilhadas.
- `assets/` (subpastas `futebol/`, `gamer/`, `videos/`) e `preview/` (screenshots `.webp`/`.png`).

## 3. Regras para IA
1. **Consistência de Links:** Conferir os links oficiais nas regras globais do projeto antes de alterar URLs em `index.html` ou `links/index.html`.
2. **Assets Otimizados:** Manter preferência por `.webp` em imagens e preservar `robots.txt` / `sitemap.xml` / `vercel.json`.
