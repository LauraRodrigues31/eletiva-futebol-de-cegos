# Roteiro de falas: Peneira (futebol de cegos)

Este arquivo tem **todas as falas gravadas** da experiência, do vestiário até a transição para o Túnel do Tempo. São **86 arquivos de áudio**, em duas vozes: o **Técnico**, que conduz a peneira e explica controles, sons, fases e regras, e o **Narrador**, que conta a história de cada atleta no vestiário.

---

## Instruções para a IA que vai gerar os áudios

1. **Um arquivo por fala.** Gere um áudio para cada bloco abaixo e salve com **o nome exato** indicado (minúsculas, sem acento, com `_`). Salve todos juntos numa pasta chamada `falas/`.
2. **Texto exato.** Use só o que está depois de `>` em cada bloco. Não leia o nome do arquivo, a voz, a duração nem a direção. Não acrescente, corte ou troque palavras. O texto já está escrito do jeito que deve soar: números por extenso e teclas soletradas (por exemplo, "dáblio, á, ésse e dê").
3. **Duas vozes fixas.** Escolha uma voz para o Técnico e outra para o Narrador (descrições abaixo) e use **a mesma voz e as mesmas configurações** em todos os arquivos daquela voz. Mantenha estabilidade alta para as falas soarem como a mesma pessoa do começo ao fim.
4. **Sem imitar ninguém.** Não clone nem imite a voz de nenhuma pessoa real, nem dos atletas citados.
5. **Formato técnico:**
   - MP3, mono, 44,1 kHz, 128 kbps (o formato final no jogo é MP3 mono de 24 kHz, 160 kbps, como saiu do Azure, depois de `tools/processar-falas.sh`);
   - volume normalizado em −16 LUFS integrado, pico máximo de −1 dBTP;
   - no máximo 0,1 s de silêncio no começo e 0,2 s no fim;
   - sem música, sem efeitos, sem eco.
6. **Duração máxima.** Cada bloco tem um "máx." Algumas falas tocam no meio da jogada e precisam caber no tempo. Se passar, gere de novo um pouco mais rápido. Se ainda passar, anote no relatório.
7. **Falas longas.** Para as falas do Narrador (atletas) e as explicações de fase, se a ferramenta permitir, gere duas versões e fique com a que pronuncia melhor nomes e cidades (tabela de pronúncia abaixo).
8. **Relatório.** No fim, crie `falas/duracoes.csv` com duas colunas, `arquivo,duracao_s`, uma linha por arquivo, e anote os que passaram do máximo.
9. **Conferência.** A pasta precisa terminar com **86 arquivos `.mp3`** (a lista completa está no fim deste documento).

---

## As vozes

### Técnico

- **Quem é:** o técnico da seleção que conduz a peneira. Homem, entre 35 e 45 anos, português do Brasil, sotaque neutro.
- **Timbre e tom:** firme, caloroso e confiante, com um sorriso na voz. Fala como treinador, de igual para igual: direto, encorajador e bem-humorado.
- **Ele nunca:** fala com pena, infantiliza ou dramatiza a cegueira. A venda é equipamento esportivo; o tom é de desafio, não de superação.
- **Ritmo:** médio (cerca de 150 palavras por minuto). Mais rápido e enérgico nas falas de resultado e na contagem. Nas falas da fase 3 (pênalti), mais baixo e contido, como quem fala perto do ouvido com o estádio em silêncio.

### Narrador

- **Quem é:** a voz que apresenta os atletas no vestiário. Homem, entre 40 e 55 anos, português do Brasil, sotaque neutro.
- **Timbre e tom:** grave e caloroso, tom de documentário esportivo. Respeitoso e admirado, valorizando nomes, cidades e conquistas.
- **Ele nunca:** dramatiza a perda da visão. Ela é um fato da história, dito com naturalidade, sem pausa triste.
- **Ritmo:** calmo (cerca de 140 palavras por minuto), com pequenas pausas nos pontos.

---

## Pronúncia

