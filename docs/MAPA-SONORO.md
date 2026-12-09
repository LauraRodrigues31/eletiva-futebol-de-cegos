# Mapa sonoro e inventário de sons

Atividade da aula 3 de design (Som, presença e construção multissensorial): cada fonte sonora sobre a planta, a direção de onde o som chega e onde o corpo se vira. Depois, uma linha por som, com camada, regime, gatilho, formato e justificativa.

Os sons estão no componente [`sons`](../src/components/sons.js) (entidade `#sons`), com volumes e trechos em `CONFIG.sons` ([`src/config.js`](../src/config.js)).

## Mapa sonoro

![Mapa sonoro do Peneira, vista de cima](mapa-sonoro.svg)

Do ponto de partida (a marca do pênalti, no centro da área), a pessoa vendada ouve:

- **na frente e perto:** o guizo da bola (4). É para ele que o corpo se vira primeiro e anda.
- **na frente e longe:** o chamador batendo na trave esquerda e depois na direita (3). Com a bola no pé, o corpo se vira para o meio das duas batidas para mirar.
- **atrás, à direita:** o apito do árbitro (2), que abre cada tentativa. É o primeiro som que obriga a virar a cabeça.
- **do lado, na borda:** a mão batendo na banda (8) quando a pessoa chega perto do limite da área real. O corpo se vira para longe dele.
- **em volta:** a ambiência do estádio (1) e, só no gol, a torcida (9).

## Inventário: uma linha por som

| # | Asset | Camada | Regime | Gatilho | Formato e dispositivo | Justificativa |
|---|---|---|---|---|---|---|
| 1 | Ambiência do estádio (`ambiente_arena.mp3`) | FX (ambiência) | Diegético | Começa no vestiário, abafada (filtro passa-baixa de 500 Hz). Abre em `entrada-campo`. Quase some no `ball-spawned` e volta no `attempt-end` | Estéreo, sem posição, em loop, nos fones do Quest | **Ambiental e narrativa.** No vestiário, o estádio está "do outro lado da parede"; ao pôr a venda, a parede abre. Na jogada ele baixa porque, no futebol de cegos, a torcida fica em silêncio |
| 2 | Apito (`apitos.mp3`, trecho de 0,55 a 1,9 s) | FX | Diegético | `ball-spawned` numa fase jogável (início de cada tentativa) | Binaural (HRTF), vindo do árbitro, atrás e à direita | **Narrativa.** Marca o começo de cada tentativa e é o primeiro som que vem de trás: ensina que o som tem lugar e que virar a cabeça muda o que se ouve |
| 3 | Chamador batendo nas traves (`batida_trave.mp3`, primeiros 0,6 s) | FX | Diegético | A cada 5 s durante a jogada: trave esquerda, depois direita (0,45 s depois) | Binaural, no meio de cada trave | **Narrativa.** No esporte, o chamador fica atrás do gol orientando o ataque. As duas batidas dizem onde está o gol e quanto ele mede. No tutorial, o brilho azul das traves acompanha as batidas |
| 4 | Guizo da bola parada (`guizo_parado.mp3`, laço de 0 a 1 s) | FX | Diegético | Bola esperando o chute (tutorial e fase 2) | Binaural, preso à bola, em loop | **Narrativa.** É o principal guia. Sem ele, as fases 2 e 3 não se jogam vendado |
| 5 | Guizo da bola rolando (`bola_guizo_rolando.wav`) | FX | Diegético | `kick` até o `ball-stopped`, e a bola andando sozinha na fase 3 | Binaural, preso à bola, em loop; volume segue a velocidade | **Narrativa.** Mostra para onde a bola foi depois do chute e, na fase 3, onde ela está andando |
| 6 | Chute (`chute_guizo.mp3`) | FX | Diegético | `kick` | Binaural, no ponto do chute | **Narrativa.** Confirma o chute junto com a vibração do controle |
| 7 | Bola na trave (`batida_trave.mp3`) | FX | Diegético | `post-hit` | Binaural, no ponto onde bateu | **Narrativa.** Diz que foi na trave e de que lado. É o mesmo som do chamador: a pessoa já conhece o lugar dele |
| 8 | Mão na banda (`mao_lateral.mp3`) | FX | Diegético | `area-exit` (cabeça a menos de 30 cm da borda da área real) | Binaural, no ponto da borda mais perto | **Segurança, sem quebrar a moldura.** Em vez de um bipe do sistema, a pessoa ouve uma mão na banda lateral, que no esporte é o limite da quadra |
| 9 | Torcida (`torcida_vibrando.mp3`) | FX | Diegético | `goal` | Estéreo, envolvente | **Narrativa.** A torcida só pode fazer barulho no gol: é a regra que o tutorial ensina |
| 10 | Chute no replay (`chute_padrao.mp3`) | FX | Não diegético | No `resultado`, quando o replay mostra o chute | Estéreo, sem posição | **A moldura volta.** O replay é visto de fora, em terceira pessoa: o som é uma recontagem, não vem mais de um lugar do campo |
| S | Silêncio | (ausência) | Diegético | `ball-spawned`: a ambiência baixa para 8% | Nos fones | **Narrativa e ambiental.** O silêncio da torcida é o que deixa ouvir o guizo. No erro não há som nenhum: a falta de festa já é a resposta |

