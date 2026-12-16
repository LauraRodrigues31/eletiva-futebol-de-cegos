# Roteiro de implementação: falas da Peneira

> **Para a IA que vai implementar.** Leia o documento inteiro antes de escrever código. Os 86 áudios **já foram gerados** (no Azure) a partir de [`ROTEIRO-FALAS.md`](ROTEIRO-FALAS.md), que tem o texto de cada um. Eles estão em `src/assets/audios/tecnico/` (77) e `src/assets/audios/narrador-vestiário/` (9). A seção 3 diz como deixá-los prontos para o jogo. O resto deste documento diz **quando** cada um toca, **como** o jogo deve se comportar e **o que muda** no código.
>
> **Sobre a voz:** quem conduz a peneira é **o técnico** (voz masculina). O `ROTEIRO-FALAS.md` ainda chama o personagem de "Técnica". Os textos são os mesmos, com uma exceção: na gravação de `vest_02_boas_vindas` ele diz "Eu sou **o técnico**".

---

## 0. Objetivo

Trocar as instruções escritas do jogo por falas gravadas e usar a voz para apresentar:

- os **controles** (Quest e computador);
- os **sons** (estádio, apito, chamador nas traves, guizo, mão na banda, torcida);
- as **fases** e as **regras** (3 tentativas, prazo de 3 s na fase 2, 4 s no pênalti, pontos, silêncio da torcida, venda para todos);
- os **9 atletas do vestiário**: ao parar em frente à cabine de um deles, a pessoa ouve a história dele.

Também é preciso:

- ajustar o **pênalti (fase 3)** ao fluxo desejado (seção 6.1);
- criar a **transição campo → Túnel do Tempo** (seção 7).

O túnel em si é de outra pessoa da equipe (Laura): **não mexa no conteúdo do túnel**, só no gancho de entrada descrito na seção 7.

---

## 1. Contexto do projeto

- **Stack:** A-Frame 1.8 (via CDN) + three.js, módulos ES, **sem build**. Rodar com `npx serve . -l 3000` e abrir `http://localhost:3000`. No Quest, abrir no navegador do óculos e clicar em *Enter VR*.
- **Testes:** `node --test` (pasta `tests/`). Toda regra pura fica em `src/logic/*.js` e ganha teste. Componentes A-Frame ficam em `src/components/`, systems em `src/systems/`.
- **Valores e textos:** tudo em `src/config.js` (`CONFIG`). Nada de número mágico solto em componente.
- **Eventos:** emitidos na cena; nomes em `src/events.js`. Evento novo ou alterado = atualizar `src/events.js` **e** `docs/EVENTOS.md` no mesmo commit.
- **Estilo:** nomes de variáveis, funções e comentários em português, comentários curtos que explicam o porquê. Siga o estilo dos arquivos vizinhos.
- **Debug:** `?debug=1` mostra o painel; `?debug=1&estado=fase2` abre direto numa etapa; **N** (ou **B** no Quest) pula etapa. `/vertical_slices` (ou `?fatia=1`) joga só do vestiário ao fim da fase 2.

### Leia antes de começar

| Arquivo | Por quê |
|---|---|
| `docs/EVENTOS.md` | Contrato de eventos, estados, entidades com id fixo, ciclo de tentativas |
| `docs/MAPA-SONORO.md` | Inventário de sons; a voz entra como camada nova |
| `src/config.js` | Onde entram `CONFIG.falas` e os ajustes da fase 3 |
| `src/components/sons.js` e `src/logic/sons.js` | `AudioListener`/`AudioContext` do jogo, desbloqueio do áudio, torcida, ambiente |
| `src/audio/narrador.js` | Como o túnel já toca voz (referência; não reutilize o mixer do túnel) |
| `src/components/blindfold.js` | `blindfold-dark`, `pausaNoEscuro`, `blindfold-on`, espiar (V / Y) |
| `src/components/venda-interativa.js`, `src/components/vestiario.js`, `src/logic/vestiario.js` | Venda, cabines (`layoutCabines`) e o evento `venda-pegando` |
| `src/components/cobranca-penalti.js`, `src/logic/cobranca.js` | Roteiro do pênalti |
| `src/components/ball.js`, `src/logic/fases.js` | `liberar()`, prazo do chute (`prazoRestante`), `miss` por tempo |
| `src/systems/tentativas.js` | Pausa entre tentativas, `attempt-end`, `phase-end`, `placarFinal()`, `ficha()` |
| `src/components/tela-final.js`, `ficha-peneira.js`, `replay.js`, `aviso-chute.js`, `como-jogar.js`, `placar-tentativas.js` | Os textos escritos que viram fala |
| `src/head.js` | `noOculos(sceneEl)` (Quest ou computador) e `posicaoCabeca` |

### Cuidados

- As pastas de áudio novas (`src/assets/audios/tecnico/`, `src/assets/audios/narrador-vestiário/`) e `docs/falas-azure/` ainda **não estão no git**. Trabalhe numa branch nova (`feat/falas`) e faça o primeiro commit com os áudios **do jeito que vieram do Azure**, antes de renomear ou processar. Assim o original fica guardado no histórico.
- `docs/falas-azure/` guarda o texto e o SSML usados no Azure (voz, velocidade, tom e volume de cada fala). É a fonte para regravar uma fala: mantenha no repositório.
- Rode `node --test` antes de começar, para saber o que já passava.
- Não apague textos do `CONFIG`: eles continuam como plano B quando uma fala não carrega (seção 6.3).

---

## 2. O fluxo desejado (é ele que vale)

1. A pessoa nasce no **vestiário** e explora à vontade. Lá estão as cabines de vários atletas da modalidade.
2. Vai até a **sua venda** e a veste (clique/gatilho).
3. **5 s** de tela preta com o **som da arena**, simulando a entrada em campo.
4. **Fase 1 (treino):** visão preta; só aparecem as ondas embaixo da bola, uma seta até ela e um feixe de luz periódico nas traves. Ao mesmo tempo, o chamador bate nas traves periodicamente.
5. Vai até a bola, prepara, mira e chuta. Aparece "GOL!" ou "Não foi gol".
6. Mais dois chutes, cada um com bola e traves menos brilhantes, até o terceiro.
7. **Fase 2:** a bola anda sozinha, com o guizo rolando e o chamador nas traves. Sem luz indicativa.
8. Perto da bola, prepara o chute; a partir daí tem **3 s** para chutar.
9. Três vezes. Depois, **fase 3:** pênaltis próximos da realidade.
10. O chamador bate nas traves, **uma de cada vez**. **Ao soar o apito**, a pessoa vai até a bola, prepara e chuta: tem **4 s a partir do apito**.
11. Três chutes.
12. Depois vem o **Túnel do Tempo** (de outra pessoa). Aqui só entra a **transição** campo → túnel.