| Palavra | Como soa |
|---|---|
| Jefinho | je-FI-nho |
| Ricardinho | ri-car-DI-nho |
| Mizael Conrado | mi-za-ÉL con-RRA-do |
| Orocó | o-ro-CÓ |
| Candeias | can-DEI-as |
| Osório | o-ZÓ-rio |
| Pinhais | pi-NHA-is |
| Gurjão | gur-JÃO |
| Cabaceiras | ca-ba-CEI-ras |
| APACE | a-PA-ce (uma palavra, não soletrar) |
| guizo | GUI-zo (o "u" não soa) |
| grip | GRIP (como em inglês) |
| Shift / Enter / Esc | como em inglês: "xíft", "ênter", "ésqui" |
| replay | ri-PLEI |
| canhota | ca-NHÓ-ta |

---

## Convenções dos nomes

- **`_quest` e `_pc`:** falas sobre controles têm duas versões. `_quest` é para quem joga com os óculos Meta Quest; `_pc`, para quem joga no computador. O jogo escolhe a certa.
- **`_0`, `_1`, `_2`...:** o número de gols. O jogo toca o arquivo que corresponde ao placar.
- **Prefixos:** `vest_` vestiário, `atleta_` cabines dos atletas, `f1_` fase 1 (treino), `res_` resultado de um chute, `fim1_` e `fim2_` telas entre fases, `f2_` fase 2, `cont_` contagem, `f3_` fase 3, `ficha_` e `replay_` resultado final, `tunel_` transição para o túnel, `seg_` segurança e venda, `dica_` dicas.

---

## 1. Vestiário (Técnico)

**`vest_01_seguranca_quest.mp3`** · Técnico · máx. 14 s
*Direção:* calma e séria, sem assustar. É um cuidado, não um aviso de perigo.
> Antes de tudo: confira se tem espaço livre à sua volta e se alguém está acompanhando você. Daqui a pouco, você vai jogar de olhos vendados.

**`vest_02_boas_vindas.mp3`** · Técnico · máx. 25 s
*Direção:* acolhedora e animada, como quem recebe alguém no centro de treinamento.
> Boas-vindas à peneira da seleção brasileira de futebol de cegos! Eu sou o técnico e vou acompanhar você até o último pênalti. Este é o vestiário da seleção. Cada cabine é de um atleta de verdade: pare na frente de uma delas para conhecer a história de quem joga ali.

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

**`vest_05_lembrete_venda.mp3`** · Técnico · máx. 12 s
*Direção:* leve, sem cobrar.
> Sem pressa. Quando quiser entrar em campo, a sua venda está esperando na cabine de número nove, a da luz amarela.

**`vest_06_venda.mp3`** · Técnico · máx. 7 s
*Direção:* firme e orgulhosa, explicando uma regra do esporte.
> No futebol de cegos, todo jogador de linha joga vendado. Assim, ninguém leva vantagem.

**`vest_07_entrada_estadio.mp3`** · Técnico · máx. 6 s
*Direção:* mais baixa e próxima, quase em segredo. Toca no escuro, com o barulho do estádio crescendo.
> Escute o estádio. Quando a bola rolar, ele vai ficar em silêncio por você.

---

## 2. Cabines dos atletas (Narrador)

Cada fala toca quando a pessoa para na frente da cabine daquele atleta. Os fatos foram conferidos (fontes no fim do documento, para a equipe).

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

**`atleta_cassio.mp3`** · Narrador · máx. 38 s
*Direção:* sereno; a última frase é pessoal, diga com calor.
> Esta é a cabine do Cássio Reis, defensor do Instituto de Cegos da Bahia. Ele está na seleção há mais de quinze anos. Foi campeão paralímpico em Londres, no Rio e em Tóquio, e ganhou o bronze em Paris, em dois mil e vinte e quatro. No documentário sobre a seleção, ele conta que foi pelo esporte que conseguiu imaginar um futuro grande para si, e que se entregou a ele.

**`atleta_tiago_parana.mp3`** · Narrador · máx. 38 s
*Direção:* ritmo de quem conta uma trajetória, sem pressa; sorriso na última frase.
> Esta é a cabine do Tiago da Silva, o Tiago Paraná, de Pinhais, no Paraná. Ele ficou cego aos cinco anos. Passou pelo atletismo, pelo goalball e pela natação antes de descobrir o futebol de cegos, aos catorze. Chegou à seleção em dois mil e treze, foi campeão paralímpico em Tóquio e bronze em Paris. Numa das fotos do gol do título em Tóquio, é ele quem abraça o Nonato.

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

## 3. Fase 1: treino (Técnico)

