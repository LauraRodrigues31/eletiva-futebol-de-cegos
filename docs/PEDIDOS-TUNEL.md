# Pedidos para o Túnel do Tempo (sons e imagens)

O que falta gerar ou procurar para o túnel novo. Cada item tem o **nome exato do arquivo** e onde ele entra. Quando o arquivo estiver em `src/assets/audios/` ou `src/assets/tunel/`, o código liga sozinho (o nome já está previsto).

Regras para tudo que for gerado:

- **Nada de imitar pessoa real.** Vozes e rostos genéricos. Nada de "voz do Ricardinho", "rosto do Nonato".
- **Recriação é recriação.** Todo material gerado por IA aparece no túnel com a etiqueta "Recriação (IA)". Anote a ferramenta usada (Gemini, Veo, ElevenLabs…).
- **Sem música.** Nenhum som com trilha ou música de fundo.
- **Formato dos sons:** MP3, 44,1 kHz. Os laços (ambientes) com 30 a 60 s, sem fade no começo nem no fim (o código emenda o fim no começo). Os sons curtos com no máximo 0,1 s de silêncio antes.

Prioridade: **A** primeiro (é o que mais muda a experiência), depois **B**, depois **C**.

---

## A. Sons

| # | Arquivo | Onde toca | Prompt (ElevenLabs Sound Effects, ou Veo pedindo "only ambient sound") |
|---|---|---|---|
| A1 | `voy1.mp3` | Saída: o camisa 10 avisa que vai na bola | Voz masculina adulta gritando "Voy!" uma vez, curto e forte, dentro de uma quadra esportiva, com um pouco de eco de ginásio. Português/espanhol, sem sotaque marcado. |
| A2 | `voy2.mp3` | Saída: o camisa 9 avisa que vai na bola | Igual ao A1, **outra voz**, um pouco mais grave e mais rouca. |
| A3 | `patio_criancas.mp3` (laço) | Pátio, anos 1950: em volta da pessoa | Crianças de 8 a 14 anos brincando num pátio de escola aberto, ao ar livre, chamando umas às outras ("aqui!", "passa!", "tô aqui!"), passos correndo em chão de terra, risadas, uma lata sendo chutada de vez em quando. Ambiente de recreio antigo, sem carros, sem música. Português do Brasil. |
| A4 | `sinal_escola.mp3` | Pátio: o fim do recreio | Sino de escola antiga, de metal, tocado à mão, 3 ou 4 badaladas, ao ar livre, com eco de pátio. |
| A5 | `ginasio_70.mp3` (laço) | Natal, 1978: a quadra | Ginásio esportivo pequeno e cheio de eco, público de umas 200 pessoas conversando baixo nas arquibancadas de concreto, bola batendo no chão de cimento ao longe, tênis rangendo. Sem música, sem locutor. |
| A6 | `radio_narrador.mp3` | Natal, 1978: o rádio | Locutor esportivo de rádio AM brasileiro dos anos 1970, voz masculina empolgada, com o texto exato abaixo. Som de rádio antigo (estreito, com chiado leve). **Texto:** "Atenção, ouvinte! Diretamente de Natal, no Rio Grande do Norte, as Olimpíadas das APAEs trazem uma novidade: o primeiro torneio de futebol de cinco do país!" (Não acrescente nada: só esse fato tem fonte.) |
| A7 | `torcida_shh.mp3` | Atenas: a torcida pedindo silêncio | Estádio com milhares de pessoas: primeiro barulho de torcida, depois todos fazendo "shhhhh" juntos e o estádio ficando em silêncio quase total. 6 a 8 segundos. |
| A8 | `chuva_estadio.mp3` (laço) | Paris: a chuva | Chuva moderada caindo num estádio aberto, gotas em lona e em cadeiras de plástico, torcida bem ao longe e abafada. Sem trovão. |
| A9 | `locutor_paris.mp3` | Paris: o locutor do estádio | Locutor de estádio em francês, voz masculina, sistema de som com eco de estádio. **Texto:** "Mesdames et messieurs, tirs au but. Brésil, Argentine." |

## B. Imagens das paredes (recriações)

As paredes de cada memória viram o lugar. Onde existe foto real, eu uso a real (já achei no Wikimedia Commons: Instituto Padre Chico, Instituto Benjamin Constant, Rio 2016, Paris 2024). Onde não existe, preciso de uma imagem recriada.

Formato: **panorâmica bem larga (proporção 4:1, por exemplo 4096 × 1024)**, câmera na altura dos olhos, sem pessoas em primeiro plano, sem texto escrito, sem logotipos. JPG.

| # | Arquivo | Memória | Prompt (Gemini / Imagen) |
|---|---|---|---|
| B1 | `patio_1950.jpg` | Pátio, anos 1950 | Fotografia panorâmica antiga, preto e branco levemente sépia, de um pátio interno de um instituto de ensino no Brasil nos anos 1950: chão de terra batida, muro baixo caiado com reboco descascando, prédio de dois andares com janelas altas de madeira ao fundo, árvores grandes (mangueira, ipê), um banco de madeira. Luz de tarde. Granulação de filme. Sem pessoas. |
| B2 | `ginasio_1978.jpg` | Natal, 1978 | Fotografia panorâmica colorida desbotada, estilo anos 1970, do interior de um ginásio poliesportivo brasileiro: quadra de cimento pintada de verde com linhas brancas, arquibancada de concreto de um lado, paredes de tijolo aparente e cobogós, telhado de estrutura metálica, luz entrando pelos cobogós. Sem pessoas. |
| B3 | `obra_cegas.jpg` | Futebol de cegas | (Opcional) Fotografia panorâmica de uma quadra de futebol de cinco coberta, moderna, com as bandas laterais azuis, gols de futsal, luz branca de ginásio. Sem pessoas. |