### Onde o código de hoje é diferente

| Ponto | Hoje | O que fazer |
|---|---|---|
| Prazo da fase 2 | **Desligado** desde o commit "timer" (11/12): `CONFIG.chute.prazoMs = {}` | Voltar os **3 s** depois de preparar o chute. As falas gravadas dependem disso: `fim1_fase2` diz "você terá três segundos", e existem `cont_3/2/1`, `f2_02_volte` e `res_erro_tempo_f2` (6.0) |
| Ordem do pênalti | Pulso + apito em 0 ms; trave esquerda em 1,5 s e direita em 3 s (`CONFIG.cobranca.roteiro`) | Trave esquerda → trave direita → apito; a bola só é liberada no apito (6.1) |
| Prazo do pênalti | Não existe | 4 s **a partir do apito**; sem chute → `miss` com `reason: 'tempo'` (6.1) |
| Pulso de anéis no chão no pênalti | Aparece na bola a cada cobrança | Desligar por padrão (flag), porque a fase 3 é "sem luz" (6.1) |
| Instruções escritas | Telas entre fases, ficha, painel do controle no treino, aviso de chute, dica do replay | Viram fala; os textos ficam escondidos, mas no `CONFIG` (6.3) |
| Ficha + replay (estado `resultado`) | Existem entre a fase 3 e o túnel | **Mantenha.** Ganham falas e a transição passa a sair do fim do replay (7) |
| Entrada no túnel | O `continue` do replay troca o estado na hora | Escurecer, despedida do técnico, depois `continue` (7) |

---

## 3. Os arquivos de áudio

### 3.1 O que já existe (conferido em 15/12)

| Pasta | Arquivos | Situação |
|---|---|---|
| `src/assets/audios/tecnico/` | **77**, com os nomes finais (`f1_01_intro.mp3`, `cont_3.mp3`, `fim_continuar_quest.mp3`…) | Todos os nomes batem com a lista de `ROTEIRO-FALAS.md`: nenhum falta, nenhum sobra |
| `src/assets/audios/narrador-vestiário/` | **9**, com nomes automáticos do Azure (`narrador - 1.mp3` … `narrador - 9.mp3`) | Precisam ser renomeados (3.2) |

- **Formato:** todos são MP3 mono, 24 kHz, 160 kbps. Não é preciso converter: 24 kHz basta para voz. Ignore o "44,1 kHz" do `ROTEIRO-FALAS.md`.
- **Duração total:** cerca de 12 minutos.
- **Volume:** desigual, de −21,7 a −13,6 LUFS. Vai ser igualado no processamento (3.3).
- **Silêncio:** sobra no começo e no fim de muitos arquivos. A mediana é 0,4 s; `cont_2.mp3` tem 1,25 s de silêncio para uma palavra de 0,6 s. Vai ser cortado no processamento (3.3).
- Os outros arquivos de `src/assets/audios/` (`ambiente_arena.mp3`, `apitos.mp3`, `apitos_inicio.mp3`…) são os sons do jogo e não mudam.

### 3.2 Renomear o narrador

A pasta `narrador-vestiário` tem acento e os arquivos têm espaços: isso exige codificar a URL e quebra fácil entre Windows, Linux e o GitHub Pages. Mova os 9 arquivos para uma pasta nova, **`src/assets/audios/narrador/`**, com os nomes do roteiro, e apague a pasta antiga:

| Arquivo atual | Nome novo | Atleta |
|---|---|---|
| `narrador - 1.mp3` | `atleta_mizael.mp3` | Mizael Conrado |
| `narrador - 2.mp3` | `atleta_jefinho.mp3` | Jefinho |
| `narrador - 3.mp3` | `atleta_ricardinho.mp3` | Ricardinho |
| `narrador - 4.mp3` | `atleta_nonato.mp3` | Nonato |
| `narrador - 5.mp3` | `atleta_cassio.mp3` | Cássio Reis |
| `narrador - 6.mp3` | `atleta_tiago_parana.mp3` | Tiago Paraná |
| `narrador - 7.mp3` | `atleta_jardiel.mp3` | Jardiel |
| `narrador - 8.mp3` | `atleta_marquinhos.mp3` | Marquinhos |
| `narrador - 9.mp3` | `atleta_damiao.mp3` | Damião |

O número vem da ordem das falas no arquivo importado no Azure (`docs/falas-azure/narrador_ordem.csv`). A ordem foi conferida pelo ritmo de cada áudio: as vírgulas e pausas da primeira e da segunda frase batem com o texto de cada atleta. Mesmo assim, **peça para alguém da equipe ouvir os 9** antes do commit e confirmar que cada um começa com "Esta é a cabine do [atleta]".

### 3.3 Processar (cortar silêncio e igualar o volume)

Rode uma vez sobre os 86 arquivos, com ffmpeg, gravando por cima (o original fica no commit anterior, seção 1):

```bash
ffmpeg -y -i ENTRADA.mp3 \
  -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,loudnorm=I=-16:TP=-1.5:LRA=11" \
  -ar 24000 -ac 1 -c:a libmp3lame -b:a 160k SAIDA.mp3
```

- Deixa 50 ms de silêncio no começo e no fim, e cada arquivo com −16 LUFS.
- O `-ar 24000` é obrigatório: o `loudnorm` muda a taxa de amostragem por dentro.
- Guarde o comando num script (`tools/processar-falas.sh`) que percorra as duas pastas, para dar para reprocessar uma fala regravada.

**Durações depois do corte** (medidas em 15/12, com o mesmo corte de silêncio):

| Fala | Duração | Onde importa |
|---|---|---|
| `cont_3`, `cont_2`, `cont_1` | 0,5 s, 0,6 s, 0,3 s | Cabem em 1 s cada, como a contagem pede |
| `res_*` (resultado do chute) | até 3,9 s | Cabem na pausa de 4 s entre tentativas |
| `res_erro_tempo_f3` | **4,6 s** | Passa da pausa, mas a fase 3 espera a voz antes da próxima cobrança (6.1) |
| `vest_07_entrada_estadio` | 5,0 s | A venda espera a fala terminar (6.2) |
| `atleta_*` | 21 s a 28 s | — |

