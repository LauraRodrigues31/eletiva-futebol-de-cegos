# Roteiro de falas: Peneira (futebol de cegos), versão 2

Este arquivo tem **todas as falas gravadas** da experiência, do vestiário até a transição para o Túnel do Tempo. São **79 arquivos de áudio**, em duas vozes:

- o **Técnico** (70 falas): conduz a peneira e ensina as regras do futebol de 5, os sons, os controles e as fases;
- o **Narrador** (9 falas): conta a história de cada atleta no vestiário, os dois goleiros incluídos.

As falas do Túnel do Tempo estão em [`ROTEIRO-FALAS-TUNEL.md`](ROTEIRO-FALAS-TUNEL.md).

**O que mudou na versão 2:**
- a fase 1 tem um chute só e ensina todos os sons, regras e controles;
- a fase 2 tem duas tentativas e a fase 3, três;
- o técnico ensina as regras oficiais do futebol de 5 ao longo do jogo: primeiro a regra real, depois o que fazer no jogo;
- não há mais seta no chão, nem falas sobre tirar a venda ou recolocar a bola;
- a fase 3 tem contagem regressiva de 4 segundos.

A lista do que saiu, mudou de nome ou é novo está no fim, em "Para a equipe".

---

## Instruções para a IA que vai gerar os áudios

1. **Um arquivo por fala.** Gere um áudio para cada bloco abaixo e salve com **o nome exato** indicado (minúsculas, sem acento, com `_`).
2. **Texto exato.** Use só o que está depois de `>` em cada bloco. Não leia o nome do arquivo, a voz, a duração nem a direção. Não acrescente, corte ou troque palavras. O texto já está escrito do jeito que deve soar: números por extenso e teclas soletradas (por exemplo, "dáblio, á, ésse e dê").
3. **Vozes.**
   - **Técnico:** voz **Thalita** (`pt-BR-ThalitaMultilingualNeural`, Azure), velocidade +10% e volume +50%. Os 70 arquivos SSML prontos, já com a voz e os ajustes de cada fala, estão em `docs/falas-azure/ssml-tecnico/`.
   - **Narrador:** as 9 falas **já estão gravadas**. Não regrave.
4. **Sem imitar ninguém.** Não clone nem imite a voz de nenhuma pessoa real, nem dos atletas citados.
5. **Formato:** MP3 mono. O Azure entrega 24 kHz, 160 kbps, e é isso que o jogo usa, depois de `tools/processar-falas.sh` cortar o silêncio e igualar o volume.
6. **Duração máxima.** Cada bloco tem um "máx." Algumas falas tocam no meio da jogada e precisam caber no tempo. Se passar, gere de novo um pouco mais rápido; se ainda passar, anote.
7. **Conferência.** O técnico precisa terminar com **70 arquivos**; com o narrador, são **79** (lista completa no fim).

---

## As vozes

### Técnico

- **Quem é:** quem comanda o treino da seleção e conduz a peneira. A voz é a da Thalita, e nenhuma fala diz o gênero do personagem (ele se apresenta como "eu comando o treino de hoje").
- **Timbre e tom:** firme, calorosa e confiante, com um sorriso na voz. Fala como quem treina um time, de igual para igual: direta, encorajadora e bem-humorada.
- **Nunca:** fala com pena, infantiliza ou dramatiza a cegueira. A venda é equipamento esportivo; o tom é de desafio, não de superação.
- **Quando ensina uma regra:** um pouco mais devagar e didática, como quem explica no quadro antes do treino.
- **Ritmo:** médio. Mais rápido e enérgico nas falas de resultado e na contagem. Na fase 3 (pênalti), mais baixo e contido, como quem fala perto do ouvido com o estádio em silêncio.

### Narrador

- **Quem é:** a voz que apresenta os atletas no vestiário. Tom de documentário esportivo: respeitoso e admirado, valorizando nomes, cidades e conquistas.
- **Nunca:** dramatiza a perda da visão. Ela é um fato da história, dito com naturalidade.

---

## Pronúncia

| Palavra | Como soa |
|---|---|
| voy | VÓI (no SSML, já vai com `<sub alias="vói">`) |
| guizo | GUI-zo (o "u" não soa) |
| grip | GRIP (como em inglês) |
| Shift / Enter / Esc | como em inglês: "xíft", "ênter", "ésqui" |
| replay | ri-PLEI |
| Jefinho, Ricardinho, Orocó, Pinhais, Gurjão, Cabaceiras, APACE | como na versão 1 (falas do narrador, já gravadas) |

---

## Convenções dos nomes

- **`_quest` e `_pc`:** falas sobre controles têm duas versões. `_quest` é para quem joga com os óculos Meta Quest; `_pc`, para quem joga no computador. O jogo escolhe a certa.
- **`_0`, `_1`, `_2`...:** o número de gols. O jogo toca o arquivo que corresponde ao placar.
- **Prefixos:**
  - `vest_` vestiário, `atleta_` cabines dos atletas;
  - `f1_`, `f2_`, `f3_` fases 1, 2 e 3, `res_` resultado de um chute, `cont_` contagem;
  - `fim1_` e `fim2_` telas entre fases, `fim_` comum às duas;
  - `ficha_` e `replay_` resultado final, `tunel_` transição para o túnel, `seg_` segurança, `dica_` dicas.


---

## 1. Vestiário (Técnico)

**`vest_01_seguranca_quest.mp3`** · Técnico · máx. 14 s
*Direção:* calma e séria, sem assustar: é um cuidado, não um aviso de perigo.
> Antes de tudo: confira se tem espaço livre à sua volta e se alguém está acompanhando você. Daqui a pouco, você vai jogar de olhos vendados.

**`vest_02_boas_vindas.mp3`** · Técnico · máx. 36 s
*Direção:* acolhedora e animada, como quem recebe alguém no centro de treinamento.
> Boas-vindas à peneira da seleção brasileira de futebol de cegos! Eu comando o treino de hoje e vou acompanhar você até o último pênalti. No futebol de cinco, cada time entra em quadra com cinco atletas: quatro na linha e um goleiro, que enxerga. Este é o vestiário da seleção, e cada cabine é de um atleta de verdade: pare na frente de uma delas para conhecer a história de quem joga ali. Quando quiser começar a partida, é só voltar para a sua cabine, a de número nove, com a luz amarela, e pegar a venda.