**`f1_01_intro.mp3`** · Técnico · máx. 18 s
*Direção:* energia de começo de treino.
> Pronto: você está em campo, no centro da área e de frente para o gol. Esta é a fase um, o treino. São três chutes, e nenhum deles vale ponto. O apito do árbitro, atrás de você, abre cada tentativa.

**`f1_02_bola.mp3`** · Técnico · máx. 15 s
*Direção:* explicativa e clara.
> As ondas azuis no chão estão embaixo da bola, e a seta mostra o caminho até ela. No jogo de verdade, quem faz esse papel é o guizo dentro da bola.

**`f1_03_andar_quest.mp3`** · Técnico · máx. 12 s
*Direção:* calma; a segunda frase é um cuidado.
> Vá até a bola andando devagar, com passos curtos. Se ouvir uma mão batendo na banda, ao seu lado, é o limite da área: volte para o centro.

**`f1_03_andar_pc.mp3`** · Técnico · máx. 17 s
*Direção:* calma; soletre as teclas com clareza.
> Vá até a bola com as teclas dáblio, á, ésse e dê. Segurando Shift, você anda mais devagar. Se ouvir uma mão batendo na banda, ao seu lado, é o limite da área: volte para o centro.

**`f1_04_bussola_pc.mp3`** · Técnico · máx. 9 s
*Direção:* dica rápida.
> Se perder a bola de vista, a seta azul na borda da tela mostra para que lado girar.

**`f1_05_gol.mp3`** · Técnico · máx. 21 s
*Direção:* didática; dê uma pausa leve entre "esquerda" e "direita", como as duas batidas.
> Lá na frente, a luz que corre pelas traves mostra onde está o gol. Junto com ela, você ouve o chamador. Ele fica atrás do gol e bate na trave esquerda, depois na direita. O gol está bem no meio das duas batidas.

**`f1_06_preparar_quest.mp3`** · Técnico · máx. 10 s
*Direção:* comemorando o "chegou" e logo passando a instrução.
> Chegou na bola! Aperte o botão lateral do controle, o grip, para preparar o chute. O controle vai vibrar.

**`f1_06_preparar_pc.mp3`** · Técnico · máx. 6 s
*Direção:* comemorando o "chegou" e logo passando a instrução.
> Chegou na bola! Aperte a tecla É para preparar o chute.

**`f1_07_mirar_chutar_quest.mp3`** · Técnico · máx. 11 s
*Direção:* foco; "Mirou?" é uma pergunta curta, com expectativa.
> Chute preparado. Aponte o controle para o gol: o círculo branco mostra para onde a bola vai. Mirou? Aperte o gatilho.

**`f1_07_mirar_chutar_pc.mp3`** · Técnico · máx. 11 s
*Direção:* foco; "Mirou?" é uma pergunta curta, com expectativa.
> Chute preparado. Mire com o mouse: o círculo branco mostra para onde a bola vai. Mirou? Clique, ou aperte a barra de espaço.

**`f1_08_chamador_rapido.mp3`** · Técnico · máx. 8 s
*Direção:* baixa, como quem aponta um detalhe.
> Repare: com o chute preparado, o chamador bate mais rápido, para ajudar na mira.

**`f1_09_segundo_chute.mp3`** · Técnico · máx. 8 s
*Direção:* subindo o desafio.
> Segundo chute. As luzes ficaram mais fracas: preste mais atenção no som das traves.

**`f1_10_extras_quest.mp3`** · Técnico · máx. 18 s
*Direção:* prática, sem pressa.
> Dois botões que podem ajudar: o botão Á coloca a bola de volta no lugar, e o botão ípsilon tira a venda por um instante, se você precisar. Aperte de novo para pôr a venda de volta.

**`f1_10_extras_pc.mp3`** · Técnico · máx. 18 s
*Direção:* prática, sem pressa.
> Duas teclas que podem ajudar: a tecla érre coloca a bola de volta no lugar, e a tecla vê tira a venda por um instante, se você precisar. Aperte de novo para pôr a venda de volta.

**`f1_11_ultimo_chute.mp3`** · Técnico · máx. 7 s
*Direção:* desafio; "confie no ouvido" com um sorriso.
> Último chute do treino. A luz quase sumiu: agora, confie no ouvido.