### 3.4 Teste de presença e plano B

- Crie `tests/falas-arquivos.test.js`. Ele monta a lista esperada a partir de `CONFIG.falas` (ids × variantes × placares) e confere com `fs` que existem **77 arquivos em `tecnico/` e 9 em `narrador/`**, com os nomes exatos, e que nenhum sobra.
- **Arquivo faltando no navegador:** `console.warn('[falas] não carregou …')` e o jogo segue. Se aquela fala substituía um texto, o texto volta a aparecer (6.3).

## 4. Arquitetura

### 4.1 `CONFIG.falas` (em `src/config.js`)

Use como ponto de partida; ajuste os números testando no Quest.

```js
falas: {
  // Cada voz tem a sua pasta. As falas atleta_* são do narrador; todas as outras, do técnico.
  pastas: { tecnico: 'src/assets/audios/tecnico/', narrador: 'src/assets/audios/narrador/' },
  prefixoNarrador: 'atleta_',
  // ?falas=0 (com ou sem debug) desliga a voz e traz de volta os textos.
  ativas: true,
  // Esconde as instruções escritas que viraram fala (lista na seção 6.3 do roteiro).
  substituirTextos: true,
  volume: 0.9,
  // Enquanto a voz fala, o fundo abaixa: os sons de CONFIG.sons.foraDosEfeitos (estádio e torcida).
  // Guizo, traves, apito, chute e banda não abaixam.
  abaixarFundoDb: 8,
  abaixarMs: 300,
  soltarMs: 500,
  // Espera depois do desbloqueio do áudio (Enter VR no Quest, primeiro clique ou tecla no computador).
  esperaInicialMs: 1500,
  // Ids com versão _quest e _pc.
  variantes: [
    'vest_03_controles', 'vest_04_sua_cabine', 'f1_03_andar', 'f1_06_preparar', 'f1_07_mirar_chutar',
    'f1_10_extras', 'fim_continuar', 'dica_recolocar', 'ficha_continuar', 'replay_01',
  ],
  soQuest: ['vest_01_seguranca'],
  soPc: ['f1_04_bussola'],
  placares: { fim1: 3, fim2: 3, ficha: 6 },
  prioridades: { seguranca: 3, instrucao: 2, historia: 1, dica: 0 },
  vestiario: {
    lembreteVendaMs: 60000,
    lembreteRepeteMs: 90000,
    lembreteMax: 2,
    // Zona em frente a cada cabine, em metros (no vestiário a escala é 1).
    cabine: {
      frenteMin: 0.1,
      frenteMax: 1.0,
      meiaLargura: 0.45,
      sairFrente: 1.3,
      sairMeiaLargura: 0.6,
      pararMs: 450,
      raioParado: 0.2,
      sairMs: 1200,
      olharGraus: 70,
      fadeMs: 400,
      cabineDoJogadorIntervaloMs: 20000,
    },
  },
  dicaPerdidoMs: 20000,
  bandaIntervaloMs: 30000,
  // Fase 3: a cobrança espera a voz terminar (no máximo isto) e mais um respiro antes da primeira trave.
  aguardarMaxMs: 9000,
  respiroAntesDaCobrancaMs: 600,
  transicaoTunel: { escurecerMs: 1200, esperaAntesMs: 1500, esperaDepoisMs: 800, guardaMs: 400 },
},
```

Em cada atleta de `CONFIG.vestiario.cabines.jogadores`, acrescente o id da fala, para não depender do nome exibido (que tem acento e abreviação):

```js
{ nome: 'MIZAEL', numero: 5, fala: 'atleta_mizael', chuteira: { … } },
{ nome: 'JEFINHO', numero: 7, fala: 'atleta_jefinho', … },
{ nome: 'VOCÊ', numero: 9, … },            // sem fala: a cabine do jogador usa vest_04_sua_cabine
{ nome: 'RICARDINHO', numero: 10, fala: 'atleta_ricardinho', … },
{ nome: 'NONATO', numero: 8, fala: 'atleta_nonato', … },
{ nome: 'CÁSSIO', numero: 6, fala: 'atleta_cassio', … },
{ nome: 'T. PARANÁ', numero: 3, fala: 'atleta_tiago_parana', … },
{ nome: 'JARDIEL', numero: 2, fala: 'atleta_jardiel', … },
{ nome: 'MARQUINHOS', numero: 11, fala: 'atleta_marquinhos', … },
{ nome: 'DAMIÃO', numero: 4, fala: 'atleta_damiao', … },
```

`layoutCabines` (em `src/logic/vestiario.js`) deve repassar `fala` em cada cabine.

### 4.2 Regras puras: `src/logic/falas.js` (com `tests/falas.test.js`)

Funções sem A-Frame nem DOM, todas testadas:

| Função | O que faz |
|---|---|
| `arquivoDaFala(id, noOculos, config)` | Devolve o caminho do arquivo, com a pasta da voz: `src/assets/audios/narrador/atleta_nonato.mp3`, `src/assets/audios/tecnico/f1_06_preparar_quest.mp3`… Devolve `null` se a fala não é deste dispositivo |
| `todosOsArquivos(config)` | Lista os 86 caminhos esperados, 77 em `tecnico/` e 9 em `narrador/` (para o teste de presença e o pré-carregamento) |
| `falaDoPlacar(prefixo, gols, config)` | `('fim1', 2)` → `'fim1_placar_2'`; limita `gols` ao máximo de `config.falas.placares` |
| `falaDoResultado({ result, reason }, fase, primeiroGol, contadorGols)` | `goal` → `res_gol_primeiro` na primeira vez, depois alterna `res_gol_1`, `_2`, `_3`; `miss` → `res_erro_{reason}`; `tempo` vira `res_erro_tempo_f2` ou `res_erro_tempo_f3` conforme a fase |
| `decidirEntrada(atual, fila, nova)` | Aplica prioridades, obsolescência e validade (4.3) e devolve `{ interromperAtual, fila }` |
| `podeTocar(id, memoria, agoraMs, regras)` | "Uma vez por pessoa", "uma vez por tentativa", intervalo mínimo |
| `cabineNaFrente(cabeca, olharXZ, cabines, atual, config)` | Índice da cabine em cuja zona a pessoa está, com histerese de entrada e saída (4.6), ou `null` |
| `contagemDoPrazo(restanteMs, jaFalados)` | Qual de `cont_3`, `cont_2`, `cont_1` tocar quando o prazo restante cruza 3000, 2000 e 1000 ms |
| `roteiroDaCobranca(config)` | Os toques do pênalti com o apito no fim (6.1); `duracaoDaCobranca` continua valendo |

