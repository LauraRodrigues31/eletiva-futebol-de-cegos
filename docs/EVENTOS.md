# Contrato de eventos

Os componentes do jogo conversam por **eventos emitidos na cena**. Assim a Laura (jogabilidade e dados) e a Anna (áudio, visual e UX) trabalham em arquivos separados, e uma não precisa conhecer o código da outra.

> Para mudar o nome ou o `detail` de um evento, combine com a outra dev e atualize este arquivo **e** o [`src/events.js`](../src/events.js) no mesmo commit.

## Regras

1. Todo evento é emitido **na cena**: `sceneEl.emit(nome, detalhe)`.
2. Qualquer componente pode ouvir: `sceneEl.addEventListener(nome, (e) => { e.detail ... })`.
3. Use as constantes de `src/events.js` (`EVENTS.BALL_REACHED`) em vez do texto solto.
4. **Posições** são `{ x, y, z }` em metros, no sistema do mundo. **Tempos** são em milissegundos.
5. Origem `(0, 0, 0)` = marca no chão, no centro da área. O gol fica à frente, em `-z`.
6. **Escala:** no campo, 1 m andado de verdade = `CONFIG.escala` m no mundo (hoje 2). Todas as posições dos eventos estão no mundo. A área de 3 × 3 m reais aparece com 6 × 6 m, mas `area-exit` / `area-enter` usam metros reais, por segurança. No vestiário a escala é 1.

## Eventos

| Evento | Quem emite | Quem ouve | `detail` | Quando fica pronto |
|---|---|---|---|---|
| `state-change` | game-state (Laura) | todos | `{ from, to, phase, attempt }` | ter 24/11 |
| `blindfold-dark` | venda (Anna) | sons (arena aberta) | sem detail | Anna |
| `blindfold-on` | venda (Anna) | game-state | `{}` | Anna |
| `field-entered` | transição para o campo (Anna) | game-state | `{}` | Anna |
| `continue` | telas e textos (Anna) | game-state | `{}` | Anna |
| `restart` | tela final (Anna) | game-state | sem detail | sex 27/11 |
| `area-exit` | play-area (Laura) | Anna (aviso sonoro) | `{ position }` | ter 24/11 |
| `area-enter` | play-area (Laura) | Anna | `{ position }` | ter 24/11 |
| `ball-spawned` | ball (Laura) | Anna (guizo, ondas) | `{ position }` | ter 24/11 |
| `ball-reached` | ball (Laura) | game-state | `{ distance, timeMs }` | ter 24/11 |
| `ball-left` | ball (Laura) | Anna | `{ distance }` | ter 24/11 |
| `ball-stopped` | ball (Laura) | game-state, Anna | `{ position }` | qua 25/11 |
| `kick-ready` | kicker | Anna (som de "pronto para chutar") | `{ hand }` | qua 25/11 |
| `kick-cancel` | kicker | Anna | `{ reason }` | qua 25/11 |
| `kick` | kicker (Laura) | ball, gravador (Anna) | `{ direction, power, position, hand, target, velocity }` | qua 25/11 |
| `goal` | ball (Laura) | game-state, torcida (Anna) | `{ position }` | qua 25/11 |
| `post-hit` | ball (Laura) | Anna (onda na trave) | `{ side: 'left' \| 'right' \| 'top', position }` | qua 25/11 |
| `miss` | ball (Laura) | game-state, Anna | `{ reason }` | qua 25/11 |
| `attempt-end` | tentativas (Laura) | Anna (tela de resultado, torcida) | `{ phase, attempt, total, result, reason, metrics }` | sex 27/11 (`metrics`: qua 02/12) |
| `phase-end` | tentativas (Laura) | game-state, Anna (texto de transição) | `{ phase, attempts }` | sex 27/11 |
| `slice-end` | game-state (Laura), só com `?fatia=1` | fim-fatia | `{ durationMs }` | Vertical slice |
| `fala-inicio` | locutor (Anna) | sons (abaixar o fundo), debug | `{ id, arquivo, prioridade }` | Falas |
| `fala-fim` | locutor (Anna) | quem espera uma fala | `{ id, terminou }` | Falas |
| `visao-alterada` | venda (Anna), quando V / Y mudam a visão com a venda posta (V / Y só existem com `?debug=1`) | ninguém: desde a versão 2 das falas, nenhuma fala responde a ele | `{ livre }` | Falas |
| `tunnel-section` | tunel-tempo (Laura) | quem quiser (sons, registro) | `{ index, id, from }` | Túnel do Tempo |
| `tunnel-exit` | tunel-tempo (Laura) | game-state | `{ durationMs, sectionTimesMs }` | Túnel do Tempo |

