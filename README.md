# Futebol de Cegos

Projeto da eletiva **Experiências Imersivas**.

## Equipe

- Laura Rodrigues
- Anna Riciopo

## Como jogar

**No Meta Quest 3:** abra https://laurarodrigues31.github.io/eletiva-futebol-de-cegos/ no navegador do óculos e clique em **Enter VR**.

Antes de entrar: fique em pé sobre uma marca no centro de uma área livre de 3 × 3 m, olhando para a frente, com o Guardian configurado e **alguém acompanhando** (você vai jogar vendado).

**Só o vertical slice** (do vestiário ao fim da fase 2): acrescente `vertical_slices` ao link, por exemplo `https://laurarodrigues31.github.io/eletiva-futebol-de-cegos/vertical_slices` ou `http://localhost:3000/vertical_slices`. No fim aparece o placar da fase 2 e quanto tempo a fatia levou; gatilho ou Enter recomeçam para a próxima pessoa.

**No computador:** abra o mesmo link no Chrome. Ou, para rodar a partir do código, use `npx serve .` na pasta do projeto e abra o endereço mostrado (por exemplo, `http://localhost:3000`).

| O quê | Quest | Computador |
|---|---|---|
| Olhar em volta | a cabeça | clique na tela e mova o mouse (**Esc** solta) |
| Andar | andar de verdade | **W A S D** (**Shift** anda devagar) |
| Pegar a venda no vestiário | apontar e apertar o gatilho | mira no centro da tela + clique |
| Preparar o chute (perto da bola) | **grip** (o controle vibra) | **E** |
| Chutar para onde aponta | **gatilho** | clique ou **espaço** |
| Recolocar a bola (só com `?debug=1`) | **A** | **R** |
| Espiar sem a venda (só com `?debug=1`) | **Y** | **V** |
| Seguir para a próxima fase (botão **Entendido**) | apontar o botão e gatilho | clique no botão ou **Enter** |
| Trocar a jogada no replay | alavanca para os lados | **← / →** |
| Terminar o replay e seguir para o túnel | **gatilho** | **Enter** |
| Túnel: mexer nas coisas (lata, medalhas, fotos) | lata: apontar e **grip**, e sacudir o controle. Fotos e medalhas: apontar e segurar o **gatilho** ou o **grip**; ao soltar, voltam ao lugar | olhar para elas, ou mira no centro e segurar o clique; ao soltar, voltam ao lugar |
| Túnel: pedir silêncio à torcida | levar o controle à boca ("shh"), ou ficar parado | **S**, ou ficar parado |
| Túnel: iluminar a obra | apontar o controle para as paredes | olhar para as paredes |
| Avançar no Túnel do Tempo | apontar para a bola guia e **gatilho**, ou olhar 1,5 s para ela | olhar 1,5 s para a bola guia, clique nela, ou **Enter** / **→** |
| Terminar o túnel (próxima pessoa) | **gatilho** (quem acompanha) | **Enter** |

Um círculo branco pequeno mostra para onde a bola vai, inclusive na altura; ele não muda de cor. Durante as fases, o único texto na tela é a contagem de tentativas ("1/2") no canto superior esquerdo. A fase 1 (treino) tem um chute, a fase 2 tem dois e a fase 3, três pênaltis. **As instruções são faladas:** um técnico, por voz (a voz Thalita, do Azure), explica os controles, os sons e as regras oficiais do futebol de 5, e diz o resultado de cada chute. No treino, ele apresenta cada som (o apito e a mão na banda tocam de novo, para servir de exemplo) e as ajudas da fase; o chute só pode ser preparado depois dessa apresentação. No vestiário, parar em frente à cabine de um atleta e olhar para ela conta a história dele. Com `?falas=0` no link, a voz sai e as instruções escritas voltam.

