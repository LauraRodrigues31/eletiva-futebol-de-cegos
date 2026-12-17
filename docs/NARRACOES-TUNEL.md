# Narrações do Túnel do Tempo: a história do som

Textos novos das narrações do túnel (`narracao0`, o prólogo, e `narracao1` a `narracao8`). Já estão em `CONFIG.tunel.trechos[].texto` (o prólogo fica no roteiro do pátio). A gravação que estiver em `src/assets/audios/` (`narracao0.mp3` a `narracao8.mp3`) toca no lugar da voz do sistema; a que faltar continua com a voz do sistema.

## Como a voz soa no túnel

As gravações ficam como saíram do tratamento (−16 LUFS), e o jogo trata a voz na hora (`CONFIG.tunel.som.voz`): tira o grave de manuseio, suaviza o brilho do microfone do celular, manda um pouco da voz para o eco do túnel e deixa o fundo abaixar só 5 dB enquanto ela fala. Assim a voz soa dentro do lugar, e não por cima dele. Para comparar com a voz seca, como era antes, abra o túnel com `&voz=seca` na URL.

## O fio da história

O túnel conta **como o futebol de cegos conquistou o seu som**. Cada memória é um capítulo, e cada narração puxa a próxima:

| # | Memória | O som daquele capítulo |
|---|---|---|
| 1 | Pátios, anos 1950 | O som improvisado: latas, garrafas, sacolas |
| 2 | Natal, 1978 | O som vira campeonato |
| 3 | Atenas, 2004 | O estádio aprende a fazer silêncio |
| 4 | Ouros, 2008–2020 | O silêncio vira rotina de campeão |
| 5 | CPB, 2017 | Quem jogava ouvindo passa a decidir |
| 6 | Paris, 2024 | A primeira derrota, e o bronze |
| 7 | Futebol de cegas | O som que ainda está chegando |
| 8 | Saída | O que você aprendeu |

**Para quê.** O jogo tem som porque cegos quiseram jogar e o inventaram. Ele só funciona porque quem enxerga aprende a fazer silêncio. E o próximo som dessa história é o das mulheres.

**O que a pessoa leva.** Ela aprendeu a ouvir. No estádio, ouvir é o papel de quem assiste: silêncio com a bola rolando, grito no gol.

A técnica já faz a ponte antes do túnel: "eu deixo você com quem fez este jogo existir… nos pátios dos institutos para cegos, com latas e garrafas fazendo barulho. Escute." (`tunel_01_despedida.mp3`).

## Os textos

**Voz:** a da Laura, gravada com microfone no celular. O estilo é de documentário: fatos com fonte, nomes, datas e placares, e falas reais citadas com quem disse e onde. Nada de frase de efeito sem fonte. O tom é calmo e próximo. Faça uma pausa curta depois do ano e do lugar e antes de cada citação.

