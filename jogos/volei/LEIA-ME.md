# Demonstração do vôlei

Versão web do jogo [a-volleyballgame](https://github.com/meczvic/a-volleyballgame), reduzida para caber no portfólio. A página inicial abre `index.html` num quadro só quando a pessoa clica em jogar.

- `motor.bin`: o `index.wasm` do Godot, comprimido com gzip.
- `jogo.bin`: o `index.pck` do jogo, comprimido com gzip.
- `engine.js` e `index.audio.*.js`: saída normal da exportação web, sem mudança.

## O que muda em relação ao jogo
- Abre direto na partida: Brasil contra Brasil B, na Arena Brasileira, contra o computador, em um set.
- `dados/` e `arte/emblemas/` só têm o Brasil. Nenhum outro time entra no pacote.
- Os atletas são os gerados por código, sem os arquivos `.vrm`.
- O menu de pausa e o de fim de jogo só têm continuar e recomeçar.
- A dificuldade vem do endereço: `index.html#facil,pt`.
- Renderizador Compatibility, MSAA 2x, sombra ortogonal e exportação sem threads nem extensões.

## Para atualizar
1. Aplique as mudanças acima numa cópia do jogo e exporte com o Godot 4.7.2 (predefinição Web).
2. Rode `gzip -9nc index.wasm > motor.bin` e `gzip -9nc index.pck > jogo.bin`.
3. Em `index.html`, atualize `TOTAL` (soma dos dois `.bin`) e `fileSizes` (tamanhos sem compressão).