### Detalhes

- **`state-change`**: `from` e `to` são nomes de estado (abaixo). `from` é `null` na primeira emissão, quando a cena carrega. `phase` é igual a `to`. `attempt` é a tentativa atual (1 ao entrar em `tutorial`, `fase2` ou `fase3`; 0 nos outros estados).
- **`blindfold-dark` / `blindfold-on`**: o `blindfold-dark` sai quando a animação da venda termina e a tela fica toda preta; o `#sons` abre o ambiente da arena. Depois de `CONFIG.venda.pausaNoEscuro` (5 s) sai o `blindfold-on`, que leva ao `tutorial`. Se o estado mudar no meio da pausa, o `blindfold-on` não sai.
- **`ball-reached`**: disparado **uma vez** quando a cabeça fica a menos de `CONFIG.bola.raioAlcance` (0,8 m no mundo) da bola (medido no chão, ignorando a altura). `timeMs` é o tempo desde o último `ball-spawned`. Só dispara de novo depois de um `ball-left`.
- **`ball-left`**: disparado **uma vez** quando a cabeça se afasta mais de `CONFIG.bola.raioSaida` (1,1 m).
- **`area-exit` / `area-enter`**: `area-exit` dispara quando a cabeça chega a menos de 0,3 m da borda da área; `area-enter` quando volta a mais de 0,4 m. Um evento por travessia, sem repetição.
- **Chute em duas etapas:** perto da bola, a pessoa primeiro **prepara** o chute e depois **chuta**. No Quest, prepara com o **grip** (botão lateral, de qualquer mão), mira com o controle e chuta com o **gatilho**. No computador, prepara com **E**, mira com o mouse (a direção é a da cabeça) e chuta com o **clique esquerdo** (com o mouse travado) ou com a **barra de espaço**. Gatilho, clique ou espaço sem preparar são ignorados.
- **`kick-ready`**: o chute foi preparado. Só acontece numa fase jogável, com a bola parada no lugar e perto. `hand` é `'right'`, `'left'` ou `'keyboard'`. No Quest, o controle dá um pulso fraco de vibração. Preparar de novo enquanto já está preparado não faz nada.
- **`kick-cancel`**: o preparo foi desfeito sem chute. `reason` é `'bola longe'` (veio um `ball-left`), `'bola recolocada'` (veio um `ball-spawned`), `'mudou o estado'` (veio um `state-change`) ou `'tempo esgotado'` (veio um `miss` por tempo com o chute preparado; sem chute preparado, não há `kick-cancel`). Um `kick` também desfaz o preparo, mas sem `kick-cancel`.
- **`kick`**: o chute só vale com o chute preparado, a bola esperando o chute (parada no lugar ou, na `fase2`, andando sozinha), perto (depois de um `ball-reached`) e numa fase jogável. `direction` é `{ x, y: 0, z }` com comprimento 1 (no chão). `power` é sempre `1` por enquanto (força fixa). `position` é onde a bola estava. `hand` é a mão que apertou o gatilho (`'right'` ou `'left'`) ou `'keyboard'` (clique ou espaço no computador). Pode ser uma mão diferente da que preparou, mas a direção do chute é sempre a do círculo da mira, que segue a mão que preparou.
- **Chute em 3D (onde a pessoa mira):** o raio da mira (câmera no computador, controle no Quest) vai até a linha do gol, ou até o chão se bater nele antes. A bola é lançada para passar **exatamente** nesse ponto, com gravidade. Mirando o chão, ela sai rolando (`chute.velocidade`, 6 m/s). Mirando no ar, voa a cerca de `chute.velocidadeAerea` (14 m/s). Depois disso, quica e rola. No computador e no Quest, enquanto o chute está preparado, um círculo branco pequeno aparece no ponto mirado, com o mesmo tamanho aparente em qualquer distância. Mirando reto para cima, ele some.
- **`kick`** (campos novos): `target` é o ponto mirado `{ x, y, z }` (na linha do gol, no chão ou a 6 m, se a pessoa estiver de costas para o gol), ou `null` mirando reto para cima. `velocity` é a velocidade de saída `{ x, y, z }` em m/s, que é o que o `ball` usa. `direction` continua sendo só a direção no chão.
- **`goal`**: `position` é onde a bola cruzou a linha do gol, **com a altura** (`y`).
- **`post-hit`**: `side` é `'left'` ou `'right'` (trave da esquerda ou da direita, do ponto de vista de quem chuta) ou `'top'` (travessão). `position` inclui a altura. Sempre vem seguido de um `miss` com `reason: 'trave'` (bater na trave ou no travessão conta como erro).
- **`miss`**: `reason` é `'fora'` (passou ao lado do gol), `'alto'` (passou por cima do travessão), `'trave'` (bateu na trave), `'curta'` (parou antes do gol ou passou do tempo máximo, inclusive parando depois de rebater numa banda lateral) `'saiu'` (passou da linha de fundo de trás, em `z = 32`) ou `'tempo'` (numa fase com prazo em `CONFIG.chute.prazoMs`, o chute foi preparado e não saiu a tempo; não há `kick`, e o `ball-stopped` vem logo em seguida, com a bola onde ela parou). Na `fase2` o prazo é de 3 s a partir do primeiro preparo da tentativa; na `fase3`, de 4 s a partir do apito, com ou sem preparo (`CONFIG.chute.prazoDesde`). Mirando no ar, a bola voa e quica antes de rolar. Pelas laterais a bola não sai: ela rebate nas bandas e continua rolando.
- **`ball-stopped`**: a bola parou depois de um chute. Depois dele, a bola espera ser recolocada (pelo ciclo de tentativas ou pelo modo debug), o que gera um novo `ball-spawned`.
- **`attempt-end`**: a tentativa terminou. Sai logo depois do `ball-stopped`, no mesmo quadro. `phase` é `'tutorial'`, `'fase2'` ou `'fase3'`; `attempt` começa em 1; `total` é `CONFIG.tentativas[phase]` (1, 2 ou 3); `result` é `'goal'` ou `'miss'`; `reason` é o `reason` do `miss` (`'fora'`, `'alto'`, `'trave'`, `'curta'`, `'saiu'`, `'tempo'`) ou `null` no gol.
- **`restart`**: hoje nenhum botão emite (a tela do fim do treino só tem **Entendido**); fica na máquina de estados para voltar a ter um reinício. Só vale em `fim-tutorial` e leva de volta ao `tutorial`, na tentativa 1. Os registros antigos do `tutorial` saem do system `tentativas`, então o placar recomeça do zero.
- **`tunnel-section`**: a pessoa chegou a um trecho do túnel. `index` vai de 0 a 7; `id` é o `id` do trecho em `CONFIG.tunel.trechos` (`'patio'`, `'natal78'`, ..., `'saida'`); `from` é o índice anterior (`null` no primeiro).
- **`tunnel-exit`**: a operadora encerrou o túnel no quadro final (Enter, → ou gatilho). `durationMs` é o tempo total no túnel; `sectionTimesMs` é a lista com o tempo passado em cada trecho, na ordem. Leva ao `vestiario`. Com `?debug=1`, a tabela de tempos aparece no console.
- **`phase-end`**: a última tentativa da fase terminou e a pausa acabou. `attempts` é a lista de `{ attempt, result, reason }` da fase, na ordem (para a tela dizer "você fez 1 gol em 3"). O `game-state` ouve o `phase-end` e troca de estado no mesmo quadro: quem ouve os dois pode receber o `state-change` **antes** do `phase-end`.

