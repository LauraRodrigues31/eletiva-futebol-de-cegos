# Falas do jogo: Peneira (futebol de cegos)

Estas são todas as falas gravadas que tocam no jogo, do vestiário até a saída do campo para o Túnel do Tempo, em ordem de uso. As falas de dentro do túnel não entram aqui.

- **Versão:** o jogo com os ajustes da versão 3 e as falas dos goleiros, todas com as gravações novas. As falas antigas, feitas com IA, saíram do jogo em 18/12.
- **Vozes:** o **Técnico** conduz o jogo e o **Narrador** conta a história dos atletas no vestiário.
- **Pastas:** `src/assets/audios/tecnico/` e `src/assets/audios/narrador/`.
- **`_quest` e `_pc`:** a fala tem uma versão para os óculos e outra para o computador, e o jogo escolhe a certa. Quando só existe `_quest` ou só `_pc`, a fala toca só nessa plataforma.

---

## 1. Vestiário

### 1.1 Ao entrar no vestiário

Toca uma vez por pessoa, cerca de 1,5 s depois do primeiro toque ou clique, nesta ordem.

| Arquivo | Onde toca | O que é falado |
|---|---|---|
| `vest_01_seguranca_quest.mp3` | só Quest | Antes de tudo: confira se tem espaço livre à sua volta e se alguém está acompanhando você. Daqui a pouco, você vai jogar de olhos vendados. |
| `vest_02_boas_vindas.mp3` | Quest e PC | Boas-vindas à peneira da seleção brasileira de futebol de cegos! No futebol de cinco, cada time tem quatro atletas na linha, vendados, e um goleiro, que enxerga. Pare na frente de uma cabine para conhecer a história de quem joga ali. Para começar a partida, volte à sua cabine, a de número nove, com a luz amarela, e pegue a venda. |
| `vest_03_controles_quest.mp3` | só Quest | Para andar, ande de verdade, com passos curtos. Para olhar em volta, é só virar a cabeça. |

### 1.2 Na frente da sua cabine (número 9)

Toca quando a pessoa sai da própria cabine e volta a parar na frente dela, no máximo uma vez a cada 20 s.

| Arquivo | O que é falado |
|---|---|
| `vest_04_sua_cabine_quest.mp3` | Esta é a sua cabine, a de número nove, com a luz amarela. A sua venda está no banco. Quando quiser começar, aponte o controle para ela e aperte o gatilho. |
| `vest_04_sua_cabine_pc.mp3` | Esta é a sua cabine, a de número nove, com a luz amarela. A sua venda está no banco. Quando quiser começar, mire nela com o centro da tela e clique. |

### 1.3 Na frente da cabine de um atleta (Narrador)

Toca quando a pessoa para na frente da cabine e olha para ela. A placa acende e a história para se a pessoa se afastar.

