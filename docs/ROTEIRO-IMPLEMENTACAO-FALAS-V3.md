# Roteiro de implementação: falas, versão 3 (ajustes de 17/12)

> **Para a IA que vai implementar.** As falas da versão 2 já estão no jogo (`falas-do-jogo`, `locutor`, `CONFIG.falas`). Este documento diz **o que muda** na versão 3: falas mais curtas, sem botão "Entendido" entre as fases, sem replay e com 5 segundos para chutar na fase 2. A arquitetura não muda: o system `locutor` toca as falas com prioridade e fila, o `falas-do-jogo` decide quando cada uma toca, e os textos escritos voltam como plano B quando uma fala não carrega.
>
> Antes de começar:
> - o `git status` tem mudanças não commitadas da equipe (vestiário com goleiros, `README.md`, `docs/`, `src/config.js`, `src/logic/vestiario.js`, `src/visual/canvas.js`, testes); **não descarte nem sobrescreva**;
> - trabalhe numa branch nova (`feat/falas-v3`);
> - rode `node --test` para saber o que já passava.

---

## 0. O que muda, em resumo

1. **Vestiário:** a boas-vindas fica mais curta e sem a técnica se apresentar.
2. **Fase 1:** a introdução cai de 7 falas (cerca de 1 min 30 s) para 3 (cerca de 30 s). Ficam só o apito, o chamador nas traves e as ajudas do treino. Saem a mão na banda, o guizo e a torcida.
3. **Chegar na bola:** uma fala só explica preparar, mirar e chutar. Saem as falas do preparo e do chamador mais rápido.
4. **Explicação da fase 2:** sem a regra do "voy" e com **5 segundos** para chutar.
5. **Explicação da fase 3:** mais curta, numa fala só, e dizendo que a bola está **alguns passos à frente** (não "bem na sua frente").
6. **Sem botão "Entendido" entre as fases:** o jogo segue sozinho quando a voz termina.
7. **Sem replay:** depois da ficha final, o jogo vai direto para a transição do túnel.
8. **Fase 2 com prazo de 5 s** e contagem "Cinco, quatro, três, dois, um".

---

## 1. Os áudios

### 1.1 Gravar (11 arquivos)

Os SSML estão em **`docs/falas-azure/ssml-tecnico-ajustes/`**, só com as falas que mudaram ou são novas. Mesma voz e configuração de antes (Thalita, velocidade +10%, volume +50%). Suba os 11 no Azure, exporte em MP3, ponha em `src/assets/audios/tecnico/` (substituindo os de mesmo nome) e rode `tools/processar-falas.sh`.

| Arquivo | Situação | Texto |
|---|---|---|
| `vest_02_boas_vindas.mp3` | alterada | Boas-vindas à peneira da seleção brasileira de futebol de cegos! No futebol de cinco, cada time tem quatro atletas na linha, vendados, e um goleiro, que enxerga. Pare na frente de uma cabine para conhecer a história de quem joga ali. Para começar a partida, volte à sua cabine, a de número nove, com a luz amarela, e pegue a venda. |
| `f1_01_campo.mp3` | alterada | Ouviu o apito? É o árbitro liberando a jogada. Você está em campo, de frente para o gol, para um chute de treino, que não vale ponto. |
| `f1_04_chamador.mp3` | alterada | Atrás do gol fica o chamador, que orienta o ataque. Ele bate na trave esquerda e depois na direita: o gol está no meio das duas batidas. |
| `f1_07_ajudas.mp3` | alterada | Neste treino, você tem duas ajudas: as ondas azuis no chão mostram onde está a bola, e a luz nas traves mostra o gol. Nas próximas fases, elas somem. |
| `f1_10_chutar_quest.mp3` | nova | Chegou na bola! Aperte o botão lateral para preparar o chute, aponte o controle para o gol e aperte o gatilho. |
| `f1_10_chutar_pc.mp3` | nova | Chegou na bola! Aperte a tecla É para preparar o chute, mire com o mouse e clique. |
| `fim1_fase2.mp3` | alterada | Na fase dois, que vale pontos, a bola anda sozinha pela área. Ela tem guizos por dentro: siga o som, porque não há mais ondas nem luz. Quando chegar e preparar o chute, a bola para, e você tem cinco segundos para chutar. São duas bolas. |
| `f2_01_intro.mp3` | alterada | Valendo! Escute o guizo e vá atrás da bola. |
| `cont_5.mp3` | nova | Cinco! |
| `fim2_fase3.mp3` | alterada | Agora, os pênaltis. Na regra oficial, a cobrança tem de sair em até quatro segundos, e, numa disputa, cada time bate três. Aqui também: a bola fica parada na marca, alguns passos à sua frente. O chamador bate nas traves, o árbitro apita, e você tem quatro segundos para ir até a bola e chutar. |
| `f3_01_intro.mp3` | alterada | Fase três: pênaltis. Estádio em silêncio. A bola está parada na marca, alguns passos à sua frente. |