**`vest_03_controles_quest.mp3`** · Técnico · máx. 10 s
*Direção:* prática e tranquila.
> Para andar, ande de verdade, com passos curtos. Para olhar em volta, é só virar a cabeça.

**`vest_03_controles_pc.mp3`** · Técnico · máx. 14 s
*Direção:* prática e tranquila; soletre as teclas com clareza.
> Para andar, use as teclas dáblio, á, ésse e dê. Para olhar em volta, clique na tela e mova o mouse. A tecla Esc solta o mouse.

**`vest_04_sua_cabine_quest.mp3`** · Técnico · máx. 16 s
*Direção:* um convite, com um pouco de expectativa.
> Esta é a sua cabine, a de número nove, com a luz amarela. A sua venda está no banco. Quando quiser começar, aponte o controle para ela e aperte o gatilho.

**`vest_04_sua_cabine_pc.mp3`** · Técnico · máx. 16 s
*Direção:* um convite, com um pouco de expectativa.
> Esta é a sua cabine, a de número nove, com a luz amarela. A sua venda está no banco. Quando quiser começar, mire nela com o centro da tela e clique.

**`vest_06_venda.mp3`** · Técnico · máx. 16 s
*Direção:* firme e orgulhosa: primeiro a regra do esporte, depois o combinado do jogo.
> No futebol de cinco, todo jogador de linha usa tampões nos dois olhos e uma venda por cima. Assim, ninguém leva vantagem, e tocar na venda durante o jogo é falta. Aqui também: a partir de agora, a venda fica até o fim.

**`vest_07_entrada_estadio.mp3`** · Técnico · máx. 6 s
*Direção:* mais baixa e próxima, quase em segredo. Toca no escuro, com o estádio crescendo.
> Escute o estádio. Quando a bola rolar, ele vai ficar em silêncio por você.


---

## 2. Cabines dos atletas (Narrador)

Estas 9 falas **já estão gravadas** (`src/assets/audios/narrador/`). Não é preciso regravar.

O vestiário tem 8 jogadores de linha e 2 goleiros, como a convocação da seleção (Paris 2024 levou 8 + 2). As cabines de Cássio e Tiago Paraná deram lugar às dos goleiros **Luan** (camisa 1) e **Matheus** (camisa 12), com uniforme verde e luvas no banco no lugar da venda, porque o goleiro enxerga (cada goleiro tem luvas de uma cor). Os SSML das falas dos goleiros estão em `docs/falas-azure/ssml-narrador-goleiros/`.

**`atleta_mizael.mp3`** · Narrador · máx. 45 s
*Direção:* respeito por um pioneiro; destaque para "melhor do mundo" e "primeiro ouro".
> Esta é a cabine de Mizael Conrado. Ele nasceu com catarata congênita e, aos nove anos, teve um descolamento de retina. Em mil novecentos e noventa e oito, foi eleito o melhor jogador de futebol de cegos do mundo. Estava na seleção que ganhou o primeiro ouro paralímpico da modalidade, em Atenas, em dois mil e quatro, e ganhou de novo em Pequim, quatro anos depois. Fora de campo, virou advogado e presidiu o Comitê Paralímpico Brasileiro de dois mil e dezessete a dois mil e vinte e quatro.

**`atleta_jefinho.mp3`** · Narrador · máx. 40 s
*Direção:* admiração e um toque de brincadeira em "Pelé paralímpico"; o fecho em Paris é o ponto alto.
> Esta é a cabine do Jefinho, Jeferson Gonçalves, de Candeias, na Bahia. Ele nasceu com glaucoma e, aos sete anos, já não enxergava. A paixão pelo futebol veio com a final da Copa do Mundo de mil novecentos e noventa e oito, em Paris. Chamado de Pelé paralímpico, ganhou quatro ouros seguidos, de Pequim, em dois mil e oito, até Tóquio. Em dois mil e vinte e quatro, de volta a Paris, foi dele o gol do bronze contra a Colômbia.

**`atleta_ricardinho.mp3`** · Narrador · máx. 38 s
*Direção:* a virada da história em "passou a sonhar de novo"; termine com força.
> Esta é a cabine do Ricardinho, Ricardo Alves, de Osório, no Rio Grande do Sul. Ele perdeu a visão aos oito anos e achou que nunca mais ia jogar bola. Aos dez, um professor o convidou para uma escolinha de futebol de cegos, e ele passou a sonhar de novo. Virou capitão da seleção, ganhou quatro ouros paralímpicos e foi eleito três vezes o melhor jogador do mundo.

**`atleta_nonato.mp3`** · Narrador · máx. 40 s
*Direção:* narre o gol de Tóquio como um lance: o drible, a batida e o placar.
> Esta é a cabine do Nonato, Raimundo Nonato, de Orocó, em Pernambuco. Ele nasceu com uma doença na retina. Amava futebol e organizava campeonatos, mas nunca tinha jogado em campo, até que um amigo o chamou para conhecer a bola com guizo. Começou aos vinte e três anos e ganhou três ouros paralímpicos. Na final de Tóquio, contra a Argentina, driblou a defesa e bateu de canhota: um a zero, Brasil, gol do Nonato.

**`atleta_luan.mp3`** · Narrador · máx. 45 s
> Esta é a cabine do goleiro Luan Lacerda, de João Pessoa. Repare: no banco dele não tem venda, tem luvas. No futebol de cinco, o goleiro joga sem venda, só pode usar as mãos dentro da sua pequena área e orienta a defesa pela voz. Luan começou no futsal como jogador de linha e acabou indo para o gol. Conheceu o futebol de cegos aos vinte anos e, no mesmo ano, já estava na seleção. É campeão paralímpico no Rio e em Tóquio. Em Paris, na disputa de pênaltis da semifinal, defendeu uma cobrança da Argentina, e voltou para casa com o bronze.

**`atleta_matheus.mp3`** · Narrador · máx. 45 s
> Esta é a cabine do goleiro Matheus Bumussa, de Campina Grande, na Paraíba. Ele já era goleiro no futsal quando um amigo o chamou para o futebol de cegos. Chegou à seleção em dois mil e dezoito, foi campeão paralímpico em Tóquio e bronze em Paris. Em dois mil e vinte e três, foi campeão parapan-americano em Santiago, no Chile. Ele conta que sempre perguntam se ele é cego. Não é: o goleiro é o único do time que joga sem venda, e Matheus aproveita a pergunta para explicar a modalidade.