| Arquivo | Cabine | O que é falado |
|---|---|---|
| `atleta_mizael.mp3` | Mizael (5) | Esta é a cabine de Mizael Conrado. Ele nasceu com catarata congênita e, aos nove anos, teve um descolamento de retina. Em mil novecentos e noventa e oito, foi eleito o melhor jogador de futebol de cegos do mundo. Estava na seleção que ganhou o primeiro ouro paralímpico da modalidade, em Atenas, em dois mil e quatro, e ganhou de novo em Pequim, quatro anos depois. Fora de campo, virou advogado e presidiu o Comitê Paralímpico Brasileiro de dois mil e dezessete a dois mil e vinte e quatro. |
| `atleta_jefinho.mp3` | Jefinho (7) | Esta é a cabine do Jefinho, Jeferson Gonçalves, de Candeias, na Bahia. Ele nasceu com glaucoma e, aos sete anos, já não enxergava. A paixão pelo futebol veio com a final da Copa do Mundo de mil novecentos e noventa e oito, em Paris. Chamado de Pelé paralímpico, ganhou quatro ouros seguidos, de Pequim, em dois mil e oito, até Tóquio. Em dois mil e vinte e quatro, de volta a Paris, foi dele o gol do bronze contra a Colômbia. |
| `atleta_ricardinho.mp3` | Ricardinho (10) | Esta é a cabine do Ricardinho, Ricardo Alves, de Osório, no Rio Grande do Sul. Ele perdeu a visão aos oito anos e achou que nunca mais ia jogar bola. Aos dez, um professor o convidou para uma escolinha de futebol de cegos, e ele passou a sonhar de novo. Virou capitão da seleção, ganhou quatro ouros paralímpicos e foi eleito três vezes o melhor jogador do mundo. |
| `atleta_nonato.mp3` | Nonato (8) | Esta é a cabine do Nonato, Raimundo Nonato, de Orocó, em Pernambuco. Ele nasceu com uma doença na retina. Amava futebol e organizava campeonatos, mas nunca tinha jogado em campo, até que um amigo o chamou para conhecer a bola com guizo. Começou aos vinte e três anos e ganhou três ouros paralímpicos. Na final de Tóquio, contra a Argentina, driblou a defesa e bateu de canhota: um a zero, Brasil, gol do Nonato. |
| `atleta_luan.mp3` | Luan (1, goleiro) | Esta é a cabine do goleiro Luan Lacerda, de João Pessoa. Repare: no banco dele não tem venda, tem luvas. No futebol de cinco, o goleiro joga sem venda, só pode usar as mãos dentro da sua pequena área e orienta a defesa pela voz. Luan começou no futsal como jogador de linha e acabou indo para o gol. Conheceu o futebol de cegos aos vinte anos e, no mesmo ano, já estava na seleção. É campeão paralímpico no Rio e em Tóquio. Em Paris, na disputa de pênaltis da semifinal, defendeu uma cobrança da Argentina, e voltou para casa com o bronze. |
| `atleta_matheus.mp3` | Matheus (12, goleiro) | Esta é a cabine do goleiro Matheus Bumussa, de Campina Grande, na Paraíba. Ele já era goleiro no futsal quando um amigo o chamou para o futebol de cegos. Chegou à seleção em dois mil e dezoito, foi campeão paralímpico em Tóquio e bronze em Paris. Em dois mil e vinte e três, foi campeão parapan-americano em Santiago, no Chile. Ele conta que sempre perguntam se ele é cego. Não é: o goleiro é o único do time que joga sem venda, e Matheus aproveita a pergunta para explicar a modalidade. |
| `atleta_jardiel.mp3` | Jardiel (2) | Esta é a cabine do Jardiel Vieira, ala maranhense. Ele estreou em Paralimpíadas em Tóquio, aos vinte e cinco anos, e voltou com o ouro e com o primeiro gol dele nos Jogos, contra a França. Em Paris, em dois mil e vinte e quatro, um pênalti dele rodou o mundo: antes do chute, o chamador bate nas duas traves, e ele chuta entre os dois sons. É exatamente o que você vai tentar fazer hoje. |
| `atleta_marquinhos.mp3` | Marquinhos (11) | Esta é a cabine do Marquinhos, Marcos Felipe, de Gurjão, na Paraíba. Ele foi o único atleta presente nos quatro primeiros ouros paralímpicos do Brasil: Atenas, Pequim, Londres e Rio. Na final de Pequim, contra a China, fez um dos gols da vitória por dois a um. E no Rio, foi chamado às pressas, onze dias antes dos Jogos, para o lugar de um colega machucado. Saiu de lá tetracampeão. |
| `atleta_damiao.mp3` | Damião (4) | Esta é a cabine do Damião Robson, de Cabaceiras, na Paraíba. Ele perdeu a visão aos dezesseis anos, num acidente, e começou no futebol de cegos aos dezoito. Defendeu a seleção a partir de dois mil e quatro e ganhou quatro ouros paralímpicos: Atenas, Pequim, Rio e Tóquio. Em dois mil e vinte e dois, aos quarenta e sete anos, foi dele o gol que deu o título brasileiro à APACE, de João Pessoa, numa disputa de pênaltis. |

### 1.4 Ao pegar a venda e entrar no estádio

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `vest_06_venda.mp3` | ao pegar a venda (corta qualquer outra fala) | No futebol de cinco, todo jogador de linha usa tampões nos dois olhos e uma venda por cima. Assim, ninguém leva vantagem, e tocar na venda durante o jogo é falta. Aqui também: a partir de agora, a venda fica até o fim. |
| `vest_07_entrada_estadio.mp3` | no escuro, depois que a venda cobre a vista, com o som do estádio crescendo | Escute o estádio. Quando a bola rolar, ele vai ficar em silêncio por você. |

---

## 2. Fase 1: o chute de treino

### 2.1 Introdução do treino

Toca logo depois do apito que abre a fase, nesta ordem. O chute fica travado até a fala das ajudas terminar.