### 1.2 Apagar de `src/assets/audios/tecnico/` (17 arquivos)

`f1_02_apito.mp3`, `f1_03_guizo.mp3`, `f1_05_banda.mp3`, `f1_06_torcida.mp3`, `f1_10_preparar_quest.mp3`, `f1_10_preparar_pc.mp3`, `f1_11_mirar_chutar_quest.mp3`, `f1_11_mirar_chutar_pc.mp3`, `f1_12_chamador_rapido.mp3`, `fim1_regras.mp3`, `fim2_regras.mp3`, `fim_continuar_quest.mp3`, `fim_continuar_pc.mp3`, `ficha_continuar_quest.mp3`, `ficha_continuar_pc.mp3`, `replay_01_quest.mp3`, `replay_01_pc.mp3`.

Depois disso, a pasta fica com **55 arquivos** do técnico (eram 69; saem 17, entram `f1_10_chutar_quest`, `f1_10_chutar_pc` e `cont_5`).

### 1.3 Não mudam

Todas as outras falas continuam como estão, inclusive:
- `f1_08_andar_*` e `f1_09_bussola_pc`;
- os `res_*`, `cont_1` a `cont_4`, `f2_02_volte`, `f2_03_ultima_bola`;
- os placares, `f3_02`, `f3_03`, `ficha_placar_*`, `ficha_01_mensagem` e `tunel_01_despedida`;
- as falas do narrador e do túnel.

---

## 2. `CONFIG`

```js
chute: {
  prazoMs: { fase2: 5000, fase3: 4000 },
  …
},
falas: {
  variantes: ['vest_04_sua_cabine', 'f1_08_andar', 'f1_10_chutar'],
  soQuest: ['vest_01_seguranca', 'vest_03_controles'],
  soPc: ['f1_09_bussola'],
  placares: { fim1: 1, fim2: 2, ficha: 5 },
  // Sem botão entre as fases: depois da última fala da tela de fim, espera isto e segue sozinho.
  avancoDepoisDaFalaMs: 1200,
  // Plano B: sem voz (?falas=0 ou arquivo que não carregou), a tela de fim fica este tempo e segue sozinha.
  avancoSemFalaMs: 12000,
  …
},
```

- Em `src/logic/falas.js`, tire da lista de ids os que saíram (seção 1.2) e acrescente `f1_10_chutar` e `cont_5`.
- A **contagem** precisa ir até 5. Se `contagemDoPrazo` já usa o prazo da fase (`N = Math.ceil(restante / 1000)`), basta o prazo novo. Se ainda tiver limiares fixos, generalize.
- Em `idsDoEstado`, tire `fim_continuar` dos estados `fim-tutorial` e `fim-fase2`.

---

## 3. `falas-do-jogo`

### 3.1 Fase 1