**`atleta_jardiel.mp3`** · Narrador · máx. 38 s
*Direção:* empolgação crescendo até a última frase, que fala direto com quem está ouvindo.
> Esta é a cabine do Jardiel Vieira, ala maranhense. Ele estreou em Paralimpíadas em Tóquio, aos vinte e cinco anos, e voltou com o ouro e com o primeiro gol dele nos Jogos, contra a França. Em Paris, em dois mil e vinte e quatro, um pênalti dele rodou o mundo: antes do chute, o chamador bate nas duas traves, e ele chuta entre os dois sons. É exatamente o que você vai tentar fazer hoje.

**`atleta_marquinhos.mp3`** · Narrador · máx. 40 s
*Direção:* destaque para "o único"; a convocação às pressas tem um quê de cinema.
> Esta é a cabine do Marquinhos, Marcos Felipe, de Gurjão, na Paraíba. Ele foi o único atleta presente nos quatro primeiros ouros paralímpicos do Brasil: Atenas, Pequim, Londres e Rio. Na final de Pequim, contra a China, fez um dos gols da vitória por dois a um. E no Rio, foi chamado às pressas, onze dias antes dos Jogos, para o lugar de um colega machucado. Saiu de lá tetracampeão.

**`atleta_damiao.mp3`** · Narrador · máx. 40 s
*Direção:* respeito pela longevidade; "aos quarenta e sete anos" com admiração.
> Esta é a cabine do Damião Robson, de Cabaceiras, na Paraíba. Ele perdeu a visão aos dezesseis anos, num acidente, e começou no futebol de cegos aos dezoito. Defendeu a seleção a partir de dois mil e quatro e ganhou quatro ouros paralímpicos: Atenas, Pequim, Rio e Tóquio. Em dois mil e vinte e dois, aos quarenta e sete anos, foi dele o gol que deu o título brasileiro à APACE, de João Pessoa, numa disputa de pênaltis.


---

## 3. Fase 1: o chute de treino (Técnico)

A fase 1 agora tem **um chute só**, e ele ensina tudo. A ordem segue a regra pedida: primeiro o técnico apresenta cada som e a regra real que vem com ele; só depois explica as ajudas do treino (ondas no chão e luz nas traves), avisando que elas somem nas próximas fases; e só então manda ir até a bola. Não existe mais seta no chão.

**`f1_01_campo.mp3`** · Técnico · máx. 18 s
*Direção:* energia de começo de treino.
> Pronto: você está em campo, no centro da área e de frente para o gol. Esta é a fase um, um chute só, de treino, sem valer ponto. Antes dele, eu vou apresentar os sons do jogo e as regras que vêm com cada um.

**`f1_02_apito.mp3`** · Técnico · máx. 12 s
*Direção:* explicativa; o "Ouviu?" é leve.
> Ouviu o apito? É o árbitro. No jogo oficial, ele apita para a bola rolar e para parar o jogo. Aqui, o apito abre cada tentativa.

**`f1_03_guizo.mp3`** · Técnico · máx. 16 s
*Direção:* explicativa, com calma.
> No futebol de cinco, a bola tem guizos por dentro. Quando ela rola, faz barulho, e é por esse som que os atletas sabem onde ela está. Parada, ela fica em silêncio, como agora, bem na sua frente.

**`f1_04_chamador.mp3`** · Técnico · máx. 30 s
*Direção:* didática; uma pausa leve entre "esquerda" e "direita", como as duas batidas.
> No jogo, três pessoas orientam os atletas pela voz: o goleiro, que enxerga, orienta a defesa; o técnico, na lateral, orienta o meio do campo; e o chamador, atrás do gol adversário, orienta o ataque. Aqui, quem fala com você é o chamador. Ele bate na trave esquerda, depois na direita. O gol está bem no meio das duas batidas.

**`f1_05_banda.mp3`** · Técnico · máx. 22 s
*Direção:* explicativa; a última frase é um cuidado.
> Nas laterais do campo há bandas, paredes de um metro a um metro e vinte de altura, de um gol ao outro. Por isso, a bola não sai pela lateral. Aqui, a mão batendo na banda marca o limite da sua área: se ouvir esse som do seu lado, volte para o centro.

**`f1_06_torcida.mp3`** · Técnico · máx. 18 s
*Direção:* com um sorriso na última frase.
> E a torcida? Enquanto a bola rola, o estádio fica em silêncio, e o locutor pede isso ao público, para os atletas ouvirem o guizo. A festa fica para o gol. Aqui também: se você marcar, vai ouvir a torcida.

**`f1_07_ajudas.mp3`** · Técnico · máx. 22 s
*Direção:* clara; uma pausa antes de "Nas próximas fases".
> Agora, as ajudas, que só existem neste primeiro chute. As ondas azuis no chão estão embaixo da bola e mostram onde ela está. E a luz que corre pelas traves mostra o gol, junto com as batidas do chamador. Nas próximas fases, elas somem: aproveite para ligar cada luz ao som dela.

**`f1_08_andar_quest.mp3`** · Técnico · máx. 6 s
*Direção:* convite, calma.
> Agora, vá até a bola, andando devagar, com passos curtos.

**`f1_08_andar_pc.mp3`** · Técnico · máx. 10 s
*Direção:* convite, calma; soletre as teclas com clareza.
> Agora, vá até a bola com as teclas dáblio, á, ésse e dê. Segurando Shift, você anda mais devagar.

**`f1_09_bussola_pc.mp3`** · Técnico · máx. 9 s
*Direção:* dica rápida.
> No computador, a seta azul na borda da tela mostra para que lado girar para achar a bola.

**`f1_10_preparar_quest.mp3`** · Técnico · máx. 10 s
*Direção:* comemorando o "chegou" e logo passando a instrução.
> Chegou na bola! Aperte o botão lateral do controle, o grip, para preparar o chute. O controle vai vibrar.

**`f1_10_preparar_pc.mp3`** · Técnico · máx. 6 s
*Direção:* comemorando o "chegou" e logo passando a instrução.
> Chegou na bola! Aperte a tecla É para preparar o chute.

**`f1_11_mirar_chutar_quest.mp3`** · Técnico · máx. 11 s
*Direção:* foco; "Mirou?" é uma pergunta curta, com expectativa.
> Chute preparado. Aponte o controle para o gol: o círculo branco mostra para onde a bola vai. Mirou? Aperte o gatilho.

