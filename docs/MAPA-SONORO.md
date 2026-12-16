# Mapa sonoro e inventário de sons

Atividade da aula 3 de design (Som, presença e construção multissensorial): cada fonte sonora sobre a planta, a direção de onde o som chega e onde o corpo se vira. Depois, uma linha por som, com camada, regime, gatilho, formato e justificativa.

Os arquivos ficam em `src/assets/audios/`, uma pasta por tipo: `campo/` (efeitos do jogo), `tecnico/` e `narrador/` (falas) e `tunel/` (gravações do Túnel do Tempo). Os sons estão no componente [`sons`](../src/components/sons.js) (entidade `#sons`), com volumes e trechos em `CONFIG.sons` ([`src/config.js`](../src/config.js)). Os efeitos (apito, trave, guizos, chute, mão na banda) tocam `volumeEfeitos` (1,6×) mais alto que o volume de cada arquivo. A ambiência do estádio e a torcida comemorando o gol ficam de fora (`foraDosEfeitos`).

## Mapa sonoro

![Mapa sonoro do Peneira, vista de cima](mapa-sonoro.svg)

Do ponto de partida (a marca do pênalti, no centro da área), a pessoa vendada ouve:

- **na frente e perto:** o guizo da bola (4). É para ele que o corpo se vira primeiro e anda.
- **na frente e longe:** o chamador batendo na trave esquerda e depois na direita (3). Com a bola no pé, o corpo se vira para o meio das duas batidas para mirar.
- **atrás, à direita:** o apito do árbitro (2), que abre cada tentativa. É o primeiro som que obriga a virar a cabeça.
- **do lado, na borda:** a mão batendo na banda (8) quando a pessoa chega perto do limite da área real. O corpo se vira para longe dele.
- **em volta:** a ambiência do estádio (1), só no vestiário, e, só no gol, a torcida (9).

## Inventário: uma linha por som