**`dica_f1_perdido.mp3`** · Técnico · máx. 7 s
*Direção:* ajuda tranquila, sem pressa.
> Procure as ondas azuis no chão: a bola está no meio delas.

---

## 4. Resultado de cada chute, em todas as fases (Técnico)

Tocam logo depois do chute, enquanto aparece "GOL!" ou "Não foi gol". **Precisam ser curtas.**

**`res_gol_primeiro.mp3`** · Técnico · máx. 4 s
*Direção:* comemoração, e depois uma frase rápida de quem ensina.
> Gol! Ouviu? A torcida só pode gritar no gol.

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

Toca na tela entre a fase 1 e a fase 2. O jogo escolhe o arquivo do placar pelo número de gols no treino (0 a 3).

**`fim1_placar_0.mp3`** · Técnico · máx. 6 s
*Direção:* leve, sem pena.
> Fim do treino. Nenhum gol desta vez, mas treino é para isso.

**`fim1_placar_1.mp3`** · Técnico · máx. 4 s
> Fim do treino. Um gol em três chutes.

**`fim1_placar_2.mp3`** · Técnico · máx. 5 s
> Fim do treino. Dois gols em três chutes. Muito bem!

**`fim1_placar_3.mp3`** · Técnico · máx. 5 s
*Direção:* impressionada.
> Fim do treino. Três gols em três chutes! Nada mal.

**`fim1_fase2.mp3`** · Técnico · máx. 40 s
*Direção:* clara e motivadora; uma pausa leve antes de "só o som".
> Agora vem a fase dois, e ela vale pontos. A bola não fica mais parada: ela anda sozinha pela área, e você vai segui-la pelo som do guizo rolando. Perto de você, ela anda mais devagar. Sem ondas, sem seta e sem luz nas traves: só o som. Quando alcançar a bola e preparar o chute, você terá três segundos para chutar, e eu conto em voz alta. Mire pelo som das traves. O gol vale mais, mas chegar rápido na bola e mirar no meio do gol também somam pontos.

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

**`cont_3.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Três!

**`cont_2.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Dois!

**`cont_1.mp3`** · Técnico · **máx. 0,9 s**
*Direção:* grito curto de treinadora, firme. Uma palavra só.
> Um!

**`f2_02_volte.mp3`** · Técnico · máx. 2 s
*Direção:* urgente, sem bronca.
> Volte para a bola!

**`f2_03_segunda_bola.mp3`** · Técnico · máx. 3 s
> Segunda bola. Escute o guizo.

**`f2_04_ultima_bola.mp3`** · Técnico · máx. 3 s
> Última bola da fase dois.

**`dica_f2_perdido.mp3`** · Técnico · máx. 12 s
*Direção:* calma, quase didática; dá tempo de a pessoa fazer o que ouve.
> Pare um instante e escute. Vire a cabeça devagar até o guizo soar igual nos dois ouvidos: aí, a bola está na sua frente.

**`dica_recolocar_quest.mp3`** · Técnico · máx. 8 s
> Se a bola ficar longe demais, aperte o botão Á para trazê-la de volta.

**`dica_recolocar_pc.mp3`** · Técnico · máx. 8 s
> Se a bola ficar longe demais, aperte a tecla érre para trazê-la de volta.

---

## 7. Fim da fase 2 (Técnico)

O jogo escolhe o placar pelo número de gols na fase 2 (0 a 3). Depois toca `fim2_fase3.mp3` e, por fim, `fim_continuar_quest.mp3` ou `fim_continuar_pc.mp3` (seção 5).

**`fim2_placar_0.mp3`** · Técnico · máx. 6 s
*Direção:* encorajadora.
> Fim da fase dois. Nenhum gol nessa, mas ainda tem o pênalti.

**`fim2_placar_1.mp3`** · Técnico · máx. 5 s
> Fim da fase dois. Um gol, valendo pontos.

**`fim2_placar_2.mp3`** · Técnico · máx. 5 s
> Fim da fase dois. Dois gols com a bola andando. Boa!

**`fim2_placar_3.mp3`** · Técnico · máx. 6 s
*Direção:* impressionada de verdade.
> Fim da fase dois. Três gols com a bola andando! Impressionante.