- **`slice-end`**: só no modo vertical slice (`?fatia=1`, aberto por `/vertical_slices`). O `phase-end` da `fase2` não troca de estado: o `game-state` emite `slice-end` uma vez, e o jogo fica parado na `fase2`. `durationMs` é o tempo desde a entrada no `vestiario`. O `fim-fatia` mostra o placar da fase 2 e a duração; gatilho ou Enter recarregam a página para a próxima pessoa.

### Ordem dos eventos em cada chute

```
ball-reached → kick-ready → kick → (post-hit)? → goal | miss → ball-stopped
```

- Todo chute termina com **exatamente um** `goal` **ou** um `miss`.
- Na `fase2`, o primeiro `kick-ready` da tentativa para a bola e abre o prazo de 3 s (`CONFIG.chute.prazoMs.fase2`). Afastar e preparar de novo não reinicia o prazo. Sem `kick` a tempo: `kick-ready → miss (tempo) → kick-cancel (tempo esgotado) → ball-stopped`.
- Depois do `kick`, a bola **para de emitir** `ball-reached` e `ball-left` até o próximo `ball-spawned`.

### Ciclo de tentativas

Cada fase jogável (`tutorial`, `fase2`, `fase3`) tem `CONFIG.tentativas[fase]` tentativas (1, 2 e 3). Quem conta é o system `tentativas`:

```
ball-spawned → ... → goal | miss → ball-stopped
  → attempt-end
  → [pausa de CONFIG.tentativas.pausaMs = 4 s]   tela de resultado e torcida (Anna)
  → ball-spawned                                  próxima tentativa, se não foi a última
  → phase-end + state-change                      fim da fase, se foi a última
```

