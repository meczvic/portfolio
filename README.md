# Portfólio — Victor Hugo Dantas

Site estático em HTML e CSS, sem build ou dependências de aplicação.

- `index.html` e `en/index.html`: página inicial, com abertura, projetos, experiência, sobre, jogos e contato. Usam `home.css` e `home.js`.
- `projectops.html`: estudo do ProjectOps, gestão operacional, Loja 360 e evolução planejada.
- `inventario-ti.html`: estudo do Inventário TI, com vídeo local preservado.
- `baralho-da-turma.html` e `monster-cafe.html`: páginas dos jogos, com versões em `en/`. Usam `styles.css` e `jogos.css`.
- `jogos/volei/`: demonstração jogável do vôlei, feita em Godot. Veja `jogos/volei/LEIA-ME.md`.
- `jogos/baralho-da-turma/`: o jogo, aberto pelo cartão da página inicial.
- `styles.css`: identidade visual e regras responsivas das páginas de projeto.
- `assets/faiston-branco.png`: logotipo oficial fornecido, sem alterações. Hoje nenhuma página o usa.
- `assets/home/abertura.*` e `assets/home/partida.mp4`: vídeos da abertura antiga. Hoje nenhuma página os usa.
- Ao mudar de emprego, atualize os dois PDFs do currículo e a seção de experiência nas duas línguas.

Ao mudar um arquivo CSS ou JavaScript, troque o `?v=` nas páginas que o usam. Textos da página inicial mudam nas duas línguas.

Para visualizar: `python -m http.server 8765` e abrir `http://localhost:8765`.

Testes: `node tests/portfolio-structure.test.mjs`, na raiz.

## Atualização de dezembro de 2026

Página inicial refeita, seção de jogos e páginas do Baralho da Turma e do Monster Café. A miniatura da loja no ProjectOps é fictícia. O vôlei usa teclado e baixa cerca de 28 MB só quando a pessoa clica. O Monster Café não tem link para jogar: o protótipo está arquivado.

## Atualização de outubro de 2026

Conteúdo de ProjectOps e Acionamento conferido nos respectivos README/changelog. N2 apresentado como protótipo funcional, com base no histórico do projeto; SharePoint permanece evolução planejada. ProjectOps, N2, Acionamento e Inventário TI são projetos independentes. Nenhum dado operacional real é incluído.

Verificação: links relativos, âncoras, presença dos recursos e `git diff --check`. A revisão visual em navegador não pôde ser concluída neste ambiente: o download do Chromium retornou um arquivo inválido.