**Introdução:** `f1_01_campo → f1_04_chamador → f1_07_ajudas → f1_08_andar → f1_09_bussola` (só computador).
- `SONS_DO_TREINO = ['f1_04_chamador']` e `REGRAS_DO_TREINO = ['f1_07_ajudas']` (ou junte numa lista só).
- **Apito:** `f1_01_campo` começa com "Ouviu o apito?". Ela deve começar logo depois do apito do spawn, que já toca na entrada do treino (espera de uns 1,2 s depois do apito, sem tocar o apito de novo). Tire o apito de demonstração que tocava antes de `f1_02_apito`.
- **Mão na banda:** tire a de demonstração que tocava com `f1_05_banda`. A mão na banda continua tocando quando a pessoa chega na borda da área, e `seg_banda` continua.
- **Chute segurado:** `treinoSegurarChute` continua, liberando o chute quando `f1_07_ajudas` termina.

**Chegar na bola:**
- **`ball-reached`:** `f1_10_chutar` (instrução, obsoleta em `kick`). É a única fala do chute.
- **`kick-ready`:** não pede mais fala no treino. Tire `f1_11_mirar_chutar` e `f1_12_chamador_rapido`.

### 3.2 Telas de fim de fase, sem botão

```js
const FIM_DA_FASE = {
  [ESTADOS.TUTORIAL]: { placar: 'fim1', proxima: ['fim1_fase2'] },
  [ESTADOS.FASE2]: { placar: 'fim2', proxima: ['fim2_fase3'] },
};
```

- Em `aoTerminarFase`, monte a fila assim: `enfileirar([placar, ...fim.proxima])`, sem `fim_continuar`.
- Quando a **última** fala terminar (ou for descartada), espere `avancoDepoisDaFalaMs` e emita `EVENTS.CONTINUE`. O `game-state` já leva o `continue` de `fim-tutorial` para `fase2` e de `fim-fase2` para `fase3`.
- **Plano B:** sem voz, a tela mostra o texto e emite `continue` sozinha depois de `avancoSemFalaMs`.
- **`tela-final`:**
  - tire o botão **Entendido** e o atalho Enter / gatilho (deixe Enter só no `?debug=1`, para pular);
  - mantenha o título e o placar na tela;
  - atualize a lista de falas por estado: `fim-tutorial` → `['fim1_fase2']`, `fim-fase2` → `['fim2_fase3']`.

### 3.3 Fase 2

- **Prazo de 5 s:** a contagem fala `cont_5`, `cont_4`, `cont_3`, `cont_2` e `cont_1`.
- A fala `f2_01_intro` (agora "Valendo! Escute o guizo e vá atrás da bola.") toca no começo da fase, logo depois de `fim1_fase2`. Ela não repete a explicação.

### 3.4 Fase 3

- `f3_01_intro` agora diz que a bola está "alguns passos à sua frente".
- O resto não muda: espera da voz, traves, apito e contagem de 4 s.

### 3.5 Resultado: sem replay

- **Fila da ficha:** `enfileirar([falaDoPlacar('ficha', gols, CONFIG), 'ficha_01_mensagem'])`, sem `ficha_continuar`.
- **Fim da ficha:** quando `ficha_01_mensagem` terminar, espere `avancoDepoisDaFalaMs` e comece a **transição do túnel** (escurecer → `tunel_01_despedida` → `continue`). É o mesmo fluxo que hoje sai do fim do replay (`replay-fim`); passe a dispará-lo daqui.
- **Plano B:** sem voz, a ficha fica `avancoSemFalaMs` e segue sozinha.
- **`ficha-peneira`:** tire o botão **Continuar** e o atalho Enter / gatilho (Enter fica só no debug).
- **`#replay`:** tire da cena no `index.html` (mantenha o código). Em `replay.js`, a referência a `replay_01` sai junto. Tire também o ouvinte de `ficha-fechada` que tocava `replay_01`.

---

## 4. Plano B (textos escritos)