- `goal` e `miss` saem **antes** do `attempt-end`: a torcida pode reagir no `goal`, sem esperar a bola parar.
- A tentativa atual está em `sceneEl.systems['game-state'].tentativaAtual()`. Ela já vale o número da próxima tentativa quando sai o `ball-spawned`.
- A próxima tentativa começa sozinha depois da pausa (a pessoa está vendada, então não depende de botão). Não há tempo limite para achar a bola.
- **Onde a bola aparece:** no `tutorial` e na `fase3`, sempre na marca do pênalti. Na `fase2`, num ponto sorteado a cada tentativa, dentro da área a pelo menos `CONFIG.bola.sorteio.margemBorda` (0,5 m reais) da borda e a pelo menos `CONFIG.bola.sorteio.distanciaMinima` (0,75 m real) da cabeça, e depois **anda sozinha** a `CONFIG.bola.velocidadePasseio`, em linha reta até outro ponto sorteado, sem sair da área. O `ball-spawned` traz o ponto onde ela apareceu.
- **Bola andando (`fase2`):** enquanto anda, ela continua esperando o chute: `ball-reached`, `ball-left`, `kick-ready` e `kick` funcionam igual. Se a bola se afasta depois do preparo, sai `ball-left` e `kick-cancel` (`'bola longe'`). O chute para o passeio: ela rola como qualquer chute.
- **R / botão A (só com `?debug=1`; no jogo oficial não fazem nada):** antes do chute, recoloca a bola **no mesmo ponto** e a **mesma** tentativa recomeça (não conta). Com a bola rolando, recoloca e a tentativa recomeça, sem `attempt-end`. Durante a pausa, **pula a pausa** e vai direto para a próxima tentativa (ou para o fim da fase), com a bola num ponto novo na fase 2. Na fase 3, R recomeça o roteiro da cobrança.
- **Pênalti (`fase3`):** a cada tentativa a bola vai para a marca no estado `preparando` (não dá para preparar nem chutar; sem `ball-reached`) e emite o evento local `cobranca-preparada` no `#bola`. O componente `cobranca-penalti` (`#cobranca`) põe a pessoa no centro olhando a bola (só no computador) e **espera a voz**: um quadro, `locutor.quandoLivre` (até `CONFIG.falas.aguardarMaxMs`) e mais `respiroAntesDaCobrancaMs`. Então emite o evento local `cobranca-comecou` no `#cobranca` e roda o roteiro: o chamador bate na trave esquerda (0 ms), na direita (1,5 s) e, aos 3 s, o apito: `ball.liberar()` passa a bola a `esperando` e sai o `ball-spawned`, que toca o apito. Só aí dá para chutar, e começa o prazo de 4 s; sem chute, `miss` com `reason: 'tempo'` e `ball-stopped`. O pulso de anéis no chão está desligado (`CONFIG.cobranca.pulso.ativo`). Não há instruções na tela durante a cobrança. A única voz, da primeira batida na trave até o `attempt-end`, é a contagem falada a partir do apito ("Quatro!", "Três!", "Dois!", "Um!", de `ball.prazoRestante`), além de `seg_banda`; o `falas-do-jogo` descarta qualquer outra fala nesse intervalo. `CONFIG.falas.contagemAtrasoNoApitoMs` atrasa só o "Quatro!", se o apito cobrir a palavra. O `placar-tentativas` também ouve o `cobranca-preparada` e apaga a mensagem de resultado ("GOL!" / "Não foi gol") da tentativa anterior, que nas outras fases some no `ball-spawned`. Na `fase3` o `ball-spawned` sai no apito, no fim do roteiro. Roteiro em `CONFIG.cobranca`. Na `fase3` não há guizo da bola parada, chamador automático, legenda de momento nem vibração no `ball-reached`.
- Trocar de estado no meio da pausa (N no debug) cancela a pausa: nada acontece depois.
- **`metrics`** (no `attempt-end`): `{ timeToBallMs, aimErrorDeg, distanceWalkedM, goal, points }`. `timeToBallMs` é o tempo até o primeiro `ball-reached` (ou `null`); `aimErrorDeg` é o ângulo, em graus, entre a direção do chute e a direção da bola até o centro do gol (0 = no meio; `null` sem chute); `distanceWalkedM` é o quanto a cabeça andou no chão, em metros reais; `points` só vale na `fase2` e na `fase3` (gol 100 + tempo até 50 + mira até 50, pelo `CONFIG.pontuacao`; no `tutorial` é 0).
- **Ficha técnica** (para a tela da Anna): `sceneEl.systems.tentativas.ficha()` devolve `{ attempts, total }`. `attempts` é a lista de todas as tentativas com `phase`, `attempt`, `result`, `reason` e as `metrics`. `total` soma só as que valem: `{ points, maxPoints, goals, attempts, avgTimeToBallMs, avgAimErrorDeg, distanceWalkedM }`. Com `?debug=1`, entrar no `resultado` mostra a ficha no console.
- **Trajeto:** cada registro tem `path`, uma amostra a cada `CONFIG.registro.intervaloTrajetoMs` (100 ms) do `ball-spawned` ao `ball-stopped`: `{ t, head: {x,y,z}, look: {x,z}, ball: {x,y,z} }` no mundo (`t` em ms desde o `ball-spawned`; `look` é para onde a cabeça olha, no chão). É o que o replay usa. Não é preciso outro gravador.
- O registro completo de cada tentativa (tempo até a bola, chute, onde parou...) fica em `sceneEl.systems.tentativas.registros()`. Ele é zerado ao voltar ao `vestiario`, e os registros de uma fase saem quando se entra nela de novo (`restart`).
- O placar da última fase encerrada fica em `sceneEl.systems.tentativas.placarFinal()`: `{ fase, total, gols, tentativas }`, ou `null` antes do primeiro `phase-end`.
- Tentativas por fase (`CONFIG.tentativas`): 1 no `tutorial`, 2 na `fase2` e 3 na `fase3`.
- Na tela (Anna): só a contagem "X/Y" (por exemplo, "1/2"), em branco e sem fundo, no canto superior esquerdo durante a fase. O resultado de cada chute é só falado. Com um chute só no treino, as ondas e o brilho das traves ficam com força total (`porTentativa: [1]` em `CONFIG.ondas.fases.tutorial` e `CONFIG.brilhoTraves.fases.tutorial`; com mais valores, perdem força a cada tentativa).