**`f1_11_mirar_chutar_pc.mp3`** · Técnico · máx. 11 s
*Direção:* foco; "Mirou?" é uma pergunta curta, com expectativa.
> Chute preparado. Mire com o mouse: o círculo branco mostra para onde a bola vai. Mirou? Clique, ou aperte a barra de espaço.

**`f1_12_chamador_rapido.mp3`** · Técnico · máx. 8 s
*Direção:* baixa, como quem aponta um detalhe.
> Repare: com o chute preparado, o chamador bate mais rápido, para ajudar na mira.

**`dica_f1_perdido.mp3`** · Técnico · máx. 7 s
*Direção:* ajuda tranquila, sem pressa.
> Procure as ondas azuis no chão: a bola está no meio delas.


---

## 4. Resultado de cada chute, em todas as fases (Técnico)

Tocam logo depois do chute, enquanto aparece "GOL!" ou "Não foi gol". **Precisam ser curtas.**

**`res_gol_primeiro.mp3`** · Técnico · máx. 4 s
*Direção:* comemoração, e depois uma frase rápida de quem ensina.
> Gol! Ouviu a festa? Só no gol a torcida grita.

**`res_gol_1.mp3`** · Técnico · máx. 2,5 s
*Direção:* comemoração curta.
> Gol! Isso!

**`res_gol_2.mp3`** · Técnico · máx. 2,5 s
*Direção:* comemoração curta.
> Golaço! Mandou bem!

**`res_gol_3.mp3`** · Técnico · máx. 2,5 s
*Direção:* comemoração curta.
> É gol! Que chute!

**`res_erro_fora.mp3`** · Técnico · máx. 4 s
*Direção:* sem lamento; corrige e segue.
> Passou do lado. Mire no meio das duas batidas.

**`res_erro_alto.mp3`** · Técnico · máx. 4 s
*Direção:* sem lamento; corrige e segue.
> Por cima do travessão. Mire mais baixo.

**`res_erro_trave.mp3`** · Técnico · máx. 3 s
*Direção:* "foi por pouco" com empolgação.
> Na trave! Foi por pouco.

**`res_erro_curta.mp3`** · Técnico · máx. 4 s
*Direção:* sem lamento; corrige e segue.
> Parou antes do gol. Mire mais longe, nas traves.

**`res_erro_saiu.mp3`** · Técnico · máx. 4 s
*Direção:* bem-humorada.
> Lado errado! O gol fica onde soam as batidas.

**`res_erro_tempo_f2.mp3`** · Técnico · máx. 4 s
*Direção:* rápida, sem bronca.
> Acabou o tempo! Depois de preparar, chute logo.

**`res_erro_tempo_f3.mp3`** · Técnico · máx. 4 s
*Direção:* baixa e contida (pênalti).
> Passaram os quatro segundos. Depois do apito, vá direto.


---

## 5. Fim do treino (Técnico)

O jogo escolhe o placar pelo resultado do único chute do treino (0 ou 1 gol). Depois toca a regra nova (`fim1_regras`), a explicação da fase 2 (`fim1_fase2`) e, por fim, `fim_continuar_quest` ou `fim_continuar_pc`.

**`fim1_placar_0.mp3`** · Técnico · máx. 5 s
*Direção:* leve, sem pena.
> Fim do treino. Não entrou, mas treino é para isso.

**`fim1_placar_1.mp3`** · Técnico · máx. 4 s
*Direção:* animada.
> Fim do treino. Gol logo no primeiro chute!

**`fim1_regras.mp3`** · Técnico · máx. 24 s
*Direção:* explicativa; destaque para a palavra "voy".
> Antes da fase dois, mais uma regra. No jogo de verdade, a bola quase nunca está parada, e vários atletas vão atrás dela ao mesmo tempo. Por isso, quem vai buscar ou disputar a bola precisa avisar, falando voy, que quer dizer vou, em espanhol. Quem não avisa comete falta. É uma regra de segurança: assim, ninguém se choca no escuro.

**`fim1_fase2.mp3`** · Técnico · máx. 34 s
*Direção:* clara e motivadora; uma pausa leve antes de "só o som".
> Na fase dois, que vale pontos, a bola anda sozinha pela área, e você vai segui-la pelo som do guizo rolando. Perto de você, ela anda mais devagar. Sem ondas e sem luz nas traves: só o som. Quando alcançar a bola e preparar o chute, ela para, e você tem três segundos para chutar. Eu conto em voz alta. São duas bolas. O gol vale mais, mas chegar rápido e mirar no meio do gol também somam pontos.

**`fim_continuar_quest.mp3`** · Técnico · máx. 8 s
*Direção:* convite tranquilo.
> Quando quiser seguir, aponte o controle para o botão Entendido e aperte o gatilho.

**`fim_continuar_pc.mp3`** · Técnico · máx. 7 s
*Direção:* convite tranquilo.
> Quando quiser seguir, clique no botão Entendido, ou aperte Enter.


---

## 6. Fase 2: bola em movimento (Técnico)

**`f2_01_intro.mp3`** · Técnico · máx. 7 s
*Direção:* energia de jogo valendo.
> Fase dois, valendo pontos. Escute o guizo rolando e vá atrás da bola.

**`f2_02_volte.mp3`** · Técnico · máx. 2 s
*Direção:* urgente, sem bronca.
> Volte para a bola!

**`f2_03_ultima_bola.mp3`** · Técnico · máx. 3 s
*Direção:* subindo o desafio.
> Última bola da fase dois.

**`dica_f2_perdido.mp3`** · Técnico · máx. 12 s
*Direção:* calma, quase didática; dá tempo de a pessoa fazer o que ouve.
> Pare um instante e escute. Vire a cabeça devagar até o guizo soar igual nos dois ouvidos: aí, a bola está na sua frente.


---

## 7. Contagem regressiva, fases 2 e 3 (Técnico)

Fase 2: começa quando a pessoa prepara o chute (3 s: "Três!", "Dois!", "Um!"). Fase 3: começa no apito (4 s: "Quatro!", "Três!", "Dois!", "Um!"). Uma palavra por segundo.

**`cont_4.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Quatro!

**`cont_3.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Três!

**`cont_2.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Dois!

**`cont_1.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Um!


---

## 8. Fim da fase 2 (Técnico)