### 4.3 System `locutor` (`src/systems/locutor.js`)

É quem toca a voz. Fica num system para qualquer componente chamar `sceneEl.systems.locutor`.

**Reprodução**

- Use `HTMLAudioElement` (um por fala em reprodução, criado sob demanda), ligado ao **mesmo `AudioContext` do `#sons`** com `createMediaElementSource` → `GainNode` → saída.
- Motivo: são cerca de 12 minutos de voz. Decodificar tudo com `AudioLoader` ocuparia mais de 100 MB no Quest. O elemento de áudio lê o arquivo aos poucos.
- Pegue o contexto em `document.querySelector('#sons').components.sons.contexto`. O `sons` já acorda o contexto no primeiro gesto e no `enter-vr`.
- **Pré-carregamento:** a cada `state-change`, crie com `preload="auto"` os elementos das falas do estado atual e do próximo (por prefixo; os atletas no vestiário). Descarte os de estados que já passaram.

**Fila e prioridades** (decisão em `decidirEntrada`):

| Prioridade | Exemplos | Comportamento |
|---|---|---|
| 3 · segurança | `seg_banda` | Interrompe qualquer fala (fade de 150 ms) e toca na hora |
| 2 · instrução | quase todas | Interrompe história e dica; atrás de outra instrução, entra na fila |
| 1 · história | `atleta_*` | Só começa com o locutor livre; é cortada por instrução ou segurança |
| 0 · dica | `dica_*`, `vest_05` | Só começa com o locutor livre e a fila vazia; é descartada se algo mais chegar |

Cada pedido aceita:

- `validadeMs`: descarta a fala se ela esperar mais que isso na fila (resultado, contagem, "volte");
- `obsoletaEm`: lista de eventos que tiram a fala da fila e a cortam com fade de 250 ms se estiver tocando;
- `vezes`: `'pessoa'`, `'tentativa'` ou um intervalo mínimo em ms.

**API**

```js
locutor.falar(id, opcoes)       // → Promise<{ id, terminou: boolean }>, resolve no fim ou na interrupção
locutor.enfileirar([ids], opcoes)
locutor.parar({ fadeMs })       // para a atual e esvazia a fila
locutor.descartar(ids)          // tira da fila e corta se estiver tocando
locutor.quandoLivre({ maxMs })  // → Promise que resolve com o locutor livre e a fila vazia (ou no tempo máximo)
locutor.falando                 // id atual ou null
locutor.jaTocou(id)             // memória da pessoa atual
locutor.novaPessoa()            // zera a memória (ao voltar ao vestiário depois do túnel)
```

**Eventos novos na cena:** `fala-inicio` `{ id, arquivo, prioridade }` e `fala-fim` `{ id, terminou }`. Registre-os em `src/events.js` e em `docs/EVENTOS.md`.

**Desligada:** com `CONFIG.falas.ativas === false` ou `?falas=0`, toda chamada resolve na hora com `terminou: false` e `substituirTextos` passa a valer `false`.

### 4.4 Abaixar o fundo no `#sons`

No componente `sons`, crie `abaixarFundo(ligado)`. Ele baixa `CONFIG.falas.abaixarFundoDb` só nos sons de `CONFIG.sons.foraDosEfeitos` (hoje, o **ambiente do estádio** e a **torcida**), em rampa (`abaixarMs` / `soltarMs`). Reaproveite essa lista: ela já separa o fundo dos efeitos, que tocam `volumeEfeitos` (1,6×) mais alto. O locutor chama `abaixarFundo` no `fala-inicio` e no `fala-fim`.

Guizo, traves, apito, chute e mão na banda **não** abaixam: muitas falas falam justamente desses sons.

### 4.5 Componente roteador `falas-do-jogo`

Crie a entidade `<a-entity id="falas" falas-do-jogo></a-entity>` no `index.html` e o componente em `src/components/falas-do-jogo.js`. Ele ouve os eventos do jogo e pede as falas ao locutor seguindo **a tabela da seção 5**. Decisões que não dependem de DOM ficam em `src/logic/falas.js`.

O roteador:

- sempre resolve o dispositivo na hora de tocar (`noOculos`), porque a pessoa pode entrar no VR depois de carregar a página;
- funciona abrindo direto numa etapa (`?debug=1&estado=fase3`), tocando a introdução daquele estado;
- no modo vertical slice, para tudo no `slice-end`;
- no `tunnel-exit` (volta ao vestiário para a próxima pessoa), chama `locutor.novaPessoa()`.

### 4.6 Componente `cabines-faladas` (vestiário)

Pode ser um componente novo na entidade `#vestiario` ou parte do `vestiario`. A cada 100 ms, só no estado `vestiario` e antes da venda:

1. Lê a cabeça (`posicaoCabeca`) e a direção do olhar no chão.
2. Calcula a zona de cada cabine com os dados de `layoutCabines(CONFIG)`. O ponto em frente é `(x, borda + sentido · d)`. A pessoa está na zona se `|cabeça.x − x| ≤ meiaLargura` e `frenteMin ≤ (cabeça.z − borda) · sentido ≤ frenteMax`. Ela está **olhando para a cabine** se o olhar faz no máximo `olharGraus` com `(0, 0, −sentido)`.
3. **Parou** = na zona, olhando para a cabine e com a cabeça a menos de `raioParado` m do ponto onde parou, por `pararMs`. (A primeira versão media a velocidade da cabeça, com 800 ms e 0,25 m/s; no Quest, o balanço natural da cabeça zerava a espera e a fala demorava a começar.)
4. Cabine de atleta: pede `atleta_*` como **história**. Se o locutor estiver ocupado com uma instrução, não enfileira; tenta de novo nos próximos ticks enquanto a pessoa continuar parada ali.
5. Cabine do jogador (índice `doJogador`): pede `vest_04_sua_cabine` como **instrução**, no máximo a cada `cabineDoJogadorIntervaloMs` e só depois de a pessoa ter saído e voltado.
6. **Saiu** = fora da zona larga (`sairFrente`, `sairMeiaLargura`) por `sairMs`: a história em andamento para com fade de `fadeMs`.
7. Parou em **outra** cabine: a história atual para e a nova começa.
8. Uma história que terminou inteira só toca de novo se a pessoa sair da zona e voltar.
9. `venda-pegando`: para qualquer história e desliga o componente.