| Arquivo | Onde toca | O que é falado |
|---|---|---|
| `f1_01_campo.mp3` | Quest e PC | Ouviu o apito? É o árbitro liberando a jogada. Você está em campo, de frente para o gol, para um chute de treino, que não vale ponto. |
| `f1_04_chamador.mp3` | Quest e PC | Atrás do gol fica o chamador, que orienta o ataque. Ele bate na trave esquerda e depois na direita: o gol está no meio das duas batidas. |
| `f1_07_ajudas.mp3` | Quest e PC | Neste treino, você tem duas ajudas: as ondas azuis no chão mostram onde está a bola, e a luz nas traves mostra o gol. Nas próximas fases, elas somem. |
| `f1_08_andar_quest.mp3` | Quest | Agora, vá até a bola, andando devagar, com passos curtos. |
| `f1_08_andar_pc.mp3` | PC | Agora, vá até a bola com as teclas dáblio, á, ésse e dê. Segurando Shift, você anda mais devagar. |
| `f1_09_bussola_pc.mp3` | só PC | No computador, a seta azul na borda da tela mostra para que lado girar para achar a bola. |

`f1_08` e `f1_09` não tocam se a pessoa já tiver chegado na bola.

### 2.2 Se a pessoa não acha a bola

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `dica_f1_perdido.mp3` | 20 s depois da introdução, se ainda não chegou na bola | Procure as ondas azuis no chão: a bola está no meio delas. |

### 2.3 Ao chegar na bola

| Arquivo | Onde toca | O que é falado |
|---|---|---|
| `f1_10_chutar_quest.mp3` | Quest | Chegou na bola! Aperte o botão lateral para preparar o chute, aponte o controle para o gol e aperte o gatilho. |
| `f1_10_chutar_pc.mp3` | PC | Chegou na bola! Aperte a tecla É para preparar o chute, mire com o mouse e clique. |

---

## 3. Resultado de cada chute (fases 1, 2 e 3)

Toca logo depois do chute, enquanto aparece "GOL!" ou "Não foi gol".

### 3.1 Gol

O primeiro gol da pessoa usa `res_gol_primeiro`. Os seguintes usam `res_gol_1`, `res_gol_2` e `res_gol_3`, nessa ordem, e depois recomeçam.

| Arquivo | O que é falado |
|---|---|
| `res_gol_primeiro.mp3` | Gol! Ouviu a festa? Só no gol a torcida grita. |
| `res_gol_1.mp3` | Gol! Isso! |
| `res_gol_2.mp3` | Golaço! Mandou bem! |
| `res_gol_3.mp3` | É gol! Que chute! |

### 3.2 Não foi gol

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `res_erro_fora.mp3` | a bola passou do lado do gol | Passou do lado. Mire no meio das duas batidas. |
| `res_erro_alto.mp3` | a bola passou por cima | Por cima do travessão. Mire mais baixo. |
| `res_erro_trave.mp3` | a bola bateu na trave | Na trave! Foi por pouco. |
| `res_erro_saiu.mp3` | o chute foi para o lado oposto ao gol | Lado errado! O gol fica onde soam as batidas. |
| `res_erro_tempo_f2.mp3` | fase 2: os 5 s acabaram sem chute | Acabou o tempo! Depois de preparar, chute logo. |
| `res_erro_tempo_f3.mp3` | fase 3: os 4 s acabaram sem chute | Passaram os quatro segundos. Depois do apito, vá direto. |

Quando a bola para antes do gol, não toca nenhuma fala: esse erro não tem gravação nova.

---

## 4. Fim do treino (tela entre a fase 1 e a fase 2)

O jogo escolhe o placar pelo resultado do chute de treino, toca a explicação da fase 2 e segue sozinho para a fase 2 quando a voz termina.

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `fim1_placar_0.mp3` | não fez o gol | Fim do treino. Não entrou, mas treino é para isso. |
| `fim1_placar_1.mp3` | fez o gol | Fim do treino. Gol logo no primeiro chute! |
| `fim1_fase2.mp3` | depois do placar | Na fase dois, que vale pontos, a bola anda sozinha pela área. Ela tem guizos por dentro: siga o som, porque não há mais ondas nem luz. Quando chegar e preparar o chute, a bola para, e você tem cinco segundos para chutar. São duas bolas. |

---

## 5. Fase 2: bola em movimento (2 bolas)

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `f2_01_intro.mp3` | no começo da fase | Valendo! Escute o guizo e vá atrás da bola. |
| `f2_03_ultima_bola.mp3` | quando a segunda bola aparece | Última bola da fase dois. |
| `f2_02_volte.mp3` | se a pessoa se afasta da bola com a contagem correndo (uma vez por bola) | Volte para a bola! |
| `dica_f2_perdido.mp3` | 20 s depois de a bola aparecer, se a pessoa ainda não chegou nela | Pare um instante e escute. Vire a cabeça devagar até o guizo soar igual nos dois ouvidos: aí, a bola está na sua frente. |

### 5.1 Contagem dos 5 segundos

Começa quando a pessoa prepara o chute, com uma palavra por segundo. Cada número corta o anterior, para cair no seu segundo, e a contagem para assim que a pessoa chuta.