A fase 2 tem **duas** tentativas, então o placar vai de 0 a 2. Depois toca a regra (`fim2_regras`), a explicação da fase 3 (`fim2_fase3`) e `fim_continuar_quest` ou `fim_continuar_pc` (seção 5).

**`fim2_placar_0.mp3`** · Técnico · máx. 6 s
*Direção:* encorajadora.
> Fim da fase dois. Nenhum gol nessa, mas ainda tem o pênalti.

**`fim2_placar_1.mp3`** · Técnico · máx. 5 s
> Fim da fase dois. Um gol, valendo pontos.

**`fim2_placar_2.mp3`** · Técnico · máx. 5 s
*Direção:* impressionada de verdade.
> Fim da fase dois. Duas bolas, dois gols! Impressionante.

**`fim2_regras.mp3`** · Técnico · máx. 40 s
*Direção:* séria e didática, sem pressa: são muitas regras.
> Agora, as regras do pênalti. No futebol de cinco, cada time pode cometer quatro faltas por tempo. Da quinta em diante, toda falta vira um tiro livre da marca de oito metros, sem barreira. O pênalti comum é batido da marca de seis metros. No gol, o goleiro enxerga, mas só pode usar as mãos dentro da área dele: se sair para jogar fora dela, é pênalti. Na cobrança, o chamador orienta quem vai bater, e o chute precisa sair em até quatro segundos. E, quando um jogo empatado vai para os pênaltis, cada time bate três.

**`fim2_fase3.mp3`** · Técnico · máx. 32 s
*Direção:* mais séria e concentrada; a última frase, mais baixa.
> Na fase três, você bate três pênaltis, como numa disputa. Você começa de frente para a bola, parada na marca. Primeiro, o chamador bate na trave esquerda e, depois, na direita: guarde onde elas estão. Então, o árbitro apita. A partir do apito, você tem quatro segundos para ir até a bola, preparar e chutar, e eu conto em voz alta. Sem luz, sem aviso quando chegar na bola, e com o estádio em silêncio.


---

## 9. Fase 3: pênaltis (Técnico)

Voz **baixa e próxima**, como quem fala no ouvido com o estádio em silêncio. A contagem dos 4 segundos está na seção 7.

**`f3_01_intro.mp3`** · Técnico · máx. 7 s
> Fase três: pênaltis. Estádio em silêncio. A bola está bem na sua frente.

**`f3_02_segundo_penalti.mp3`** · Técnico · máx. 2 s
> Segundo pênalti.

**`f3_03_ultimo_penalti.mp3`** · Técnico · máx. 3 s
> Último pênalti. Concentração.


---

## 10. Ficha final e replay (Técnico)

O placar soma as fases que valem ponto: 2 chutes da fase 2 + 3 da fase 3 = **5 chutes** (0 a 5 gols).

**`ficha_placar_0.mp3`** · Técnico · máx. 9 s
*Direção:* leve e bem-humorada, sem pena.
> Nas fases que valiam pontos, você não marcou em cinco chutes. Ninguém disse que seria fácil.

**`ficha_placar_1.mp3`** · Técnico · máx. 7 s
> Nas fases que valiam pontos, você fez um gol em cinco chutes.

**`ficha_placar_2.mp3`** · Técnico · máx. 7 s
> Nas fases que valiam pontos, você fez dois gols em cinco chutes.

**`ficha_placar_3.mp3`** · Técnico · máx. 8 s
> Nas fases que valiam pontos, você fez três gols em cinco chutes. Mais da metade!

**`ficha_placar_4.mp3`** · Técnico · máx. 8 s
> Nas fases que valiam pontos, você fez quatro gols em cinco chutes. Muito bom!

**`ficha_placar_5.mp3`** · Técnico · máx. 8 s
*Direção:* impressionada de verdade.
> Nas fases que valiam pontos, você fez cinco gols em cinco chutes. Aproveitamento perfeito!

**`ficha_01_mensagem.mp3`** · Técnico · máx. 40 s
*Direção:* sincera, mais devagar; é a mensagem principal da experiência. Sem sermão.
> Você teve alguns minutos de treino. Uma partida oficial tem dois tempos de vinte minutos, numa quadra de cerca de quarenta por vinte metros, sempre com o estádio em silêncio enquanto a bola rola. Os atletas da seleção treinam há anos para ouvir o guizo, o chamador e as traves. Isto foi um exercício de um esporte, não uma amostra de como é ser cego. Se quiser conhecer esses atletas de perto, assista ao documentário Futebol de Cegos: O Jogo Mais Difícil.

**`ficha_continuar_quest.mp3`** · Técnico · máx. 5 s
> Para ver o replay das suas jogadas, aperte o gatilho.

**`ficha_continuar_pc.mp3`** · Técnico · máx. 6 s
> Para ver o replay das suas jogadas, aperte Enter ou clique em Continuar.

**`replay_01_quest.mp3`** · Técnico · máx. 17 s
*Direção:* descontraída, como quem revê o jogo com o time.
> Este é o replay, visto do alto. O boneco azul é você, e a linha amarela é o seu chute. Mexa a alavanca para os lados para trocar de jogada. Quando terminar, aperte o gatilho.

**`replay_01_pc.mp3`** · Técnico · máx. 17 s
*Direção:* descontraída, como quem revê o jogo com o time.
> Este é o replay, visto do alto. O boneco azul é você, e a linha amarela é o seu chute. Use as setas para a esquerda e para a direita para trocar de jogada. Quando terminar, aperte Enter.


---

## 11. Transição para o Túnel do Tempo (Técnico)

**`tunel_01_despedida.mp3`** · Técnico · máx. 19 s
*Direção:* despedida calorosa, mais lenta; a voz vai baixando até o "Escute", quase sussurrado.
> Bom trabalho em campo. Daqui em diante, eu deixo você com quem fez este jogo existir. Ele começou muito antes de você, nos pátios dos institutos para cegos, com latas e garrafas fazendo barulho. Escute.


---

## 12. Segurança, em qualquer fase de campo (Técnico)

**`seg_banda.mp3`** · Técnico · máx. 8 s
*Direção:* firme e calma; é um cuidado de segurança.
> Ouviu a mão na banda? É o limite da área. Volte um pouco para o centro.


---

## Lista completa para conferência (79 arquivos)