| # | Asset | Camada | Regime | Gatilho | Formato e dispositivo | Justificativa |
|---|---|---|---|---|---|---|
| 1 | Ambiência do estádio (`ambiente_arena.mp3`) | FX (ambiência) | Diegético | Só no `vestiario`. Antes da venda, abafada (filtro passa-baixa de 500 Hz). No `blindfold-dark` (tela preta), perde o filtro e sobe ao volume cheio (`sons.ambiente.rumoAoCampo`) em 1,2 s, e toca assim enquanto o técnico fala da entrada em campo (pelo menos os 5 s de `venda.pausaNoEscuro`). Enquanto qualquer voz fala, abaixa 8 dB (`CONFIG.falas.abaixarFundoDb`). Some em 1,2 s ao chegar no `tutorial` e não volta nas fases | Estéreo, sem posição, em loop, nos fones do Quest | **Ambiental e narrativa.** No vestiário, o estádio está "do outro lado da parede". Vendada, a pessoa sai para a arena e ouve o estádio aberto a caminho do campo. No campo ele se cala, porque no futebol de cegos a torcida fica em silêncio para o guizo ser ouvido |
| 2 | Apito (`apitos.mp3`, trecho de 0,55 a 1,9 s) | FX | Diegético | `ball-spawned` numa fase jogável (início de cada tentativa). No treino, toca mais uma vez como exemplo, 300 ms antes de o técnico perguntar "Ouviu o apito?" (`f1_02_apito`, `CONFIG.falas.demonstracao.apitoAntesMs`). No pênalti, sai no fim do roteiro, depois das duas traves, e abre os 4 s para chutar | Binaural (HRTF), vindo do árbitro, atrás e à direita | **Narrativa.** Marca o começo de cada tentativa e é o primeiro som que vem de trás: ensina que o som tem lugar e que virar a cabeça muda o que se ouve |
| 3 | Chamador batendo nas traves (`batida_trave.mp3`, primeiros 0,6 s) | FX | Diegético | A cada 5 s durante a jogada: trave esquerda, depois direita (0,45 s depois). Na fase 3 (pênalti), só uma vez antes do apito: trave esquerda, 1,5 s depois a direita e, mais 1,5 s, o apito | Binaural, no meio de cada trave | **Narrativa.** No esporte, o chamador fica atrás do gol orientando o ataque. As duas batidas dizem onde está o gol e quanto ele mede. No tutorial, o brilho azul das traves acompanha as batidas |
| 4 | Guizo da bola parada (`guizo_parado.mp3`, laço de 0 a 1 s) | FX | Diegético | **Desligado no jogo (09/12)**: a bola parada não soa em nenhuma fase (`CONFIG.sons.guizoParadoModos` vazio). Só toca na apresentação dos sons, na entrada em campo | Binaural, preso à bola, em loop | No treino, quem guia até a bola são os anéis azuis no chão; no pênalti, o pulso e a memória dos passos. Para religar num modo, ponha o modo (`fixa`, `penalti`) na lista |
| 5 | Guizo da bola rolando (`bola_guizo_rolando.wav`) | FX | Diegético | `kick` até o `ball-stopped`, e a bola andando sozinha na fase 2 | Binaural, preso à bola, em loop; volume segue a velocidade | **Narrativa.** Mostra para onde a bola foi depois do chute e, na fase 2, onde ela está andando |
| 6 | Chute (`chute_guizo.mp3`) | FX | Diegético | `kick` | Binaural, no ponto do chute | **Narrativa.** Confirma o chute junto com a vibração do controle |
| 7 | Bola na trave (`batida_trave.mp3`) | FX | Diegético | `post-hit` | Binaural, no ponto onde bateu | **Narrativa.** Diz que foi na trave e de que lado. É o mesmo som do chamador: a pessoa já conhece o lugar dele |
| 8 | Mão na banda (`mao_lateral.mp3`) | FX | Diegético | `area-exit` (cabeça a menos de 30 cm da borda da área real), menos no vestiário, onde a área aparece desenhada no chão. No treino, toca uma vez como exemplo, na banda direita, logo depois de o técnico explicar as bandas (`f1_05_banda`); a próxima fala espera `CONFIG.falas.demonstracao.maoNaBandaDepoisMs` | Binaural, no ponto da borda mais perto | **Segurança, sem quebrar a moldura.** Em vez de um bipe do sistema, a pessoa ouve uma mão na banda lateral, que no esporte é o limite da quadra |
| 9 | Torcida (`torcida_vibrando.mp3`) | FX | Diegético | `goal` | Estéreo, envolvente | **Narrativa.** A torcida só pode fazer barulho no gol: é a regra que o tutorial ensina. Ela se apaga no último segundo (`fadeMs`) da pausa entre tentativas e termina quando a bola reaparece |
| 10 | Chute no replay (`chute_padrao.mp3`) | FX | Não diegético | No `resultado`, quando o replay mostra o chute | Estéreo, sem posição | **A moldura volta.** O replay é visto de fora, em terceira pessoa: o som é uma recontagem, não vem mais de um lugar do campo |
| 11 | Voz do técnico (`src/assets/audios/tecnico/`, 69 falas, voz Thalita) | VO | Não diegético | Roteador `falas-do-jogo`: vestiário, cada fase, resultado de cada chute, telas de fim de fase (placar, regra nova e próxima fase), ficha, replay e despedida antes do túnel. No treino, apresenta os sons e as regras antes de liberar o chute. Durante a cobrança do pênalti, só a contagem e `seg_banda` | Estéreo, sem posição, nos fones; o estádio e a torcida abaixam 8 dB enquanto ele fala | **Narrativa.** É ele quem conduz a peneira, como num treino de verdade (ver o README). Substitui as instruções escritas, que deixariam a pessoa olhar para a tela no escuro |
| 12 | Narrador dos atletas (`src/assets/audios/narrador/`, 9 falas) | VO | Não diegético | No `vestiario`, quando a pessoa para em frente à cabine de um atleta e olha para ela; sair corta a fala | Estéreo, sem posição, nos fones | **Narrativa.** Conta quem são os atletas antes de a pessoa vestir a venda: o vestiário é deles |
| 13 | Contagem do prazo (`cont_4` a `cont_1`) | VO | Não diegético | Uma palavra por segundo do prazo. Fase 2: "Três! Dois! Um!", a partir do preparo do chute. Fase 3: "Quatro! Três! Dois! Um!", a partir do apito (é a única voz da cobrança) | Estéreo, nos fones | **Ritmo.** O técnico gritando o tempo, como num treino; corta qualquer outra instrução |
| S | Silêncio | (ausência) | Diegético | Da `entrada-campo` ao `resultado`: sem ambiência | Nos fones | **Narrativa e ambiental.** O silêncio da torcida é o que deixa ouvir o guizo. No erro não há som nenhum: a falta de festa já é a resposta |

### O que ainda não tem som (próximos passos)

| Asset | Camada | Regime | Gatilho | Formato e dispositivo | Justificativa |
|---|---|---|---|---|---|
| Voz do chamador ("aqui!", "chuta!") | VO | Diegético | Jogada, junto com as batidas | Binaural, atrás do gol | É assim que o chamador orienta de verdade; hoje só as batidas fazem esse papel |
| "Voy" do jogador | VO | Diegético | Etapa "silêncio e voy" da proposta | Microfone do Quest | Regra real: quem vai na bola avisa. Também resolve o desafio de interação sem as mãos |
| Respiração e batimento ao pôr a venda | FX | Metadiegético | Venda colocada, até o apito | Estéreo, "dentro da cabeça" | Marca a passagem da visão para o escuro pelo corpo da pessoa, não pelo estádio |
| Trilha | Trilha | Não diegético | Só na ficha técnica | Estéreo | De propósito, não há música durante o jogo: ela taparia o guizo |

### Túnel do Tempo

No túnel, o som é o que desenha o espaço: tudo começa no escuro, e cada som solta uma onda de luz que mostra por um instante as paredes e os objetos por onde passa. O túnel tem um mixer próprio ([src/audio/mesa-tunel.js](../src/audio/mesa-tunel.js)), separado do `#sons` do jogo:

