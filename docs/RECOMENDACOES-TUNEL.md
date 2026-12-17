# Recomendações para o Túnel do Tempo: fazer o lugar acompanhar a narração

Levantamento de 17/12/2026. As narrações do túnel passaram a contar a história como documentário: fatos com fonte, nomes, placares e falas reais (textos em [NARRACOES-TUNEL.md](NARRACOES-TUNEL.md)). Este documento compara, memória por memória, o que a voz conta com o que a pessoa vê, ouve e faz, e recomenda o que mudar para as duas coisas combinarem.

## Resumo

Os cenários estão construídos e alguns são fortes (Natal e Atenas). O problema principal é de **tempo**, não de cenário: em quase todas as memórias, os sons e as ações acontecem **antes** da narração, e depois a cena fica parada por 25 a 50 segundos enquanto a voz fala. A voz conta uma coisa e o lugar já mostrou outra, ou não mostra nada.

As seis mudanças que mais aproximam o túnel da história:

1. **A narração comanda a cena em todas as memórias.** Natal já faz isso (cada frase dispara um momento). Levar o mesmo para o pátio, os ouros, o CPB, Paris e as cegas.
2. **Atenas em duas partes.** Primeiro a estreia e a regra do silêncio; depois o gesto de pedir silêncio; só então a final e os pênaltis. Dá para cortar a gravação atual em dois arquivos, sem regravar.
3. **Quem é citado aparece.** O vestiário já apresenta Ricardinho (10), Jefinho (7), Nonato (8) e Mizael (5) com camisa e nome. São exatamente as pessoas que a narração cita, e nenhuma delas aparece no túnel.
4. **O prólogo precisa do som da sacola.** Hoje são 30 segundos de escuro total enquanto a voz cita a sacola do Ricardinho.
5. **Paris vira o par "Shhh" e "GET LOUD".** A narração conta os dois, e a pessoa já aprendeu a pedir silêncio em Atenas. Agora ela faz barulho.
6. **O fim troca texto pequeno em tela branca por voz**, com uma fala real no lugar da frase sem fonte.