| Arquivo | O que é falado |
|---|---|
| `cont_5.mp3` | Cinco! |
| `cont_4.mp3` | Quatro! |
| `cont_3.mp3` | Três! |
| `cont_2.mp3` | Dois! |
| `cont_1.mp3` | Um! |

---

## 6. Fim da fase 2 (tela entre a fase 2 e a fase 3)

O placar vai de 0 a 2 gols. Depois toca a explicação dos pênaltis, e o jogo segue sozinho para a fase 3.

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `fim2_placar_0.mp3` | 0 gols | Fim da fase dois. Nenhum gol nessa, mas ainda tem o pênalti. |
| `fim2_placar_1.mp3` | 1 gol | Fim da fase dois. Um gol, valendo pontos. |
| `fim2_placar_2.mp3` | 2 gols | Fim da fase dois. Duas bolas, dois gols! Impressionante. |
| `fim2_fase3.mp3` | depois do placar | Agora, os pênaltis. Na regra oficial, a cobrança tem de sair em até quatro segundos, e, numa disputa, cada time bate três. Aqui também: a bola fica parada na marca, alguns passos à sua frente. O chamador bate nas traves, o árbitro apita, e você tem quatro segundos para ir até a bola e chutar. |

---

## 7. Fase 3: pênaltis (3 cobranças)

Em cada cobrança, a fala toca antes das batidas do chamador nas traves. Depois vem o apito e a contagem de 4 s, com `cont_4` a `cont_1` (seção 5.1). Durante a cobrança, o estádio fica em silêncio e só tocam a contagem e o aviso da banda.

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `f3_01_intro.mp3` | primeira cobrança | Fase três: pênaltis. Estádio em silêncio. A bola está parada na marca, alguns passos à sua frente. |
| `f3_02_segundo_penalti.mp3` | segunda cobrança | Segundo pênalti. |
| `f3_03_ultimo_penalti.mp3` | terceira cobrança | Último pênalti. Concentração. |

---

## 8. Aviso de segurança (fases 1, 2 e 3)

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `seg_banda.mp3` | quando a pessoa chega na borda da área e ouve a mão na banda (no máximo a cada 30 s) | Ouviu a mão na banda? É o limite da área. Volte um pouco para o centro. |

---

## 9. Ficha final

O placar soma as fases que valem pontos: 2 chutes da fase 2 e 3 da fase 3, de 0 a 5 gols. Depois do placar, toca a mensagem final e o jogo segue sozinho para a transição do túnel.

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `ficha_placar_0.mp3` | 0 gols | Nas fases que valiam pontos, você não marcou em cinco chutes. Ninguém disse que seria fácil. |
| `ficha_placar_1.mp3` | 1 gol | Nas fases que valiam pontos, você fez um gol em cinco chutes. |
| `ficha_placar_2.mp3` | 2 gols | Nas fases que valiam pontos, você fez dois gols em cinco chutes. |
| `ficha_placar_3.mp3` | 3 gols | Nas fases que valiam pontos, você fez três gols em cinco chutes. Mais da metade! |
| `ficha_placar_4.mp3` | 4 gols | Nas fases que valiam pontos, você fez quatro gols em cinco chutes. Muito bom! |
| `ficha_placar_5.mp3` | 5 gols | Nas fases que valiam pontos, você fez cinco gols em cinco chutes. Aproveitamento perfeito! |
| `ficha_01_mensagem.mp3` | depois do placar | Você teve alguns minutos de treino. Uma partida oficial tem dois tempos de vinte minutos, numa quadra de cerca de quarenta por vinte metros, sempre com o estádio em silêncio enquanto a bola rola. Os atletas da seleção treinam há anos para ouvir o guizo, o chamador e as traves. Isto foi um exercício de um esporte, não uma amostra de como é ser cego. Se quiser conhecer esses atletas de perto, assista ao documentário Futebol de Cegos: O Jogo Mais Difícil. |

---

## 10. Saída do campo para o Túnel do Tempo

| Arquivo | Quando toca | O que é falado |
|---|---|---|
| `tunel_01_despedida.mp3` | a tela escurece depois da ficha; quando a fala termina, o túnel começa | Bom trabalho em campo. Daqui em diante, eu deixo você com quem fez este jogo existir. Ele começou muito antes de você, nos pátios dos institutos para cegos, com latas e garrafas fazendo barulho. Escute. |

---

## Resumo

- **Técnico:** 54 arquivos (50 tocam no Quest e 49 no computador, porque algumas falas só tocam numa plataforma).
- **Narrador:** 9 arquivos, um por cabine (7 atletas de linha e 2 goleiros).