No escuro: na fase 2, a bola anda sozinha pela área e você segue o guizo rolando; ao preparar o chute, a bola para e você tem 3 s para chutar, com o técnico contando. Antes da fase 2 e da fase 3, uma tela mostra seus gols e espera você apertar Entendido, enquanto o técnico explica a próxima fase. Na fase 3, o pênalti: você nasce de frente para a bola, o chamador bate na trave esquerda e depois na direita, e então o apito: a partir dele você tem 4 s para ir até a bola e chutar, com o técnico contando "quatro, três, dois, um" (a única voz durante a cobrança), sem instruções na tela e sem nenhum aviso de que chegou nela. O guizo fica bem mais alto quando você chega perto. Com o chute preparado, o chamador bate nas traves mais rápido, como no jogo de verdade.

**Túnel do Tempo:** depois do replay, a venda sai e a pessoa entra no escuro. Ali nada existe até fazer barulho: cada som solta uma onda de luz que desenha por um instante as paredes e os objetos, como o som desenha o espaço para quem não vê. São 8 memórias reais do futebol de cegos, dos pátios dos institutos nos anos 50 até as cegas e a própria peneira da pessoa, e cada uma pede um gesto: sacudir a lata, olhar o rádio, pedir silêncio à torcida de Atenas, pegar uma medalha, iluminar a obra. Uma voz conta cada memória (com legenda). Depois a bola guia aparece; ao segui-la, a tela pisca e a próxima memória chega, sem precisar andar. No fim, a boca do túnel dá num campo: a pessoa devolve a venda a um atleta, assiste a um lance e lê as frases finais. Quem acompanha encerra com o gatilho ou Enter, e o jogo volta ao vestiário.

Só no computador: com a venda, o mouse gira mais devagar e uma seta azul colada em uma das bordas da tela (cima, direita, baixo ou esquerda) diz para que lado girar para achar a bola. No Quest o próprio corpo dá essa noção, então ela não aparece. Só no Quest: no treino, um controle 3D mostra qual botão apertar para preparar e chutar.

## Para desenvolver

- **Testes automáticos:** `node --test`.
- **Modo debug** (só para quem desenvolve): acrescente `?debug=1` ao endereço. Aparece um painel com o estado do jogo, **N** (ou **B** no Quest) pula para a próxima etapa, e `?debug=1&estado=fase2` abre direto numa etapa. Detalhes em [docs/TESTES.md](docs/TESTES.md).

Documentação técnica: [PRD](docs/PRD.md), [contrato de eventos](docs/EVENTOS.md), [testes](docs/TESTES.md) e [mapa sonoro](docs/MAPA-SONORO.md).

## Assets

O que está na cena. **Todos os assets foram feitos com auxílio do MCP do Claude Code.** Os arquivos-fonte do Blender estão em [blender/peneira_assets.blend](blender/peneira_assets.blend).

### Modelos 3D

| Asset | Arquivo | Origem | Onde aparece |
|---|---|---|---|
| Bola com guizo | `src/assets/modelos/bola_guizo.glb` | Blender | Bola de todas as fases |
| Gol com rede | `src/assets/modelos/gol.glb` | Blender | Os dois gols do campo |
| Placas do túnel do tempo | `src/assets/modelos/banda.glb` | Blender | Atrás do gol do jogador: 9 placas com a história da seleção (Atenas 2004 a Paris 2024) |
| Venda | `src/assets/modelos/venda.glb` | Blender | Vestiário |
| Luvas de goleiro | `src/assets/modelos/luva-goleiro.glb` | A confirmar | Vestiário, no banco dos goleiros (Luan e Matheus), recoloridas em duas variações |
| Estádio, campo, bandas, arquibancada, pessoas, vestiário | código ([estadio.js](src/components/estadio.js), [vestiario.js](src/components/vestiario.js)) | Código | Cena toda; também é o plano B se um `.glb` não carregar |

### Sons

Camada, regime, gatilho e justificativa de cada som: [docs/MAPA-SONORO.md](docs/MAPA-SONORO.md).