**`fim2_fase3.mp3`** · Técnico · máx. 40 s
*Direção:* mais séria e concentrada que as outras explicações; a última frase, mais baixa.
> Agora, a última fase: o pênalti, do jeito mais parecido com o jogo de verdade. Você começa de frente para a bola, parada na marca. Primeiro, o chamador bate na trave esquerda e, depois, na direita: guarde onde elas estão. Então, o árbitro apita. A partir do apito, você tem quatro segundos para ir até a bola, preparar e chutar. Sem luz, sem aviso quando chegar na bola, e com o estádio em silêncio.

---

## 8. Fase 3: pênalti (Técnico)

Todas as falas desta fase: **voz baixa e próxima**, como quem fala no ouvido com o estádio em silêncio.

**`f3_01_intro.mp3`** · Técnico · máx. 7 s
> Fase três: pênaltis. Estádio em silêncio. A bola está bem na sua frente.

**`f3_02_segundo_penalti.mp3`** · Técnico · máx. 2 s
> Segundo pênalti.

**`f3_03_ultimo_penalti.mp3`** · Técnico · máx. 3 s
> Último pênalti. Concentração.

---

## 9. Ficha final e replay (Técnico)

O jogo escolhe a fala do placar pelo total de gols nas fases que valem ponto (fase 2 + fase 3, de 0 a 6).

**`ficha_placar_0.mp3`** · Técnico · máx. 9 s
*Direção:* leve e bem-humorada, sem pena.
> Nas fases que valiam pontos, você não marcou em seis chutes. Ninguém disse que seria fácil.

**`ficha_placar_1.mp3`** · Técnico · máx. 7 s
> Nas fases que valiam pontos, você fez um gol em seis chutes.

**`ficha_placar_2.mp3`** · Técnico · máx. 7 s
> Nas fases que valiam pontos, você fez dois gols em seis chutes.

**`ficha_placar_3.mp3`** · Técnico · máx. 8 s
> Nas fases que valiam pontos, você fez três gols em seis chutes. Metade!

**`ficha_placar_4.mp3`** · Técnico · máx. 8 s
> Nas fases que valiam pontos, você fez quatro gols em seis chutes. Muito bom.

**`ficha_placar_5.mp3`** · Técnico · máx. 8 s
> Nas fases que valiam pontos, você fez cinco gols em seis chutes. Excelente!

**`ficha_placar_6.mp3`** · Técnico · máx. 8 s
*Direção:* impressionada de verdade.
> Nas fases que valiam pontos, você fez seis gols em seis chutes. Aproveitamento perfeito!

**`ficha_01_mensagem.mp3`** · Técnico · máx. 36 s
*Direção:* sincera, mais devagar; é a mensagem principal da experiência. Sem sermão.
> Você teve alguns minutos de treino. Os atletas da seleção treinam há anos para ouvir o guizo, o chamador e as traves, e para jogar uma partida inteira assim, com o estádio em silêncio. Isto foi um exercício de um esporte, não uma amostra de como é ser cego. Se quiser conhecer esses atletas de perto, assista ao documentário Futebol de Cegos: O Jogo Mais Difícil.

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

## 10. Transição para o Túnel do Tempo (Técnico)

**`tunel_01_despedida.mp3`** · Técnico · máx. 19 s
*Direção:* despedida calorosa, mais lenta; a voz vai baixando até o "Escute", quase sussurrado. Toca no escuro, antes do túnel.
> Bom trabalho em campo. Daqui em diante, eu deixo você com quem fez este jogo existir. Ele começou muito antes de você, nos pátios dos institutos para cegos, com latas e garrafas fazendo barulho. Escute.

---

## 11. Segurança e venda, em qualquer fase (Técnico)

**`seg_banda.mp3`** · Técnico · máx. 8 s
*Direção:* firme e calma; é um cuidado de segurança.
> Ouviu a mão na banda? É o limite da área. Volte um pouco para o centro.

**`seg_espiando.mp3`** · Técnico · máx. 2 s
*Direção:* neutra e rápida.
> Venda fora.

**`seg_vendado.mp3`** · Técnico · máx. 2 s
*Direção:* neutra e rápida.
> Venda de volta.

---

## Lista completa para conferência (86 arquivos)