Atualize os textos que aparecem quando a voz falha, para contar a mesma história:
- **`CONFIG.placar.proximaFase['fim-tutorial']`:** fase 2 valendo pontos, bola andando, siga o guizo, **5 s** depois de preparar, duas bolas. **Sem "voy" e sem "Entendido".**
- **`CONFIG.placar.proximaFase['fim-fase2']`:** pênaltis, bola na marca alguns passos à frente, traves, apito, 4 s, três cobranças.
- **`CONFIG.placar.botaoContinuar` e `CONFIG.ficha.botao`:** não são mais usados (o botão sai).
- **`CONFIG.chute.aviso`:** se ainda mostrar "N s para chutar" com as falas desligadas, ele passa a contar a partir de 5.

---

## 5. Testes

**Automáticos**
- `tests/falas-arquivos.test.js`: 55 arquivos em `tecnico/`, com o narrador como está hoje (7), sem sobras.
- `tests/falas.test.js`:
  - variantes novas;
  - a contagem com prazo de 5 s fala de 5 a 1, sem repetir nem pular;
  - nenhum estado pede um id que saiu.
- Os testes de `fases`/`aviso-chute` com o prazo de 5 s na fase 2; os de `tela-final`, `ficha` e `replay` sem botão e sem replay.

**Manuais** (anote em `docs/TESTES.md`), no computador e no Quest:
1. **Vestiário:** a boas-vindas não fala "eu comando o treino" nem "acompanhar você até o último pênalti" e termina dizendo como começar.
2. **Fase 1:** apito → "Ouviu o apito?" → chamador → ajudas → andar. Nenhuma fala sobre a banda, o guizo ou a torcida. Ao chegar na bola, uma fala só (preparar, mirar e chutar); preparar não toca mais nada.
3. **Fim do treino:** placar → explicação da fase 2 (sem "voy", com 5 s) → a fase 2 começa sozinha, sem botão.
4. **Fase 2:** "Cinco, quatro, três, dois, um" depois de preparar; sem chute em 5 s, `res_erro_tempo_f2`.
5. **Fim da fase 2:** placar → `fim2_fase3` → a fase 3 começa sozinha.
6. **Fase 3:** `f3_01_intro` fala em "alguns passos à sua frente".
7. **Resultado:** placar → mensagem → escurece → despedida → túnel. Sem replay, sem botão.
8. **`?falas=0`:** as telas mostram o texto e seguem sozinhas depois de `avancoSemFalaMs`.

---

## 6. Documentação

- **`docs/ROTEIRO-FALAS.md`:**
  - troque os textos das falas da seção 1.1;
  - tire as da seção 1.2 (blocos e lista completa);
  - acrescente `f1_10_chutar_*` e `cont_5`;
  - na tabela "O que as falas assumem sobre o jogo", fase 2 com **5 s** e sem botão entre fases;
  - na tabela de regras: o "voy", as faltas acumuladas, o goleiro, a banda e o silêncio da torcida **na fase 1** saíram das falas. O silêncio continua em `vest_07` e `ficha_01_mensagem`, e os cinco atletas por time em `vest_02`.
- **`README.md` e `docs/EVENTOS.md`:**
  - telas de fim de fase e ficha sem botão (seguem sozinhas);
  - estado `resultado` sem replay;
  - prazo de 5 s na fase 2.
- **`docs/MAPA-SONORO.md`:** sem o apito e a mão na banda de demonstração no treino; contagem da fase 2 a partir de 5.
- **`docs/TESTES.md`:** a lista manual acima.

---

## 7. Critérios de aceite

- [ ] Os 11 áudios novos estão gravados e processados; os 17 que saíram foram apagados; o teste de presença passa.
- [ ] `node --test` passa inteiro.
- [ ] A introdução da fase 1 tem só apito, chamador e ajudas, e a chegada na bola tem uma fala só.
- [ ] Não há botão entre as fases nem na ficha: o jogo segue quando a voz termina (ou depois de `avancoSemFalaMs`, sem voz).
- [ ] Não há replay: da ficha vai direto para a transição do túnel.
- [ ] Fase 2 com 5 s e contagem de 5 a 1.