| Som | Arquivo | Origem | Licença |
|---|---|---|---|
| Ambiência do estádio | `campo/ambiente_arena.mp3` | MCP do Claude Code | A confirmar |
| Apito | `campo/apitos.mp3` | MCP do Claude Code | A confirmar |
| Batida na trave (chamador e bola na trave) | `campo/batida_trave.mp3` | ElevenLabs (o arquivo traz credencial C2PA) | A confirmar |
| Guizo parado | `campo/guizo_parado.mp3` | MCP do Claude Code | A confirmar |
| Guizo rolando | `campo/bola_guizo_rolando.wav` | MCP do Claude Code | A confirmar |
| Chute | `campo/chute_guizo.mp3` | MCP do Claude Code | A confirmar |
| Chute no replay | `campo/chute_padrao.mp3` | MCP do Claude Code | A confirmar |
| Mão na banda | `campo/mao_lateral.mp3` | MCP do Claude Code | A confirmar |
| Torcida | `campo/torcida_vibrando.mp3` | MCP do Claude Code | A confirmar |
| Voz do técnico (vestiário, instruções, regras, resultados, contagem, despedida) | `tecnico/*.mp3` (69, voz Thalita) | Azure AI Speech (Criação de Conteúdo de Áudio) | A confirmar |
| Narrador dos atletas no vestiário | `narrador/atleta_*.mp3` (9) | Azure AI Speech (Criação de Conteúdo de Áudio) | A confirmar |
| Narração do túnel (o prólogo e as 8 memórias) | `narracao0.mp3` a `narracao8.mp3` (textos em [docs/NARRACOES-TUNEL.md](docs/NARRACOES-TUNEL.md)) | Gravação da equipe | A confirmar |
| Outras falas do túnel (ponte, aviso, dicas, saída, "Voy!" e versão anterior das narrações 4 a 8) | `tunel/*.mp3` (24): guardadas, não tocam | Azure AI Speech (Criação de Conteúdo de Áudio) | A confirmar |
| Sons do túnel (ar, chuva, rádio, lata, papel, golpes, "shh", pássaros, respiração, microfone, projetor, martelo, eco) | nenhum: feitos no código ([src/logic/sintese.js](src/logic/sintese.js)) | Código | Do projeto |

### Fotos, vídeos e manchetes do Túnel do Tempo

O túnel só mostra material real com fonte, crédito e licença anotados: sem isso, o item não aparece (fica um aviso no console). Cada item entra em `midias` da sua memória em `CONFIG.tunel.trechos`, com `tipo` (`foto`, `manchete` ou `video`), `src`, `credito`, `licenca` e `em` (o lugar da sala).