| # | Arquivo | Voz |
|---|---|---|
| 1 | `vest_01_seguranca_quest.mp3` | Técnica |
| 2 | `vest_02_boas_vindas.mp3` | Técnica |
| 3 | `vest_03_controles_quest.mp3` | Técnica |
| 4 | `vest_03_controles_pc.mp3` | Técnica |
| 5 | `vest_04_sua_cabine_quest.mp3` | Técnica |
| 6 | `vest_04_sua_cabine_pc.mp3` | Técnica |
| 7 | `vest_05_lembrete_venda.mp3` | Técnica |
| 8 | `vest_06_venda.mp3` | Técnica |
| 9 | `vest_07_entrada_estadio.mp3` | Técnica |
| 10 | `atleta_mizael.mp3` | Narrador |
| 11 | `atleta_jefinho.mp3` | Narrador |
| 12 | `atleta_ricardinho.mp3` | Narrador |
| 13 | `atleta_nonato.mp3` | Narrador |
| 14 | `atleta_cassio.mp3` | Narrador |
| 15 | `atleta_tiago_parana.mp3` | Narrador |
| 16 | `atleta_jardiel.mp3` | Narrador |
| 17 | `atleta_marquinhos.mp3` | Narrador |
| 18 | `atleta_damiao.mp3` | Narrador |
| 19 | `f1_01_intro.mp3` | Técnica |
| 20 | `f1_02_bola.mp3` | Técnica |
| 21 | `f1_03_andar_quest.mp3` | Técnica |
| 22 | `f1_03_andar_pc.mp3` | Técnica |
| 23 | `f1_04_bussola_pc.mp3` | Técnica |
| 24 | `f1_05_gol.mp3` | Técnica |
| 25 | `f1_06_preparar_quest.mp3` | Técnica |
| 26 | `f1_06_preparar_pc.mp3` | Técnica |
| 27 | `f1_07_mirar_chutar_quest.mp3` | Técnica |
| 28 | `f1_07_mirar_chutar_pc.mp3` | Técnica |
| 29 | `f1_08_chamador_rapido.mp3` | Técnica |
| 30 | `f1_09_segundo_chute.mp3` | Técnica |
| 31 | `f1_10_extras_quest.mp3` | Técnica |
| 32 | `f1_10_extras_pc.mp3` | Técnica |
| 33 | `f1_11_ultimo_chute.mp3` | Técnica |
| 34 | `dica_f1_perdido.mp3` | Técnica |
| 35 | `res_gol_primeiro.mp3` | Técnica |
| 36 | `res_gol_1.mp3` | Técnica |
| 37 | `res_gol_2.mp3` | Técnica |
| 38 | `res_gol_3.mp3` | Técnica |
| 39 | `res_erro_fora.mp3` | Técnica |
| 40 | `res_erro_alto.mp3` | Técnica |
| 41 | `res_erro_trave.mp3` | Técnica |
| 42 | `res_erro_curta.mp3` | Técnica |
| 43 | `res_erro_saiu.mp3` | Técnica |
| 44 | `res_erro_tempo_f2.mp3` | Técnica |
| 45 | `res_erro_tempo_f3.mp3` | Técnica |
| 46 | `fim1_placar_0.mp3` | Técnica |
| 47 | `fim1_placar_1.mp3` | Técnica |
| 48 | `fim1_placar_2.mp3` | Técnica |
| 49 | `fim1_placar_3.mp3` | Técnica |
| 50 | `fim1_fase2.mp3` | Técnica |
| 51 | `fim_continuar_quest.mp3` | Técnica |
| 52 | `fim_continuar_pc.mp3` | Técnica |
| 53 | `f2_01_intro.mp3` | Técnica |
| 54 | `cont_3.mp3` | Técnica |
| 55 | `cont_2.mp3` | Técnica |
| 56 | `cont_1.mp3` | Técnica |
| 57 | `f2_02_volte.mp3` | Técnica |
| 58 | `f2_03_segunda_bola.mp3` | Técnica |
| 59 | `f2_04_ultima_bola.mp3` | Técnica |
| 60 | `dica_f2_perdido.mp3` | Técnica |
| 61 | `dica_recolocar_quest.mp3` | Técnica |
| 62 | `dica_recolocar_pc.mp3` | Técnica |
| 63 | `fim2_placar_0.mp3` | Técnica |
| 64 | `fim2_placar_1.mp3` | Técnica |
| 65 | `fim2_placar_2.mp3` | Técnica |
| 66 | `fim2_placar_3.mp3` | Técnica |
| 67 | `fim2_fase3.mp3` | Técnica |
| 68 | `f3_01_intro.mp3` | Técnica |
| 69 | `f3_02_segundo_penalti.mp3` | Técnica |
| 70 | `f3_03_ultimo_penalti.mp3` | Técnica |
| 71 | `ficha_placar_0.mp3` | Técnica |
| 72 | `ficha_placar_1.mp3` | Técnica |
| 73 | `ficha_placar_2.mp3` | Técnica |
| 74 | `ficha_placar_3.mp3` | Técnica |
| 75 | `ficha_placar_4.mp3` | Técnica |
| 76 | `ficha_placar_5.mp3` | Técnica |
| 77 | `ficha_placar_6.mp3` | Técnica |
| 78 | `ficha_01_mensagem.mp3` | Técnica |
| 79 | `ficha_continuar_quest.mp3` | Técnica |
| 80 | `ficha_continuar_pc.mp3` | Técnica |
| 81 | `replay_01_quest.mp3` | Técnica |
| 82 | `replay_01_pc.mp3` | Técnica |
| 83 | `tunel_01_despedida.mp3` | Técnica |
| 84 | `seg_banda.mp3` | Técnica |
| 85 | `seg_espiando.mp3` | Técnica |
| 86 | `seg_vendado.mp3` | Técnica |