| Arquivo | Texto | Fontes |
|---|---|---|
| `narracao0.mp3` (prólogo, no escuro) | Este é o Túnel do Tempo. Em entrevista ao jornal O POVO, Ricardinho, eleito três vezes o melhor jogador de futebol de cegos do mundo, lembrou como era jogar depois de perder a visão, ainda menino: "Eu percebi que a sacola fazia um barulho, com isso conseguia ter a percepção de onde a bola ia." O túnel conta como esse barulho virou o jogo que o Brasil venceu cinco vezes nas Paralimpíadas. Aqui, cada lugar começa no escuro e aparece quando o som chega. | [O POVO, out. 2026](https://mais.opovo.com.br/reportagens-especiais/paginas-azuis/2026/10/17/ricardinho-o-sonho-sepultado-na-infancia-que-renasceu-no-futebol-de-cegos.html) (citação literal; melhor do mundo em 2006, 2014 e 2018; cego aos 8 anos) |
| `narracao1.mp3` | Anos 1950. Há relatos de que, nessa época, cegos já jogavam futebol nos institutos de ensino do Rio de Janeiro, de São Paulo e de Belo Horizonte: o Benjamin Constant, o Padre Chico e o São Rafael. A bola era uma lata, ou uma garrafa. Mais tarde, vieram as bolas enroladas em sacola plástica. Nas paredes, dois desses institutos hoje: os prédios continuam de pé. Pegue a lata e faça barulho. | [EFDeportes nº 162, 2011](https://efdeportes.com/efd162/futebol-de-5-na-reabilitacao-do-cego.htm) ("Existem relatos que no Brasil na década de 50, cegos jogavam futebol com latas ou garrafas, mais tarde, com bolas envolvidas em sacolas plásticas"); [INCT Futebol](https://www.inctfutebol.com.br/post/futebol-brasileiro-de-cegos-pentacampe%C3%A3o-paral%C3%ADmpico-pouco-conhecido) |
| `narracao2.mp3` | Natal, 1978. Nas Olimpíadas das APAEs acontece o primeiro campeonato de futebol com jogadores cegos do Brasil. Em 1984, São Paulo recebe a primeira Copa Brasil. E em 1998, o primeiro Campeonato Mundial é disputado aqui, em Paulínia. Na final, o Brasil vence a Argentina. | [EFDeportes nº 162, 2011](https://efdeportes.com/efd162/futebol-de-5-na-reabilitacao-do-cego.htm) (1978, 1984 e 1998); [INCT Futebol](https://www.inctfutebol.com.br/post/futebol-brasileiro-de-cegos-pentacampe%C3%A3o-paral%C3%ADmpico-pouco-conhecido) (1998) |
| `narracao3.mp3` | Atenas, 2004. O futebol de cegos estreia nos Jogos Paralímpicos. Na estreia do Brasil, quatro a zero, e Nilson Silva marca o primeiro gol da modalidade na história das Paralimpíadas. A regra é a mesma de hoje: com a bola rolando, o estádio fica em silêncio, para os atletas ouvirem os guizos dentro da bola. Na final, Brasil e Argentina vão para os pênaltis. Três a dois. O Brasil é o primeiro campeão paralímpico. | [Agência Gov, 2024](https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido) (estreia em 18/09/2004, gol de Nilson Silva aos 24 min); [O Imparcial, 2021](https://oimparcial.com.br/noticias/2021/09/futebol-de-5-brasileiro-fatura-o-pentacampeonato-na-toquio-2020/) (3 × 2 nos pênaltis); [IPC](https://www.paralympic.org/blind-football) |
| `narracao4.mp3` | Pequim, 2008. Londres, 2012. Rio, 2016. Tóquio, 2020: na final, um a zero na Argentina, gol de Nonato. Cinco Paralimpíadas, cinco ouros. Fábio Vasconcelos, goleiro em três dessas campanhas e técnico em outras duas, disse à Agência Gov: "A gente ganhou as cinco, mas não teve uma delas que foi fácil." | [O Imparcial, 2021](https://oimparcial.com.br/noticias/2021/09/futebol-de-5-brasileiro-fatura-o-pentacampeonato-na-toquio-2020/) (final de Tóquio); [Agência Gov, 2024](https://agenciagov.ebc.com.br/noticias/202408/em-paris-dream-team-futebol-de-cegos-busca-sexto-ouro-seguido) (citação literal; goleiro em 2004, 2008 e 2012, técnico em 2016 e 2020) |
| `narracao5.mp3` | Março de 2017. Mizael Conrado, eleito o melhor jogador do mundo em 1998 e campeão paralímpico em Atenas e em Pequim, é eleito presidente do Comitê Paralímpico Brasileiro. Ele fica no cargo até 2024. Num artigo para a Máquina do Esporte, escreveu: "o limite nunca esteve apenas no corpo." | [Diário Online, 31/03/2017](https://dol.com.br/esporte/mundo/noticia-403259-bicampeao-do-futebol-de-5-mizael-conrado-e-o-novo-presidente-do-cpb.html); [Máquina do Esporte, 03/12/2026](https://maquinadoesporte.com.br/analise/quando-o-esporte-deixou-de-contemplar-os-deuses-e-passou-a-incluir-os-homens/) (artigo dele; presidente de 2017 a 2024) |
| `narracao6.mp3` | Paris, 2024, aos pés da Torre Eiffel. Com a bola rolando, uma voz no alto-falante pede: "Shhh." No intervalo, alguém atravessa o campo com uma placa: "GET LOUD", façam barulho. Na semifinal, zero a zero com a Argentina. Nos pênaltis, a disputa vai para a morte súbita, e o chute de Ricardinho bate na trave. Quatro a três. Pela primeira vez, o Brasil fica fora de uma final paralímpica. Dois dias depois, um a zero na Colômbia, gol de Jefinho. O bronze. | [AP, 02/09/2024](https://www.news4jax.com/sports/2024/09/02/paralympics-fans-learn-when-to-be-silent-and-when-to-make-noise-at-sports-for-the-visually-impaired/) ("Shhh" e "GET LOUD!!!!"); [Soccerway](https://pt.soccerway.com/noticias/paralimpicos-argentina-vence-o-brasil-nas-meias-finais-de-futebol-0-0-4-3-g-p/S8KbQNwA) (0 × 0, 4 × 3, Ricardinho na trave na morte súbita); [Band](https://www.band.com.br/esportes/brasil-vence-a-colombia-e-conquista-o-bronze-no-futebol-de-cegos-em-paris-202409071741) (bronze) |
| `narracao7.mp3` | A primeira Copa do Mundo de futebol de cegas foi em Birmingham, na Inglaterra, em 2023. A Argentina foi campeã. O Brasil não jogou: ainda não tinha seleção feminina. Na Copa seguinte, em 2025, na Índia, as brasileiras estrearam com vitória sobre as donas da casa, um a zero, gol de Eliane Gonçalves. Nas Paralimpíadas, ainda não existe torneio feminino. Este pedaço do túnel está em obra. | [Agência Brasil, 05/10/2025](https://agenciabrasil.ebc.com.br/esportes/noticia/2025-10/brasil-estreia-com-vitoria-na-copa-do-mundo-de-futebol-de-cegas) |
| `narracao8.mp3` | Jefinho, da seleção brasileira, disse ao Brasil de Fato: "Quem não conhece pensa uma coisa, mas quando assiste muitas vezes fica surpreso, pela dinâmica que a gente tem." Agora veja quem joga. | [Brasil de Fato, 27/11/2025](https://brasildefato.com.br/podcast/bem-viver/2025/11/27/futebol-de-cegos-ja-alcancou-gloria-falta-cair-nas-gracas-do-povo-diz-craque-da-selecao-brasileira/) (citação literal) |

## Cuidados

- **Citações:** todas foram conferidas na página da fonte em 17/12/2026 e estão palavra por palavra. Não mude nenhuma palavra dentro das aspas ao gravar.
- **"Pela primeira vez fora de uma final":** a Soccerway diz que o Brasil tinha sido ouro nos cinco torneios anteriores. Ser ouro em todos quer dizer que jogou todas as finais, então a frase vem daí.
- **Placa "GET LOUD":** a AP descreve a placa no futebol de cegos de Paris 2024. O "Shhh" do alto-falante está na abertura da mesma matéria, sobre os esportes para cegos naquele estádio.
- **Bronze em Paris:** a página da Band recusou a leitura automática (403) na conferência de 17/12. O 1 × 0 com gol de Jefinho também está no NSC Total (ver `ROTEIRO-FALAS.md`).
- **Natal, futebol feminino em 1978:** a pesquisa não achou nenhuma fonte. Segundo a Agência Brasil, o Brasil nem tinha seleção feminina em 2023. Por isso a narração não fala nisso.
- **Chuva em Paris:** só uma fonte diz que chovia no jogo do bronze (Jornal Grande Bahia, citando a RFI). O IPC não diz. A narração não fala em chuva; a chuva fica só como ambiente da cena recriada.
- **Pátios, anos 1950:** a EFDeportes diz "existem relatos", e a narração mantém esse cuidado ("há relatos de que"). Uma dissertação da UFPR mostra jogos noticiados desde 1932, então "anos 1950" não é necessariamente o começo de tudo.
- **Origem no Uruguai:** o INCT diz que o esporte foi "criado no Uruguai (Pérez, 1994)". A narração conta só a história no Brasil.

## Falas reais (citar com fonte, nunca imitar a voz de ninguém)

- Ricardinho ([O POVO, 2026](https://mais.opovo.com.br/reportagens-especiais/paginas-azuis/2026/10/17/ricardinho-o-sonho-sepultado-na-infancia-que-renasceu-no-futebol-de-cegos.html)): "Eu percebi que a sacola fazia um barulho, com isso conseguia ter a percepção de onde a bola ia."
- Maicon Junior ([Instituto Claro, 2024](https://www.institutoclaro.org.br/cidadania/nossas-novidades/reportagens/conheca-as-regras-e-entenda-como-funciona-o-futebol-de-cegos/)): "Colocavam sacos plásticos na bola, por exemplo, para eu identificar o som."
- Jefinho ([Brasil de Fato, 2025](https://brasildefato.com.br/podcast/bem-viver/2025/11/27/futebol-de-cegos-ja-alcancou-gloria-falta-cair-nas-gracas-do-povo-diz-craque-da-selecao-brasileira/)): "Quem não conhece pensa uma coisa, mas quando assiste fica surpreso."
- Um pioneiro ouvido no [TCC da UFU](https://repositorio.ufu.br/bitstream/123456789/49011/3/HistoriaFutebolCegos.pdf) lembra o que ouvia de quem via de fora: "Coitadinhos, não deviam ser expostos a isso."

## Experiências que inspiraram

- **Notes on Blindness** (VR, tem para Quest): todo elemento da cena aparece ligado a um som. É a nossa mecânica de "o som acende o lugar".
- **Paris 2024 de verdade:** o estádio pedia "Shhh" ao público e, no intervalo, liberava o barulho com uma placa "GET LOUD!" ([AP](https://www.news4jax.com/sports/2024/09/02/paralympics-fans-learn-when-to-be-silent-and-when-to-make-noise-at-sports-for-the-visually-impaired/)).
- **Arena Trionda** (adidas, Shopping Eldorado, 2025): a bola como "testemunha viva da história" ([Marcas pelo Mundo](https://marcaspelomundo.com.br/anunciantes/adidas-inaugura-experiencia-imersiva-para-celebrar-a-bola-oficial-da-copa-do-mundo-fifa-2026/)).
- **Diálogo no Escuro:** termina devolvendo a pessoa a si mesma, numa conversa com os guias cegos.