| # | Arquivo | Voz |
|---|---|---|
| 1 | `vest_01_seguranca_quest.mp3` | Técnico |
| 2 | `vest_02_boas_vindas.mp3` | Técnico |
| 3 | `vest_03_controles_quest.mp3` | Técnico |
| 4 | `vest_03_controles_pc.mp3` | Técnico |
| 5 | `vest_04_sua_cabine_quest.mp3` | Técnico |
| 6 | `vest_04_sua_cabine_pc.mp3` | Técnico |
| 7 | `vest_06_venda.mp3` | Técnico |
| 8 | `vest_07_entrada_estadio.mp3` | Técnico |
| 9 | `atleta_mizael.mp3` | Narrador |
| 10 | `atleta_jefinho.mp3` | Narrador |
| 11 | `atleta_ricardinho.mp3` | Narrador |
| 12 | `atleta_nonato.mp3` | Narrador |
| 13 | `atleta_luan.mp3` | Narrador |
| 14 | `atleta_matheus.mp3` | Narrador |
| 15 | `atleta_jardiel.mp3` | Narrador |
| 16 | `atleta_marquinhos.mp3` | Narrador |
| 17 | `atleta_damiao.mp3` | Narrador |
| 18 | `f1_01_campo.mp3` | Técnico |
| 19 | `f1_02_apito.mp3` | Técnico |
| 20 | `f1_03_guizo.mp3` | Técnico |
| 21 | `f1_04_chamador.mp3` | Técnico |
| 22 | `f1_05_banda.mp3` | Técnico |
| 23 | `f1_06_torcida.mp3` | Técnico |
| 24 | `f1_07_ajudas.mp3` | Técnico |
| 25 | `f1_08_andar_quest.mp3` | Técnico |
| 26 | `f1_08_andar_pc.mp3` | Técnico |
| 27 | `f1_09_bussola_pc.mp3` | Técnico |
| 28 | `f1_10_preparar_quest.mp3` | Técnico |
| 29 | `f1_10_preparar_pc.mp3` | Técnico |
| 30 | `f1_11_mirar_chutar_quest.mp3` | Técnico |
| 31 | `f1_11_mirar_chutar_pc.mp3` | Técnico |
| 32 | `f1_12_chamador_rapido.mp3` | Técnico |
| 33 | `dica_f1_perdido.mp3` | Técnico |
| 34 | `res_gol_primeiro.mp3` | Técnico |
| 35 | `res_gol_1.mp3` | Técnico |
| 36 | `res_gol_2.mp3` | Técnico |
| 37 | `res_gol_3.mp3` | Técnico |
| 38 | `res_erro_fora.mp3` | Técnico |
| 39 | `res_erro_alto.mp3` | Técnico |
| 40 | `res_erro_trave.mp3` | Técnico |
| 41 | `res_erro_curta.mp3` | Técnico |
| 42 | `res_erro_saiu.mp3` | Técnico |
| 43 | `res_erro_tempo_f2.mp3` | Técnico |
| 44 | `res_erro_tempo_f3.mp3` | Técnico |
| 45 | `fim1_placar_0.mp3` | Técnico |
| 46 | `fim1_placar_1.mp3` | Técnico |
| 47 | `fim1_regras.mp3` | Técnico |
| 48 | `fim1_fase2.mp3` | Técnico |
| 49 | `fim_continuar_quest.mp3` | Técnico |
| 50 | `fim_continuar_pc.mp3` | Técnico |
| 51 | `f2_01_intro.mp3` | Técnico |
| 52 | `f2_02_volte.mp3` | Técnico |
| 53 | `f2_03_ultima_bola.mp3` | Técnico |
| 54 | `dica_f2_perdido.mp3` | Técnico |
| 55 | `cont_4.mp3` | Técnico |
| 56 | `cont_3.mp3` | Técnico |
| 57 | `cont_2.mp3` | Técnico |
| 58 | `cont_1.mp3` | Técnico |
| 59 | `fim2_placar_0.mp3` | Técnico |
| 60 | `fim2_placar_1.mp3` | Técnico |
| 61 | `fim2_placar_2.mp3` | Técnico |
| 62 | `fim2_regras.mp3` | Técnico |
| 63 | `fim2_fase3.mp3` | Técnico |
| 64 | `f3_01_intro.mp3` | Técnico |
| 65 | `f3_02_segundo_penalti.mp3` | Técnico |
| 66 | `f3_03_ultimo_penalti.mp3` | Técnico |
| 67 | `ficha_placar_0.mp3` | Técnico |
| 68 | `ficha_placar_1.mp3` | Técnico |
| 69 | `ficha_placar_2.mp3` | Técnico |
| 70 | `ficha_placar_3.mp3` | Técnico |
| 71 | `ficha_placar_4.mp3` | Técnico |
| 72 | `ficha_placar_5.mp3` | Técnico |
| 73 | `ficha_01_mensagem.mp3` | Técnico |
| 74 | `ficha_continuar_quest.mp3` | Técnico |
| 75 | `ficha_continuar_pc.mp3` | Técnico |
| 76 | `replay_01_quest.mp3` | Técnico |
| 77 | `replay_01_pc.mp3` | Técnico |
| 78 | `tunel_01_despedida.mp3` | Técnico |
| 79 | `seg_banda.mp3` | Técnico |

---

## Para a equipe (não é para a IA de voz)

### O que mudou desde a versão 1

Como a voz do técnico mudou (Thalita), **todas as falas do técnico precisam ser gravadas de novo**. As do narrador continuam valendo.

**Saíram** (apague estes arquivos de `src/assets/audios/tecnico/`):

| Arquivo | Por quê |
|---|---|
| `vest_05_lembrete_venda.mp3` | o caminho até a venda agora está em `vest_02_boas_vindas` |
| `f1_02_bola.mp3` | a seta saiu; as ondas agora estão em `f1_07_ajudas` |
| `f1_09_segundo_chute.mp3` | a fase 1 tem um chute só |
| `f1_10_extras_quest.mp3` | no jogo oficial não dá para tirar a venda nem recolocar a bola |
| `f1_10_extras_pc.mp3` | idem |
| `f1_11_ultimo_chute.mp3` | a fase 1 tem um chute só |
| `fim1_placar_2.mp3` | a fase 1 tem um chute só |
| `fim1_placar_3.mp3` | idem |
| `f2_03_segunda_bola.mp3` | a fase 2 tem duas bolas; a segunda é a última (`f2_03_ultima_bola`) |
| `dica_recolocar_quest.mp3` | não dá para recolocar a bola no jogo oficial |
| `dica_recolocar_pc.mp3` | idem |
| `fim2_placar_3.mp3` | a fase 2 tem duas tentativas |
| `ficha_placar_6.mp3` | agora são 5 chutes valendo (2 + 3) |
| `seg_espiando.mp3` | não dá para tirar a venda no jogo oficial |
| `seg_vendado.mp3` | idem |