A placa com o nome da cabine acende (`brilhoPlaca`) assim que a pessoa entra na frente dela, antes da fala começar, e apaga quando ela sai. Assim a pessoa sabe que a cabine percebeu que ela chegou. A cabine 9 não acende.

---

## 5. O plano, momento a momento

As prioridades são as da seção 4.3. Instruções do mesmo momento tocam **em sequência**, na ordem listada.

### 5.1 Vestiário (`vestiario`)

| Quando | Fala | Regras |
|---|---|---|
| Entrou no `vestiario` **e** o áudio está liberado (Quest: `enter-vr`; computador: primeiro clique ou tecla) + `esperaInicialMs` | `vest_01_seguranca` (só Quest) → `vest_02_boas_vindas` → `vest_03_controles` | Instrução · uma vez por pessoa. Se a pessoa já estiver com a venda na mão, não toca |
| Parou em frente à cabine de um atleta (4.6) | `atleta_*` daquela cabine | História |
| Parou em frente à cabine 9 | `vest_04_sua_cabine` | Instrução (4.6, passo 5) |
| `lembreteVendaMs` depois do fim de `vest_03` sem `venda-pegando`, com o locutor livre | `vest_05_lembrete_venda` | Dica · repete a cada `lembreteRepeteMs`, no máximo `lembreteMax` vezes |
| `venda-pegando` | `parar({ fadeMs: 300 })` → `vest_06_venda` | Instrução |
| `blindfold-dark` | `vest_07_entrada_estadio`, depois de `vest_06` e nunca antes de 800 ms de escuro | Instrução · a venda espera a fala (6.2) |

### 5.2 Fase 1, treino (`tutorial`)

| Quando | Fala | Regras |
|---|---|---|
| `state-change` → `tutorial` | `f1_01_intro` → `f1_02_bola` → `f1_03_andar` → `f1_04_bussola` (só computador) → `f1_05_gol` | Instrução. `f1_02`, `f1_03` e `f1_04` ficam **obsoletas** no primeiro `ball-reached` |
| Primeiro `ball-reached` da fase | `f1_06_preparar` | Instrução · corta as obsoletas · obsoleta em `kick-ready` |
| Primeiro `kick-ready` da fase | `f1_07_mirar_chutar`; depois `f1_05_gol`, se ela ainda não tocou inteira; depois `f1_08_chamador_rapido`, se o chute continuar preparado | Instrução · todas obsoletas em `kick` |
| `ball-spawned` da tentativa 2 | `f1_09_segundo_chute` → `f1_10_extras` | Instrução · espera o `res_*` anterior terminar |
| `ball-spawned` da tentativa 3 | `f1_11_ultimo_chute` | Instrução |
| `dicaPerdidoMs` desde o `ball-spawned` sem `ball-reached` | `dica_f1_perdido` | Dica · uma vez por tentativa |

O primeiro `ball-spawned` do treino sai dentro do `state-change`. Use `sceneEl.systems['game-state'].tentativaAtual()` para saber a tentativa, e não conte os spawns.

A seta de `como-jogar` só aparece na tentativa 1 (`CONFIG.comoJogar.tentativas`). Por isso só `f1_02` fala da seta, e a dica fala das ondas.

### 5.3 Resultado de cada chute (`tutorial`, `fase2`, `fase3`)

| Quando | Fala | Regras |
|---|---|---|
| `attempt-end` com `result: 'goal'` | `falaDoResultado(…)`: `res_gol_primeiro` no primeiro gol da pessoa; depois `res_gol_1`, `res_gol_2` e `res_gol_3` em rodízio | Instrução · validade 1000 ms |
| `attempt-end` com `result: 'miss'` | Pelo `reason`: `fora` → `res_erro_fora`, `alto` → `res_erro_alto`, `trave` → `res_erro_trave`, `curta` → `res_erro_curta`, `saiu` → `res_erro_saiu`, `tempo` → `res_erro_tempo_f2` ou `res_erro_tempo_f3` | Instrução · validade 1000 ms |

O `attempt-end` é o mesmo momento em que aparece "GOL!" ou "Não foi gol". **Esses textos continuam na tela.** As falas cabem nos 4 s de pausa entre tentativas (`CONFIG.tentativas.pausaMs`): não estique a pausa.

### 5.4 Fim do treino (`fim-tutorial`)

| Quando | Fala | Regras |
|---|---|---|
| `phase-end` com `phase: 'tutorial'` | `fim1_placar_{gols}` → `fim1_fase2` → `fim_continuar` | Instrução |
| `continue` (botão **Entendido**, gatilho ou Enter) | `parar({ fadeMs: 200 })` | A pessoa pode seguir antes de a fala acabar |

Conte os gols pelo `detail.attempts` do `phase-end` (`result === 'goal'`), e não pelo `state-change`: segundo o `EVENTOS.md`, o `state-change` pode chegar **antes** do `phase-end`, com o placar ainda velho.

### 5.5 Fase 2 (`fase2`)

| Quando | Fala | Regras |
|---|---|---|
| `state-change` → `fase2` | `f2_01_intro` | Instrução |
| Prazo correndo (`ball.prazoRestante !== null`) e cruzando 3000, 2000 e 1000 ms | `cont_3`, `cont_2`, `cont_1` (`contagemDoPrazo`) | Instrução · validade 300 ms · corta qualquer instrução que não seja outra contagem · cancelada em `kick`, `kick-cancel`, `miss` e `state-change` |
| `ball-left` com o prazo correndo | `f2_02_volte` | Instrução · validade 500 ms · uma vez por tentativa |
| `ball-spawned` das tentativas 2 e 3 | `f2_03_segunda_bola` / `f2_04_ultima_bola` | Instrução · depois do `res_*` |
| `dicaPerdidoMs` sem `ball-reached` | `dica_f2_perdido` → `dica_recolocar` | Dica · uma vez por tentativa |

A contagem só existe com o prazo de 3 s de volta (6.0). Ela segue o prazo do `ball`: afastar e preparar de novo **não** reinicia o prazo, porque a bola fica `segurada` desde o primeiro preparo da tentativa. Leia `prazoRestante` num `tick`, como o `aviso-chute` faz.