A apresentação final é em 18/12. A seção [Ordem sugerida](#ordem-sugerida) separa o que cabe até lá do que fica para depois.

## Como foi feito este levantamento

- Li o roteiro de cada memória em `CONFIG.tunel.trechos` ([src/config.js](../src/config.js)) e a construção dos cenários em [src/visual/tunel-memorias.js](../src/visual/tunel-memorias.js).
- Abri cada memória num Chrome sem janela, controlado por script, com `?debug=1&estado=tunel&trecho=N`. Tirei uma captura a cada 6 segundos, do escuro até a bola guia, e três no fim olhando para a esquerda, para a direita e para trás. Fiz o mesmo no vestiário, como referência do padrão visual.
- **Limites:** não ouvi o som (o script não reproduz áudio, e eu não consigo ouvir). As capturas são da tela do computador, não do Quest. As memórias 4 a 8 ainda estavam com a voz do sistema. Não percorri as fases da peneira, só o vestiário e o túnel, porque as narrações gravadas são do túnel.

## Quatro princípios

Eles vêm do estilo novo das narrações e orientam todas as recomendações abaixo.

1. **A voz comanda o tempo.** Um som ou uma ação acontece quando a voz chega naquela frase, não antes.
2. **Quem é citado aparece.** Se a voz diz um nome, a pessoa vê a camisa, a foto ou o lugar daquela pessoa.
3. **Texto só se for do lugar.** Placar eletrônico, faixa e telão existem num estádio de verdade. Painel flutuando no ar, não. (Decisão sua de 16/12: "quero o conteúdo, não placas".)
4. **Um gesto por memória, sempre ligado ao som.** Sacudir, ouvir, calar, fazer barulho. O gesto tem de ser o que a narração acabou de contar.

## Memória por memória

### 0 · Prólogo (no escuro)

**A narração conta:** o que é o túnel, e a lembrança do Ricardinho: "Eu percebi que a sacola fazia um barulho, com isso conseguia ter a percepção de onde a bola ia."

**Hoje:** 30 segundos de tela preta, só com a voz e o ar do túnel. Dá para ver muito de leve a silhueta do pátio.

**O que não combina:** a voz fala de um barulho que a pessoa não ouve. E a frase final ("cada lugar começa no escuro e aparece quando o som chega") explica a regra do túnel sem mostrar.

**Recomendações:**
- **Som:** quando a voz chega em "a sacola fazia um barulho", uma bola enrolada em sacola plástica rola no escuro, de um lado para o outro da pessoa. Vale gravar de verdade com o seu microfone (uma bola dentro de uma sacola de mercado, rolando no chão).
- **Visual:** cada farfalhar da sacola solta um pulso de luz que desenha o chão por um instante. Assim a regra do túnel é mostrada antes de ser dita.
- **Interação (sem as mãos):** se a pessoa virar a cabeça para onde a sacola está, o pulso fica mais forte. É o primeiro "seguir o som" do túnel, e não usa controle.
- **Asset:** a bola de sacola já existe no pátio (uma esfera com textura). Serve a mesma.

### 1 · Pátio, anos 1950

**A narração conta:** os três institutos (Benjamin Constant, Padre Chico, São Rafael); a bola era lata ou garrafa; depois, a sacola; nas paredes, dois institutos hoje; "pegue a lata e faça barulho".

**Hoje:** o pátio acende de uma vez e fica parado: prédio, árvore, banco, muro, a bola de sacola no chão. Duas fotos atuais em molduras pretas no muro da esquerda. Ouvem-se pássaros e crianças (o arquivo das crianças ainda falta), mas não há ninguém no pátio. No fim, a pessoa sacode a lata.

**O que combina:** o gesto da lata é o melhor do túnel. A voz pede e a pessoa faz.

**O que não combina:** durante 29 segundos de fala nada se mexe. A lata e a garrafa ficam no chão, dos lados, fora da vista de quem olha para a frente quando a voz fala delas. As fotos já estão na parede desde o começo, antes de a voz dizer "nas paredes". As molduras pretas parecem televisões num pátio dos anos 1950.

**Recomendações:**
- **Sincronia:** em "uma lata", a lata tilinta e acende; em "ou uma garrafa", a garrafa rola e acende; em "sacola plástica", a bola de sacola farfalha. Em "nas paredes", as duas fotos aparecem (o código já tem `aparece` nas mídias para isso).
- **Visual:** trocar a moldura preta por algo do lugar: foto em papel presa no muro, ou um quadro de madeira. A legenda "(hoje)" continua.
- **Vida no pátio:** duas ou três silhuetas de crianças ao fundo, perto da quadra, que só aparecem quando o som delas chega. Sem rosto, como as silhuetas da saída.
- **Som a gravar:** lata chutada no chão de terra e garrafa de vidro rolando. O `patio_criancas.mp3` continua na lista de pedidos.

### 2 · Natal, 1978

**A narração conta:** o primeiro campeonato (1978), a primeira Copa Brasil (1984, São Paulo) e o primeiro Mundial (1998, Paulínia), com vitória sobre a Argentina.

**Hoje:** é a memória que melhor acompanha a voz. O placar do ginásio troca de 1978 para 1984, 1998 e "BRASIL CAMPEÃO" na frase certa, os jogadores entram, e as camisas mudam para Brasil e Argentina em 1998.

**O que não combina:**
- A faixa "Olimpíadas das APAEs · Natal · 1978" continua na parede enquanto a voz já está em São Paulo e em Paulínia.
- Os jogadores ficam em pose, sem se mexer.
- O rádio toca uma locução inventada de 1978 (`radio_narrador.mp3`, ainda por gerar), e logo depois a sua voz conta o mesmo fato. Num túnel que agora só conta o que tem fonte, uma transmissão de rádio fabricada destoa.
- Os momentos são calculados pela posição da frase no texto. Você gravou "Viemos para Natal em 1978", um pouco diferente do texto, então os momentos podem cair um pouco fora.

**Recomendações:**
- **Rádio:** deixar só a sintonia e o chiado, sem locução inventada. O rádio continua sendo o objeto que a pessoa olha para "sintonizar" a memória.
- **Faixa:** escurecer a faixa de Natal em "Em 1984", ou trocá-la junto com o placar.
- **Movimento:** um passe curto entre dois jogadores a cada troca de ano, com o som da bola.
- **O guizo entra aqui.** O túnel conta a história do som, mas nunca mostra a chegada da bola com guizo. Em 1998, a bola do jogo pode passar a ser a `bola_guizo.glb` do vestiário, com o som do guizo. Se quiser dizer isso na voz, há duas fontes: Ricardinho ao O POVO ("Depois de uns três anos, por aí, eu descobri a bola de guizo") e o INCT Futebol (por muitos anos, a bola com guizos foi costurada à mão por presidiários).
- **Tempos exatos:** marcar o instante de cada frase direto na gravação, em vez de calcular pelo texto. Dá para tirar esses tempos da transcrição que já fiz dos seus áudios.

### 3 · Atenas, 2004

**A narração conta, nesta ordem:** a estreia nos Jogos; quatro a zero e o primeiro gol, de Nilson Silva; a regra do silêncio; a final nos pênaltis; três a dois.

**Hoje:** é o cenário mais rico: estádio à noite, torcidas dos dois lados, refletores, telões com fotos reais, o cobrador vendado na marca. A pessoa pede silêncio, a torcida se cala, ouve-se o guizo, vem a cobrança e a torcida explode. **Só depois disso** a narração começa, e dura 36 segundos sobre a cena parada.

**O que não combina:**
- A ordem está invertida. A pessoa vive o pênalti da final e vê o placar "BRASIL 3 × 2 ARGENTINA" antes de a voz contar a estreia.
- O gesto de pedir silêncio vem antes de a voz explicar a regra do silêncio.
- Nada marca o gol de Nilson Silva.
- O cobrador usa a camisa 7. No vestiário, o 7 é o Jefinho, que só estreou em Paralimpíadas em Pequim 2008 (fonte: IPC).

**Recomendações:**
- **Partir a narração em duas.** Parte A: da abertura até "ouvirem os guizos dentro da bola". Depois, o gesto de pedir silêncio, o guizo e as traves. Parte B: "Na final, Brasil e Argentina vão para os pênaltis", a cobrança, "Três a dois", e a torcida explode em "o primeiro campeão paralímpico". No arquivo `narracao3.mp3`, o corte fica perto dos 25 segundos, na pausa antes de "Na final". Não precisa regravar.
- **Placar do estádio** (texto do lugar): durante a parte A, "BRASIL 4 × 0" e "NILSON SILVA 24'" (o gol foi aos 24 minutos, segundo a Agência Gov). O "3 × 2" só entra na parte B.
- **Camisa do cobrador:** tirar o número ou usar um que não esteja no vestiário. As fontes não dizem quem bateu os pênaltis em 2004.
- **Som:** o `torcida_shh.mp3` gravado com vozes de verdade faz muita diferença aqui. Dá para gravar com a turma.

### 4 · Os ouros, 2008–2020

**A narração conta:** Pequim, Londres, Rio e Tóquio; a final de Tóquio, um a zero na Argentina, gol de Nonato; e a fala de Fábio Vasconcelos: "A gente ganhou as cinco, mas não teve uma delas que foi fácil."

**Hoje:** arena escura, pódio, cinco mastros com a bandeira, cinco medalhas, fotos reais em telões laterais. As medalhas acendem entre 4 e 9 segundos. A narração começa aos 10, e a cena fica parada enquanto a voz fala.

**O que não combina:**
- As medalhas acendem antes de a voz dizer os nomes das cidades.
- Nas capturas, a medalha de 2012 fica ampliada no centro o tempo todo, na frente do pódio. Ela cresce quando a pessoa olha para ela e não volta.
- As quatro fotos são do Rio 2016. A voz cita quatro cidades e destaca Tóquio.
- O pódio está vazio. Nem o Nonato nem o Fábio aparecem.
- Os placares nas medalhas de 2008, 2012 e 2016 (2 × 1 China, 2 × 0 França, 1 × 0 Irã) não estão nas duas fontes listadas para esta memória. Ver [Fatos a conferir](#fatos-a-conferir).

**Recomendações:**
- **Sincronia:** a medalha de 2004 já chega acesa (é o ouro que a pessoa acabou de viver). As outras acendem em "Pequim, 2008", "Londres, 2012", "Rio, 2016" e "Tóquio, 2020", cada uma com a bandeira subindo.
- **Nonato:** em "gol de Nonato", som de chute e de rede, e a camisa 8 NONATO do vestiário aparece no degrau mais alto do pódio.
- **Fábio Vasconcelos:** durante a fala dele, uma camisa de goleiro (a verde da saída) e um par de luvas no pódio. Ele foi goleiro em três campanhas.
- **Medalha ampliada:** voltar ao tamanho normal quando a pessoa desvia o olhar, ou depois de 3 segundos.
- **Fotos:** procurar uma foto de Tóquio 2020 com licença livre (a Agência Brasil permite reprodução com crédito) para o telão da direita.

### 5 · CPB, 2017

**A narração conta:** Mizael Conrado, melhor do mundo em 1998, campeão em Atenas e em Pequim, eleito presidente do CPB em 2017, no cargo até 2024, e a frase dele: "o limite nunca esteve apenas no corpo."

**Hoje:** um palco escuro com cortinas vermelhas, um microfone, poltronas, e um telão com "5 MIZAEL · PRESIDENTE · CPB · 2017". A cena não muda durante a fala. É a memória mais fraca.

**O que não combina:** a voz conta uma trajetória de vinte anos (1998, 2004, 2008, 2017, 2024) e o telão mostra uma linha só. O palco não tem ninguém. A frase dele, que é o ponto alto, não aparece.

**Recomendações:**
- **Telão como linha do tempo**, trocando com a voz: 1998, melhor do mundo; 2004 e 2008, os dois ouros (as mesmas medalhas da memória anterior); 2017, presidente; 2024.
- **A camisa vira o cargo:** a camisa 5 MIZAEL do vestiário num cabide ao lado do púlpito. É "quem jogava passa a decidir" mostrado com um objeto que a pessoa já viu.
- **A frase no telão**, letra por letra, enquanto a voz lê. Aqui o texto é do lugar: a frase foi escrita por ele num artigo.
- **Som:** aplausos de auditório em "é eleito presidente". Hoje toca um som de torcida, que é de estádio.
- **Ligação com o pátio (a conferir):** a curadoria anotou que, segundo o perfil dele no site do CPB, o primeiro contato do Mizael com o futebol foi no Instituto Padre Chico. Se a página confirmar, a foto do Padre Chico que está no muro do pátio pode voltar aqui, e o túnel fecha um círculo.

### 6 · Paris, 2024

**A narração conta:** o "Shhh" do alto-falante; a placa "GET LOUD" no intervalo; a semifinal, zero a zero; a morte súbita e o chute do Ricardinho na trave; quatro a três; a primeira vez fora da final; o bronze, gol de Jefinho.

**Hoje:** campo na chuva, a Torre Eiffel ao fundo, arquibancadas, um gol vazio, um telão com foto real. Nos primeiros 7 segundos tocam quatro chutes, um silêncio, um chute e a torcida. Depois a narração fala sobre a cena parada. O placar "bronze: 1 × 0 Colômbia" já está aceso desde o começo.

**O que não combina:**
- Os sons da disputa acontecem antes da história. Quando a voz conta os pênaltis, já passou.
- O placar entrega o fim (o bronze) antes de a voz contar a derrota.
- Não há jogadores em campo, nem placa, nem nada na trave.
- A pessoa não faz nada nesta memória.
- O locutor em francês (`locutor_paris.mp3`) tem um texto inventado. O que está documentado é o "Shhh" do alto-falante (AP).
- A arquibancada da direita está em vermelho, branco e azul. O jogo narrado é contra a Argentina.

**Recomendações:**
- **O gesto é fazer barulho.** Em "uma voz no alto-falante pede: Shhh", a torcida se cala (a pessoa já conhece esse silêncio de Atenas). Em "GET LOUD", uma silhueta atravessa o campo com a placa, e a pessoa é chamada a fazer barulho: sacudir os controles ou bater palmas. Quanto mais barulho, mais a torcida sobe. É o contrário do gesto de Atenas, e a voz está contando exatamente isso.
- **A trave do Ricardinho:** em "bate na trave", o som de batida na trave (já existe, `batida_trave.mp3`) e um pulso de luz na trave. Depois, um segundo de silêncio total antes de "Quatro a três".
- **Placar na ordem da história:** "0 × 0" na semifinal, "pênaltis 3 × 4" em "Quatro a três", e o bronze só em "gol de Jefinho", com chute, rede e torcida.
- **Quem aparece:** a camisa 10 na marca do pênalti durante a morte súbita, e a camisa 7 no gol do bronze.
- **Arquibancada:** trocar as cores da direita para azul-celeste e branco.
- **Chuva:** pode ficar como ambiente. A narração não fala dela, porque só uma fonte diz que chovia.

### 7 · Futebol de cegas

**A narração conta:** a primeira Copa do Mundo (Birmingham, 2023, Argentina campeã, Brasil ausente); a estreia do Brasil em 2025, na Índia, um a zero sobre as donas da casa, gol de Eliane Gonçalves; nas Paralimpíadas, ainda não existe torneio feminino; "este pedaço do túnel está em obra".

**Hoje:** uma sala de concreto em obra: andaime, tijolos, sacos de cimento, uma porta fechada com fita zebrada, uma lâmpada pendurada. A pessoa aponta para as paredes e um círculo com uma grade azulada revela o reboco e os tijolos.

**O que combina:** a ideia da obra é boa e é a última frase da narração.

**O que não combina:** a sala não tem nada das mulheres. A voz cita três fatos e uma jogadora, e a lanterna só revela parede. A grade azulada do círculo lembra os painéis azuis que você tirou do túnel.

**Recomendações:**
- **A lanterna revela a história.** Cada parede guarda um dos três fatos, e ele só aparece onde a pessoa ilumina:
  - esquerda: Birmingham 2023, uma faixa do torneio e um troféu com as cores da Argentina;
  - frente: Índia 2025, o placar "ÍNDIA 0 × 1 BRASIL" e a camisa de ELIANE GONÇALVES;
  - direita: as Paralimpíadas, um pódio vazio coberto com lona de obra.
- **Luz:** trocar a grade azulada por um círculo de luz quente, como a do vestiário.
- **Som:** atrás da porta com fita zebrada, um jogo de mulheres chegando: guizo e vozes femininas gritando "voy". Você e a Anna podem gravar (são vozes genéricas, não de uma atleta). É "o som que ainda está chegando".
- **Fotos:** procurar fotos da estreia de 2025 na Agência Brasil, que permite reprodução com crédito.

### 8 · Saída

**A narração conta:** a fala do Jefinho ("Quem não conhece pensa uma coisa, mas quando assiste muitas vezes fica surpreso, pela dinâmica que a gente tem") e "Agora veja quem joga".

**Hoje:** pela boca do túnel vê-se um campo e quatro atletas de costas (7, 10, 9 e 8). A ficha da peneira aparece na frente deles. A venda voa até o camisa 9. Eles trocam passes com "voy" (os arquivos ainda faltam), sai o gol, vem um clarão. Depois a tela fica **branca** até o fim, com três textos pequenos, um de cada vez (os dois primeiros ficam uns 10 segundos cada, e o último fica até a pessoa sair): "Como em Tóquio 2020…", "Eles não superam a deficiência. Eles superam os adversários." e "Pode tirar os óculos…".

**O que não combina:**
- A ficha da peneira cobre os atletas enquanto a voz cita o Jefinho.
- O 7 é o Jefinho e o 10 é o Ricardinho (os números são os do vestiário), mas nada diz isso à pessoa.
- O túnel é todo de voz e termina em letra pequena sobre fundo branco.
- "Eles não superam a deficiência. Eles superam os adversários." não tem fonte, e o resto do túnel agora só tem fala real.

**Recomendações:**
- **Jefinho aparece na fala dele:** um foco de luz no camisa 7 enquanto a voz o cita. A ficha da peneira entra só depois.
- **Nomes nas costas**, como no vestiário: JEFINHO 7, RICARDINHO 10, NONATO 8. Antes, o projeto decidiu que os atletas da saída seriam silhuetas sem nome, para não serem retratos. Nome na camisa não é retrato, e o vestiário já faz assim. Essa decisão é sua.
- **O fim na voz.** Uma `narracao9` curta no lugar dos textos. Para fechar com fala real, o Ricardinho, que abre o túnel, tem duas na mesma entrevista ao O POVO: "Eu queria também mostrar para as pessoas que eu não era um coitadinho." e "Se eu pude chegar, vocês também podem."
- **Tela branca:** encurtar. O clarão pode abrir para o campo aceso com os atletas comemorando, e a instrução de tirar os óculos vem por voz.
- **Som:** os dois "voy" (`voy1.mp3` e `voy2.mp3`) são o som que mais falta nesta cena.

## Recomendações que valem para o túnel inteiro

- **Reaproveitar os modelos do vestiário.** O vestiário usa modelos 3D (camisas, chuteiras, bola com guizo, gol, venda). O túnel não usa nenhum: tudo é montado com caixas e cilindros no código. Por isso o túnel parece abaixo do vestiário. Usar `bola_guizo.glb`, `gol.glb`, `banda.glb` e `camisa_brasil.glb` no túnel aproxima os dois e já resolve "quem é citado aparece".
- **A torcida de pinos.** As arquibancadas são fileiras de pinos coloridos. De longe funciona (Atenas), de perto parece brinquedo (Paris, olhando para trás). Vale afastar as arquibancadas ou escurecer as fileiras da frente.
- **A passagem entre memórias.** O som da memória seguinte pode chegar antes da imagem, enquanto a pessoa ainda segue a bola no escuro. É a regra do túnel ("o som chega primeiro") aplicada também à transição.
- **A voz dentro do lugar.** O tratamento de hoje (eco, menos brilho, fundo mais presente) precisa ser ouvido no Quest com fone. A checagem é a L-TUNEL-17 do [TESTES.md](TESTES.md).
- **Legenda.** A legenda está desligada, por decisão sua. Como o túnel agora depende todo da voz, vale ter uma tecla da operadora para ligar a legenda quando o visitante não ouve bem.
- **Duração.** Só de narração são cerca de 4 minutos, e com os gestos o túnel passa de 7. Para o dia da apresentação, vale decidir quais memórias a operadora pula com **]**.

## Assets a produzir

Nomes de arquivo sugeridos, no mesmo formato do [PEDIDOS-TUNEL.md](PEDIDOS-TUNEL.md).

### Sons para gravar com o seu microfone

| Arquivo | O que é | Onde entra |
|---|---|---|
| `sacola_rolando.mp3` | Bola dentro de sacola plástica rolando no chão, 5 a 8 s | Prólogo e pátio |
| `lata_chutada.mp3` | Lata vazia chutada em chão de terra ou cimento | Pátio |
| `garrafa_rolando.mp3` | Garrafa de vidro rolando | Pátio |
| `torcida_shh.mp3` | Várias pessoas fazendo "shhh" juntas (já estava pedido) | Atenas e Paris |
| `voy1.mp3`, `voy2.mp3` | Duas vozes masculinas gritando "voy" (já estavam pedidos) | Saída |
| `voy_fem1.mp3`, `voy_fem2.mp3` | Duas vozes femininas gritando "voy" | Cegas |
| `aplausos_auditorio.mp3` | Palmas de umas trinta pessoas em sala fechada | CPB |
| `narracao4.mp3` a `narracao8.mp3` | As narrações que faltam | Ouros em diante |
| `narracao9.mp3` | O fecho por voz, se você aprovar | Saída |

### Imagens para procurar (com licença livre)

| O quê | Onde procurar | Onde entra |
|---|---|---|
| Foto da final ou do pódio de Tóquio 2020 | Agência Brasil, Wikimedia Commons | Ouros |
| Foto da seleção feminina na Copa de 2025 | Agência Brasil | Cegas |
| Foto do Mizael Conrado na posse ou no CPB | Agência Brasil | CPB |

### Objetos 3D

| O quê | Como | Onde entra |
|---|---|---|
| Camisas 10, 7, 8 e 5 com nome | Já existem: `camisa_brasil.glb` do vestiário | Ouros, CPB, Paris, saída |
| Bola com guizo, gol, bandas | Já existem em `src/assets/modelos/` | Natal (1998), Atenas, Paris, saída |
| Placa "GET LOUD" | Um plano com textura, feito no código | Paris |
| Luvas e camisa de goleiro | Blender, ou a camisa atual com outra cor | Ouros |
| Troféu, pódio coberto com lona | Blender | Cegas |
| Púlpito e cabide | Blender | CPB |

## Fatos a conferir

- **Camisa 7 em Atenas.** O cobrador de 2004 usa o número do Jefinho, que só estreou em 2008. Trocar.
- **Placares das medalhas.** 2 × 1 na China (2008), 2 × 0 na França (2012) e 1 × 0 no Irã (2016) batem com o que eu conheço dessas finais, mas as duas fontes listadas na memória (Agência Gov e O Imparcial) só confirmam o de Tóquio. A curadoria já tem uma matéria da Agência Brasil para 2008. Faltam fontes para 2012 e 2016.
- **Mizael e o Instituto Padre Chico.** Está anotado na curadoria como informação do perfil dele no site do CPB, sem a frase conferida.
- **Locuções inventadas.** O rádio de Natal e o locutor de Paris têm textos escritos por nós. Se ficarem, precisam da etiqueta "Recriação", como manda o PEDIDOS-TUNEL.
- **"Eles não superam a deficiência…"** continua sem fonte.

## Ordem sugerida

**Até a apresentação de 18/12** (mudanças de roteiro e de tempo, sem asset novo):

1. Atenas em duas partes, cortando a gravação atual. Trocar o número do cobrador.
2. Ouros: medalhas acendendo com os nomes das cidades. Medalha ampliada voltando ao tamanho.
3. Paris: os sons da disputa e o placar na ordem da narração. Batida na trave em "bate na trave".
4. Pátio: lata, garrafa e sacola acendendo na frase. Fotos aparecendo em "nas paredes".
5. Prólogo: o som da sacola, se der tempo de gravar.
6. Gravar `narracao4` a `narracao8`.

**Depois:**

7. Paris: o gesto de fazer barulho e a placa "GET LOUD".
8. Cegas: a lanterna revelando os três fatos, e as vozes femininas.
9. CPB: telão como linha do tempo, camisa 5 e a frase.
10. Saída: nomes nas camisas e o fecho por voz.
11. Modelos do vestiário no túnel, e a chegada do guizo em Natal.