**Mudaram de nome** (o texto pode ter mudado também):

| Antes | Agora |
|---|---|
| `f1_01_intro.mp3` | `f1_01_campo.mp3` |
| `f1_03_andar_quest.mp3` | `f1_08_andar_quest.mp3` |
| `f1_03_andar_pc.mp3` | `f1_08_andar_pc.mp3` |
| `f1_04_bussola_pc.mp3` | `f1_09_bussola_pc.mp3` |
| `f1_05_gol.mp3` | `f1_04_chamador.mp3` |
| `f1_06_preparar_quest.mp3` | `f1_10_preparar_quest.mp3` |
| `f1_06_preparar_pc.mp3` | `f1_10_preparar_pc.mp3` |
| `f1_07_mirar_chutar_quest.mp3` | `f1_11_mirar_chutar_quest.mp3` |
| `f1_07_mirar_chutar_pc.mp3` | `f1_11_mirar_chutar_pc.mp3` |
| `f1_08_chamador_rapido.mp3` | `f1_12_chamador_rapido.mp3` |
| `f2_04_ultima_bola.mp3` | `f2_03_ultima_bola.mp3` |

**Novas:** `f1_02_apito.mp3`, `f1_03_guizo.mp3`, `f1_05_banda.mp3`, `f1_06_torcida.mp3`, `f1_07_ajudas.mp3`, `fim1_regras.mp3`, `cont_4.mp3`, `fim2_regras.mp3`.

**Texto mudou, nome igual (ou já renomeada acima):** `vest_02_boas_vindas.mp3`, `vest_06_venda.mp3`, `f1_04_chamador.mp3`, `res_gol_primeiro.mp3`, `fim1_placar_0.mp3`, `fim1_placar_1.mp3`, `fim1_fase2.mp3`, `fim2_placar_2.mp3`, `fim2_fase3.mp3`, `ficha_placar_0.mp3`, `ficha_placar_1.mp3`, `ficha_placar_2.mp3`, `ficha_placar_3.mp3`, `ficha_placar_4.mp3`, `ficha_placar_5.mp3`, `ficha_01_mensagem.mp3`, `f1_08_andar_quest.mp3`, `f1_08_andar_pc.mp3`, `f1_09_bussola_pc.mp3`.

### Regras do futebol de 5 que o técnico ensina