---

## Para a equipe (não é para a IA de voz)

### O que as falas assumem sobre o jogo

Se algum destes valores mudar no `CONFIG`, as falas indicadas precisam ser regeneradas.

| Fato dito em voz | Onde está no código | Falas |
|---|---|---|
| A cabine do jogador é a de número 9, com luz amarela, e a venda está no banco | `CONFIG.vestiario.cabines` (`doJogador`, `jogadores[2].numero`, `cores.destaque`) | `vest_04_*`, `vest_05` |
| 3 tentativas por fase | `CONFIG.tentativas` | `f1_01`, `fim1_*`, `fim2_*`, `ficha_placar_*` |
| Fase 2: 3 s para chutar depois de preparar | `CONFIG.chute.prazoMs.fase2` | `fim1_fase2`, `cont_*`, `res_erro_tempo_f2` |
| Fase 3: traves, depois apito, e 4 s a partir do apito | `CONFIG.cobranca.roteiro` e o novo prazo da fase 3 | `fim2_fase3`, `res_erro_tempo_f3` |
| O gol vale mais; tempo até a bola e mira também somam | `CONFIG.pontuacao` | `fim1_fase2` |
| Botões: grip prepara, gatilho chuta, A recoloca, Y espia; teclas E, clique ou espaço, R, V, Shift, Esc, Enter, setas | `kicker`, `controles-jogador`, `blindfold`, `replay` | todas as `_quest` e `_pc` |
| As luzes do treino enfraquecem a cada chute | `porTentativa` em `CONFIG.ondas` e `CONFIG.brilhoTraves` | `f1_09`, `f1_11` |

### Fontes dos fatos dos atletas

