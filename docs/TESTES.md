# Testes

Este documento diz **o que** é testado no projeto e **como** testar. Ele é vivo: cresce conforme a Laura e a Anna vão implementando as tarefas.

> **Regra:** quem implementa uma funcionalidade adiciona aqui, no mesmo PR, as checagens dela (seção 3 ou 4) e, se tiver lógica pura, os testes automáticos em `tests/`. Uma funcionalidade só está pronta quando as checagens dela passam.

## Sumário

1. [Tipos de teste](#1-tipos-de-teste)
2. [Testes automáticos (T1)](#2-testes-automáticos-t1)
3. [Checagens da Laura (jogabilidade e dados)](#3-checagens-da-laura-jogabilidade-e-dados)
4. [Checagens da Anna (áudio, visual e UX)](#4-checagens-da-anna-áudio-visual-e-ux)
5. [Roteiro completo no Quest](#5-roteiro-completo-no-quest)
6. [Testes com pessoas de fora](#6-testes-com-pessoas-de-fora)
7. [Lacunas conhecidas](#7-lacunas-conhecidas)
8. [Histórico de execuções](#8-histórico-de-execuções)
9. [Como adicionar uma checagem](#9-como-adicionar-uma-checagem)

---

## 1. Tipos de teste

| Tipo | O que mostra | Onde | Quem roda | Quando |
|---|---|---|---|---|
| **T1. Automático** | Regras do jogo (lógica pura em `src/logic/`) | Terminal | Todo mundo, e o Claude a cada mudança | Antes de **todo** commit |
| **T2. Computador** | A cena de verdade, com mouse e teclado no lugar do óculos | Chrome no `localhost` | Quem implementou | Antes de abrir o PR |
| **T3. Quest 3** | Escala real, altura do chão, andar de verdade, som espacial | Navegador do Quest, pelo link | A dupla | Depois do merge na `main` |

### T1. Testes automáticos

1. No terminal, na pasta do projeto:
   ```
   node --test
   ```
   (Ele encontra sozinho os arquivos `tests/*.test.js`. O mesmo comando existe como `npm test`.)
2. No resumo final tem que aparecer `fail 0`. Se algum teste falhar, o nome dele e o valor esperado × recebido aparecem logo acima.

**Não commite com teste falhando.**

### T2. Teste no computador

1. No terminal, na pasta do projeto, rode `npx serve .` (na primeira vez, responda `y` para instalar). Ele mostra um endereço como `http://localhost:3000`.
2. Abra no Chrome **com `?debug=1`**: `http://localhost:3000/?debug=1`.
3. Abra o console: **F12 → aba Console**. Com o debug ligado, todo evento do contrato aparece ali, por exemplo:
   `[evento] ball-reached { distance: 0.3, timeMs: 3120 }`
4. Controles:

   | Ação | Tecla |
   |---|---|
   | Olhar em volta (e mirar o chute) | clicar uma vez para travar e esconder o mouse, depois só mover (Esc solta) |
   | Pegar a venda no vestiário | pôr a mira (anel no centro da tela) na venda e clicar |
   | Andar | W A S D (~3,5 m/s no vestiário e no campo; um toque anda ~0,4 m) |
   | Andar devagar (para parar no raio da bola) | segurar **Shift** junto com W A S D (~1,2 m/s) |
   | Preparar o chute (bola perto e parada) | E |
   | Mirar (depois de preparar) | um círculo branco pequeno aparece no ponto mirado (no centro da tela); a bola vai exatamente para ele, inclusive na altura (rasteiro, alto, travessão, por cima) |
   | Chutar (depois de preparar) | clique esquerdo com o mouse travado, ou barra de espaço |
   | Avançar o estado do jogo (só com debug) | N |
   | Ficar cego ou voltar a ver (camada preta da venda, com ou sem debug) | V |
   | Recolocar a bola no lugar (com ou sem debug) | R |

   Ao sair do vestiário (e ao voltar para ele), a câmera volta ao centro da área, de frente para o gol.

5. Depois de mudar o código, recarregue com **Ctrl + Shift + R** (sem cache).
6. Para parar o servidor: **Ctrl + C** no terminal.

**Atalhos de URL** (só com `?debug=1`):
- `?debug=1&estado=fase2` abre direto em um estado (`vestiario`, `entrada-campo`, `tutorial`, `fim-tutorial`, `fase2`, `fim-fase2`, `fase3`, `resultado`).
- `?debug=1&visao=0` abre vendado (camada preta) e `?debug=1&visao=1` abre com a visão livre. Sem `visao`, vale `CONFIG.venda.visaoLivre`.

### T3. Teste no Quest 3

1. Depois do merge na `main`, espere de 1 a 2 minutos. A publicação aparece na aba **Actions** do GitHub (precisa estar verde).
2. **Segurança:** espaço livre de pelo menos 3 × 3 m, uma marca no chão no centro, Guardian do Quest configurado em volta e **sempre uma pessoa acompanhando**.
3. Em pé sobre a marca, olhando para onde o gol deve ficar, abra no navegador do Quest:
   `https://laurarodrigues31.github.io/eletiva-futebol-de-cegos/?debug=1`
4. Se parecer uma versão antiga, recarregue. A versão aparece no painel de debug (`v0.1.0` …).
5. Clique em **Enter VR**. O painel de debug aparece no canto da visão.

| Ação no Quest | Botão |
|---|---|
| Preparar o chute (bola perto e parada) | **grip** (botão lateral) de qualquer controle; vibra fraco |
| Chutar (depois de preparar) | **gatilho** de qualquer controle. A bola vai para o círculo branco, que segue o controle que preparou, inclusive na altura |
| Avançar o estado do jogo (só com debug) | **B** (controle direito) |
| Ficar cego ou voltar a ver (com ou sem debug) | **Y** (controle esquerdo) |
| Recolocar a bola no lugar (com ou sem debug) | **A** (controle direito) |

Com `?debug=1`, depois de preparar o chute, uma **linha azul** vai da bola até o ponto mirado (na linha do gol, com a altura), e o chão na linha do gol mostra as **zonas**: verde = gol, vermelho = trave.

(Opcional: para ver o console do Quest no computador, ligue o óculos por cabo USB, ative o modo desenvolvedor e abra `chrome://inspect` no Chrome.)

---

## 2. Testes automáticos (T1)

Situação em 18/12, com as falas dos goleiros ligadas: **460 testes, 459 passando.** O que falha é de `tests/falas-arquivos.test.js`: `cont_5`, `f1_10_chutar_pc` e `f1_10_chutar_quest` já estão na pasta do técnico, mas só entram no jogo com a versão 3 das falas.

| Arquivo | O que cobre | Testes |
|---|---|---|
| [`tests/metricas.test.js`](../tests/metricas.test.js) | Distância andada no chão, em metros reais (muda com a escala, ignora a altura); erro de mira 0 no meio do gol de qualquer ponto, o ângulo para os dois lados, `null` sem chute; pontos (gol 100, tempo até 50, mira até 50; sem tempo ou mira a parte vale 0; tutorial não vale; muda com o config); métricas da tentativa; ficha técnica lista todas e soma só as que valem, usa as métricas já calculadas, vazia | 13 |
| [`tests/replay.test.js`](../tests/replay.test.js) | Só jogadas com trajeto entram; duração = última amostra; amostra no tempo (exata, interpolada, antes e depois do trajeto, sem bola); trocar de jogada dá a volta nos dois sentidos; texto da jogada com fase, tentativa, resultado e pontos | 6 |
| [`tests/fases.test.js`](../tests/fases.test.js) | Modo da bola por fase (fixa, passeio, penalti); só o pênalti não avisa quando a pessoa chega perto; área de sorteio = área virtual encolhida pela margem × escala; 1000 sorteios sempre dentro da área e longe da cabeça; o sorteio segue o gerador; ponto perto demais é sorteado de novo; se todos falham, usa o canto mais longe; passeio anda na velocidade do config em direção ao alvo, sem passar dele; 2 minutos de passeio nunca saem da área; nenhuma fase tem prazo para chutar e o prazo segue o config; contar o prazo desconta o quadro, avisa ao chegar em zero e não faz nada sem prazo; 3 s em quadros de 20 ms esgotam uma vez só, no 150º quadro | 17 |
| [`tests/aviso-chute.test.js`](../tests/aviso-chute.test.js) | Segundos que faltam arredondados para cima; sem preparo e sem prazo, nenhum aviso; preparado sem prazo mostra só "Chute preparado"; com prazo, a segunda linha conta os segundos; vermelho no último segundo; preparo desfeito com prazo correndo pede para voltar à bola; só a fase 2 tem aviso (treino e pênalti, nada); as fases com aviso e os textos e cores seguem o config | 9 |
| [`tests/tentativas.test.js`](../tests/tentativas.test.js) | 1 chute no treino, 2 na fase 2 e 3 na fase 3, 0 fora delas; só a última é a última; próximo passo (próxima tentativa ou fim da fase); número de tentativas muda com o config; resultado do `goal` e de cada `reason` do `miss`; registro novo com a posição da bola; `anotarEvento` não altera o original; primeiro `ball-reached` define o tempo até a bola e os seguintes só contam; `kick` guarda mão, direção e momento; gol com `goalPosition` e trave com `postHit`; duração e onde a bola parou; `detail` do `attempt-end` e do `phase-end` (só a fase pedida, na ordem); placar da fase; ao reiniciar uma fase, os registros antigos dela saem (`semAFase`); `anotarAmostra` acrescenta ao trajeto sem alterar o original; `attempt-end` leva as métricas quando o registro tem | 18 |
| [`tests/placar.test.js`](../tests/placar.test.js) | Contador no formato "X/Y" (vazio sem tentativas); tela final com o total de gols, no singular e no plural; a confirmação mostra o placar, a regra nova (o "voy" no fim do treino, os 4 s do pênalti no fim da fase 2) e a próxima fase, na ordem da fala; nenhum plano B fala em tirar a venda ou recolocar a bola; botão "Entendido"; com a próxima fase falada, só o título e o placar | 7 |
| [`tests/falas.test.js`](../tests/falas.test.js) | Arquivo pelo dispositivo (variantes de Quest e computador; `vest_01_seguranca` e `vest_03_controles` só no Quest, `f1_09_bussola` só no computador); atletas no narrador e o resto, vestiário incluso, no técnico; os ids que saíram na v2 não existem nem são pedidos por nenhum estado; fase 1 com as falas novas e fase 2 só com a última bola; lista sem repetição; cada estado pré-carrega só as dele; placares falados até 1, 2 e 5, iguais ao número de chutes; primeiro gol com fala própria e rodízio depois; erro por motivo e tempo por fase; prioridades, interrupção, fila, validade e repetição (por pessoa, por tentativa ou com intervalo); zona e parada nas cabines (olhar, histerese, balanço da cabeça, andar devagar); contagem de 3 s na fase 2 e 4 s na fase 3, sem repetir, sem pular o primeiro número e só com o último quando um quadro pula dois; sem prazo, sem contagem; na cobrança do pênalti só a contagem e a segurança falam; roteiro da cobrança; gols do `phase-end` | 36 |
| [`tests/falas-arquivos.test.js`](../tests/falas-arquivos.test.js) | 69 arquivos do técnico e 9 do narrador; cada um existe com o nome exato e nenhum arquivo sobra nas pastas | 3 |
| [`tests/ficha.test.js`](../tests/ficha.test.js) | Título e placar no singular e no plural; valeram 5 chutes, sem prometer três minutos de treino; texto igual para qualquer placar; fala de treino e diz o limite da experiência; sem palavras proibidas; placar só das fases que valem ponto; zero sem registro; altura do painel; com a mensagem falada, só título e placar | 9 |
| [`tests/brilho.test.js`](../tests/brilho.test.js) | Contorno = duas traves + travessão; caminho sobe a trave esquerda, atravessa o travessão e desce a direita; distâncias fora presas nas pontas; sem cometa fora da passagem; recomeça a cada intervalo; a frente só avança, entra antes da base esquerda e sai depois da direita; o cometa é forte na frente e a cauda se apaga aos poucos; ponta curta e suave à frente; no gol inteiro, a onda de brilho corre pelo contorno sem apagar; por padrão só o `tutorial` tem brilho; no treino, com um chute só, o brilho fica com força total; com várias tentativas no config, perde força a cada uma | 12 |
| [`tests/ondas.test.js`](../tests/ondas.test.js) | Um item por arco; raio sempre entre o inicial e o final; primeiro arco nasce apagado no raio inicial; loop a cada período; arcos igualmente espaçados no ciclo; a onda desacelera ao se afastar; `suave` sem quinas; acende no começo e apaga no fim do ciclo; traço forte no miolo e suave para dentro e para fora; pontas dos arcos se apagam; onda simétrica; por padrão só o `tutorial` tem ondas; cada fase define se tem ondas e a opacidade (limitada entre 0 e 1); no treino, com um chute só, as ondas ficam com força total; com várias tentativas no config, perdem força a cada uma; além da lista vale o último valor e sem lista vale 1; a força por tentativa continua limitada entre 0 e 1; o anel do pulso é um círculo fechado, igual em todas as direções; o pulso acontece uma vez só, com anéis em sequência que crescem e somem; as ondas só existem antes do chute | 20 |
| [`tests/como-jogar.test.js`](../tests/como-jogar.test.js) | Longe da bola anda, perto prepara, preparado chuta; com o preparo segurado (introdução do treino tocando), o controle não aparece; seta e controle só no primeiro chute; nada fora do treino, na pausa ou com a bola fora de espera; fases seguem o config; preparar mostra o grip e chutar o gatilho; mão direita a não ser que só a esquerda chute; seta no chão desligada, mas volta pelo config; controle do Quest só no óculos e só ao preparar ou chutar; na tela o painel encosta embaixo e no óculos fica numa altura fixa; controle logo acima do texto; a seta nasce no pé, aponta para a bola e para antes dela; ângulo certo em qualquer direção; cresce, segura, apaga e recomeça; o comprimento só cresce no ciclo; a ponta para antes das ondas da bola e a folga segue o tamanho delas; perto demais não há seta; forma da seta (braços a 45°, traço gaussiano das ondas que some no alcance, cabeça aberta, simétrica, pontas redondas, emenda sem degrau com o meio); o meio estica e a seta curta encolhe inteira; o aperto toca o clipe inteiro e espera o período, sem cortar o clipe | 26 |
| [`tests/bussola.test.js`](../tests/bussola.test.js) | Rumo 0 olhando para o gol e positivo à direita; o alvo do lado certo; um de quatro lados por quadrante de 90° (fronteira de 45° fica em cima); ângulos dão a volta; só um lado por vez; histerese na fronteira; a seta aponta para a bola, de qualquer ponto; acende aos poucos até o máximo; ao trocar de lado, a antiga apaga antes de a nova acender; sem alvo, apaga; textura da seta forte no vértice e nos braços, traço suave, pontas que se apagam, simétrica e dentro do quadro; só guia com a bola esperando e sem chute preparado | 15 |
| [`tests/visao.test.js`](../tests/visao.test.js) | `?visao=1` abre com a visão livre e `?visao=0` vendado; sem o parâmetro ou com valor inválido vale o config | 2 |
| [`tests/mira.test.js`](../tests/mira.test.js) | Ponto mirado na linha do gol, no chão ou à distância padrão; altura limitada; sem alvo mirando para cima; **a bola simulada passo a passo cruza a linha do gol a menos de 2 cm do ponto mirado** (meio, canto alto, rasteiro, travessão, por cima, trave, fora); mirando o chão sai rolando; alvo atrás da bola chuta para a frente | 15 |
| [`tests/legenda.test.js`](../tests/legenda.test.js) | Legenda do vestiário (andar, olhar, pegar a venda, sem chute); na quadra o botão de chutar está sempre lá, sem espiar nem recolocar a bola; a legenda da quadra é igual em todo estado (não entrega onde está a bola); no `fim-tutorial`, só olhar, continuar e reiniciar; no `fim-fase2`, só olhar e continuar; `resultado` e estado desconhecido sem legenda; no túnel, só olhar e seguir; toda linha no formato `Ação: Quest / computador` | 8 |
| [`tests/luva.test.js`](../tests/luva.test.js) | Recolorir a textura da luva de goleiro: hex para rgb; pesos de cada pixel (dorso, palma, detalhe) somam 1; preto e cinza viram dorso, branco vira palma, neon vira detalhe; o cinza de referência sai na cor do dorso; a sombra continua; preto e alfa não mudam | 7 |
| [`tests/kick.test.js`](../tests/kick.test.js) | Direção do chute no chão (normalizada); controle quase vertical usa a cabeça; pode preparar só em fase jogável com a bola esperando e perto; pode chutar só com o chute preparado e as mesmas condições; mão permitida pela configuração | 9 |
| [`tests/physics.test.js`](../tests/physics.test.js) | Atrito reduz a velocidade sem mudar a direção; a bola para abaixo da velocidade mínima e não anda para trás; passo de tempo limitado; distância percorrida = v² / (2a); chute padrão anda 15 m; rebote nas bandas laterais (face interna a 9,9 m, espelhado dos dois lados, perde velocidade lateral, chute na diagonal nunca entra na banda); voo em 3D (no chão igual ao rasteiro, gravidade sem atrito no ar, altura y0 + vy·t − g·t²/2, quique mais baixo e mais lento, quique fraco vira rolagem, bola lançada acaba parada no chão, banda preserva a altura) | 18 |
| [`tests/goal.test.js`](../tests/goal.test.js) | Limites do gol (1,69 m) e da trave (1,97 m), com trave de 8 cm; lados da trave; limites mudam com a configuração; cruzamento interpolado (bola rápida não "pula" a trave); sem cruzamento indo para trás; rebote; limites do campo; gol em 3D (rede, travessão, por cima, fora); cruzamento interpola x e y; rebote no travessão | 12 |
| [`tests/area.test.js`](../tests/area.test.js) | Limites da área para tamanhos diferentes; pontos dentro, fora e na borda; margem; saída e volta com histerese (sem evento repetido); conversão físico ↔ virtual com escala 1 e 2; escala padrão ≥ 2 (área 6 × 6 no campo); deslocamento do rig = (escala − 1) × cabeça; bola 0,5 m real dentro da borda da frente; gol a 8 m da marca | 11 |
| [`tests/state-machine.test.js`](../tests/state-machine.test.js) | Estado inicial; todas as transições válidas e o reinício; transições inválidas rejeitadas sem mudar nada; tentativa 1 nas fases jogáveis; percorrer o jogo inteiro; eventos só valem no estado certo; próximo na sequência; `detail` do `state-change` (`from: null` na primeira emissão, `phase` = `to`, `attempt`); `phase-end` leva `tutorial → fim-tutorial`, `fase2 → fim-fase2`, `fase3 → resultado` e não vale nos outros estados; o `continue` do `resultado` leva ao `tunel` e o `tunnel-exit` volta ao `vestiario`; do `fim-fase2` só o `continue` leva à `fase3` (sem `restart`); `avancarTentativa` soma 1 só em fase jogável e não altera o original; `restart` leva `fim-tutorial → tutorial` (tentativa 1) e não vale nos outros estados; a `entrada-campo` fica fora do fluxo (`vestiario → tutorial`), mas continua válida e levando ao `tutorial`; o debug continua indo de `fim-tutorial` para `fase2` | 20 |
| [`tests/sons.test.js`](../tests/sons.test.js) | Todo som do config existe na pasta; os sons do campo ficam em `campo/`; a mão na banda de demonstração bate na banda direita, na altura da pessoa; a ambiência só toca no vestiário, abafada como atrás da parede; no túnel do tempo o estádio começa baixo e abafado; com a venda posta, a arena soa aberta até a chegada ao campo, 5 s depois; a bola parada não faz barulho em nenhuma fase, e um modo religado em `guizoParadoModos` só toca com a bola esperando numa fase jogável; guizo rolando depois do chute e no passeio da fase 2; volume do rolando com piso e teto; mão na banda no ponto da borda mais perto; chamador nas duas traves; apito no árbitro mais perto do gol; chamador automático em todo modo menos no pênalti; guizo parado cresce perto da pessoa; volume geral abaixa sem zerar; efeitos mais altos que a ambiência e a torcida; a mão na banda não toca no vestiário | 20 |
| [`tests/tunel.test.js`](../tests/tunel.test.js) | Túnel do Tempo: medidas da sala e início dos trechos; ancoragem do grupo; roda das medalhas; pontos de cada memória (pessoa, bola, pontos do config, medalhas, gol, atletas da saída); caixa da sala; interpolação e eventos do roteiro sem perder nenhum entre quadros; pronto; canais de luz; sons de cada memória; olhar sustentado; raio na esfera e na caixa (apontar e lanterna); gesto de "shh" perto da boca; ficar parado; sacudir; legenda seguindo o olhar; piscada; ambiente do abafado ao aberto; abaixar para a voz; tratamento da voz (e `?voz=seca`); duração da fala; ficha; ponte; fonte pendente; mídia real só com crédito e licença; marcos da saída; trecho da URL; validações do `CONFIG.tunel` (ids únicos, espaço conhecido, um pronto por roteiro, todo lugar, alvo, ação, época e luz existe, nada no mesmo instante de um `esperar`, todo som tem arquivo ou é feito no código, mídias válidas numa âncora, só um atleta recebe a venda) | 38 |
| [`tests/sintese.test.js`](../tests/sintese.test.js) | Sons feitos no código: aleatório com semente; normalizar; laço sem estalo; todo gerador dentro de [-1, 1], sem NaN e com som; mesmo nome dá o mesmo som e o número muda a semente; nomes reconhecidos | 6 |
| [`tests/cobranca.test.js`](../tests/cobranca.test.js) | Roteiro do pênalti na ordem (pulso, apito, trave esquerda, trave direita); sem instruções: pulso e apito em 0, sem passos nem textos; as batidas vêm depois do apito, uma de cada vez, e fecham o roteiro; quadro a quadro, cada passo dispara uma vez; batidas nas traves do gol; altura do painel cresce com as linhas | 6 |
| [`tests/proximity.test.js`](../tests/proximity.test.js) | Distância no chão ignorando a altura; alcançar abaixo de 0,5 m; exatamente 0,5 m não alcança; histerese entre 0,5 e 0,7 m; afastar acima de 0,7 m; uma aproximação gera um único evento | 6 |

Ao adicionar um arquivo de teste, inclua uma linha nesta tabela.

---

## 3. Checagens da Laura (jogabilidade e dados)

Cada checagem tem um código para ser citada no histórico (seção 8). ✅ = passou, ❌ = falhou, ⏳ = ainda não feita.

### 3.1 Cena base e publicação (seg 23/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-CENA-01 | T2 | Abrir `localhost` | A cena aparece, o gol fica à frente e WASD anda | ✅ (Claude, headless) |
| L-CENA-02 | T3 | Abrir o link no Quest e clicar em Enter VR | Entra no modo imersivo sem erro | ⏳ |
| L-CENA-03 | T3 | Olhar para baixo dentro do VR | O chão virtual está na altura do chão real | ⏳ |
| L-CENA-04 | T3 | Olhar para a frente ao entrar | A bola está na marca do pênalti, 2 m à frente (1 m real), e o gol a uns 10 m | ⏳ |

### 3.2 Máquina de estados e modo debug (seg 23/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-ESTADO-01 | T2 | Abrir com `?debug=1` | O painel mostra `estado: vestiario` | ✅ (Claude, headless) |
| L-ESTADO-02 | T2 | Apertar **N** várias vezes | Passa por `vestiario → tutorial → fim-tutorial → fase2 → fim-fase2 → fase3 → resultado → tunel → vestiario`, e cada troca aparece no console como `state-change` | ✅ (Claude, headless) |
| L-ESTADO-03 | T2 | Abrir com `?debug=1&estado=fase2` | Começa direto na `fase2`, com `tentativa: 1` | ✅ (Claude, headless) |
| L-ESTADO-04 | T2 | Abrir **sem** `?debug=1` e apertar N | Sem painel; N não faz nada | ✅ (Claude, headless) |
| L-ESTADO-05 | T2 | Abrir com `?debug=1&estado=xyz` | Aviso no console e o jogo começa no `vestiario` | ✅ (Claude, headless) |
| L-ESTADO-06 | T3 | Apertar **B** no controle direito | Avança o estado como a tecla N | ⏳ |
| L-ESTADO-07 | T3 | Ler o painel dentro do VR | Texto legível, sem atrapalhar a visão | ⏳ |

### 3.3 Área de jogo (ter 24/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-AREA-01 | T2 | Andar com WASD até passar da borda da área | Aparece **um** `area-exit` | ✅ (Claude, headless) |
| L-AREA-02 | T2 | Ficar parado perto da borda | Nenhum evento repetido | ✅ (Claude, headless) |
| L-AREA-03 | T2 | Voltar para o centro | Aparece **um** `area-enter` | ✅ (Claude, headless) |
| L-AREA-04 | T3 | Andar fisicamente até a borda | O painel mostra `area: fora` | ⏳ |
| L-AREA-05 | T3 | Andar 1 m de verdade no campo | A visão anda 2 m (escala 2); no vestiário anda 1 m; anotar se dá enjoo | ⏳ |

### 3.4 Bola e proximidade (ter 24/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-BOLA-01 | T2 | Ir ao estado `tutorial` | A bola aparece 2 m à frente (1 m real) e `ball-spawned` aparece no console | ✅ (Claude, headless) |
| L-BOLA-02 | T2 | Andar até a bola | **Um** `ball-reached`, com `timeMs` coerente | ✅ (Claude, headless) |
| L-BOLA-03 | T2 | Ficar parado perto da bola | Nenhum `ball-reached` repetido | ✅ (Claude, headless) |
| L-BOLA-04 | T2 | Recuar | **Um** `ball-left` | ✅ (Claude, headless) |
| L-BOLA-05 | T2 | Ir a `fim-tutorial` ou `resultado` | A bola some | ✅ (Claude, headless) |
| L-BOLA-06 | T3 | Andar fisicamente até a bola | O painel mostra a distância caindo e `perto` abaixo de 0,8 m | ⏳ |
| L-BOLA-07 | T3 | Avaliar o raio de 0,8 m | Parece natural "chegar na bola"? Anotar se precisa ajustar `bola.raioAlcance` no config | ⏳ |

### 3.5 Chute, física e gol (qua 25/11)

Ordem de eventos esperada em todo chute: `ball-reached → kick-ready → kick → (post-hit)? → goal | miss → ball-stopped`.

O chute tem duas etapas: preparar (E / grip) e chutar (clique ou espaço / gatilho). Os casos marcados com ✅ abaixo foram testados antes do preparo existir. Refaça-os com o passo de preparar.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-CHUTE-01 | T2 | No `vestiario`, apertar espaço | Nada acontece; console: `[chute] ignorado: fora de uma fase jogável` | ✅ (Claude, headless) |
| L-CHUTE-02 | T2 | No `tutorial`, longe da bola, apertar espaço | Nada acontece; console: `[chute] ignorado: bola longe` | ✅ (Claude, headless) |
| L-CHUTE-03 | T2 | Perto da bola, apertar E | Um `kick-ready` com `hand: 'keyboard'`; o painel mostra `chute: preparado` e a linha azul de mira aparece saindo da bola | ⏳ |
| L-CHUTE-04 | T2 | Perto da bola, apertar E, olhar para o gol e clicar (mouse travado) ou apertar espaço | **Um** `kick` com `hand: 'keyboard'` e a bola rola | ⏳ |
| L-CHUTE-05 | T2 | Apertar espaço com a bola já chutada | Ignorado: `bola rolando` ou `bola parada` | ✅ (Claude, headless) |
| L-CHUTE-06 | T3 | Perto da bola, apertar o grip, apontar o controle para o gol e apertar o gatilho | O círculo branco (e, com debug, a linha azul) acompanha o controle, e a bola vai para o círculo, mesmo com o gatilho da outra mão | ⏳ |
| L-CHUTE-07 | T3 | Chutar com a mão esquerda | Também chuta (as duas mãos valem) | ⏳ |
| L-CHUTE-08 | T3 | Sentir o controle ao chutar | Vibra um pulso curto | ⏳ |
| L-CHUTE-09 | T3 | Apontar o controle reto para o chão e chutar | Usa a direção da cabeça (não chuta para um lado aleatório) | ⏳ |
| L-CHUTE-10 | T2 | Perto da bola, sem apertar E, clicar ou apertar espaço | Nada acontece; console: `[chute] ignorado: chute não preparado` | ⏳ |
| L-CHUTE-11 | T2 | Longe da bola, apertar E | Nada acontece; console: `[chute] preparo ignorado: bola longe` | ⏳ |
| L-CHUTE-12 | T2 | Preparar e se afastar da bola (ou apertar R) | Um `kick-cancel` com `reason: 'bola longe'` (ou `'bola recolocada'`); o painel volta a `chute: -` e a linha azul some | ⏳ |
| L-CHUTE-13 | T3 | Perto da bola, apertar o grip | O controle vibra fraco (mais fraco que o chute) e aparece `kick-ready` | ⏳ |
| L-CHUTE-14 | T3 | Perto da bola, apertar o gatilho sem o grip | Nada acontece | ⏳ |
| L-FISICA-01 | T2 | Chutar e observar | A bola rola, desacelera, gira e para; **um** `ball-stopped` | ✅ (Claude, headless) |
| L-FISICA-02 | T2 | Ficar de costas para o gol e chutar | A bola anda ~15 m, para e sai `miss` com `reason: 'curta'` | ✅ (Claude, headless) |
| L-FISICA-03 | T2 | Depois do chute, olhar o painel | `dist: pausada` (proximidade pausada até recolocar) | ✅ (Claude, headless) |
| L-FISICA-04 | T2 | Apertar R | A bola volta ao lugar, `ball-spawned`, estado `esperando` | ✅ (Claude, headless) |
| L-FISICA-05 | T3 | Chutar no Quest | A velocidade (6 m/s) parece natural? Anotar se precisa ajustar `chute.velocidade` | ⏳ |
| L-FISICA-06 | T2 | Virar 90° para um lado (de frente para a banda) e chutar | A bola bate na banda a ~3,5 m/s, volta para dentro sem entrar nela, rola ~1,8 m e para perto de `x = ±8`; termina com `miss` (`curta`), nunca `saiu` | ⏳ |
| L-GOL-01 | T2 | Chutar reto no gol | `goal`; a bola para no fundo da rede; painel `ultimo: gol` | ✅ (Claude, headless) |
| L-GOL-02 | T2 | Mirar ~27° para a direita e chutar | `post-hit` (`side: 'right'`), `miss` (`trave`); a bola volta | ⏳ (refazer: com o gol de 3,66 m e a trave de 8 cm, a trave fica entre 26° e 29°) |
| L-GOL-03 | T2 | Mirar ~40° para a esquerda e chutar | `miss` (`fora`) | ✅ (Claude, headless) |
| L-GOL-04 | T2 | Com `?debug=1`, olhar a linha do gol | Faixa verde no gol e vermelhas nas traves | ✅ (Claude, headless) |
| L-GOL-05 | T2 | Sem `?debug=1` | Sem faixas, sem linha de mira | ✅ (Claude, headless) |
| L-GOL-06 | T3 | Chutar na trave no Quest | Faixa vermelha coincide com a trave desenhada pelo estádio | ⏳ |

### 3.6 Ciclo de tentativas (qui 26/11 e sex 27/11)

Ordem esperada em cada tentativa: `ball-spawned → ... → goal | miss → ball-stopped → attempt-end → [pausa de 4 s] → ball-spawned` (ou, na última, `phase-end` + `state-change`).

Dica: para não esperar 4 s a cada pausa, no console: `(await import('/src/config.js')).CONFIG.tentativas.pausaMs = 1500`.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-TENT-01 | T2 | `?debug=1&estado=tutorial`, chutar e esperar a bola parar | `attempt-end` com `attempt: 1, total: 3`, **depois** do `ball-stopped`; painel `tentativa: 1/3 (pausa ...)` | ✅ (Claude, headless) |
| L-TENT-02 | T2 | Esperar a pausa | A bola volta à marca, `ball-spawned`, painel `2/3 (jogando)`, dica "andar" | ✅ (Claude, headless; dica não conferida) |
| L-TENT-03 | T2 | Fazer as 3 tentativas | Depois da 3ª pausa: `phase-end` com 3 itens em `attempts` e `state-change` para `fim-tutorial` | ✅ (Claude, headless) |
| L-TENT-04 | T2 | Fazer um gol | `attempt-end` com `result: 'goal', reason: null`, **depois** do `goal`; painel `placar: 1 gol em 1` | ✅ (Claude, headless) |
| L-TENT-05 | T2 | Chutar na trave | `attempt-end` com `result: 'miss', reason: 'trave'`; registro com `postHit` | ⏳ (coberto pelo T1) |
| L-TENT-06 | T2 | Apertar R antes de chutar | A tentativa não muda | ✅ (Claude, headless) |
| L-TENT-07 | T2 | Apertar R durante a pausa | Vai direto para a próxima tentativa, com **um** `ball-spawned` só | ✅ (Claude, headless) |
| L-TENT-08 | T2 | Apertar N durante a pausa | Troca de estado e nada mais acontece depois da pausa | ✅ (Claude, headless) |
| L-TENT-09 | T2 | `?estado=fase2`, 3 tentativas | Vai para `fim-fase2`; Continuar leva à `fase3`; mais 3, vai para `resultado` | ⏳ (mudou em 10/12: confirmação entre a fase 2 e a 3) |
| L-TENT-10 | T2 | Depois do tutorial, no console: `document.querySelector('a-scene').systems.tentativas.registros()` | 3 registros completos (tempo até a bola, chute, onde parou, duração) | ✅ (Claude, headless) |
| L-TENT-11 | T2 | Ir até `resultado` e voltar ao `vestiario` | Registro vazio | ✅ (Claude, headless) |
| L-TENT-12 | T3 | Fazer o tutorial no Quest, vendada | A pausa de 4 s parece certa? A pessoa percebe que começou outra tentativa? | ⏳ |

### 3.7 Fase 2: bola em movimento (era a fase 3 até 09/12)

A antiga fase 2 (bola sorteada que saía do pé) saiu do jogo em 09/12.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-FASE2-01 | T2 | `?debug=1&estado=fase2` | A bola anda devagar e rola (gira) pela área; painel `bola: esperando (andando)` | ⏳ (✅ como fase 3 em 30/11) |
| L-FASE2-02 | T2 | Esperar 1 minuto olhando a bola | A bola muda de rumo e nunca sai da área | ⏳ (coberto pelo T1) |
| L-FASE2-03 | T2 | Chegar na bola andando, apertar E e chutar | `ball-reached` e `kick-ready` com a bola em movimento; no `kick-ready` ela para; `kick` e ela rola | ⏳ (✅ como fase 3 em 30/11) |
| L-FASE2-04 | T2 | Preparar e se afastar da bola | `ball-left` e `kick-cancel` (`bola longe`); a bola continua parada | ⏳ |
| L-FASE2-07 | T2 | Preparar (E) e esperar sem chutar | A bola para; 3 s depois, `miss` com `reason: 'tempo'`, `kick-cancel` (`tempo esgotado`) e `ball-stopped` | ✅ (Claude, headless, 16/12) |
| L-FASE2-08 | T2 | Preparar, afastar e preparar de novo | O prazo não recomeça: continua contando do primeiro preparo | ⏳ |
| L-FASE2-09 | T2 | Com `?falas=0`, preparar (E) e esperar, vendada | Abaixo do centro, "Chute preparado" e os segundos ("3 s para chutar", vermelho no último), por cima da venda. Com as falas ligadas, o aviso não aparece: o técnico conta | ⏳ |
| L-FASE2-10 | T2 | Com `?falas=0`, preparar e se afastar da bola | Aparece "Volte à bola"; com as falas ligadas, o técnico diz "Volte para a bola!" | ⏳ |
| L-FASE2-11 | T2 | Preparar e chutar | O aviso some no chute | ⏳ |
| L-FASE2-12 | T2 | No tutorial e no pênalti, preparar o chute | Sem aviso na tela (o aviso é só da fase 2) | ⏳ |
| L-FASE2-05 | T2 | Fazer as 3 tentativas | Cada uma começa num ponto novo, andando; depois da 3ª, vai para `fase3` | ⏳ |
| L-FASE2-06 | T3 | No Quest, vendada | A velocidade dá para acompanhar? Anotar se precisa mudar `bola.velocidadePasseio` | ⏳ |

### 3.8 Fase 3: pênalti (09/12, roteiro novo em 16/12)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-FASE3-01 | T2 | `?debug=1&estado=fase3`, vendada | A pessoa está no centro, olhando a bola na marca; sem pulso de anéis (`CONFIG.cobranca.pulso.ativo: false`); painel `bola: preparando` | ⏳ |
| L-FASE3-02 | T2 | Esperar sem mexer | Nenhum cartão de texto; a fala do pênalti termina; trave esquerda; 1,5 s depois, trave direita; mais 1,5 s, o apito (painel `bola: esperando`). Sem chute, 4 s depois do apito: `miss` por tempo e `res_erro_tempo_f3` | ✅ (Claude, headless, 16/12) |
| L-FASE3-03 | T2 | Antes do apito, ir até a bola e apertar E e espaço | Não prepara nem chuta (bola `preparando`); depois do apito, prepara e chuta normalmente | ⏳ |
| L-FASE3-04 | T2 | Chegar na bola | Sem legenda embaixo, sem vibração, sem guizo, sem "Chute preparado"; o chamador não volta a bater; E e espaço chutam normalmente | ⏳ |
| L-FASE3-05 | T2 | Apertar R no meio do roteiro | O roteiro recomeça da trave esquerda, sem fala nova | ⏳ |
| L-FASE3-06 | T2 | Fazer as 3 tentativas | Cada uma repete o roteiro inteiro; o `ball-spawned` sai no apito; depois da 3ª, vai para `resultado` e a ficha soma fase 2 + fase 3 | ⏳ |
| L-FASE3-07 | T3 | No Quest, vendada | Sem guizo, sem luz e sem instruções, dá para achar a bola em 4 s? As batidas dão para achar o gol? | ⏳ |

### 3.8.1 Confirmação entre a fase 2 e a 3 (10/12)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-FIMF2-01 | T2 | `?debug=1&estado=fase2`, fazer as 3 tentativas | Depois da 3ª pausa: `state-change` para `fim-fase2`; tela "Fim da fase 2" com os gols da fase e só o botão **Continuar** | ⏳ |
| L-FIMF2-02 | T2 | Na tela, esperar | Nada acontece; o jogo fica parado até a confirmação | ⏳ |
| L-FIMF2-03 | T2 | Clicar em Continuar (ou Enter) | `continue` e `state-change` para `fase3`; a tela some e o pênalti começa | ⏳ |

### 3.9 Métricas e pontuação (qua 02/12)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-METRICA-01 | T2 | `?debug=1&estado=fase2`, chutar uma vez | `attempt-end` com `metrics` (tempo, erro de mira, distância, pontos); painel `placar: ... · N pts` | ✅ (Claude, headless) |
| L-METRICA-02 | T2 | Chutar reto no meio do gol | `aimErrorDeg` perto de 0 e `points` perto de 200 | ✅ (Claude, headless: 0,4° e 198 pts) |
| L-METRICA-03 | T2 | Fazer as 6 tentativas e chegar ao `resultado` | Console: `[ficha] N de 1200 pontos` e a tabela das tentativas; `systems.tentativas.ficha()` igual | ✅ (Claude, headless) |
| L-METRICA-04 | T2 | Andar em volta antes de ir à bola | `distanceWalkedM` maior (em metros reais) | ⏳ |
| L-METRICA-05 | T3 | Jogar as fases 2 e 3 no Quest | A pontuação parece justa? Anotar para ajustar `CONFIG.pontuacao` | ⏳ |

### 3.10 Replay (qui 03/12)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-REPLAY-01 | T2 | Jogar as fases 2 e 3 e chegar ao `resultado` | A câmera sobe para uma vista atrás da área; o avatar azul refaz a última jogada em loop, com a bola e a linha amarela do chute | ✅ (Claude, headless, com foto) |
| L-REPLAY-02 | T2 | Apertar → e ← | O texto troca para outra jogada ("Replay 1 de 6"...), dando a volta | ✅ (Claude, headless) |
| L-REPLAY-03 | T2 | `?debug=1&estado=resultado` sem ter jogado | Texto "Nenhuma jogada gravada", sem erro | ✅ (Claude, headless) |
| L-REPLAY-04 | T2 | No `resultado`, apertar N | Volta ao `vestiario` com a vista normal | ✅ (Claude, headless) |
| L-REPLAY-05 | T3 | No Quest, alavanca para os lados | Troca a jogada; a vista de cima não dá enjoo nem medo de altura | ⏳ |

### 3.11 Entrega da POC (sex 04/12)

Versão congelada: **`v1.0.0`**. O que falta para o [critério de pronto da POC](PRD.md#critério-de-pronto-da-poc):

| Item | Situação | Quem |
|---|---|---|
| Fluxo completo sem erro, duas pessoas seguidas | ✅ Vestiário → tutorial → fases 2 e 3 → replay → vestiário, duas vezes, sem erro no console (Claude, headless). Refeito em 03/12 com os modelos e os sons: 9 tentativas por pessoa, apito em todas, torcida em cada gol, nenhum erro ou aviso | Laura |
| Sons (guizo, estádio, torcida, trave) | ✅ Os 9 áudios tocam pelo componente `sons` (guizo parado e rolando, apito, chamador nas traves, chute, trave, mão na banda, torcida, chute no replay), conferido por eventos no headless (Claude). ⏳ Ouvir no Quest com fone (A-GUIZO-02 a 04) | Anna (feito pela Laura) |
| Passar do `fim-tutorial` para a `fase2` sem debug | ✅ Botão **Continuar** (ou Enter) na tela do fim do tutorial | Laura (na tela da Anna, combinado) |
| Ficha técnica na tela, no `resultado` | ⚠️ O texto do replay mostra o total de pontos; a tela completa da ficha (com `systems.tentativas.ficha()`) é da Anna | Anna |
| Voltar ao `vestiario` para a próxima pessoa sem debug | ✅ **Enter** ou **gatilho** no replay | Laura |
| Roda no Quest pelo link | ⏳ Depois do merge na `main` | Dupla |
| 3 pessoas de fora jogam até o fim sem instrução | ⏳ Depende dos itens acima | Dupla |

### 3.12 Túnel do Tempo v2 (10/12)

Para testar direto: `?debug=1&estado=tunel` (começa na ponte) ou `?debug=1&estado=tunel&trecho=N` (N de 0 a 7; 7 é a saída). No debug, **]** avança uma memória, **[** ou **←** volta e **\** repete a memória. Em qualquer modo: **Enter** ou **→** faz o que a pessoa faria (resolve o gesto pedido ou pula para a bola guia) e **S** pede silêncio.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| L-TUNEL-01 | T2 | No replay, apertar **Enter** | Entra no `tunel`: sem venda, campo escondido, escuro, frase da ponte na frente; o Enter seguinte, logo depois, é ignorado | ✅ na v1 (09/12) · ⏳ refazer na v2 |
| L-TUNEL-02 | T2 | Com a bola guia acesa, apontar para ela e apertar o gatilho (ou olhar 1,5 s, ou **Enter**) | A bola rola com o guizo e um rastro de pulsos, a tela pisca e a pessoa já está na próxima memória, sem andar | ✅ (Claude, headless, com Enter) · ⏳ olhar e gatilho |
| L-TUNEL-03 | T2 | Desviar o olhar da bola antes de 1,5 s | O anel esvazia aos poucos e nada acontece | ✅ (teste automático) · ⏳ na tela |
| L-TUNEL-04 | T2 | Abrir cada memória com `&trecho=0` a `&trecho=7` | Cada uma monta sem erro no console; no escuro, as paredes só aparecem quando um som passa | ✅ (Claude, headless) |
| L-TUNEL-05 | T2 | Pátio (0): pegar e sacudir a lata (grip no Quest, clique no computador) ou olhar para ela | A lata soa, solta um pulso e o roteiro segue | ✅ (Claude, headless, pelo olhar) · ⏳ sacudir no Quest |
| L-TUNEL-06 | T2 | Natal (1): olhar para o rádio | O rádio acende, a sintonia some e entra o apito do jogo | ⏳ |
| L-TUNEL-07 | T2 | Atenas (2): pedir silêncio (controle à boca, **S** ou ficar parado) | Nove "shh" em volta, a torcida se cala, o guizo aparece, a cobrança entra e a torcida explode | ✅ (Claude, headless, parado) · ⏳ gesto no Quest |
| L-TUNEL-08 | T2 | Ouros (3): esperar as medalhas e pegar uma (olhar 1,3 s ou gatilho) | Cada medalha acende com um golpe; a pega vem para perto, legível, sem tapar a tela | ✅ (Claude, headless) |
| L-TUNEL-09 | T2 | CPB (4): olhar para o telão | O telão acende com o nome e o cargo | ✅ (Claude, headless) |
| L-TUNEL-10 | T2 | Paris (5): esperar a cobrança | Chuva em volta da pessoa, silêncio na cobrança, o placar do bronze acende | ✅ (Claude, headless, imagem) · ⏳ som |
| L-TUNEL-11 | T2 | Obra (6): apontar para as paredes (controle, ou o olhar no computador) | A lanterna acende a obra aos poucos e o roteiro segue | ✅ (Claude, headless) |
| L-TUNEL-12 | T2 | Saída (7): esperar a ficha e a venda, olhar para a venda, ver o lance e apertar **Enter** no fim | Ficha abaixo do texto; a venda voa até o atleta 9; passe, chute, gol, clarão e textos; `tunnel-exit` e volta ao `vestiario` com a cena restaurada | ✅ (Claude, headless) |
| L-TUNEL-13 | T2 | Pôr uma mídia de teste em `midias` de uma memória (com `src`, `credito`, `licenca`, `tipo`, `em`) | A foto aparece na âncora com o crédito embaixo; a mesma entrada sem `licenca` é pulada com um aviso no console | ✅ (Claude, headless: as duas fotos dos ouros e de Paris acendem com a placa, com legenda e crédito) · a entrada sem licença só no teste automático |
| L-TUNEL-14 | T3 | No Quest, percorrer o túnel inteiro | Textos legíveis; nenhum enjoo na piscada; a bola guia fácil de achar; sem queda de quadros | ⏳ |
| L-TUNEL-15 | T3 | No Quest, com fone, ouvir o túnel | Cada som vem do lugar certo, com eco; a voz se ouve acima do resto; a voz do sistema funciona no navegador do Quest | ⏳ |
| L-TUNEL-16 | T3 | No Quest, fazer "shh" com o controle e sacudir a lata | O gesto é reconhecido na primeira ou na segunda tentativa, sem disparar sozinho | ⏳ |
| L-TUNEL-17 | T2 | Com fone, ouvir o prólogo e o pátio (`&trecho=0`) e depois o mesmo com `&voz=seca` | Tratada, a voz soa dentro do túnel (um pouco de eco, sem brilho de celular) e o ar do túnel continua por baixo; seca, ela soa como antes. A voz continua clara nas duas | ⏳ |
| L-TUNEL-18 | T2/T3 | Numa foto ou medalha, segurar o clique (computador) ou o gatilho/grip (Quest) e depois soltar | Ela para a 1,5 m, inteira na visão e fixa no ar; ao soltar, volta ao lugar e só é puxada de novo pelo olhar depois de a pessoa desviar | ✅ (Claude, headless: mouse real e gatilho simulado) · ⏳ no Quest |
---

## 4. Checagens da Anna (áudio, visual e UX)

> Seção para a Anna preencher conforme implementar. As linhas abaixo são **sugestões** a partir do plano diário. Ajuste, apague ou adicione o que fizer sentido.

### 4.1 Sons e licenças (seg 23/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-SOM-01 | Leitura | Conferir a lista de sons | Cada som tem fonte e licença anotadas | ⏳ |
| A-SOM-02 | T2 | `?debug=1&estado=tutorial`, clicar na tela | Console: "[sons] 9 de 9 sons carregados"; apito, depois batidas nas traves (esquerda, direita) a cada 5 s | ✅ (Claude, headless) |
| A-SOM-03 | T2 | Chutar, fazer gol, chegar na borda da área | Chute, guizo rolando, torcida no gol (que se apaga aos poucos e já está em silêncio quando a bola reaparece, também na `fase3`), mão na banda na borda | ⏳ |
| A-SOM-04 | T2 | Do vestiário para o campo | O estádio sai abafado e abre ao pôr a venda | ⏳ |

### 4.2 Vestiário e venda (seg 23/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-VENDA-01 | T2 | No `vestiario`, apertar o botão da venda | A tela escurece e `blindfold-on` aparece no console | ⏳ |
| A-VENDA-02 | T2 | Depois da venda | O jogo vai para `entrada-campo` | ⏳ |
| A-VENDA-03 | T3 | Colocar a venda no Quest com `visaoLivre: false` (ou `?visao=0`) | O escuro ocupa toda a visão; apertar **Y** tira a camada e mostra o painel de debug | ⏳ |
| A-VENDA-04 | T3 | No Quest, no `vestiario`, olhar para as mãos | Nenhum modelo do controle nas mãos, só os raios de apontar; pegar a venda e apontar continuam funcionando | ⏳ |
| A-VENDA-05 | T3 | No Quest, no `vestiario`, sem sair da marca, apontar o laser para a venda e apertar o gatilho, várias vezes (reabrindo o jogo e também voltando do túnel) | A venda é pega ao apertar, toda vez que o laser está nela, de qualquer distância até 5 m; o laser sai reto do controle | ✅ (Claude, headless, com óculos simulado) · ⏳ no Quest |

### 4.3 Entrada em campo e guizo (ter 24/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-CAMPO-01 | T2 | Depois da venda | Toca o som do estádio e `field-entered` leva ao `tutorial` | ⏳ |
| A-GUIZO-01 | T2 | No `tutorial`, com fone | O guizo toca em loop, vindo da bola | ✅ (Claude, headless) |
| A-GUIZO-02 | T3 | Girar a cabeça com a bola parada | O som muda de lado conforme a cabeça gira | ⏳ |
| A-GUIZO-03 | T3 | De olhos fechados, apontar para a bola | A pessoa acerta a direção só pelo som | ⏳ |
| A-GUIZO-04 | T3 | Comparar o volume do guizo com o ambiente | O guizo é ouvido com o estádio tocando | ⏳ |

### 4.4 Ondas da bola e liga/desliga da visão (qui 26/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-ONDA-01 | T2 | Abrir `?debug=1&estado=tutorial` e andar em volta da bola | Anéis fechados azuis deitados no chão, saindo de baixo da bola, crescendo, desacelerando e sumindo em loop (iguais ao pulso da fase 3), mais fracos a cada chute; a bola parada sem barulho | ⏳ |
| A-ONDA-02 | T2 | No `tutorial`, apertar **V** | A tela fica toda preta e só os anéis aparecem; o console mostra `[debug] visão vendada`. V de novo volta a visão | ⏳ |
| A-ONDA-03 | T2 | Chutar a bola no `tutorial` e esperar a bola voltar | Os anéis somem no instante do chute, não acompanham a bola até o gol e voltam quando ela é recolocada | ⏳ |
| A-ONDA-04 | T2 | Apertar **N** até `fase2`, `fase3` e `resultado` | Sem anéis em loop (na `fase3`, só o pulso do roteiro) | ⏳ |
| A-ONDA-05 | T2 | Pôr `CONFIG.ondas.fases.fase2` com `ativa: true` e `opacidade: 0.3` | Anéis fracos na `fase2` | ⏳ |
| A-ONDA-06 | T2 | Abrir `?debug=1&estado=tutorial&visao=0`; depois abrir sem `?debug=1`, passar do vestiário e apertar V | Já abre vendado, com o painel mostrando `visao: vendada`; sem debug, V também fica cego e volta a ver (sem log no console) | ⏳ |
| A-LEGENDA-01 | T2 | Abrir sem `?debug=1`, em janelas de tamanhos diferentes | No vestiário, a legenda (andar, olhar, pegar a venda) fica no canto inferior esquerdo, inteira na tela, e não muda ao chegar perto da venda nem ao clicar de longe | ⏳ |
| A-LEGENDA-02 | T2 | Na quadra, andar até a bola, preparar, chutar e recolocar | A legenda (com o botão de chutar) fica igual o tempo todo, de `entrada-campo` até `fase3`, e some no `resultado` | ⏳ |
| A-LEGENDA-03 | T3 | No Quest, olhar a legenda | Legível nos dois olhos, no canto inferior esquerdo, sem cobrir a bola nem o gol | ⏳ |
| A-ONDA-07 | T3 | No Quest, no `tutorial`, apertar **Y** | Os anéis no chão são legíveis no escuro e Y liga e desliga a visão | ⏳ |

### 4.5 Brilho nas traves (qui 26/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-BRILHO-01 | T2 | Abrir `?debug=1&estado=tutorial` e olhar para o gol | A cada 5 s, um cometa azul (mesma cor das ondas, cauda que se apaga) sobe a trave esquerda, atravessa o travessão e desce a trave direita, sem emenda nos cantos | ✅ (Claude, headless 08/12: descendo a trave direita, cauda no travessão) |
| A-BRILHO-02 | T2 | No `tutorial`, apertar **V** | O trecho aparece sobre o preto e mostra onde está o gol | ✅ (Claude, headless: no travessão) |
| A-BRILHO-03 | T2 | Apertar **N** até `fase2`, `fase3` e `resultado` | Sem brilho | ⏳ |
| A-BRILHO-04 | T3 | No Quest, da marca do pênalti, vendado | O brilho é visível e dá para apontar para o gol | ⏳ |

### 4.6 Contagem de tentativas, mensagens e tela final (sex 27/11)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-PLACAR-01 | T2 | Abrir `?debug=1&estado=tutorial` | "Tentativa 1 de 3" no alto da tela; passa para 2 e 3 a cada tentativa e some fora das fases jogáveis | ✅ (Claude, headless) |
| A-PLACAR-02 | T2 | Fazer um gol | "GOL!" em amarelo no centro da tela durante a pausa; some quando a bola volta | ✅ (Claude, headless) |
| A-PLACAR-03 | T2 | Errar (fora, trave, curta), em qualquer tentativa | "Não foi gol" no centro da tela durante a pausa | ✅ (Claude, headless) |
| A-PLACAR-04 | T2 | Vendado (V), passar pelas 3 tentativas | Ondas e brilho fortes na 1ª, mais fracos na 2ª, quase sumindo na 3ª; contador e mensagens continuam visíveis por cima do preto | ✅ (Claude, headless) |
| A-PLACAR-05 | T2 | Terminar a 3ª tentativa e esperar a pausa | A tela "Fim dos pênaltis" aparece na frente, com "Você fez N gols em 3 pênaltis" e o botão "Reiniciar pênaltis"; a legenda mostra só olhar e reiniciar | ✅ (Claude, headless) |
| A-PLACAR-06 | T2 | Na tela final, mirar no botão e clicar; repetir apertando Enter | O botão cresce com a mira em cima; clique ou Enter volta para "Tentativa 1 de 3", com placar zerado e ondas fortes | ✅ (Claude, headless) |
| A-PLACAR-07 | T2 | No vestiário, depois da mudança | A mira aparece e pegar a venda continua funcionando | ✅ (Claude, headless) |
| A-PLACAR-08 | T3 | No Quest, na tela final | O raio da mão aparece por cima da venda; raio no botão + gatilho reinicia; textos legíveis | ⏳ |

### 4.8 Falas do técnico e do narrador (ter 15/12 e qua 16/12)

Fazer no computador **e** no Quest. Com `?debug=1`, o console mostra `[falas] ▶ id` e `■ id (terminou|cortada)`, o painel mostra a fala atual e **P** repete a última fala.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-FALA-01 | T2/T3 | Abrir o jogo e dar o primeiro clique (Quest: Enter VR) | Segurança e controles só no Quest; boas-vindas nos dois. Cada uma toca uma vez, 1,5 s depois do desbloqueio do áudio | ✅ (Claude, headless) |
| A-FALA-02 | T2/T3 | Parar em frente a cada uma das 9 cabines de atleta, olhando para ela | A placa acende na hora; a voz começa em menos de 1 s, mesmo mexendo a cabeça; toca o atleta certo (o nome dito no começo bate com a placa). Passar andando, mesmo devagar, não dispara nada | ⏳ (Mizael e Jefinho ✅ headless; falta ouvir os 9) |
| A-FALA-03 | T2 | Sair da frente de uma cabine; parar em outra | A fala para com fade; a outra começa | ✅ (Claude, headless) |
| A-FALA-04 | T2 | Sair e voltar à cabine 9 (a sua) | O técnico explica a venda (no máximo a cada 20 s) | ✅ (Claude, headless) |
| A-FALA-05 | T2 | Esperar 60 s sem pegar a venda | Nenhum lembrete: `vest_05_lembrete_venda` saiu na v2 | ⏳ |
| A-FALA-06 | T2/T3 | Pegar a venda | A fala atual para; `vest_06`; no escuro, `vest_07`; o campo só aparece depois do fim da fala (+0,8 s) e de pelo menos 5 s de escuro | ✅ (Claude, headless) |
| A-FALA-07 | T2 | Treino: chegar na bola, preparar, chutar | O preparo só toca depois da introdução (ver A-FALA2); preparar toca a mira e o "chamador rápido"; o resultado bate com o motivo; com um chute só, o fim do treino vem em seguida | ✅ (Claude, headless) |
| A-FALA-08 | T2 | Ficar 20 s longe da bola | Dica falada (uma vez por tentativa); no treino, os 20 s só contam depois da introdução | ✅ (Claude, headless) |
| A-FALA-09 | T2 | Fim do treino; apertar Entendido no meio da fala | O placar falado bate com o da tela; Entendido corta a fala e a fase 2 começa | ✅ (Claude, headless) |
| A-FALA-10 | T2/T3 | Fase 2: preparar e esperar | "Três, dois, um" acompanha o prazo; estourar toca `res_erro_tempo_f2` | ✅ (Claude, headless) |
| A-FALA-11 | T2/T3 | Fase 3 | A fala de cada pênalti termina antes da primeira trave; durante a cobrança, só a contagem "Quatro… Um" e a segurança | ✅ (Claude, headless) |
| A-FALA-12 | T2 | Ficha e replay | O placar falado bate com a ficha; fechar a ficha toca o replay | ✅ (Claude, headless) |
| A-FALA-13 | T2/T3 | Enter / gatilho no replay; depois de novo no meio da despedida | Escurece, toca a despedida e entra no túnel; o segundo toque pula; nenhuma fala do jogo dentro do túnel | ✅ (Claude, headless) |
| A-FALA-14 | T2/T3 | Chegar na borda da área | Mão na banda e `seg_banda` (com intervalo de 30 s). As falas de venda fora e de volta saíram na v2: V e Y só funcionam com `?debug=1` | ⏳ (`seg_banda` ✅ headless) |
| A-FALA-15 | T2 | `?falas=0` | Nenhuma voz; todos os textos voltam (tela de fim de fase, ficha, painel do controle, aviso do chute, dica do replay) | ✅ (Claude, headless: tela de fim de fase) |
| A-FALA-16 | T2 | `/vertical_slices` até o fim da fase 2 | Para no fim da fase 2 sem tocar o fim da fase 2 | ⏳ |
| A-FALA-17 | T3 | No Quest, com os fones | A voz fica clara sobre o estádio, a torcida e os efeitos; as batidas do chamador continuam audíveis durante a introdução do treino e a contagem | ⏳ |

### 4.7 Como jogar: seta no chão e controle 3D (sex 11/12)

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-COMO-01 | T2 | Abrir `/?debug=1&estado=tutorial` (com `npx serve`, use a raiz `/`: `/index.html` redireciona e perde os parâmetros) e olhar para baixo | Seta azul no chão (linha com ponta aberta, traço suave como as ondas) saindo do pé até a bola, crescendo em loop; por cima da venda | ✅ (Claude, headless) |
| A-COMO-02 | T2 | Andar até a bola | A seta some; aparece o controle direito embaixo, com o grip amarelo apertando em loop e "Clique para preparar o chute" | ✅ (Claude, headless) |
| A-COMO-03 | T2 | Apertar E | O controle passa a apertar o gatilho amarelo, com "Clique para chutar" | ✅ (Claude, headless) |
| A-COMO-04 | T2 | Afastar da bola sem chutar; depois chutar | Afastando, volta a seta; chutando, some tudo e não volta nos chutes 2 e 3 | ⏳ |
| A-COMO-05 | T2 | Abrir `estado=fase2` e `estado=fase3` | Sem seta e sem controle | ⏳ |
| A-COMO-06 | T3 | No Quest, vendado, no treino | Seta e controle por cima da venda; o controle inteiro (sem peças atravessando) e o texto só com a linha do botão | ⏳ |

### 4.9 Menos ajudas na tela (qua 16/12)

A seta no chão (A-COMO-01 e A-COMO-04) e os textos do controle (A-COMO-02 e A-COMO-03) saíram; o controle 3D agora só aparece no Quest. O desenho da área de 3 × 3 m no vestiário foi retirado em 18/12, e com ele o A-MENOS-09.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-MENOS-01 | T2 | Abrir `/?debug=1&estado=tutorial` e andar até a bola | Sem seta no chão; perto da bola, sem controle 3D e sem texto na tela | ⏳ |
| A-MENOS-02 | T3 | No Quest, no treino, chegar perto da bola e apertar o grip | O controle 3D aparece embaixo, com o grip e depois o gatilho em amarelo, sem texto | ⏳ |
| A-MENOS-03 | T2 | Jogar as três fases | Treino com 1 chute, fase 2 com 2 e fase 3 com 3; na fase 2, a segunda bola é anunciada como a última | ⏳ |
| A-MENOS-04 | T2 | Durante as fases, olhar a tela | Só "1/1", "1/2", "2/2", "1/3"… em branco, sem fundo, no canto superior esquerdo; sem "GOL!", "Não foi gol", "Chute preparado" ou "Vendado" | ⏳ |
| A-MENOS-05 | T2 | Sem `?debug=1`, entrar em campo e apertar V; depois repetir com `?debug=1` | Sem debug, nada muda; com debug, V tira e põe a venda | ⏳ |
| A-MENOS-06 | T3 | No Quest, sem debug, apertar Y numa fase | Nada muda | ⏳ |
| A-MENOS-07 | T2 | No vestiário, olhar para o chão e andar até a borda da área | Nenhum desenho da área no chão; ao passar da borda, nenhuma mão na banda | ⏳ |
| A-MENOS-08 | T2 | Em campo, chegar na borda da área | A mão na banda continua tocando | ⏳ |
| A-MENOS-10 | T2/T3 | No vestiário, olhar para a frente, para trás e para os lados; depois andar até a cabine 9 | A área fica no meio do corredor, com uns 20 cm de folga das cabines dos dois lados; dá para pegar a venda sem sair da área | ⏳ (fotos headless ✅) |

### 4.10 Falas v2: treino que ensina e contagem no pênalti (qua 16/12)

Voz nova do técnico (Thalita, 69 arquivos). O treino tem um chute só e ensina os sons e as regras antes dele; o chute fica travado até o fim de `f1_07_ajudas` (sem `?debug=1`). As checagens headless rodaram num Chrome sem tela, com as falas em velocidade 4× e a câmera levada até a bola por código.

| Código | Tipo | Como fazer | Resultado esperado | Status |
|---|---|---|---|---|
| A-FALA2-01 | T2 | Sem `?debug=1`, pôr a venda e ouvir o treino parado | `f1_01_campo` → apito → 300 ms → `f1_02_apito` → `f1_03_guizo` → `f1_04_chamador` → `f1_05_banda` → mão na banda direita → 1,2 s → `f1_06_torcida` → `f1_07_ajudas` → `f1_08_andar` → `f1_09_bussola` (só no computador) | ✅ (Claude, headless) |
| A-FALA2-02 | T2 | Chegar na bola durante a introdução e apertar E | A introdução não é cortada; o chute não prepara; `f1_08_andar` e `f1_09_bussola` não tocam; ao fim de `f1_07_ajudas`, toca `f1_10_preparar` e o chute é liberado | ✅ (Claude, headless) |
| A-FALA2-03 | T2 | Preparar e chutar | `f1_11_mirar_chutar` e `f1_12_chamador_rapido`; chutando no meio da mira, ela é cortada e o chamador rápido nem começa; resultado (`res_gol_primeiro` no primeiro gol); com um chute, o fim do treino | ✅ (Claude, headless) |
| A-FALA2-04 | T2 | Tela de fim do treino | Placar falado → `fim1_regras` (o "voy") → `fim1_fase2` → `fim_continuar`; a tela mostra só o título e o placar | ✅ (Claude, headless) |
| A-FALA2-05 | T2 | Fase 2: preparar e esperar o prazo | "Três, dois, um" a cada 1 s; `res_erro_tempo_f2`; a segunda bola vem com `f2_03_ultima_bola` | ✅ (Claude, headless) |
| A-FALA2-06 | T2 | Tela de fim da fase 2 | Placar de 0 a 2 → `fim2_regras` → `fim2_fase3` → `fim_continuar` | ⏳ |
| A-FALA2-07 | T2 | Fase 3 sem chutar | Trave esquerda → trave direita → apito → "Quatro… Um" → `res_erro_tempo_f3` → `f3_02_segundo_penalti`; nenhuma outra voz durante a cobrança | ✅ (Claude, headless) |
| A-FALA2-08 | T2 | Ficha | Placar de 0 a 5 "em cinco chutes"; o texto diz que valeram os 5 chutes das fases 2 e 3 | ⏳ (✅ T1) |
| A-FALA2-09 | T2/T3 | Sem `?debug=1`, apertar V, R (computador) ou Y, A (Quest) | Nada muda: a venda fica e a bola não volta | ⏳ |
| A-FALA2-10 | T3 | No Quest, no treino | O apito de demonstração não cobre o começo de "Ouviu o apito?"; a mão na banda soa à direita | ⏳ |
| A-FALA2-11 | T3 | No Quest, na fase 3 | O apito não cobre o "Quatro!". Se cobrir, subir `CONFIG.falas.contagemAtrasoNoApitoMs` até 300 | ⏳ |

---

## 5. Roteiro completo no Quest

Feito pela dupla depois de cada merge na `main` que mude o jogo. Atualize os passos quando entrarem novas fases.

1. Preparar o espaço (seção 1, T3, item 2).
2. Em pé sobre a marca, olhando para a frente, abrir o link com `?debug=1` e clicar em **Enter VR**.
3. Conferir o chão na altura certa e o gol à frente (L-CENA-03, L-CENA-04).
4. Apertar **B** até `tutorial`. A bola aparece 1 m à frente, em passos de verdade (L-BOLA-01).
5. Andar até a bola. O painel mostra `perto` (L-BOLA-06).
6. Recuar. O painel mostra `longe`.
7. Andar até a borda da área. O painel mostra `area: fora` (L-AREA-04).
8. Voltar até a bola. Apertar o **gatilho** sem preparar: nada acontece (L-CHUTE-14).
9. Apertar o **grip**: vibra fraco (L-CHUTE-13). Apontar o controle para o gol: a linha azul acompanha (L-CHUTE-06).
10. Apertar o **gatilho**: o controle vibra e a bola rola até o gol (L-CHUTE-08, L-GOL-01).
11. Apertar **A** para recolocar a bola. Preparar e chutar com a outra mão, mirando na trave (L-CHUTE-07, L-GOL-06).
12. Apertar **A**, preparar, apontar o controle para o chão e chutar olhando para o gol (L-CHUTE-09).
13. Apertar **B** até `resultado` e de novo: volta ao `vestiario` (L-ESTADO-06).
14. Recarregar **sem** `?debug=1`. Colocar a venda, entrar em campo e fazer as 3 tentativas do tutorial (se possível: um gol, uma trave e um fora). Depois de cada uma, a bola volta sozinha depois da pausa e a dica volta para "andar". Depois da 3ª, o jogo chega ao `fim-tutorial` (L-TENT-12).

15. Abrir com `?debug=1&estado=fase2`. Perseguir a bola andando e chutar 3 vezes. Na tela "Fim da fase 2", apertar Continuar (L-FASE2-06, L-FIMF2-01).
16. Na `fase3`, fazer as 3 cobranças de pênalti: ir direto até a bola depois do apito, usando as batidas das traves para mirar (L-FASE3-07).

17. Depois da `fase3`, no `resultado`: conferir o replay e trocar de jogada com a alavanca (L-REPLAY-05).

**Anotar sempre:** altura do chão, sensação de escala, se o raio da bola parece certo, se a direção do chute bate com o controle, se a velocidade da bola parece natural, legibilidade do painel e qualquer enjoo. Registrar na seção 8.

---

## 6. Testes com pessoas de fora

Previstos para a semana 2 (03/12): 3 a 5 pessoas que não conhecem o projeto, jogando até o fim **sem instrução** (critério de pronto da POC no [PRD](PRD.md)).

**Vertical slice (11/12):** abrir `/vertical_slices` (no computador, `http://localhost:3000/vertical_slices`; no Quest, o mesmo caminho no link publicado). O jogo vai do vestiário ao fim da fase 2 e para num cartão com o placar da fase 2 e a duração da fatia. Gatilho ou Enter recomeçam para a próxima pessoa.

Para cada pessoa, anotar: chegou até o fim? onde travou? quanto tempo levou? sentiu enjoo ou insegurança? o que disse ao sair (respeito × pena)? Os registros entram na seção 8.

---

## 7. Lacunas conhecidas

O que ainda **não** é testado, e por quê:

| Lacuna | Por quê | Plano |
|---|---|---|
| Posição da cabeça no VR (rastreamento real) | Só o Quest fornece | Checagens T3 (L-AREA-05, L-BOLA-06) |
| Botões A e B e o gatilho dos controles | Só o Quest fornece | L-ESTADO-06, L-CHUTE-06 e 07 |
| Direção do chute pelo controle (frente do controle no mundo) | No computador o chute usa a câmera; só o Quest tem controle rastreado | L-CHUTE-06 e 09 |
| Vibração | Só o Quest fornece | L-CHUTE-08 |
| Componentes A-Frame (`ball`, `kicker`) não têm teste automático | Precisam do navegador; a lógica deles está em `src/logic/` e é testada | Checagens T2 desta lista |
| Os T2 marcados "Claude, headless" | Foram feitos pelo Claude num Chrome sem tela, movendo a câmera por código, e não por uma pessoa com WASD | Repetir à mão antes de dar a funcionalidade como pronta |

---

## 8. Histórico de execuções

Uma linha por sessão de teste, a mais recente no topo.

| Data | Quem | Tipo | Versão / commit | Resultado | Observações |
|---|---|---|---|---|---|
| 16/12 | Claude | T2 (Chrome headless) | falas v2 | ✅ A-FALA2-01 a 05 e 07, A-FALA-07 e 08 | Treino **sem debug** (parado e indo à bola), fase 2 e fase 3 pela URL; ordem das falas, sons de demonstração e trava do chute conferidos pelo registro de `fala-inicio` / `fala-fim`; sem erro no console. Corrigido no locutor: um evento que vence duas falas tirava a primeira e deixava a segunda começar por um instante ("Cha—" depois do chute); agora tira da fila todas as que vencem com ele antes de cortar a atual. Com um servidor sem `Range`, algumas falas pré-carregadas falharam uma vez; com `Range`, como em qualquer servidor real, nenhuma |
| 16/12 | Claude | T1 | falas v2 | ✅ 449/449 | Novos: contagem de 3 e 4 s, fala só na cobrança, mão na banda de demonstração, pastas `campo/` e `tunel/`, placares 1/2/5, preparo segurado no como jogar |
| 10/12 | Claude | T2 (Chrome headless) | Túnel do Tempo v2 | ✅ L-TUNEL-02, 04, 05, 07 a 13 | As 8 memórias com `&trecho=0` a `7`, sem erro no console; lata resolvida pelo olhar, silêncio de Atenas por ficar parado, telão pelo olhar, lanterna na obra; saída inteira até `tunnel-exit` e de volta ao vestiário. Corrigidos: medalha pega pelo olhar tapava a tela, cobrador tapava o gol, ficha cobria o texto. Fotos reais nos ouros e em Paris (L-TUNEL-13). Som e voz não dão para ouvir no headless |
| 10/12 | Claude | T1 | Túnel do Tempo v2 | ✅ 313/313 | `tunel` reescrito para a v2; novo `sintese` |
| 09/12 | Claude | T2 (Chrome headless) | Túnel do Tempo | ✅ L-TUNEL-01 a 07 | Resultado → ficha → replay → túnel → todos os trechos → saída → vestiário; capturas de cada trecho conferidas; sem erro no console (só avisos do driver de GL) |
| 09/12 | Claude | T1 | Túnel do Tempo | ✅ 290/290 | Novo: `tunel`; `state-machine`, `legenda` e `sons` com o estado `tunel` |
| 01/12 | Claude | T2 (Chrome headless) | `v1.0.0` + Continuar | ✅ Jogo inteiro **sem debug**: vestiário (clique na venda) → tutorial → Continuar (Enter) → fases 2 e 3 → replay (total 1123 de 1200) → Enter → vestiário | Foto da tela do fim do tutorial conferida; nenhum erro no console |
| 30/11 | Claude | T2 (Chrome headless) | `v1.0.0` | ✅ Fluxo completo duas vezes seguidas; L-FASE3-04, L-REPLAY-04 | `blindfold-on` emitido por código no vestiário e N no `fim-tutorial` (falta o `continue`); 9 chutes pelo caminho real por pessoa; nenhum erro no console |
| 30/11 | Claude | T2 (Chrome headless) | `v0.5.0` | ✅ L-METRICA-01 a 03, L-REPLAY-01 a 03 | 6 chutes pelo caminho real nas fases 2 e 3; ficha 1124 de 1200; foto do replay conferida |
| 30/11 | Claude | T1 | `v0.5.0` | ✅ 208/208 | Novos: `metricas`, `replay`, trajeto no registro |
| 30/11 | Claude | T2 (Chrome headless) | `v0.4.0` | ✅ L-FASE2-01 a 03, L-FASE3-01, 03 e 05 | 6 chutes pelo caminho real (câmera levada até a bola, E e espaço), inclusive com a bola andando; pausa reduzida para 1,2 s |
| 30/11 | Claude | T1 | `v0.4.0` | ✅ 187/187 | Novo: `fases` (sorteio da bola e passeio) |
| 27/11 | Claude | T2 (Chrome headless) | `v0.3.0` + placar | ✅ A-PLACAR-01 a 07 | `goal` / `miss` / `ball-stopped` emitidos por código; R para pular a pausa; clique no botão emitido por código |
| 27/11 | Claude | T1 | `v0.3.0` + placar | ✅ 177/177 | Novos: `placar`, força das ondas e do brilho por tentativa, `restart`, `semAFase`, legenda do `fim-tutorial` |
| 27/11 | Claude | T2 (Chrome headless) | `v0.3.0` | ✅ L-TENT-01 a 04, 06 a 11 | Chute pelo caminho real (andar até a bola, E e espaço) na 1ª tentativa; as outras com `kick` emitido por código. Pausa reduzida para 1,5 s |
| 27/11 | Claude | T1 | `v0.3.0` | ✅ 164/164 | Novos: `tentativas` e `phase-end` / `avancarTentativa` na máquina de estados |
| 24/11 | Claude | T1 | campo integrado | ✅ 90/90 | Trave de 8 cm em `CONFIG.gol`, rebote nas bandas, sem `field-placeholder` e código sem comentários |
| 24/11 | Claude | T1 | pós-conflito da `main` | ✅ 85/85 | Medidas oficiais da IBSA alinhadas no conflito da configuração |
| 24/11 | Claude | T2 (Chrome headless) | `v0.2.0` | ✅ L-CHUTE-01 a 05, L-FISICA-01 a 04, L-GOL-01 a 05 | Mira do chute girando a câmera por código; trave a 23° e fora a 40° |
| 24/11 | Claude | T1 | `v0.2.0` | ✅ 46/46 | Novos: `kick`, `physics`, `goal` e `detail` do `state-change` |
| 24/11 | Claude | T2 (Chrome headless) | `v0.1.0` | ✅ L-CENA-01, L-ESTADO-01 a 05, L-AREA-01 a 03, L-BOLA-01 a 05 | Câmera movida por código para simular o andar |
| 24/11 | Claude | T1 | `v0.1.0` | ✅ 22/22 | — |

---

## 9. Como adicionar uma checagem

1. Escolha a seção da dona da funcionalidade (3 para a Laura, 4 para a Anna) e a subseção do dia.
2. Crie um código: `L-` ou `A-`, o nome curto da funcionalidade e um número (`L-CHUTE-01`).
3. Preencha: tipo (T1, T2, T3 ou Leitura), como fazer, resultado esperado e status ⏳.
4. Se a funcionalidade tiver lógica pura, adicione os testes em `tests/` e uma linha na tabela da seção 2.
5. Se ela mudar o fluxo do jogo no óculos, atualize o roteiro da seção 5.
6. Depois de testar, atualize o status e registre na seção 8.