### O que ainda não tem som (próximos passos)

| Asset | Camada | Regime | Gatilho | Formato e dispositivo | Justificativa |
|---|---|---|---|---|---|
| Voz do chamador ("aqui!", "chuta!") | VO | Diegético | Jogada, junto com as batidas | Binaural, atrás do gol | É assim que o chamador orienta de verdade; hoje só as batidas fazem esse papel |
| "Voy" do jogador | VO | Diegético | Etapa "silêncio e voy" da proposta | Microfone do Quest | Regra real: quem vai na bola avisa. Também resolve o desafio de interação sem as mãos |
| Respiração e batimento ao pôr a venda | FX | Metadiegético | Venda colocada, até o apito | Estéreo, "dentro da cabeça" | Marca a passagem da visão para o escuro pelo corpo da pessoa, não pelo estádio |
| Trilha | Trilha | Não diegético | Só na ficha técnica | Estéreo | De propósito, não há música durante o jogo: ela taparia o guizo |

### Túnel do Tempo

O túnel reaproveita os sons do jogo e usa o `#sons` com duas opções novas: `forcarAmbiente({ volume, filtro })` e `tocarEm` / `tocarPreso` com `{ volume, filtro }` (filtro passa-baixa opcional). O eco do corredor é feito no código, com esse filtro. Um som que ainda não existe em `CONFIG.sons` fica em silêncio, sem erro: o túnel funciona sem eles.

| Som | Onde toca | Situação |
|---|---|---|
| Ambiência do estádio | O túnel inteiro: começa quase muda e abafada (5%, passa-baixa de 350 Hz) e abre trecho a trecho até 60%, sem voltar; na saída, sobe para 90% | ✅ (`ambiente`) |
| Guizo parado | Bola guia do trecho 0 e da obra das cegas | ✅ (`guizoParado`) |
| Apito, mão na banda, trave, chute, guizo rolando, torcida | Um por trecho (Natal, Mundial, Atenas, Paris, ouros) e no lance da saída | ✅ |
| Lata chutada (`lata`) | Anos 50: a lata batendo no pátio | ⏳ Anna gravar |
| Chuva (`chuva`) | Paris 2024, preso à chuva, em laço | ⏳ Anna gravar |
| Microfone (`microfone`) | CPB 2017: o microfone do anúncio | ⏳ Anna gravar |
| "Voy" (`voy1`, `voy2`) | Saída: dois atletas avisando que vão na bola | ⏳ Anna gravar (vozes diferentes) |
| Narração (`narracao0` a `narracao9`) | Uma por trecho, lendo o texto conferido do painel | ⏳ Gravar só com o texto final aprovado |

Para ligar um som novo, ponha o arquivo em `src/assets/audios/` e o nome em `CONFIG.sons` com a mesma chave da tabela.

## Origem e licença dos sons

Todos os sons foram feitos com auxílio do MCP do Claude Code.

| Arquivo | Origem | Licença |
|---|---|---|
| `batida_trave.mp3` | ElevenLabs (o arquivo traz uma credencial de conteúdo C2PA) | A confirmar (Anna) |
| Os outros 8 arquivos de `src/assets/audios/` | MCP do Claude Code | A confirmar (Anna) |

> O [PRD](PRD.md#requisitos-não-funcionais) exige a licença de cada som. Esta coluna precisa ser completada antes da apresentação final.