- **Grupos:** ambiente, memória, objetos, voz e final, cada um com volume próprio (`CONFIG.tunel.som.grupos`).
- **Eco:** um eco de sala feito no código, com mais envio para os objetos e a memória e nenhum para a voz.
- **Época:** um filtro só no grupo da memória, para soar como lembrança (`memoria`), rádio (`radio`) ou TV (`tv`). Ao seguir a bola, o som "recua" (passa-baixa de 380 Hz) e a memória seguinte abre.
- **Voz por cima:** enquanto a narração fala, o resto abaixa 9 dB.
- **Limite:** 16 vozes ao mesmo tempo.
- **Sons feitos no código:** quando um som do túnel ainda não tem arquivo, o mixer usa a versão feita em [src/logic/sintese.js](../src/logic/sintese.js). Um arquivo em `CONFIG.sons.arquivos` com o mesmo nome toma o lugar dela, sem mudar o roteiro.

| Camada | Som | Onde toca | Situação |
|---|---|---|---|
| Ambiente | Ar do túnel (`arDoTunel`) e respiração (`respiracao`) | O túnel inteiro, baixo; a respiração na chegada | ✅ feito no código |
| Ambiente | Estádio ao longe (`ambiente`, pelo `#sons`) | Começa abafado e abre memória a memória até a saída | ✅ arquivo |
| Memória | Pássaros (`passaros`) | Pátio dos anos 50, vindo do muro | ✅ feito no código · gravação seria melhor |
| Memória | Chiado e sintonia de rádio (`chiado`, `sintonia`) | Natal 1978, no rádio, antes do apito | ✅ feito no código |
| Memória | Torcida (`torcida`, `ambiente`) | Atenas, ouros e Paris, de lados diferentes | ✅ arquivo |
| Memória | Nove "shh" (`shh1` a `shh9`) | Atenas: a torcida pedindo silêncio em volta da pessoa | ✅ feito no código · **gravar vozes reais** |
| Memória | Chuva (`chuva`) | Paris 2024, em volta da pessoa | ✅ feito no código |
| Memória | Microfone e projetor (`microfone`, `projetor`) | CPB 2017, no palco e no telão | ✅ feito no código |
| Memória | Martelo (`martelo`) | A obra das cegas | ✅ feito no código |
| Objetos | Lata (`lata`), papel (`papel`), golpe das medalhas (`golpe`) | Quando a pessoa sacode, pega ou uma medalha acende | ✅ feito no código · lata gravada seria melhor |
| Objetos | Guizo, chute, trave, apito | Bola guia, Atenas, Paris, saída | ✅ arquivo |
| Objetos | Sopro (`sopro`) | A passagem para a próxima memória | ✅ feito no código |
| Voz | Narração (`narracao1` a `narracao8`) | Uma por memória, lendo o texto da legenda | ✅ `narracao4` a `narracao8` gravadas (Thalita, `tunel/`). ⏳ **gravar** `narracao1` a `narracao3`: até lá, essas três memórias usam a voz do sistema em pt-BR (`CONFIG.tunel.narracao.sintetica`, que só pode ser desligado com as 8 gravadas) |
| Voz | "Voy" (`voy1`, `voy2`) | Saída: dois atletas avisando que vão na bola | ✅ gravado, com duas vozes diferentes (Donato e Fabio, `tunel/`) |
| Voz | Ponte, aviso, dicas de cada gesto e frases da saída (`tunel_*`, 17 arquivos) | Junto do texto escrito correspondente | ✅ gravadas (`tunel/`). ⏳ **ligar no código do túnel** (combinar com a Laura; ver `ROTEIRO-FALAS-TUNEL.md`, "Para a equipe") |

Para ligar uma gravação, ponha o arquivo em `src/assets/audios/tunel/` e registre em `CONFIG.sons.arquivos` com a mesma chave da tabela e `arquivo: 'tunel/<nome>.mp3'`. Depois, rode `tools/processar-falas.sh` nele (corta o silêncio e iguala o volume).

## Origem e licença dos sons

Os efeitos foram feitos com auxílio do MCP do Claude Code. As vozes, com o Azure AI Speech.

| Arquivo | Origem | Licença |
|---|---|---|
| `campo/batida_trave.mp3` | ElevenLabs (o arquivo traz uma credencial de conteúdo C2PA) | A confirmar (Anna) |
| Os outros 9 arquivos de `src/assets/audios/campo/` | MCP do Claude Code | A confirmar (Anna) |
| Sons do túnel feitos no código (`src/logic/sintese.js`) | Código do projeto | Do projeto |
| Falas do técnico, do narrador e do túnel (`tecnico/`, `narrador/`, `tunel/`) | Azure AI Speech (Criação de Conteúdo de Áudio); texto e SSML em `docs/falas-azure/` | A confirmar (Anna) |

> O [PRD](PRD.md#requisitos-não-funcionais) exige a licença de cada som. Esta coluna precisa ser completada antes da apresentação final.