| Memória | Tipo | Arquivo | Crédito | Licença |
|---|---|---|---|---|
| Cinco ouros | Foto: Rio 2016, final, Brasil 1 × 0 Irã | `src/assets/tunel/rio2016-final.jpg` | Tomaz Silva/Agência Brasil, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brasil_vence_Ir%C3%A3_no_futebol_de_cinco_e_ganha_medalha_ouro_(29637989002).jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Paris 2024 | Foto: o estádio da Torre Eiffel, Brasil x França na fase de grupos | `src/assets/tunel/paris2024-estadio.jpg` | AlSepPhoenix, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2024_Summer_Paralympics_football_5-a-side,_France_v_Brazil_(19).jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Pátio | Foto atual (não é dos anos 1950): fachada do Instituto Benjamin Constant, Rio | `src/assets/tunel/patio-ibc-1.jpg` | Carlos Luis M C da Cruz, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Instituto_benjamin_constant_2.jpg) | Domínio público |
| Pátio | Foto atual: a quadra no pátio do Instituto Padre Chico, São Paulo | `src/assets/tunel/patio-padrechico-1.jpg` | Craizen, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Instituto_Padre_Chico_17.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Cinco ouros | Foto: Rio 2016, final, o Brasil ataca na área do Irã | `src/assets/tunel/rio2016-2.jpg` | Agência Brasil Fotografias, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brasil_vence_Ir%C3%A3_no_futebol_de_cinco_e_ganha_medalha_ouro_(29458162520).jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Cinco ouros | Foto: Rio 2016, a seleção no pódio | `src/assets/tunel/rio2016-4.jpg` | Tomaz Silva/Agência Brasil, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rio2016-Brasil_Oro_Futbol5.jpg) | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) |
| Cinco ouros | Foto: Rio 2016, final, disputa de bola vista de cima | `src/assets/tunel/rio2016-3.jpg` | Agência Brasil Fotografias, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brasil_vence_Ir%C3%A3_no_futebol_de_cinco_e_ganha_medalha_ouro_(29637990792).jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| Paris 2024 | Foto de fundo (em curva, atrás do campo): a Torre Eiffel sobre a arquibancada | `src/assets/tunel/paris2024-estadio-2.jpg` | AlSepPhoenix, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2024_Summer_Paralympics_football_5-a-side,_France_v_Brazil_(03).jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| Atenas 2004 | Foto: o futebol de 5 nos Jogos Paralímpicos de Atenas (Argentina × Grécia), no telão | `src/assets/tunel/atenas2004-1.jpg` | Ilgar Jafarov, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Football_at_the_2004_Summer_Paralimpics.JPG) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| Atenas 2004 | Foto: a abertura dos Jogos Paralímpicos no Estádio Olímpico, no telão | `src/assets/tunel/atenas2004-2.jpg` | Alexignatiou, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Paralympics_Opening_Ceremony.jpg) | Domínio público |
| Atenas 2004 | Foto de fundo (em curva, no horizonte): a Acrópole iluminada à noite, foto atual | `src/assets/tunel/atenas-acropole-panorama.jpg` | Mustang Joe, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Panoramic_view_of_the_Acropolis_at_night._(53807991433).jpg) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Ouros e Paris | Foto: Ricardinho com o ouro de Pequim 2008 (recorte) | `src/assets/tunel/ricardinho-pequim2008.jpg` | Antonio Cruz/Agência Brasil, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:1620AC114.jpg) | [CC BY 3.0 BR](https://creativecommons.org/licenses/by/3.0/br/) |
| Ouros | Foto: a seleção comemora o ouro de Tóquio 2020 | `src/assets/tunel/toquio2020-ouro.jpg` | Alê Cabral/CPB, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Comemora%C3%A7%C3%A3o_da_Sele%C3%A7%C3%A3o_Brasileira_de_Futebol_de_5_em_T%C3%B3quio_2020.jpg) | [CC BY 3.0 BR](https://creativecommons.org/licenses/by/3.0/br/) |
| CPB 2017 | Foto: Mizael Conrado, presidente do CPB, no Senado (2024, recorte), no telão | `src/assets/tunel/mizael-senado2024.jpg` | Geraldo Magela/Agência Senado, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2024-10-09,_CEsp_-_Comiss%C3%A3o_de_Esporte_(54053998882).jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

As outras fotos da pasta (`patio-ibc-2`, `patio-padrechico-2`, `paris2024-estadio-3`, `paris2024-jogo-1`, `parapan2007-*`, `atenas2004-3`, `atenas2004-4`) ainda não entram no túnel; os créditos delas estão em `src/assets/tunel/CREDITOS-NOVOS.md`.

As gravações opcionais do túnel (`CONFIG.sons.opcionais`) tocam quando o arquivo está em `src/assets/audios/`; sem o arquivo, o túnel segue com o som feito no código. A lista do que gravar está em `docs/PEDIDOS-TUNEL.md`.

## Macrotema

Uma experiência imersiva sobre **futebol de cegos**, com foco em **inclusão** e em mudar a forma como as pessoas enxergam a modalidade, pois:

- A seleção brasileira de futebol de cegos tem **5 medalhas de ouro paralímpicas** e, mesmo assim, a modalidade é pouco conhecida e pouco valorizada pelo público.
- Ainda existe a percepção de que o esporte paralímpico não é de **alto rendimento**. A modalidade costuma ser vista pela lente da "superação" ou da pena, e não pela técnica, pela tática e pela preparação dos atletas.
- O futebol de cegos é um esporte guiado pelo **som**: bola com guizo, chamador, o grito de "voy" e silêncio da torcida. Isso abre um campo criativo interessante para uma experiência imersiva, que normalmente é muito visual.

## Direções a investigar

- Estigmas em torno da modalidade: capacitismo, infantilização, invisibilidade na mídia e desigualdade de gênero no futebol de cegas.
- Regras e dinâmica real do jogo.
- Formas de representar o som e a ausência de visão na experiência.
- Como tornar a experiência acessível também para pessoas cegas.
- Conversas com atletas, técnicos e instituições da modalidade.

---

## Proposta: Peneira

**Peneira** é uma experiência em realidade virtual no Meta Quest em que a pessoa tenta uma vaga na **seleção brasileira de futebol de cegos**. Ela coloca a venda, perde a visão aos poucos e passa por testes guiados só pelo som. No fim, recebe uma ficha técnica com as notas dela e descobre se passou na peneira.

video ilustrativo para imaginação inicial da proposta: https://drive.google.com/file/d/1hIyOzje_Sr3W1rRpfTdUE-lknRyhm6Ay/view?usp=sharing 

| | |
|---|---|
| **Papel da pessoa** | Candidata a uma vaga na seleção |
| **Tom** | Desafio esportivo, competitivo e bem-humorado |
| **Duração** | 5 a 7 minutos, uma pessoa por vez |

**Escolha de narrativa:** a escuridão aparece como **equipamento**, e não como perda. Todos os atletas jogam vendados para garantir igualdade entre quem tem cegueira total e quem tem resíduo visual. Assim, a experiência explica uma regra real e evita a narrativa de tragédia.

### Como funciona

Um técnico, por voz, conduz a peneira como um treino. Cada teste tem uma tentativa de treino antes das que valem pontos.

1. **Vestiário:** a pessoa pega a venda e coloca nos olhos. A imagem perde cor, foco e luz, e os sons passam a aparecer como ondas visuais.
2. **Localização:** a bola rola e para em pontos diferentes da quadra. A pessoa se vira para o guizo e confirma onde acha que a bola está. As ondas vão sumindo até sobrar só o som.
3. **Silêncio e voy:** a torcida barulhenta cobre o guizo até a pessoa pedir silêncio. Depois, a bola vem na direção dela e ela precisa dizer "voy" na hora certa.
4. **Pênalti:** escuridão total. Guiada pela voz do chamador atrás do gol, a pessoa mira e chuta com o próprio pé contra um goleiro que enxerga.
5. **Ficha técnica:** a imagem volta e a pessoa vê suas notas de orientação, reação, precisão e potência, e o veredito da peneira. Se fez o gol, a torcida explode.

---

## Ficha do projeto

### 1. Domínio: onde a experiência acontece

- **Virtual:** o vestiário e a quadra de futebol de cegos, com gol, bola com guizo, goleiro, chamador e torcida.
- **Físico:** um espaço livre de obstáculos onde a pessoa fica em pé e chuta. *[Medidas a definir.]*
- **Dispositivo:** Meta Quest 3, com a experiência rodando no navegador do óculos (A-Frame / WebXR).

### 2. Sentir: o que é e para quê

- **O que é:** viver uma peneira da seleção. A pessoa coloca a venda, a visão some aos poucos e o jogo continua, guiado só pelo som.
- **Para quê:** mostrar o futebol de cegos como **alto rendimento**. A pessoa sente na prática a precisão e a percepção que o esporte exige, e sai com respeito pelos atletas, não com pena.

### 3. Teste da tela: por que não numa tela

Se funcionasse igual num vídeo, não precisaria ser imersivo. A experiência depende de três coisas que uma tela não entrega:

| | Numa tela | Na experiência imersiva |
|---|---|---|
| **Escuridão** | Uma imagem preta; o ambiente continua claro em volta | Ocupa todo o campo de visão |
| **Som** | Vem de um alto-falante parado | É espacial: virar a cabeça muda de onde vem o guizo e a voz do chamador |
| **Corpo** | Fica sentado, assistindo | Coloca a venda com as mãos, se vira para achar a bola e chuta com o pé de verdade |

### 4. Moldura: o que fica dentro, e se ela se mostra

**O que fica dentro:** uma peneira da seleção brasileira de futebol de cegos. A quadra virtual está no lugar da quadra real, o jogador está no lugar de uma candidato. A moldura imita **o esporte**, não **a cegueira**: o que fica dentro é o teste de uma atleta, e não a vida de uma pessoa cega.

**Se ela se mostra:** a moldura aparece nas bordas e se esconde no meio.

- **Na entrada, ela se mostra:** no vestiário, a pessoa coloca a venda com as próprias mãos. A venda é a moldura em forma de objeto: marca o momento em que o jogo começa, e é uma regra real que os atletas também seguem.
- **Durante, ela aparece nos detalhes:** as ondas visuais do som são assumidamente um desenho nosso, não "o que uma pessoa cega vê".
- **No pênalti, ela se esconde:** escuridão total, som espacial e chute com o pé. Aqui a imitação rompe a moldura e vira presença, e é isso que faz a pessoa sentir no corpo a precisão que o esporte exige.
- **Na saída, ela volta a se mostrar:** a imagem retorna e a ficha técnica, com notas e veredito, deixa claro que tudo foi um teste. A pessoa tira a venda e sai com uma nota, não com a ideia de que "sabe como é ser cega".

**Por que assim:** a moldura escondida é perigosa, porque quem não a percebe toma a imitação pelo real. No nosso caso, o perigo é a empatia de turista. Por isso a ilusão só é total no pênalti, o momento que mais precisa de presença, e a moldura aparece na entrada e na saída. Saber que é imitação é o que permite o prazer do desafio.

### 5. Corpo: onde fica e o que pode fazer

- **Onde fica:** em pé, sobre uma marca no chão, no lugar de uma candidata à seleção. O corpo real é o corpo da atleta.
- **O que pode fazer:**
  - **Mãos:** pegar a venda e confirmar ações com o controle;
  - **Cabeça e corpo:** se virar para localizar o guizo e mirar na voz do chamador;
  - **Voz:** pedir silêncio e gritar "voy", captados pelo microfone do Quest;
  - **Pé:** chutar o pênalti. *[Ideia a testar: um controle preso na canela para medir o chute.]*
- **O que não faz:** correr ou se deslocar pelo espaço. Como a pessoa chuta sem enxergar, a segurança vem antes do realismo.

### 6. Risco: como serviria para enganar

| Risco | Como evitar |
|---|---|
| **Empatia de turista:** alguns minutos no escuro fazem a pessoa achar que "sabe como é ser cego" ou sair com pena | O papel é de candidata e a venda é equipamento esportivo; o fim celebra o desempenho dos atletas, não a limitação |
| **Metáfora vira fato:** as ondas visuais do som são uma interpretação nossa, não como pessoas cegas percebem o jogo | Deixar claro que é uma representação artística |
| **Números inventados:** a ficha técnica pode comparar a pessoa com dados de atleta que não existem | Usar dados da CBDV e do CPB, ou medir com atletas; nunca inventar números |
| **Reforçar o estigma:** o roteiro pode cair na narrativa de superação | Validar o roteiro com atletas e pessoas cegas |