- **Mizael Conrado:** coluna dele na Máquina do Esporte (mandatos no CPB, advogado, bicampeão paralímpico): https://maquinadoesporte.com.br/analise/quando-o-esporte-deixou-de-contemplar-os-deuses-e-passou-a-incluir-os-homens/ · OrCam (catarata congênita, descolamento de retina aos 9, melhor do mundo em 1998, ouros em 2004 e 2008): https://www.orcam.com/en-us/blog/5-a-side-soccer-champion-meets-european-soccer-champion
- **Jefinho:** Wikipédia (Candeias, 1989): https://en.wikipedia.org/wiki/Jefinho_(Paralympic_footballer) · AP/Inquirer (glaucoma, cego aos 7): https://sports.inquirer.net/?p=222641 · IPC (final de 1998 em Paris, "Pelé paralímpico"): https://www.paralympic.org/es/feature/paris-2024-el-brasileno-jefinho-espera-su-quinta-medalla-en-futbol-para-ciegos · NSC Total (gol do bronze em Paris): https://www.nsctotal.com.br/?p=7277453
- **Ricardinho:** O Povo (perdeu a visão aos 8, conheceu o futebol de cegos aos 10 pelo professor Dodô, capitão, tetracampeão, três vezes melhor do mundo): https://mais.opovo.com.br/reportagens-especiais/paginas-azuis/2026/10/17/ricardinho-o-sonho-sepultado-na-infancia-que-renasceu-no-futebol-de-cegos.html · 90min (Osório): https://www.90min.com/pt-BR/posts/ricardinho-alves-o-craque-que-perdeu-a-visao-mas-ganhou-o-mundo-ao-revolucionar-o-futebol-de-5
- **Nonato:** Wikipédia (Orocó, começou aos 23, ouros em 2012, 2016 e 2020): https://en.wikipedia.org/wiki/Nonato_(Paralympic_footballer) · IPC (doença na retina, organizava torneios, convite de um amigo, gol da final de Tóquio): https://www.paralympic.org/paris-2024/feature/paris-2024-raimundo-nonato-mendes-turns-passion-paralympic-titles · IPC (drible e batida de esquerda): https://www.paralympic.org/news/brazil-clinch-fifth-football-5-side-paralympic-title
- **Cássio Reis:** Governo da Bahia (16 anos de seleção em 2025; ouros em 2012, 2016 e 2020; bronze em 2024): https://www.ba.gov.br/esporte/noticias/2025-01/3076/trio-de-baianos-e-convocado-para-selecao-brasileira-de-futebol-de-cegos · Bahia Notícias (defensor do ICB): https://www.bahianoticias.com.br/esportes/noticia/34010-da-rifa-ao-sucesso-conheca-a-evolucao-do-time-de-futebol-para-cegos-na-bahia · Diário do Pará (fala dele no documentário): https://diariodopara.com.br/entretenimento/voce/documentario-futebol-de-cegos-traz-bastidores-da-selecao-rumo-a-paris/
- **Tiago Paraná:** IPC (Pinhais, cego aos 5, atletismo, goalball e natação antes, futebol de cegos aos 14): https://paralympic.org/index%2Ephp/es/node/57388 · IBSA (seleção desde 2013): https://ibsasport.org/?p=8443 · Tribuna Online (foto do abraço no gol do título): https://tribunaonline.com.br/_/102462 · ALESP, moção pelo bronze em Paris: https://www.al.sp.gov.br/spl/2025/07/Acessorio/1000608080_1000761342_Acessorio.pdf
- **Jardiel:** IPC (estreia em Tóquio aos 25, primeiro gol contra a França): https://www.paralympic.org/feature/golden-paralympic-debut-brazil-s-jardiel-vieira-soares · Imirante (maranhense): https://m.imirante.com/esporte/brasil/2024/08/22/com-o-maranhense-jardiel-brasil-mira-hexa-no-futebol-de-cegos-em-paris-2024 · Yahoo/NBC (vídeo do pênalti em Paris): https://au.sports.yahoo.com/people-think-clip-penalty-kick-213846629.html
- **Marquinhos:** Rede do Esporte (Gurjão, gol na final de Pequim): http://rededoesporte.gov.br/pt-br/megaeventos/paraolimpiadas/medalhistas.old/marquinhos · CPB (único presente nas quatro primeiras conquistas): https://cpb.org.br/noticias/a-200-dias-dos-jogos-paralimpicos-saiba-mais-sobre-a-selecao-brasileira-a-ser-batida-em-toquio/ · Lance (convocado 11 dias antes do Rio 2016): https://www.lance.com.br/jogos-paralimpicos/selecao-futebol-convoca-veterano-pressas.html
- **Damião Robson:** Jornal da Paraíba (perdeu a visão aos 16, começou aos 18, seleção desde 2004): https://jornaldaparaiba.com.br/_/137448 · Jornal da Paraíba (quatro dos cinco ouros): https://jornaldaparaiba.com.br/_/146374 · Wikipédia (Cabaceiras, gol do título da APACE em 2022): https://en.wikipedia.org/wiki/Dami%C3%A3o_Robson
- **Documentário citado na ficha:** "Futebol de Cegos: O Jogo Mais Difícil" (CPB e Bushatsky Filmes, sportv e Globoplay): https://auniao.pb.gov.br/noticias/caderno_esporte/documentario-mostra-os-bastidores-nas-paralimpiadas

Os números das camisas nas cabines são do jogo, não dos atletas. Por isso as falas dos atletas não citam número.