### 5.6 Fim da fase 2 (`fim-fase2`)

| Quando | Fala | Regras |
|---|---|---|
| `phase-end` com `phase: 'fase2'` | `fim2_placar_{gols}` → `fim2_fase3` → `fim_continuar` | Instrução |
| `continue` | `parar({ fadeMs: 200 })` | |

### 5.7 Fase 3, pênalti (`fase3`)

| Quando | Fala | Regras |
|---|---|---|
| `cobranca-preparada` (no `#bola`) da tentativa 1 | `f3_01_intro` | Instrução |
| `cobranca-preparada` das tentativas 2 e 3 | `f3_02_segundo_penalti` / `f3_03_ultimo_penalti` | Instrução |
| Da primeira batida na trave até o `attempt-end` | **Nenhuma fala**, a não ser `seg_banda` | O pênalti é o momento de silêncio total |

A cobrança **espera a voz** antes de começar (6.1, passo 4).

### 5.8 Resultado: ficha e replay (`resultado`)

| Quando | Fala | Regras |
|---|---|---|
| A ficha aparece (entrada em `resultado`) | `ficha_placar_{gols}` → `ficha_01_mensagem` → `ficha_continuar` | Instrução · `gols = sceneEl.systems.tentativas.ficha().total.goals` (só fase 2 + fase 3) |
| `ficha-fechada` (no `#ficha`) | `parar()` → `replay_01` | Instrução |
| Fim do replay | Seção 7 | |

### 5.9 Em qualquer fase de campo

| Quando | Fala | Regras |
|---|---|---|
| `area-exit` (o som da mão na banda já toca no `#sons`) | `seg_banda` | Segurança · na primeira vez e depois no máximo a cada `bandaIntervaloMs` · só em `tutorial`, `fase2` e `fase3` |
| Pessoa tirou a venda (V / Y) | `seg_espiando` | Instrução · validade 500 ms |
| Pessoa recolocou a venda | `seg_vendado` | Instrução · validade 500 ms |

Para isso, o `blindfold` precisa emitir um evento novo quando a visão muda: `visao-alterada` `{ livre: boolean }` (seção 6.4).

---

## 6. Mudanças no jogo

### 6.0 Prazo de 3 s da fase 2 (volta)

O commit "timer" (11/12) desligou o prazo: hoje `CONFIG.chute.prazoMs = {}` e o teste `tests/fases.test.js` diz "nenhuma fase tem prazo para chutar, nem a fase 2". O código do prazo continua no `ball` (`prepararChute`, `prazoRestante`, `contarPrazo`). Só o valor saiu. Como as falas gravadas contam com os 3 s, volte o valor:

- `CONFIG.chute.prazoMs = { fase2: 3000, fase3: 4000 }`; o da fase 3 é o da seção 6.1;
- atualize o teste de `fases.test.js` (fase 2 com 3000, fase 3 com 4000, treino sem prazo);
- em `docs/EVENTOS.md`, desfaça as frases "hoje nenhuma fase tem prazo" e "sem prazo para chutar (desde 11/12)";
- em `docs/TESTES.md`, volte os testes manuais L-FASE2-07 a L-FASE2-10 para a versão com prazo.

Comportamento esperado na fase 2: preparar o chute **segura a bola** (ela para) e abre 3 s. Sem chute nesse tempo, sai `miss` com `reason: 'tempo'`. Afastar e voltar não reinicia o prazo.

> **Se a equipe decidir manter a fase 2 sem prazo**, não implemente a contagem (`cont_*`), o `f2_02_volte` nem o `res_erro_tempo_f2`. Nesse caso, `fim1_fase2.mp3` precisa ser **regravado** sem a frase "você terá três segundos para chutar, e eu conto em voz alta". Tudo o mais deste documento continua valendo.

### 6.1 Pênalti (fase 3)

1. **Roteiro novo** em `CONFIG.cobranca.roteiro`, com o apito no fim:
   ```js
   roteiro: [
     { emMs: 0, onde: 'trave-esquerda' },
     { emMs: 1500, onde: 'trave-direita' },
     { emMs: 3000, onde: 'apito' },
   ],
   ```
   Hoje o `cobranca-penalti` chama `ball.liberar()` no toque `'apito'`, e a liberação emite o `ball-spawned`, que toca o apito no `#sons`. Mantenha isso: com o apito no fim, a bola só fica chutável depois das duas traves.
2. **Pulso de anéis:** crie `CONFIG.cobranca.pulso.ativo: false` e não dispare o `pulso-chao` quando estiver falso. Mantenha o código, para a equipe poder religar.
3. **Prazo de 4 s a partir do apito:**
   - com `CONFIG.chute.prazoMs.fase3 = 4000` (6.0), acrescente `CONFIG.chute.prazoDesde = { fase2: 'preparo', fase3: 'liberacao' }`;
   - no `ball`, quando o modo é `penalti`, o prazo começa em `liberar()`, e `prepararChute()` não mexe nele;
   - sem chute no prazo, sai `miss` com `reason: 'tempo'` e depois `ball-stopped`, como na fase 2;
   - o `kick-cancel` com `'tempo esgotado'` só sai se havia chute preparado;
   - o `aviso-chute` continua só na fase 2 (e escondido com as falas, 6.3).
4. **Esperar a voz:** no `cobranca-penalti`, depois do `cobranca-preparada`:
   - espere um quadro, para o roteador ter tempo de enfileirar a fala;
   - depois, `await locutor.quandoLivre({ maxMs: CONFIG.falas.aguardarMaxMs })`;
   - depois, `respiroAntesDaCobrancaMs`;
   - só então comece o roteiro.

   Isso também espera o `res_*` da tentativa anterior. Se o estado mudar durante a espera, não comece. **R / A** continuam recomeçando o roteiro, sem fala nova.
5. **Testes:** atualize `tests/cobranca.test.js` e `tests/fases.test.js`: ordem do roteiro, `duracaoDaCobranca`, prazo que começa na liberação e `miss` por tempo sem `kick-ready`.

### 6.2 Escuro da venda respeita a fala

No `blindfold`, depois do `blindfold-dark`, o `blindfold-on` sai quando **as duas coisas** acontecerem:

- passaram `CONFIG.venda.pausaNoEscuro` (5 s);
- `vest_07_entrada_estadio` terminou, mais 800 ms.

Os 5 s continuam sendo o **mínimo**. Use `locutor.quandoLivre({ maxMs: 12000 })` para não travar se a fala não carregar.