## Estados do jogo

```
vestiario → tutorial → fim-tutorial → fase2 → fim-fase2 → fase3 → resultado → tunel → vestiario
                ↑            │
                └─ restart ──┘
```

A `entrada-campo` (apresentação dos sons) está fora do fluxo: o `blindfold-on` leva direto ao `tutorial`, e o `controles-jogador` põe a pessoa no centro ao sair do vestiário. O código da apresentação continua e ela ainda abre por `?debug=1&estado=entrada-campo`.

| Estado | Entra quando | O que acontece |
|---|---|---|
| `vestiario` | início (e reinício) | Pessoa coloca a venda (Anna). |
| `entrada-campo` | fora do fluxo (só pela URL de debug) | Apresentação dos sons do jogo (guizo parado, guizo rolando, chamador, torcida em silêncio), um por vez; depois `field-entered`. |
| `tutorial` | `blindfold-on`, `field-entered` ou `restart` | 1 chute, com pistas visuais (sem seta no chão). |
| `fim-tutorial` | `phase-end` do `tutorial` | Tela "Fim do treino" com o total de gols, como jogar a fase 2 (`CONFIG.placar.proximaFase`) e um botão só, **Entendido** (emite `continue`, leva à `fase2`; também com **Enter**). |
| `fase2` | `continue` | 2 tentativas. Bola andando devagar pela área; o chute vale com ela em movimento. |
| `fim-fase2` | `phase-end` da `fase2` | Confirmação antes do pênalti: tela "Fim da fase 2" com o total de gols da fase, como jogar o pênalti e um botão só, **Entendido** (emite `continue`, leva à `fase3`; também com **Enter**). |
| `fase3` | `continue` no `fim-fase2` | 3 pênaltis: bola na marca; a fala do pênalti termina, depois trave esquerda, trave direita e o apito, que libera a bola. 4 s para chutar a partir do apito. Sem instruções na tela, sem luz e sem nenhum aviso de perto. |
| `resultado` | `phase-end` da `fase3` | Sem venda. Primeiro a ficha da peneira (`#ficha`) com o placar das fases que valem ponto e o veredito de treino; **Continuar** (botão, **Enter** ou **gatilho**) fecha a ficha e só então começa o replay em terceira pessoa (`#replay`). |
| `tunel` | `continue` no `resultado` | **Enter** ou o **gatilho** no replay (o mesmo Enter ou gatilho que fechou a ficha não conta) emitem o evento local `replay-fim` no `#replay`; a `transicao-tunel` escurece a visão, o técnico se despede (`tunel_01_despedida`) e só então sai o `continue` (um segundo toque pula). Com `?falas=0`, o replay emite `continue` direto. Túnel do Tempo (`#tunel`): sem venda, escala real, campo escondido. 8 memórias da história do futebol de cegos, uma por vez, no escuro: nada aparece até fazer barulho (cada som solta um pulso de luz que desenha o espaço). Cada memória pede um gesto (sacudir a lata, olhar o rádio, pedir silêncio, iluminar a obra) e depois mostra a bola guia; a pessoa avança apontando para a bola e apertando o gatilho ou olhando 1,5 s para ela (a operadora com **Enter** ou **→**). |
| `vestiario` | `tunnel-exit` | Reinicia para a próxima pessoa. |