### B4. Atenas 2004: a final recriada (para o telão)

Não existe foto livre da final Brasil × Argentina de 2004. Hoje os telões mostram duas fotos reais dos Jogos de 2004: um jogo de futebol de 5 (Argentina × Grécia) e a cerimônia de abertura. Se quiser a final, recrie com IA. Ela entra num telão com a etiqueta **"Recriação (IA)"** no crédito.

| # | Arquivo | Formato | Prompt (Gemini / Imagen) |
|---|---|---|---|
| B4 | `atenas_final_recriacao.jpg` | 16:9 (1920 × 1080), JPG | Fotografia noturna no estilo de foto de agência de 2004, de um jogo de futebol de cinco para cegos num estádio pequeno ao ar livre na Grécia. Em primeiro plano, de costas, um jogador de camisa amarela e calção azul, com uma venda preta nos olhos, prestes a chutar um pênalti. No gol de futsal, um goleiro de uniforme escuro. Atrás do gol, um homem de pé. Arquibancadas lotadas, com bandeiras verde e amarela e azul-celeste e branca, e refletores acesos. Rostos não identificáveis. Sem números legíveis, sem logotipos, sem texto. |

Quando tiver o arquivo, me diga a ferramenta que usou. Ela vai no crédito, por exemplo: "Recriação (IA) · Gemini".

## V. Vídeos imersivos (Gemini / Veo)

O vídeo entra numa **tela curva em volta da pessoa** (quase um quarto da volta, 7 m de altura), tocando mudo e em laço; o som continua vindo da cena. Cada vídeo leva a etiqueta **"Recriação (IA) · Veo"** no crédito.

**Regra que não muda:** o vídeo de IA mostra **o lugar e o clima**, nunca os atletas de verdade. Nada de pedir "Ricardinho", "Jefinho", "seleção brasileira de 2024" nem rosto de jogador: recriar uma pessoa real com IA é falsificar a pessoa, e o próprio Gemini recusa. Os atletas que a narração cita aparecem por **fotos reais com licença**, na hora em que o nome é dito.

Formato: **16:9, 8 s, MP4**, câmera **parada** (ou um travelling bem lento), sem cortes, sem texto, sem logotipos, rostos não identificáveis. Peça para o fim emendar no começo (laço).

| # | Arquivo | Memória | Prompt (Veo) |
|---|---|---|---|
| V1 | `paris_noite_chuva.mp4` | Paris 2024 | Plano geral fixo, à noite, de um pequeno estádio temporário de futebol montado aos pés da Torre Eiffel iluminada, em Paris. Chuva fina caindo na luz dos refletores. Arquibancadas cheias, a torcida em silêncio total, muitas pessoas com o dedo indicador sobre os lábios. Gramado sintético azul vazio em primeiro plano. Clima tenso e contemplativo. Cinematográfico, realista, sem texto, sem logotipos, rostos não identificáveis, sem cortes. |
| V2 | `atenas_torcida_2004.mp4` | Atenas 2004 | Plano geral fixo, à noite, das arquibancadas lotadas de um estádio pequeno ao ar livre na Grécia, refletores acesos. A torcida, com bandeiras verde e amarela e azul-celeste e branca, está totalmente em silêncio e imóvel, olhando para o campo; no fim do vídeo, a torcida explode em comemoração, braços para cima. Aspecto de vídeo de TV de 2004, levemente granulado. Sem texto, sem logotipos, rostos não identificáveis. |
| V3 | `patio_1950.mp4` | Pátio, anos 1950 | Filme antigo em preto e branco, granulado, anos 1950, câmera parada e distante: o pátio de terra batida de uma escola no Brasil, muro caiado, árvores grandes. Ao longe, um grupo de meninos joga futebol com uma lata de metal, que rola e quica pelo chão. Vistos de longe e de costas, rostos não identificáveis. Luz de tarde. Sem texto. |

Quando tiver o arquivo, ponha em `src/assets/tunel/` e me diga a ferramenta (vai no crédito). Se o Veo gerar o vídeo com som, mande mesmo assim: vejo se o som serve para a cena.

## C. Perguntas e conferências

- **C1. Natal e futebol feminino.** A fonte que temos (TCC da UFU) diz que Natal 1978 foi o "primeiro torneio de futebol de cinco do país", sem falar em feminino. Se você tiver uma fonte sobre torneio feminino, mande o link.
- **C2. Branch de falas da Anna.** Quando ela der push, me avise. Preciso ver se ela gravou as narrações do túnel (`narracao1` a `narracao8`) ou só as falas do jogo.
- **C3. Vídeos reais.** Não precisa procurar vídeo no YouTube: não dá para usar sem licença. Só serve vídeo com licença livre (Creative Commons), por exemplo do Wikimedia Commons. Se você achar algum de futebol de cegos, mande o link que eu confiro.