### 6.3 Textos escritos que viram fala

Com `CONFIG.falas.substituirTextos` ligado e a fala correspondente carregada:

| Onde | Texto | O que fazer |
|---|---|---|
| `tela-final` (`fim-tutorial`, `fim-fase2`) | `CONFIG.placar.proximaFase` | Esconder. Manter título, placar e o botão **Entendido** |
| `ficha-peneira` | `CONFIG.ficha.linhas` | Manter título, a linha do `{placar}` e o botão **Continuar**; esconder o resto |
| `como-jogar` | `CONFIG.comoJogar.textos` (painel ao lado do controle 3D) | Esconder o painel de texto. **Manter** o controle 3D animado e a seta no chão |
| `aviso-chute` | `CONFIG.chute.aviso` ("Chute preparado", "N s para chutar", "Volte à bola"), nas fases de `CONFIG.chute.aviso.fases` | Esconder (a contagem e o "volte" são falados) |
| `replay` | Constante `DICA` (controles do replay) | Esconder só essa linha; manter total, jogada e resultado |
| `placar-tentativas` | "GOL!", "Não foi gol", "Tentativa N de 3", "Vendado" / "Espiando" | **Manter** (o "GOL!" foi pedido; os outros são estado, não instrução) |
| Túnel e `fim-fatia` | Todos | **Não mexer** |

A altura dos painéis já cresce com o número de linhas (`alturaDoTexto`). Confira se encolhe direito com menos linhas.

**Plano B:** se o arquivo de uma fala não carregou (o locutor sabe), o componente mostra o texto antigo daquele momento.

### 6.4 Eventos novos e alterados

| Evento | Quem emite | `detail` |
|---|---|---|
| `fala-inicio` | locutor | `{ id, arquivo, prioridade }` |
| `fala-fim` | locutor | `{ id, terminou }` |
| `visao-alterada` | blindfold | `{ livre }` |
| `replay-fim` (local, no `#replay`) | replay | sem detail |
| `miss` com `reason: 'tempo'` | ball | agora também na `fase3` |

Registre todos em `src/events.js` e em `docs/EVENTOS.md`. Atualize também a linha da `fase3` na tabela de estados e o parágrafo "Pênalti (fase3)" do ciclo de tentativas.

---

## 7. Transição campo → Túnel do Tempo

Hoje, Enter ou gatilho no replay emitem `continue`, e o estado vira `tunel` na hora. Passa a ser assim:

| Tempo | O que acontece |
|---|---|
| 0 | Enter ou gatilho no replay. Com as falas ativas, o `replay` emite o evento local `replay-fim` (e não `continue`), para de repetir a jogada e para de emitir `replay-chute` |
| 0 a 1,2 s | Um componente novo, `transicao-tunel` (na entidade `#replay` ou numa entidade própria), escurece a visão até o preto total. Use uma esfera preta presa à câmera, como a do `blindfold`, com `renderOrder` alto. A voz que estiver tocando para com fade |
| 1,5 s | `tunel_01_despedida` (instrução) |
| Fim da fala + 0,8 s | Emite `EVENTS.CONTINUE`, o estado vira `tunel` e o túnel começa **como hoje**, pela `ponte` dele |
| Ao entrar em `tunel` | A esfera preta sai (o túnel já começa no escuro, com fundo `#000000`). O locutor fica mudo durante todo o túnel; o `falas-do-jogo` ignora o estado `tunel` |

- **Pular:** um segundo Enter ou gatilho durante a despedida (respeitando `guardaMs` desde o primeiro) para a fala e emite `continue` na hora.
- **Sem falas** (`?falas=0`): o replay emite `continue` direto, como hoje.
- **Texto da ponte:** o túnel mostra "A sua peneira acabou. Agora vem ouvir o que eles fizeram com este jogo." A despedida foi escrita para **não repetir** essa frase e para preparar a primeira memória do túnel (latas e garrafas nos pátios dos institutos). Não mexa na ponte. Deixe uma nota no PR para a Laura: se ela quiser, a narração do túnel (`narracao1`…`narracao8`) pode usar a mesma voz do Narrador dos atletas, para dar continuidade.

---

## 8. Mixagem

- **Arquivos:** depois do processamento (3.3), todas as falas têm o mesmo volume (−16 LUFS). Por isso não há volume por fala no `CONFIG`: as diferenças de energia já estão na gravação (velocidade e tom ajustados no Azure).
- **Voz:** `CONFIG.falas.volume` (0,9 para começar), sem posição (não é som do campo) e independente do `volumeGeral` do `#sons`. Calibre no Quest, com os fones do óculos. A voz precisa ficar clara sobre o estádio no vestiário, sobre a torcida no gol e sobre os efeitos, que tocam 1,6× mais alto (`CONFIG.sons.volumeEfeitos`).
- **Fundo:** −8 dB enquanto a voz fala (4.4). No escuro da venda (`vest_06` e `vest_07`), confira se o estádio ainda cresce: é a cena da entrada em campo.
- **Fase 3:** não há o que abaixar (silêncio), e a voz não fala durante a cobrança.
- **Fases 1 e 2:** confira se as batidas do chamador continuam audíveis durante `f1_05_gol` e a contagem.

---

## 9. Debug