O estado atual pode ser lido a qualquer momento:

```js
const estado = sceneEl.systems['game-state'].estadoAtual(); // 'tutorial'
```

## Entidades com id fixo

| Id | O que é | Observação para a Anna |
|---|---|---|
| `#rig` | Jogador (origem) | Componentes `kicker` (chute; com `kicker.preparoLiberado = false`, ignora o preparo: o `falas-do-jogo` segura o chute do treino até o fim da introdução falada, menos com `?debug=1`) e `controles-jogador` (só com `?debug=1`, R / botão A recoloca a bola, seguindo as regras do ciclo de tentativas; no computador, volta a câmera ao centro ao entrar em campo) |
| `#camera` | Cabeça do jogador | Para efeitos presos à visão (venda) |
| `#mao-esquerda`, `#mao-direita` | Controles do Quest | Botões e gatilho |
| `#bola` | Bola | O guizo é preso aqui pelo componente `sons`, em `#sons`, e acompanha a bola sozinho. O componente `ball` não mexe em som. O componente `ondas-sonoras` (Dev B), na mesma entidade, desenha anéis fechados deitados no chão (`ondas-sonoras="deitada: true"`, forma em `CONFIG.ondas.anel`), por cima da venda, nas fases com `CONFIG.ondas.fases[fase].ativa` (padrão: só o `tutorial`), com a opacidade da fase. A bola parada não tem som (`CONFIG.sons.guizoParadoModos` vazio): no treino, quem guia são os anéis |
| `#gol` | Referência do gol | Fica na linha do gol (posicionado pelo `goal-zones`), com `z = 0` na linha. Não desenha as traves: quem desenha é o `#estadio`. Com `?debug=1`, mostra as zonas de gol e de trave. O componente `brilho-traves` (Dev B), na mesma entidade, passa um trecho azul sólido, na cor das ondas, pelas traves (esquerda → travessão → direita) a cada 5 s, por cima da venda, nas fases com `CONFIG.brilhoTraves.fases[fase].ativa` (padrão: só o `tutorial`) |
| `#area` | Área livre de 3 × 3 m | `play-area` (Laura) emite `area-exit` / `area-enter`. `area-desenhada` (Anna), na mesma entidade, desenha a borda da área real no chão nos estados de `CONFIG.area.desenho.estados` (padrão: só o `vestiario`, onde 1 m andado vale 1 m): quatro faixas verticais azul-claras, baixas (`altura`, 25 cm), cheias no chão e sumindo para cima (`alfaDoDegrade`). Fica atrás da venda e dos objetos |
| `#vestiario` | Vestiário | Livre para a Dev B. Nos estados `vestiario` e `tunel`, esconde `#gol` (`cenaDoCampoVisivel` em `src/logic/estadio.js`) |
| `#instrucoes` | Placar e seta (Dev B) | Hoje só com `placar-tentativas` e `bussola`: os componentes `instrucoes`, `legenda-controles`, `apresentacao-fase`, `momento-jogada` e `aviso-chute` saíram da cena (o código continua; para voltar, basta recolocá-los na entidade no `index.html`). Painel preso ao canto inferior esquerdo da visão: `components.instrucoes.mostrar(texto)` / `esconder()`. O componente `legenda-controles`, na mesma entidade, troca o texto só no `state-change` (`legendaDoEstado` em `src/logic/legenda.js`): no `vestiario`, andar, olhar e pegar a venda; na quadra (todo estado menos `vestiario`, `fim-tutorial`, `fim-fase2` e `resultado`), andar, olhar, preparar, mirar e chutar; no `fim-tutorial`, olhar, continuar e reiniciar; no `fim-fase2`, olhar e continuar; no `resultado`, nada; no `tunel`, olhar e seguir. Não reage a eventos da bola, para não entregar quando a pessoa chega nela. O componente `placar-tentativas`, na mesma entidade, mostra só a contagem "X/Y" (`textoContador`), em branco e sem fundo, no canto superior esquerdo da visão, por cima da venda (ordem 1006; tamanho em `CONFIG.placar.contador`). O componente `aviso-chute` (fora da cena), só na `fase2` (`CONFIG.chute.aviso.fases`), mostra "Chute preparado" logo abaixo do centro enquanto o `kicker` tem um chute preparado. Com o prazo correndo, uma segunda linha mostra os segundos ("3 s para chutar", vermelho no último) e "Volte à bola" ao se afastar. Com as falas ligadas, o aviso fica escondido: a contagem e o "volte" são falados. Lê `kicker.preparado` e `ball.prazoRestante` no `tick`; textos em `CONFIG.chute.aviso` |
| `#tela-final` | Tela de confirmação entre fases (Dev B) | No `fim-tutorial` e no `fim-fase2`, com o título de `CONFIG.placar.titulos[estado]`, o placar e as linhas de `CONFIG.placar.proximaFase[estado]`, que explicam como jogar a fase seguinte (`textoDaConfirmacao`). Com as falas ligadas, essas linhas ficam escondidas (o técnico explica) e voltam se a fala não carregar. A altura do painel cresce com as linhas, como na `#ficha`. Fica no mundo, a 1,2 m na frente do olhar, por cima da venda. Um botão só, **Entendido** (classe `clicavel-final`), que responde à mira do computador e ao raio das mãos (`src/visual/apontadores.js`); clique, gatilho ou Enter emitem `continue` |
| `#venda-efeito` | Camada preta da venda (Dev B) | Ligada em todos os estados, menos `vestiario`, `resultado` e `tunel`, sempre 100% preta. `CONFIG.venda.visaoLivre` (ou `?visao=0\|1` com debug) define se começa invisível. **V** / botão **Y** liga e desliga a visão ("ficar cego"), só com `?debug=1`; `components.blindfold.visaoLivre` diz o valor atual |
| `#colisao` | Colisão do jogador (Dev B) | Só no `vestiario`. No computador, empurra `#camera` para fora dos objetos. No VR, só escurece a visão (não mexe no `#rig`) |
| `#ficha` | Ficha da peneira | Componente `ficha-peneira`. Só no `resultado`, antes do replay. Fica no mundo, na frente do olhar, como a `#tela-final`. Texto em `CONFIG.ficha` (montado por `textoDaFicha` em `src/logic/ficha.js`; `{placar}` vem de `ficha().total`, só `fase2` + `fase3`). Com as falas ligadas, só o título e o placar aparecem. Botão **Continuar** (classe `clicavel-ficha`), **Enter** ou **gatilho** fecham a ficha e emitem o evento local `ficha-fechada` neste elemento |
| `#replay` | Replay em terceira pessoa (Laura) | Só no `resultado`, depois que `#ficha` emite `ficha-fechada`. Sobe o jogador para uma vista parada atrás da área (`CONFIG.replay.vista`: 4 m de altura, 7 m atrás) e refaz a jogada em loop: avatar azul (corpo, cabeça e nariz para onde olhava), bola e linha amarela do chute. Começa pela última jogada; **← / →** no computador ou a **alavanca** para os lados no Quest trocam a jogada; **Enter** ou o **gatilho** terminam: com as falas ligadas, emitem o evento local `replay-fim` (a jogada para e a `transicao-tunel` cuida do resto); com `?falas=0`, emitem `continue`. Um texto preso à visão diz o total de pontos, a jogada, o resultado e os pontos dela (a linha dos controles só aparece sem a fala `replay_01`). Saindo do `resultado`, tudo volta ao normal |
| `#entrada-campo` | Apresentação dos sons | Componente `entrada-campo`. Só na `entrada-campo`, já vendado: apresenta um som por vez, com uma frase e silêncio entre eles (`CONFIG.apresentacaoSons`, roteiro em `src/logic/apresentacao-sons.js`): o guizo parado numa bola de demonstração à frente (com ondas), o guizo rolando de um lado ao outro, o chamador batendo nas traves (gol aceso) e a torcida se calando (momento `escuta` do `#sons`). As frases de cada som só aparecem com `CONFIG.apresentacaoSons.mostrarTextos` (padrão `false`: só o som). Fora do fluxo do jogo: só abre por `?debug=1&estado=entrada-campo`. No fim, ou com **Enter** / **gatilho**, emite `field-entered`, que leva ao `tutorial`. Uns 23 s |
| `#falas` | Roteador das falas (Dev B) | Componente `falas-do-jogo`: ouve os eventos do jogo e pede as falas ao system `locutor` (`sceneEl.systems.locutor`, [src/systems/locutor.js](../src/systems/locutor.js), regras em `src/logic/falas.js`, valores em `CONFIG.falas`). O locutor toca a voz do técnico (`src/assets/audios/tecnico/`) e do narrador (`src/assets/audios/narrador/`) no mesmo `AudioContext` do `#sons`, com fila e prioridades (segurança > instrução > história > dica), e abaixa o estádio e a torcida enquanto fala (`sons.abaixarFundo`). Emite `fala-inicio` e `fala-fim`. No `tutorial`, a introdução (`f1_01` a `f1_07`) toca inteira, com o apito e a mão na banda de demonstração entre as falas, e só então libera o preparo do chute e começa a contar o tempo da dica. Nas telas de fim, o placar falado vem seguido da regra nova (`fim1_regras` / `fim2_regras`) e da explicação da próxima fase. A contagem falada segue o prazo da fase: 3 s na `fase2` (a partir do preparo) e 4 s na `fase3` (a partir do apito). Ignora o `tunel`; no `tunnel-exit` zera a memória (próxima pessoa). `?falas=0` desliga a voz e traz os textos de volta. No `#vestiario`, o componente `cabines-faladas` toca a história do atleta quando a pessoa para em frente à cabine dele e olha para ela; a cabine 9 explica a venda. No `#replay`, a `transicao-tunel` faz a passagem para o túnel. O `#cobranca` emite o evento local `cobranca-comecou` quando a cobrança começa depois da fala |
| `#sons` | Todos os sons do jogo | Componente `sons` ([src/components/sons.js](../src/components/sons.js), regras em `src/logic/sons.js`, valores em `CONFIG.sons`). Ouve `state-change`, `blindfold-dark` (arena aberta até o campo), `ball-spawned` (apito e começo das batidas do chamador), `kick`, `post-hit`, `goal`, `attempt-end` e `area-exit` (mão na banda, fora dos estados de `CONFIG.area.semMaoNaBanda`: no vestiário não toca). Ouve também o evento local `replay-chute`, emitido por `#replay` quando o replay mostra o chute (`{ position }`). Sons posicionais com HRTF; o áudio liga no primeiro clique, tecla ou ao entrar no VR. Inventário: [MAPA-SONORO.md](MAPA-SONORO.md) |
| `#tunel` | Túnel do Tempo (Laura) | Componente `tunel-tempo` ([src/components/tunel-tempo.js](../src/components/tunel-tempo.js), regras puras em `src/logic/tunel.js`, valores e textos em `CONFIG.tunel`). Só no `tunel`. Monta as 8 salas num grupo próprio, ancorado onde a pessoa está olhando ao entrar; troca a neblina e o fundo da cena e devolve tudo ao sair. As salas (`src/visual/tunel-memorias.js`) usam um material de pulso (`src/visual/tunel-pulsos.js`): paredes e objetos só aparecem quando um som passa por eles. O som do túnel tem mixer próprio (`src/audio/mesa-tunel.js`: grupos, eco, filtro de época e abaixar para a voz), que usa os arquivos de `#sons` e, para os que ainda não existem, sons feitos no código (`src/logic/sintese.js`). As narrações históricas foram desativadas: as legendas aparecem sem os MP3 antigos ou voz sintetizada; permanecem apenas os MP3s novos de ponte, dicas e saída (`src/audio/narrador.js`). Fotos, vídeos e manchetes reais entram por `midias` em cada trecho (`src/visual/tunel-midia.js`), só com `src`, `credito` e `licenca`. Do `#sons` usa só `forcarAmbiente` (o estádio ao longe). Emite `tunnel-section` e `tunnel-exit`. Com `?debug=1&estado=tunel&trecho=N` começa no trecho N (0 a 7); **]** avança, **[** ou **←** volta, **\** repete o trecho |
| `#estadio` | Estádio (Dev B) | Visível em todos os estados, menos `vestiario` e `tunel`. É o único chão do campo (gramado com as linhas) e desenha os dois gols completos. Traves e rede usam `CONFIG.gol.raioTrave` (0,04 m, trave de 8 cm) e `CONFIG.gol.profundidadeRede`, os mesmos valores da física |

## Exemplo (Anna)

```js
import { EVENTS } from '../events.js';

AFRAME.registerComponent('balao-bola', {
  init() {
    const cena = this.el.sceneEl;
    cena.addEventListener(EVENTS.BALL_SPAWNED, () => this.el.setAttribute('visible', true));
    cena.addEventListener(EVENTS.BALL_REACHED, () => this.el.setAttribute('visible', false));
  },
});
```

Para avisar o jogo que a venda foi colocada:

```js
this.el.sceneEl.emit(EVENTS.BLINDFOLD_ON);
```