Todas conferidas nas Leis do Jogo da IBSA 2025–2029 (https://www.blindfootball.in/storage/pdf/IBSA-Football-Laws-of-The-Game.pdf), salvo indicação.

| Regra | Onde aparece | Base |
|---|---|---|
| Cinco por time: quatro na linha e um goleiro, que pode enxergar | `vest_02_boas_vindas` | Leis 3 e 4 |
| Jogador de linha usa tampões nos dois olhos e venda; tocar na venda durante o jogo é falta | `vest_06_venda` | Leis 4 e 12 |
| Silêncio em volta da quadra enquanto a bola rola; o locutor pede silêncio ao público | `vest_07_entrada_estadio`, `f1_06_torcida`, `ficha_01_mensagem` | Leis 5 e 7 |
| O árbitro apita para a bola rolar e para parar o jogo | `f1_02_apito` | Regra geral do futsal, base da IBSA |
| A bola tem guizos e é ouvida quando rola | `f1_03_guizo` | Lei 2 (bola sonora) |
| Três pessoas orientam pela voz: goleiro na defesa, técnico no meio, chamador (guia) atrás do gol adversário no ataque | `f1_04_chamador` | Leis 1, 3 e 5 |
| Bandas de 1 m a 1,2 m em toda a lateral; a bola não sai pela lateral | `f1_05_banda` | Lei 1 |
| Quem busca ou disputa a bola precisa dizer "voy"; quem não diz comete falta (tiro livre direto); é uma regra de segurança | `fim1_regras` | Lei 12 |
| Quatro faltas por tempo; da quinta em diante, tiro livre da marca de 8 m, sem barreira | `fim2_regras` | Lei 14 |
| Pênalti da marca de 6 m | `fim2_regras` | Lei 1 |
| Goleiro só usa as mãos dentro da área dele (2 m × 5,82 m); jogar fora dela é pênalti | `fim2_regras` | Leis 1 e 12 |
| Na cobrança, o chamador orienta quem bate; o chute tem de sair em até 4 segundos | `fim2_regras` | Lei 15 |
| Disputa de pênaltis: três cobranças por time | `fim2_regras` | Procedimentos para definir o vencedor |
| Dois tempos de 20 minutos; quadra de 38 a 42 m por 20 m | `ficha_01_mensagem` | Leis 1 e 8 |

O chamador **batendo nas traves** não é uma regra escrita: é um jeito de orientar que aparece nos jogos (por exemplo, no pênalti do Jardiel em Paris). Por isso, as falas dizem que, "aqui", o chamador bate nas traves, sem apresentar isso como regra.

### O que as falas assumem sobre o jogo

Se algum destes valores mudar no `CONFIG`, as falas indicadas precisam ser regeneradas.

| Fato dito em voz | Onde está no código | Falas |
|---|---|---|
| A cabine do jogador é a de número 9, com luz amarela, e a venda está no banco | `CONFIG.vestiario.cabines` | `vest_02_boas_vindas`, `vest_04_*` |
| Fase 1 com 1 chute, fase 2 com 2, fase 3 com 3 | `CONFIG.tentativas` | `f1_01_campo`, `fim1_*`, `fim1_fase2`, `fim2_*`, `fim2_fase3`, `ficha_placar_*` |
| Fase 2: a bola para ao preparar e há 3 s para chutar | `CONFIG.chute.prazoMs.fase2` | `fim1_fase2`, `cont_3/2/1`, `res_erro_tempo_f2` |
| Fase 3: traves, depois apito, e 4 s a partir do apito, com contagem | `CONFIG.cobranca.roteiro`, `CONFIG.chute.prazoMs.fase3` | `fim2_fase3`, `cont_4` a `cont_1`, `res_erro_tempo_f3` |
| O gol vale mais; tempo até a bola e mira também somam | `CONFIG.pontuacao` | `fim1_fase2` |
| Só a fase 1 tem ondas e luz nas traves; não há seta no chão | `CONFIG.ondas`, `CONFIG.brilhoTraves`, `CONFIG.comoJogar` | `f1_07_ajudas`, `fim1_fase2`, `dica_f1_perdido` |
| A seta na borda da tela (computador) continua em todas as fases | `CONFIG.bussola` | `f1_09_bussola_pc` |
| Na fase 1, a bola parada não faz som | `CONFIG.sons.guizoParadoModos` | `f1_03_guizo` |
| Controles: grip prepara, gatilho chuta; E, clique ou espaço; Shift, Esc, Enter, setas | `kicker`, `controles-jogador`, `replay` | todas as `_quest` e `_pc` |

### Fontes dos fatos dos atletas

- **Mizael Conrado:** coluna dele na Máquina do Esporte (mandatos no CPB, advogado, bicampeão paralímpico): https://maquinadoesporte.com.br/analise/quando-o-esporte-deixou-de-contemplar-os-deuses-e-passou-a-incluir-os-homens/ · OrCam (catarata congênita, descolamento de retina aos 9, melhor do mundo em 1998, ouros em 2004 e 2008): https://www.orcam.com/en-us/blog/5-a-side-soccer-champion-meets-european-soccer-champion
- **Jefinho:** Wikipédia (Candeias, 1989): https://en.wikipedia.org/wiki/Jefinho_(Paralympic_footballer) · AP/Inquirer (glaucoma, cego aos 7): https://sports.inquirer.net/?p=222641 · IPC (final de 1998 em Paris, "Pelé paralímpico"): https://www.paralympic.org/es/feature/paris-2024-el-brasileno-jefinho-espera-su-quinta-medalla-en-futbol-para-ciegos · NSC Total (gol do bronze em Paris): https://www.nsctotal.com.br/?p=7277453
- **Ricardinho:** O Povo (perdeu a visão aos 8, conheceu o futebol de cegos aos 10 pelo professor Dodô, capitão, tetracampeão, três vezes melhor do mundo): https://mais.opovo.com.br/reportagens-especiais/paginas-azuis/2026/10/17/ricardinho-o-sonho-sepultado-na-infancia-que-renasceu-no-futebol-de-cegos.html · 90min (Osório): https://www.90min.com/pt-BR/posts/ricardinho-alves-o-craque-que-perdeu-a-visao-mas-ganhou-o-mundo-ao-revolucionar-o-futebol-de-5
- **Nonato:** Wikipédia (Orocó, começou aos 23, ouros em 2012, 2016 e 2020): https://en.wikipedia.org/wiki/Nonato_(Paralympic_footballer) · IPC (doença na retina, organizava torneios, convite de um amigo, gol da final de Tóquio): https://www.paralympic.org/paris-2024/feature/paris-2024-raimundo-nonato-mendes-turns-passion-paralympic-titles · IPC (drible e batida de esquerda): https://www.paralympic.org/news/brazil-clinch-fifth-football-5-side-paralympic-title
- **Jardiel:** IPC (estreia em Tóquio aos 25, primeiro gol contra a França): https://www.paralympic.org/feature/golden-paralympic-debut-brazil-s-jardiel-vieira-soares · Imirante (maranhense): https://m.imirante.com/esporte/brasil/2024/08/22/com-o-maranhense-jardiel-brasil-mira-hexa-no-futebol-de-cegos-em-paris-2024 · Yahoo/NBC (vídeo do pênalti em Paris): https://au.sports.yahoo.com/people-think-clip-penalty-kick-213846629.html
- **Marquinhos:** Rede do Esporte (Gurjão, gol na final de Pequim): http://rededoesporte.gov.br/pt-br/megaeventos/paraolimpiadas/medalhistas.old/marquinhos · CPB (único presente nas quatro primeiras conquistas): https://cpb.org.br/noticias/a-200-dias-dos-jogos-paralimpicos-saiba-mais-sobre-a-selecao-brasileira-a-ser-batida-em-toquio/ · Lance (convocado 11 dias antes do Rio 2016): https://www.lance.com.br/jogos-paralimpicos/selecao-futebol-convoca-veterano-pressas.html
- **Damião Robson:** Jornal da Paraíba (perdeu a visão aos 16, começou aos 18, seleção desde 2004): https://jornaldaparaiba.com.br/_/137448 · Jornal da Paraíba (quatro dos cinco ouros): https://jornaldaparaiba.com.br/_/146374 · Wikipédia (Cabaceiras, gol do título da APACE em 2022): https://en.wikipedia.org/wiki/Dami%C3%A3o_Robson
- **Documentário citado na ficha:** "Futebol de Cegos: O Jogo Mais Difícil" (CPB e Bushatsky Filmes, sportv e Globoplay): https://auniao.pb.gov.br/noticias/caderno_esporte/documentario-mostra-os-bastidores-nas-paralimpiadas

- **Goleiros (Luan e Matheus):** Jornal da Paraíba (Luan Lacerda e Matheus, paraibanos, goleiros em Paris 2024; Luan, ouro em Tóquio): https://jornaldaparaiba.com.br/_/175016 · Mais Goiás (defesa de Luan na final de Tóquio): https://www.maisgoias.com.br/esportes/com-bela-campanha-brasil-bate-argentina-e-leva-ouro-no-futebol-de-5-pela-5a-vez/ · Jornal da Paraíba (defesa do Luan nos pênaltis da semifinal de Paris): https://jornaldaparaiba.com.br/_/175159 · Assembleia Legislativa da Paraíba (moção a Matheus da Costa Coelho Bumussa, Parapan de Santiago): https://sapl.al.pb.leg.br/media/sapl/public/materialegislativa/2023/114381/114381_texto_integral.pdf · A Gazeta ("Sempre me perguntam se sou cego"): https://www.agazeta.com.br/olimpiadas/o-goleiro-do-futebol-de-cegos-enxerga-entenda-0924 · O sobrenome de Matheus diverge entre as fontes, por isso a placa traz só o primeiro nome; a fala usa Bumussa, como na moção.

Os números das camisas nas cabines são do jogo, não dos atletas. Por isso as falas dos atletas não citam número.