---

## 8. Ordem sugerida (um commit por etapa)

1. Áudios novos e remoção dos antigos; processamento; teste de presença.
2. `CONFIG` (prazo de 5 s, variantes, tempos de avanço) e `src/logic/falas.js` com testes.
3. Fase 1 (introdução curta, uma fala na chegada à bola).
4. Telas de fim sem botão, com avanço automático.
5. Ficha sem botão, sem replay, direto para a transição do túnel.
6. Plano B e documentação.

---

## 9. Falas dos goleiros (cabines do Luan e do Matheus)

As cabines dos goleiros **Luan** (camisa 1) e **Matheus** (camisa 12) ganharam fala, na voz do narrador. É a mesma configuração das outras cabines: Thalita, velocidade +5%, volume +10%.

| Arquivo | Texto |
|---|---|
| `atleta_luan.mp3` | Esta é a cabine do goleiro Luan Lacerda, de João Pessoa. Repare: no banco dele não tem venda, tem luvas. No futebol de cinco, o goleiro joga sem venda, só pode usar as mãos dentro da sua pequena área e orienta a defesa pela voz. Luan começou no futsal como jogador de linha e acabou indo para o gol. Conheceu o futebol de cegos aos vinte anos e, no mesmo ano, já estava na seleção. É campeão paralímpico no Rio e em Tóquio. Em Paris, na disputa de pênaltis da semifinal, defendeu uma cobrança da Argentina, e voltou para casa com o bronze. |
| `atleta_matheus.mp3` | Esta é a cabine do goleiro Matheus Bumussa, de Campina Grande, na Paraíba. Ele já era goleiro no futsal quando um amigo o chamou para o futebol de cegos. Chegou à seleção em dois mil e dezoito, foi campeão paralímpico em Tóquio e bronze em Paris. Em dois mil e vinte e três, foi campeão parapan-americano em Santiago, no Chile. Ele conta que sempre perguntam se ele é cego. Não é: o goleiro é o único do time que joga sem venda, e Matheus aproveita a pergunta para explicar a modalidade. |

**Para ligar**
1. Gere os áudios com os SSML de `docs/falas-azure/ssml-narrador-goleiros/`, ponha em `src/assets/audios/narrador/` e rode `tools/processar-falas.sh`.
2. Em `CONFIG.vestiario.cabines.jogadores`, acrescente `fala: 'atleta_luan'` no LUAN e `fala: 'atleta_matheus'` no MATHEUS. O `cabines-faladas` já toca a fala de qualquer cabine que tenha `fala`, e o `prefixoNarrador` (`atleta_`) manda procurar o arquivo na pasta do narrador.
3. Atualize o teste de presença: a pasta do narrador passa a ter **9 arquivos** (7 de linha + 2 goleiros).
4. Em `docs/ROTEIRO-FALAS.md`, troque a nota "As cabines dos goleiros ainda não têm fala gravada" pelos dois blocos acima e acrescente as fontes:
   - Jornal da Paraíba, 29/08/2024, perfil dos dois goleiros: https://jornaldaparaiba.com.br/_/175016
   - Jornal da Paraíba, 05/09/2024, defesa do Luan nos pênaltis: https://jornaldaparaiba.com.br/_/175159
   - Assembleia Legislativa da Paraíba, moção a Matheus da Costa Coelho Bumussa, Parapan de Santiago: https://sapl.al.pb.leg.br/media/sapl/public/materialegislativa/2023/114381/114381_texto_integral.pdf
   - A Gazeta, 05/09/2024, "Sempre me perguntam se sou cego": https://www.agazeta.com.br/olimpiadas/o-goleiro-do-futebol-de-cegos-enxerga-entenda-0924