- `?debug=1`: `console.log('[falas] ▶ id (arquivo) · prioridade')` no início e `■ id (terminou|cortada)` no fim. Mostre a fala atual no `debug-hud`.
- `?falas=0`: desliga as falas e traz os textos de volta (bom para comparar).
- Com `?debug=1`, uma tecla para repetir a última fala ajuda nos testes. Escolha uma tecla livre: N, B, R, V, E, S, `[`, `]` e `\` já são usados.

---

## 10. Testes

### Automáticos (`node --test`)

- `tests/falas-arquivos.test.js`: 77 arquivos em `tecnico/` e 9 em `narrador/`, com os nomes exatos, e nenhum sobra (3.4).
- `tests/falas.test.js`: todas as funções de 4.2:
  - variantes por dispositivo e falas só de Quest ou só de computador;
  - placar limitado ao máximo;
  - rodízio dos gols e o primeiro gol;
  - mapa de `reason` → arquivo, incluindo `tempo` na fase 2 e na fase 3;
  - prioridades, obsolescência e validade;
  - zona da cabine com histerese e ângulo do olhar;
  - limiares da contagem.
- `tests/cobranca.test.js` e `tests/fases.test.js` atualizados (6.0 e 6.1).
- `tests/vestiario.test.js`: `layoutCabines` repassa `fala`.

### Manuais (anote em `docs/TESTES.md`)

No computador **e** no Quest:

1. **Vestiário:** a segurança (só Quest), as boas-vindas e os controles tocam uma vez. Parar em frente a cada uma das 9 cabines toca o atleta certo: confira se o nome dito no começo da fala é o mesmo da placa da cabine. Passar andando pelo corredor **não** dispara nada. Sair da frente corta a fala com fade. Parar em outra cabine troca a fala. A cabine 9 explica a venda. O lembrete toca se a pessoa demora.
2. **Venda:** `vest_06` ao pegar a venda; `vest_07` no escuro; o campo só aparece depois de a fala terminar e de passarem pelo menos 5 s.
3. **Treino:**
   - a sequência de introdução toca;
   - chegar na bola corta o que ficou velho e toca o preparo; preparar toca a mira;
   - os resultados batem com o motivo do erro;
   - as tentativas 2 e 3 têm as falas delas;
   - a dica toca com 20 s parado longe da bola.
4. **Fim do treino:** o placar falado bate com o da tela; a explicação da fase 2 e a instrução do botão tocam; **Entendido** no meio da fala corta a fala e segue.
5. **Fase 2:** preparar segura a bola; "Três, dois, um" acompanha o prazo; afastar da bola toca "Volte para a bola!"; estourar o prazo toca `res_erro_tempo_f2`.
6. **Fase 3:**
   - a fala de cada pênalti termina antes da primeira trave;
   - a ordem é trave esquerda → trave direita → apito;
   - não dá para chutar antes do apito;
   - sem chute em 4 s depois do apito, sai `res_erro_tempo_f3`;
   - nenhuma voz durante a cobrança.
7. **Ficha e replay:** o placar falado bate com a ficha; as instruções tocam; fechar a ficha toca o replay.
8. **Transição:** o fim do replay escurece, toca a despedida e entra no túnel; um segundo toque pula; nenhuma fala do jogo toca dentro do túnel; ao voltar ao vestiário, a próxima pessoa ouve tudo de novo.
9. **Segurança:** chegar na borda da área toca a mão na banda e `seg_banda` (com intervalo); V / Y tocam "Venda fora" e "Venda de volta".
10. **Atalhos:** `?falas=0` traz todos os textos de volta; `?debug=1&estado=fase3` toca a introdução da fase 3; `/vertical_slices` funciona e para no fim da fase 2 sem tocar o fim da fase 2.

---

## 11. Documentação

- **`README.md`:**
  - na tabela "Como jogar", diga que as instruções agora são faladas;
  - em "Sons", acrescente as falas: pastas `tecnico/` e `narrador/`, origem "Azure AI Speech (Criação de Conteúdo de Áudio)", licença "a confirmar", como a equipe já faz;
  - na proposta, troque "Uma técnica, por voz, conduz a peneira" por "Um técnico, por voz, conduz a peneira".
- **`docs/MAPA-SONORO.md`:** acrescente a camada **VO**:
  - **Técnico:** não diegético, toca nos fones, sem posição. Justificativa: é ele quem conduz a peneira, como no `README`.
  - **Narrador dos atletas:** não diegético, no vestiário.
  - **Contagem:** o técnico gritando, como num treino.

  Tire da lista "O que ainda não tem som" o que agora existe.
- **`docs/EVENTOS.md`:** eventos e entidades novos (`#falas`, system `locutor`), mudanças da `fase3` e da saída do `resultado`.
- **`docs/TESTES.md`:** a lista manual da seção 10 e os testes da fase 2 com prazo (6.0).
- **`docs/ROTEIRO-FALAS.md`:** troque "Técnica" por "Técnico" na descrição das vozes e em cada fala, e o texto de `vest_02_boas_vindas` para "Eu sou o técnico", que é o que está gravado. Na seção "Instruções para a IA que vai gerar os áudios", registre que o formato final é MP3 mono de 24 kHz.

---

## 12. Critérios de aceite

- [ ] Os 77 arquivos do técnico estão em `src/assets/audios/tecnico/` e os 9 do narrador em `src/assets/audios/narrador/`, com os nomes do roteiro, sem silêncio sobrando e com o volume igualado (3.3). O teste de presença passa.
- [ ] A fase 2 tem de novo o prazo de 3 s, com a contagem falada (ou, se a equipe decidir o contrário, `fim1_fase2` foi regravado: 6.0).
- [ ] `node --test` passa inteiro.
- [ ] Nenhuma instrução da seção 6.3 aparece escrita com as falas ligadas; com `?falas=0`, todas voltam.
- [ ] Cada uma das 9 cabines toca o atleta certo só quando a pessoa para em frente a ela.
- [ ] Os controles falados batem com o dispositivo (Quest ou computador).
- [ ] O pênalti segue trave esquerda → trave direita → apito, com 4 s a partir do apito, sem pulso de luz e sem voz durante a cobrança.
- [ ] A transição campo → túnel escurece, toca a despedida, pode ser pulada e entra no túnel sem nenhuma mudança no conteúdo dele.
- [ ] Nada trava se um arquivo de fala faltar: o texto antigo aparece e o jogo segue.
- [ ] `docs/EVENTOS.md`, `docs/MAPA-SONORO.md`, `docs/TESTES.md` e o `README.md` estão atualizados.

---

## 13. Ordem sugerida (um commit por etapa)

1. Commit dos áudios como vieram do Azure (seção 1).
2. Renomear o narrador (3.2) e processar os 86 arquivos (3.3), com o script em `tools/`.
3. `CONFIG.falas` + `fala` nos atletas + teste de presença (3.4).
4. `src/logic/falas.js` + `tests/falas.test.js`.
5. System `locutor` + `sons.abaixarFundo` + eventos `fala-inicio` / `fala-fim`.
6. Vestiário: introdução, `cabines-faladas`, venda e escuro (6.2).
7. Fase 1 + resultados de chute + segurança e espiar (`visao-alterada`).
8. Telas de fim de fase + prazo de 3 s da fase 2 (6.0) + contagem.
9. Fase 3: roteiro, prazo, pulso desligado e espera pela voz (6.1).
10. Ficha, replay e transição para o túnel (7).
11. Textos escondidos com plano B (6.3).
12. Documentação (11) e a rodada de testes manuais (10).
