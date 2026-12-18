# Registro de decisões

Cada decisão tem data, contexto e motivo. Para mudar uma decisão, não apague a antiga: marque como **Substituída** e crie uma nova.

---

## D01 — App em formato PWA, offline e sem login
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** O app será um PWA (Progressive Web App) que funciona offline depois do primeiro acesso. Não terá cadastro nem login, e todo o progresso fica salvo apenas no aparelho (localStorage/IndexedDB).

**Motivo:**
- Treinar sem limites e sem custo, ao contrário dos apps pagos.
- Vicentinos e assistidos usam celulares simples e muitas vezes têm pouca internet.
- Sem coleta de dados pessoais ou de saúde, o app não precisa tratar dados pela LGPD.

---

## D02 — Tecnologia: HTML5, CSS3 e JavaScript puro
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** O app usa só HTML5, CSS3 e JavaScript puro (vanilla), sem framework e sem ferramenta de build (como o Vite).

**Como:**
- JavaScript organizado em **módulos ES** (`import`/`export`, `<script type="module">`).
- Cores, fontes e espaçamentos em **variáveis CSS** (`css/tokens.css`).
- Offline com **Service Worker** escrito à mão (`sw.js`).
- Instalação na tela inicial com **`manifest.json`**.

**Motivo:** É mais simples de entender e manter, não exige Node.js/npm, e qualquer voluntário com noções de HTML pode contribuir.

---

## D03 — Identidade visual inspirada no manual da SSVP, sem a marca
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** O app segue os padrões do manual da marca da SSVP (paleta, tipografia e espaçamentos), mas **não usa** logotipo, nome da entidade nem símbolos registrados. Terá um nome próprio e neutro.

**Pendente:** definir o nome do app e extrair os valores do manual para `css/tokens.css`.

---

## D04 — Acessibilidade como requisito, não como extra
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** Todos os jogos devem ter:
- áreas de toque grandes (mínimo de 48px, ideal 64px);
- alto contraste e tamanho de fonte ajustável;
- **modo sem cronômetro**;
- dificuldade adaptativa (fica mais difícil com acertos e mais fácil com erros);
- nenhuma animação piscando nem som agressivo.

**Motivo:** Pessoas com sequelas de lesão no tronco cerebral (coordenação, visão dupla, reação mais lenta) e idosos com pouca familiaridade com tecnologia.

---

## D05 — Cada jogo explica sua importância e cita pesquisa científica
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** Cada jogo tem uma tela "Por que treinar isso?" com:
- a habilidade cognitiva treinada;
- uma explicação simples e honesta, sem prometer cura nem melhora geral;
- uma referência científica com link estável (DOI ou PubMed). Quando houver, também um artigo em português (SciELO).

O conteúdo fica em `games/<jogo>/info.js`, separado da lógica.

O app terá um aviso geral: *"Estes jogos são um exercício para a mente e não substituem o acompanhamento de profissionais de saúde."* (texto ajustado com a D10).

**Motivo:** A evidência sobre treino cerebral é mista (ver Simons et al., 2016, *Psychological Science in the Public Interest*). Os jogos melhoram a habilidade treinada, mas a transferência para a vida diária é discutida.

**Regra:** toda referência é conferida manualmente (link, autores, ano e conclusão) antes de ser publicada.

---

## D06 — Ambiente de desenvolvimento e testes
**Data:** 2026-11-29 · **Status:** Atualizada em 2026-12-10

**Atualização (2026-12-10):** o Live Server foi configurado em **HTTPS**, nas configurações de usuário do VS Code (fora do projeto), para testar em celulares pela rede Wi-Fi (`https://<IP do computador>:5500`).
- Certificados e chaves **nunca** ficam na pasta do projeto. O `.gitignore` bloqueia `*.pem`, `*.key`, `*.crt` etc. por segurança.
- O Service Worker **só funciona se o celular confiar no certificado**. Com certificado autoassinado, a página abre após o aviso, mas o modo offline não funciona. Para testar o offline: instalar a autoridade do certificado no celular (ex.: com `mkcert`), usar o redirecionamento de porta do Chrome ou testar no GitHub Pages.

**Decisão original:**

**Decisão:**
- **No computador:** extensão Live Server do VS Code em **HTTP** comum. O navegador considera `localhost` um contexto seguro, então o Service Worker funciona sem HTTPS.
- **No celular:** publicar no GitHub Pages (já usa HTTPS) ou usar o redirecionamento de porta do Chrome (`chrome://inspect` → *Port forwarding*).

**Motivo:** O HTTPS local só seria necessário para acessar pelo IP da rede (`192.168.x.x`), e certificados próprios costumam dar problema no celular.

---

## D07 — Hospedagem no GitHub Pages
**Data:** 2026-11-29 · **Status:** Substituída pela D14 (a hospedagem; o código continua no GitHub)

**Decisão:** O app será publicado no GitHub Pages, que é gratuito, tem HTTPS e não precisa de servidor.

**Atualização (2026-12-10):** o repositório passou para a conta pessoal: **https://github.com/LuizPulino/treinoscerebrais**. Endereço do site: **https://luizpulino.github.io/treinoscerebrais/**. O repositório antigo (TreinosCerebrais/treinoscerebrais) deixou de ser usado.

---

## D08 — Estrutura de pastas
**Data:** 2026-11-29 · **Status:** Aceita

```
treinoscerebrais/
  index.html
  manifest.json
  sw.js
  css/
    tokens.css      → cores, fontes e espaçamentos do manual
    base.css        → estilos gerais e acessibilidade
    componentes.css → botões, barra, cartões, interruptores, opções (Material)
  js/
    app.js          → navegação entre telas
    core/
      storage.js    → salvar e ler os dados no aparelho
      settings.js   → fonte, tema, contraste, modo sem tempo, som
      difficulty.js → dificuldade adaptativa
      relogio.js    → esperas com pausa e cancelamento
      som.js        → sons suaves
      progresso.js  → dias treinados e histórico
      jogos.js      → lista de jogos e jogo do dia
      atualizacao.js → Service Worker, versão e aviso de nova versão
    telas/
      jogo.js       → moldura comum dos jogos
  games/
    <jogo>/
      <jogo>.js     → lógica do jogo
      <jogo>.css    → estilos do jogo (opcional)
      info.js       → nome, importância, referência
  fonts/            → Montserrat (woff2 + licença)
  img/
    simbolos.svg    → ícones Material Symbols usados no app (D12)
  icons/            → ícones 192px e 512px
  dev/
    decisoes.md     → este arquivo
```

**Motivo:** Cada jogo é independente, então adicionar um jogo novo não afeta os outros.

---

## D09 — Cores e fontes extraídas do manual
**Data:** 2026-11-29 · **Status:** Aceita

**Fonte:** Manual da Marca SSVP Brasil, versão 01.06.2024 (fica só local em `dev/` e não vai para o repositório).

**Cores do manual:**
| Cor | HEX | Uso no app |
|---|---|---|
| Azul | `#0064b6` | Cor principal: títulos, botões, links (contraste 6:1 sobre branco) |
| Vermelho | `#FF0000` | Só detalhes e elementos grandes (contraste 4:1, insuficiente para texto pequeno) |
| Amarelo | `#F2B90C` | Paleta comemorativa dos 150 anos; usada como apoio, sempre com texto escuro |
| Verde | `#118C5F` | Paleta comemorativa dos 150 anos; usada como apoio |

**Ajustes de acessibilidade:**
- Texto de erro usa vermelho escurecido (`#c80000`, 6:1) e texto de acerto usa verde escurecido (`#0d7a52`, 5,4:1).
- No modo escuro, as cores ficam clareadas para manter o contraste.
- Acerto e erro nunca são indicados **só pela cor**: sempre há também ícone ou texto (por causa do daltonismo).

**Fontes:** ~~Montserrat no texto e EB Garamond nos títulos~~ — **substituído pela D13** (só Montserrat).
- A fonte fica guardada em `fonts/` (licença SIL OFL), para funcionar offline e sem depender do Google Fonts.

**O que não usamos:** logotipo, símbolo do peixe, laço, nome "Sociedade de São Vicente de Paulo", "SSVP" ou o lema, em respeito às proibições da página 58 do manual.

---

## D10 — Público: todos que quiserem treinar
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** O app é apresentado como sendo **para todos que quiserem treinar**, sem citar públicos específicos (reabilitação, idosos, vicentinos) nos textos.

As decisões de acessibilidade (D04) continuam valendo: um app fácil para quem tem limitações é fácil para todos.

---

## D11 — Micro-hábitos como base da experiência
**Data:** 2026-12-10 · **Status:** Aceita

**Decisão:** O app segue os conceitos de micro-hábitos (BJ Fogg, *Tiny Habits*; James Clear, *Hábitos Atômicos*):
- o treino mínimo do dia é **1 jogo de cerca de 1 minuto**;
- a pessoa define uma **âncora** ("Depois que eu ___, vou fazer um treino");
- há **celebração** imediata ao terminar;
- **sem punição:** não existe sequência que zera; o app mostra dias treinados no mês.

**Motivo:** É mais fácil manter um hábito pequeno todo dia do que um grande de vez em quando. Pular um dia não atrapalha de forma significativa a formação do hábito (Lally et al., 2010), e a culpa afasta quem tem dias difíceis.

**Detalhes:** ver [plano-jogos.md](plano-jogos.md).

---

## D12 — Princípios do Material Design 3 e ícones Material Symbols
**Data:** 2026-12-10 · **Status:** Aceita

**Decisão:** A interface segue os **princípios do Material Design 3** ([m3.material.io](https://m3.material.io)), implementados à mão em HTML5, CSS3 e JavaScript puro (D02). **Não** usamos frameworks prontos (Material Web, MUI, Materialize etc.).

**O que adotamos do Material:**
- **Papéis de cor** (`primary`, `on-primary`, `primary-container`, `surface`, `surface-container-*`, `outline`, `error`...), gerados a partir da cor-semente **azul do manual** (`#0064b6`), em tema claro e escuro.
- **Cores personalizadas** para o que o Material não cobre: acerto (verde), atenção (amarelo) e acento (vermelho do manual).
- **Escala tipográfica** (display, headline, title, body, label), **ampliada em cerca de 1,125×** para manter o mínimo de 18px (D04).
- **Fonte:** Montserrat em tudo (D13), no lugar da Roboto.
- **Formas** (raios de 4 a 28px), **elevação**, **camadas de estado** (hover 8%, foco e toque 10%) e **movimento** (curva padrão, 150–300ms).
- **Componentes** como referência visual: botões (filled, tonal, text), cards, chips, barra superior, barra de navegação inferior, diálogos e snackbar.
- Os tokens no CSS usam os **mesmos nomes do Material** (`--md-sys-color-primary` etc.), para facilitar a consulta à documentação.

**Ajustes nossos (acessibilidade vence a especificação):**
- Alvo de toque mínimo de **64px** (o Material pede 48px).
- Fonte mínima de **18px**.

**Ícones: Material Symbols (estilo Rounded)**, licença Apache 2.0.
- Usados como **SVG**, guardados no próprio app (funcionam offline), em um único arquivo de símbolos (`img/simbolos.svg`) com só os ícones necessários.
- Não usamos a fonte de ícones completa (vários MB) nem o carregamento pelo Google Fonts.
- Ícone decorativo leva `aria-hidden="true"`. Ícone sozinho num botão leva um rótulo em texto (`aria-label`).
- Ícones substituem emojis na interface (ex.: `check_circle` para acerto e `cancel` para erro).

---

## D13 — Só a fonte Montserrat
**Data:** 2026-12-10 · **Status:** Aceita · **Substitui:** a parte de fontes da D09

**Decisão:** O app usa **apenas a Montserrat** (tipografia secundária do manual), em títulos e textos. A EB Garamond foi removida.

**Motivo:** Uma só fonte deixa a interface mais uniforme e legível, e o app fica mais leve (um arquivo a menos para baixar e guardar offline). Os títulos se diferenciam por tamanho e peso (negrito), como recomenda o Material Design.

---

## D14 — Hospedagem no Firebase Hosting
**Data:** 2026-12-10 · **Status:** Aceita · **Substitui:** a hospedagem da D07

**Decisão:** O app é publicado no **Firebase Hosting**, no projeto `treinoscerebrais` (conta pessoal). Endereço: **https://treinoscerebrais.web.app**. O **código** continua no GitHub (`LuizPulino/treinoscerebrais`).

**Motivo:** O endereço não leva o nome pessoal do desenvolvedor. É gratuito (plano Spark), tem HTTPS e funciona bem com PWA.

**Só hospedagem:** **não** usamos login, banco de dados, Analytics nem outros serviços do Firebase (mantém a D01).

**Configuração (`firebase.json`):**
- A pasta `dev/` (com o manual da marca) e arquivos `.md` **nunca** são publicados.
- `index.html`, `manifest.json` e `sw.js` sem cache, para atualizações chegarem logo; fontes com cache longo.

**Publicar:** `firebase deploy --only hosting`

---

## D15 — Logo: cabeça com engrenagem
**Data:** 2026-12-10 · **Status:** Aceita

**Decisão:** O logo e ícone do app é o símbolo **`psychology`** (cabeça com engrenagem) do Material Symbols Rounded, estilo preenchido, **em branco sobre o azul do manual** (`#0064b6`).

**Arquivos (`icons/`):**
| Arquivo | Uso |
|---|---|
| `icon.svg` | favicon moderno e arquivo-fonte do logo |
| `favicon-32.png` | favicon para navegadores antigos |
| `icon-192.png`, `icon-512.png` | ícones do PWA (quadrado arredondado) |
| `maskable-512.png` | Android, que recorta o ícone no formato do aparelho (glifo menor, dentro da zona segura) |
| `apple-touch-icon.png` | iPhone/iPad (180px, quadrado; o iOS arredonda sozinho) |
| `LICENSE-material-symbols.txt` | licença Apache 2.0 |

**Observação:** é um ícone público, usado por outros apps, e não uma marca exclusiva. Se no futuro quisermos uma marca própria, ela pode partir deste desenho.

---

## D16 — Manifest e estratégia offline do Service Worker
**Data:** 2026-12-10 · **Status:** Manifest aceito; a estratégia do Service Worker foi **substituída pela D19**

**Manifest (`manifest.json`):**
- Nome "Treinos Cerebrais", nome curto "Treinos" (aparece embaixo do ícone), modo `standalone` (abre como app, sem barra do navegador).
- **Orientação não é travada.** Travar em retrato atrapalharia quem usa o celular ou tablet fixo num suporte, na horizontal (WCAG 1.3.4). Os jogos são pensados primeiro para retrato, mas funcionam nas duas.

**Service Worker (`sw.js`):**
- Na instalação, guarda os **arquivos essenciais** (lista `ARQUIVOS`), para funcionar offline já depois da primeira visita.
- **Páginas:** internet primeiro (pega a versão nova); sem internet, usa a cópia guardada.
- **Demais arquivos:** cópia guardada primeiro (rápido), atualizando em segundo plano para a próxima abertura.
- **Regra de manutenção:** ao criar um arquivo essencial (ex.: um jogo novo), incluí-lo em `ARQUIVOS` e **aumentar a `VERSAO`**.

---

## D17 — Tela inicial, navegação e configurações de acessibilidade
**Data:** 2026-12-10 · **Status:** Aceita

**Navegação:** um único `index.html` com várias telas (`data-tela="..."`). O endereço `#config` mostra as configurações, e sem `#` aparece a tela inicial. Assim o **botão voltar do celular** funciona naturalmente. Ao trocar de tela, o foco vai para o título (para leitores de tela).

**Tela inicial:** saudação conforme a hora, convite "Que tal um treino de 1 minuto?" e o botão grande **"Treinar agora"** (D11). Enquanto não houver jogos, o botão mostra um aviso rápido (snackbar).

**Configurações** (salvas só no aparelho, `localStorage`):
| Opção | Valores | Efeito |
|---|---|---|
| Tamanho da letra | Normal / Grande / Maior | amplia tudo (100% / 119% / 138%) |
| Tema | Automático / Claro / Escuro | automático segue o aparelho |
| Alto contraste | liga/desliga | preto e branco puros, contornos fortes |
| Modo sem cronômetro | liga/desliga | lido pelos jogos |
| Som | liga/desliga (padrão: desligado) | lido pelos jogos |

**Escolhas de desenho (testadas em tela de 360px):**
- As opções de múltipla escolha são uma **lista vertical de rádios**, e não botões segmentados lado a lado, que não cabiam com letra "Maior".
- Com letra "Maior", os ícones decorativos das linhas somem, para sobrar espaço ao texto.
- Um pequeno script no `<head>` aplica tema, contraste e letra **antes** de a página aparecer, para não "piscar".

**Arquivos:** `css/componentes.css` (componentes Material), `js/core/storage.js` (salvar e ler), `js/core/settings.js` (configurações), `img/simbolos.svg` (ícones).

---

## D18 — Primeiro jogo (Sequência de Luzes) e moldura comum
**Data:** 2026-12-10 · **Status:** Aceita

**Por que começar por ele:** regras simples e sem depender de tempo de reação, o melhor para construir e testar a moldura comum a todos os jogos.

**Moldura (`js/telas/jogo.js`):** apresentação, "Como jogar?", "Por que treinar isso?" com as pesquisas, partida com **Pausar** e **Sair**, celebração ("Treino feito!", comparação gentil só com a própria pessoa, dias treinados no mês), **"Mais um?"** e, depois de 3 partidas no dia, a sugestão de descansar. A partida **pausa sozinha** se a pessoa trocar de app ou bloquear a tela.

**Núcleo novo (`js/core/`):** `difficulty.js` (níveis e ajuste), `relogio.js` (esperas com pausa e cancelamento), `som.js` (sons suaves gerados na hora, sem arquivos), `progresso.js` (dias treinados e histórico), `jogos.js` (lista de jogos e jogo do dia).

**Sequência de Luzes:**
- 8 sequências por partida. Níveis de 1 a 10 mudam o tamanho da sequência (2 a 9), a grade (3×3 ou 4×4) e o ritmo.
- Modo normal: barra de tempo para responder. **Modo sem cronômetro:** sem barra, sem limite, e luzes 30% mais lentas. *(A barra e o limite foram retirados em D25.)*
- Depois de um erro, a sequência certa é mostrada de novo, devagar.

**Referências:** os dados (autores, ano, título, revista) das 4 referências foram conferidos no Crossref em 2026-12-10. **Falta conferir a conclusão** de cada uma (D05). Até lá, elas aparecem como "(em verificação)".

**Testado** com uma partida automática no navegador: 8 rodadas, acerto e erro, dificuldade subindo, resultado salvo e celebração, sem erros.

**Pendente:**
- a demonstração animada antes da primeira partida (plano, 2.1);
- avaliar o ritmo da dificuldade jogando de verdade: com meio passo a cada 2 acertos, são 4 acertos seguidos para subir um nível.

---

## D19 — Versão visível e atualização com o toque da pessoa
**Data:** 2026-12-10 · **Status:** Aceita · **Substitui:** a estratégia de cache da D16

**Decisão:**
- A versão do app aparece na barra superior, ao lado do nome (ex.: **v3.0.0**).
- Quando há uma versão nova, ela é baixada em segundo plano e fica **esperando**. Um card na parte de baixo da tela mostra **"Nova versão vX.Y.Z"** e o botão **Atualizar**. Só ao tocar nele a versão troca e a página recarrega.
- O card **some durante o jogo**, para não atrapalhar, e volta ao sair.
- Os números de versão (barra e card) **pulsam 3 vezes** quando aparecem (cerca de 4,5 s) e param. Animação sem fim distrai e cansa (WCAG 2.2.2), e quem pediu "reduzir movimento" no aparelho não vê o pulso. Ao sair do jogo com uma versão nova esperando, o número do card pulsa de novo.
- O app procura atualizações ao abrir e sempre que volta do segundo plano.

**Estratégia de cache (nova):**
- Cada versão tem sua própria "caixa" no cache (`treinos-v3.0.0`), baixada inteira do servidor na instalação, ignorando cópias antigas do navegador.
- O app abre **sempre da caixa da versão ativa**: rápido, offline e **sem misturar arquivos** de versões diferentes. A estratégia anterior (D16) podia juntar um HTML novo com um JavaScript antigo.
- Páginas que não estão no cache vêm da internet. Sem internet, abre o app.

**Versão (`VERSAO` no `sw.js`), no formato MAIOR.MENOR.CORREÇÃO:**
- CORREÇÃO (3.0.0 → 3.0.1): consertos e ajustes pequenos;
- MENOR (3.0.1 → 3.1.0): novidade, como um jogo novo;
- MAIOR (3.1.0 → 4.0.0): mudança grande, como trocar o formato dos dados salvos.

**Regra de ouro:** **qualquer** mudança publicada exige aumentar a `VERSAO`. Sem isso, quem já tem o app continua na versão antiga. Arquivo novo também entra na lista `ARQUIVOS`.

**No desenvolvimento (Live Server):** o app passa a abrir da caixa guardada, então mudanças nos arquivos **não aparecem** só recarregando. Deixe marcado **F12 → Application → Service workers → Update on reload**, ou use **Bypass for network**.

**Testado** no navegador: primeira visita sem card; versão nova detectada com o card visível; card escondido no jogo; "Atualizar" troca a versão, recarrega e apaga a caixa antiga.

---

## D20 — Toque tolerante a tremor e ajustes da tela inicial (v3.0.1)
**Data:** 2026-12-10 · **Status:** Aceita

**Problema relatado:** dificuldade para tocar nos quadrados da Sequência de Luzes.

**Causas encontradas:**
1. O `click` só conta se o dedo encosta e solta **sem se mexer**. Com tremor, o celular entende como rolagem e descarta o toque.
2. Os vãos entre os quadrados não respondiam.
3. Um toque duplo sem querer no mesmo quadrado contava como erro.

**Solução** (regra para todos os jogos, em `plano-jogos.md` 2.3):
- o toque conta ao **encostar** (`pointerdown`);
- rolagem e zoom ficam travados na grade (`touch-action: none`);
- os botões ocupam a célula inteira, inclusive o vão, e o quadrado visível é desenhado por dentro;
- um toque repetido no mesmo quadrado é ignorado (a sequência nunca repete o mesmo quadrado seguido);
- a grade cresceu de 26rem para 30rem no máximo (em celulares estreitos, ocupa a largura toda);
- o teclado continua funcionando.

**Testado** com toques simulados na borda dos quadrados e toques duplos: todos registrados corretamente.

**Tela inicial:**
- espaço acima da saudação reduzido à metade (de 40px para 20px);
- novo texto curto sobre os benefícios de treinar todo dia, logo abaixo da saudação.

---

## D21 — Segundo jogo: Olhar Rápido (v3.1.0)
**Data:** 2026-12-10 · **Status:** Substituída por D23 (nunca publicada; código guardado em `dev/arquivo/olhar/`)

**O jogo** (inspirado no treino de "campo de visão útil" do estudo ACTIVE):
1. uma cruz no centro, para fixar o olhar;
2. por um instante, um veículo no centro (carro ou caminhão) e uma estrela numa das 8 casas em volta;
3. um quadriculado ("máscara") apaga a imagem da memória visual;
4. duas perguntas, **sem limite de tempo**: qual veículo? onde estava a estrela?

**Dificuldade:** o tempo da imagem cai de 1,5 s (nível 1) até 80 ms (nível 10), cada nível cerca de 28% mais rápido. A partir do nível 5 aparecem triângulos para confundir (de 2 a 7). *(v3.1.2: o início era 500 ms e, no teste, foi rápido demais para ver.)* No modo sem cronômetro, a imagem fica 50% mais tempo.

**Técnica:**
- `relogio.mostrarPor(ms)` conta o tempo em **quadros da tela**: o `esperar()` comum confere a cada 25 ms, o que é impreciso demais para 70 ms;
- se houver pausa durante a imagem (inclusive a pausa automática ao bloquear o celular), a rodada é repetida com outra imagem, porque a pessoa não a viu;
- `js/core/toque.js` reúne as regras de toque de D20 para os próximos jogos.

**Moldura:**
- o resultado usa a `unidade` de cada jogo ("8 de 10 rodadas", "6 de 8 sequências");
- "Mais um?" agora leva a **outro jogo**, de outra habilidade (mostra o nome dele);
- novo botão "Jogar de novo" repete o mesmo jogo.

**Texto honesto:** o "Por que treinar isso?" diz que o menor risco de demência veio de **um único estudo** e precisa de confirmação.

**Testado:**
- partida completa em tempo real: erros de propósito reconhecidos, toque duplo ignorado, toque e teclado funcionando, resultado salvo;
- pausa durante a imagem: a rodada foi repetida;
- telas conferidas nos modos claro, escuro e alto contraste.

---

## D22 — "Treinar agora" abre a lista de jogos (v3.1.1)
**Data:** 2026-12-10 · **Status:** Aceita (aguardando teste no celular)

**Pedido:** ao tocar em "Treinar agora", poder escolher qual jogo jogar.

**Decisão:**
- "Treinar agora" abre a nova tela **"Escolha o jogo"** (`#jogos`);
- o jogo do dia aparece **em primeiro**, com o selo "Sugestão de hoje": continua sendo um toque a mais só, e a variação de habilidades segue sugerida (micro-hábitos: fácil);
- cada jogo é um cartão inteiro tocável, com ícone, nome, habilidade e seta. O ícone fica em `info.js` (`icone`);
- com a letra "Maior", o ícone do jogo some para sobrar espaço ao texto;
- os botões "Voltar" (da tela e do celular) fazem o caminho de volta: jogo → lista → início;
- se o app abrir direto em `#jogo`, vale o jogo do dia.

**Testado:** fluxo completo (lista → jogo → voltar → lista → voltar → início) e telas nos modos claro, escuro, alto contraste e letra "Maior".

**Card de atualização no Live Server:** o card só aparece quando o `sw.js` muda. Mudar outros arquivos sem subir a `VERSAO` não gera versão nova, e o app continua abrindo os arquivos antigos guardados no cache. Por isso a lista de jogos virou a v3.1.1. Também passei a acompanhar uma versão nova que já esteja sendo baixada quando a página termina de carregar (`atualizacao.js`).

---

## D23 — Olhar Rápido sai, entra Pares (v3.1.3)
**Data:** 2026-12-10 · **Status:** Aceita (aguardando teste no celular)

**Por que o Olhar Rápido saiu:** no teste, a imagem rápida passou sem dar para ver. Mesmo mais lento, o jogo depende de "ver a tempo", e quem não consegue sente que falhou. **Regra para os próximos jogos:** evitar mecânicas em que o erro venha de algo que a pessoa não teve chance de perceber.

O código foi guardado em `dev/arquivo/olhar/` (fora do site), para uma possível versão mais gentil no futuro. `relogio.mostrarPor()` e `js/core/toque.js` continuam no app.

**Pares (o jogo da memória):**
- 3 tabuleiros por partida; cada um termina quando todos os pares forem encontrados (não há "perder");
- sem tempo para responder; duas cartas diferentes ficam abertas 1,5 s (2,5 s no modo sem cronômetro) antes de virar;
- 8 figuras com **formas** bem diferentes (coração, estrela, sol, lua, flor, carro, nota musical, casa), sem depender de cor;
- dificuldade = número de pares: 3 (níveis 1–2), 4 (3–4), 6 (5–7) e 8 (8–10). Um tabuleiro com no máximo tantas jogadas erradas quanto pares sobe um nível; um com mais de 2,5 vezes isso desce um nível;
- par diferente tem som neutro (não o som de erro) e texto descritivo ("Lua e carro: não são iguais.");
- verso da carta liso, com moldura clara (um "X" no verso lembrava erro);
- toque tolerante a tremor (D20), e um toque repetido numa carta já aberta é ignorado.

**Moldura:**
- o jogo pode ter um `resumo(resultado)` próprio ("Você encontrou 10 pares em 12 jogadas.");
- a comparação com a partida anterior passou a usar a **proporção** de acertos, porque o tamanho da partida muda com o nível.

**Referência:** das Nair et al. 2016 (revisão Cochrane, memória após AVC); metadados conferidos no Crossref. O texto diz que a evidência ainda é fraca.

**Testado:** partida completa automática (erros de propósito, toque duplo ignorado, nível subindo, resultado salvo) e telas nos modos claro, escuro, alto contraste e tabuleiro 4×4.

**Cartas sem figura no Live Server (v3.1.4):** a versão 3.1.3 foi instalada no meio da alteração, antes de as figuras novas entrarem no sprite, porque o Live Server recarrega a cada arquivo salvo. Correções:
- em endereços locais (localhost, 127.x, 192.168.x, 10.x, 172.16–31.x), o Service Worker busca sempre na rede e só usa o cache sem conexão. No site publicado, nada muda;
- a `VERSAO` passa a ser **a última** alteração de cada rodada.

**Ainda sem figura na v3.1.4 (Chrome no computador) → v3.1.5:** a causa real era o Chrome reaproveitar uma cópia velha de `img/simbolos.svg` que guarda na memória para os `<use href="img/simbolos.svg#…">`, sem passar pelo Service Worker. Os ícones antigos existiam nessa cópia; as figuras novas, não. Isso poderia acontecer também no site publicado, logo depois de uma atualização. Solução: `js/app.js` baixa o sprite e o coloca **dentro da página**, e todos os ícones usam só `<use href="#nome"/>`. Isso altera D12: o sprite continua num arquivo só, mas é inserido na página.

**Figuras das cartas como imagens coloridas (sugestão do usuário):** cada figura é um arquivo SVG próprio em `games/pares/figuras/`, gerado a partir dos Material Symbols, com cor fixa: coração vermelho, estrela dourada, sol laranja, lua azul-índigo, flor rosa, carro azul, nota musical roxa e casa verde. Cor e forma juntas ajudam a memorizar, e quem não distingue cores reconhece pela forma. A frente da carta aberta é branca em todos os temas, como num baralho, e o par encontrado fica verde-claro com contorno verde grosso. As figuras saíram do sprite da interface.

**Status final:** aprovada e publicada na v3.1.5.

---

## D24 — Terceiro jogo: Caminho Alternado (v3.2.0)
**Data:** 2026-12-10 · **Status:** Aceita · publicada na v3.3.0

**O jogo** (inspirado no Teste de Trilhas, parte B): números e letras espalhados numa grade, e a pessoa toca em ordem, alternando 1 → A → 2 → B → 3 → C… Cada partida tem 3 caminhos.

**Pensado para não frustrar (regra de D23):**
- sem tempo;
- os alvos ficam numa **grade**, e não soltos pela tela como no teste original: cada alvo ocupa uma célula inteira (D20), o que é bem mais fácil com tremor;
- toque fora da ordem: **sem som de erro e sem vermelho**. O alvo balança e o jogo orienta: "Depois do 2 vem o 3.";
- 2 toques fora da ordem seguidos: o próximo alvo **pisca** para ajudar;
- os já tocados ficam azul-claros e o último fica destacado com um anel, para lembrar onde a pessoa parou;
- tocar de novo num alvo já feito é ignorado.

**Dificuldade:**
- níveis 1–2: **só números** (6 e 9 alvos), para aquecer;
- níveis 3–5: alternado com 6, 8 e 9 alvos, numa grade 3×3;
- níveis 6–10: alternado com 10 a 16 alvos, numa grade 4×4;
- um caminho com até 1 toque fora da ordem sobe um nível, e um com 4 ou mais desce um nível.

**Resultado:** "Você completou os caminhos com 2 toques fora da ordem." (ou "sem nenhum toque fora da ordem").

**Referências** (metadados conferidos no Crossref): Bowie & Harvey 2006 (como o Teste de Trilhas é aplicado), Diamond 2013 (funções executivas) e Simons 2016. O texto diz que ainda não está provado que treinar com jogos melhora essas funções no dia a dia.

**Testado:** partida completa automática (2 toques fora da ordem seguidos com a ajuda aparecendo, toques repetidos ignorados, nível subindo, resultado salvo) e telas nos modos claro, escuro, alto contraste e grade 4×4.

**Ajuste v3.2.1 (teste do usuário: "travou em Falta 1", mas "não faltava nenhum"):** o jogo não travou; o alvo pendente (cinza) parecia feito (azul-claro). Agora:
- **pendente** é branco com contorno;
- **feito** é azul cheio com número branco;
- a **ajuda** usa contorno tracejado;
- quando falta só um, o jogo diz qual é ("Falta 1: o 6.").

Também passei a testar com cliques de mouse e toques **reais**, via DevTools Protocol.

---

## D25 — Sequência de Luzes sem barra de tempo (v3.2.2)
**Data:** 2026-12-10 · **Status:** Aceita · publicada na v3.3.0

**Pedido:** tirar a barra de tempo da Sequência de Luzes.

**Decisão:** sai a barra **e o limite de tempo** que ela mostrava (um tempo invisível acabando seria pior). Agora **nenhum jogo tem limite de tempo para responder**, seguindo a regra de D23.

- O erro "O tempo acabou." deixou de existir; só resta "A ordem era outra.".
- O **modo sem cronômetro** continua, mas agora só deixa o que é mostrado mais lento: as luzes da Sequência ficam 30% mais lentas e as cartas diferentes do Pares ficam 2,5 s abertas em vez de 1,5 s. O texto da opção nas Configurações foi atualizado.

**Ajuste v3.2.3 (teste do usuário: "algumas vezes só acendeu uma"):** a sequência tem sempre 2 ou mais luzes (o teste automático confirma), mas a primeira acendia só 0,7 s depois de "Observe…", quando o olhar ainda podia estar no retorno da rodada anterior. Agora:
- a frase avisa quantas vão acender ("Observe: 2 luzes.");
- a primeira luz espera 1,2 s;
- durante a exibição aparece "Luz 1 de 2", "Luz 2 de 2"….

**Ajuste v3.2.4 (teste do usuário: "só vejo o card de atualização em index.html, nas telas com # não"):**
- o app passa a procurar versão nova também **ao trocar de tela**, no máximo uma vez a cada 30 s, porque trocar de tela pelo "#" não recarrega a página;
- testado: recarregando em `#jogos` e `#config`, o card aparece; sem recarregar, também aparece;
- lembrete: durante o jogo (`#jogo`) o card fica escondido **de propósito** (D19) e volta ao sair da partida.

**Ajuste v3.2.5 (o usuário confirmou: aparecia em `index.html`, mas não em `index.html#jogo`):** o card se escondia na tela do jogo **inteira**. Agora se esconde **só durante a partida em andamento**; na apresentação do jogo e na tela final ele aparece. `js/telas/jogo.js` marca o `body` com `data-partida` enquanto se joga. Isso altera D19.

---

## D26 — Links compartilháveis e prévia no WhatsApp (v3.3.0)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.3.0

**Pedido:** poder compartilhar os jogos pelo WhatsApp.

**Decisões:**
1. **Um endereço por jogo:** `#jogo/<id>` (ex.: `https://treinoscerebrais.web.app/#jogo/pares`) abre direto a apresentação daquele jogo. `#jogo` sozinho, ou com um id que não existe, abre a sugestão do dia. A lista e o "Mais um?" usam esses endereços, então o Voltar do celular percorre os jogos visitados.
2. **Prévia ao compartilhar:** etiquetas Open Graph no `index.html` com a imagem `img/compartilhar.png` (1200×630: logo, nome e frase, na fonte Montserrat). O WhatsApp ignora o que vem depois do `#`, então **todos os links mostram a mesma prévia**. Uma prévia por jogo exigiria uma página própria para cada um; fica para depois, se fizer falta.
3. **Botão "Compartilhar este jogo"** no fim da apresentação (tonal, para não competir com "Começar"). Usa a janela de compartilhar do aparelho (`navigator.share`), com o link do jogo e a frase "Experimente o jogo “…” no Treinos Cerebrais: gratuito, sem cadastro e sem anúncios.". Onde ela não existe, copia o link e avisa "Link copiado. Agora é só colar no WhatsApp.".

**Testado:** abrir `#jogo/pares` direto, id inexistente, lista, "Mais um?", Voltar duas vezes, compartilhar com e sem `navigator.share`.

**Observação:** a prévia só aparece depois de publicar, porque o WhatsApp busca a imagem no site público. O WhatsApp também guarda prévias antigas por um tempo.

**Status final:** aprovada e publicada na v3.3.0.

---

## D27 — Tela inicial: sai "O que vem por aí", entra "Compartilhar este webapp" (v3.3.2)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.4.3

- Saiu o cartão "Em desenvolvimento / O que vem por aí" (o app já tem jogos de verdade).
- Entrou o botão tonal **"Compartilhar este webapp"** (na v3.3.1 era "Compartilhar com alguém"; o usuário pediu a troca), logo abaixo de "Treinar agora". Ele compartilha o endereço do app com a frase "Conheça o Treinos Cerebrais: jogos gratuitos para treinar a mente, um pouquinho por dia. Sem cadastro e sem anúncios.".
- A lógica de compartilhar ficou num módulo comum, `js/core/compartilhar.js`, usado pela tela inicial e pela apresentação de cada jogo.

---

## D28 — Recordes de cada jogo (v3.4.0)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.4.3

Desenho do usuário; detalhes em `plano-recordes.md`.

- **Página "Recordes de [jogo]"**: lista dos 10 melhores, cada card com lugar, valor e unidade. 1º ouro, 2º prata, 3º bronze, com ícone de medalha e o lugar escrito (nunca só cor, D04). No alto contraste, fundo liso e contorno grosso; a cor fica na medalha.
- **Pontuação (maior é melhor):** Sequência = soma das luzes das sequências acertadas ("luzes"); Pares = pares encontrados, desempate por menos jogadas ("em 26 jogadas"); Caminho = alvos tocados na ordem, desempate por menos toques fora da ordem. Empate em tudo: a partida mais antiga fica acima.
- **Fim da partida:** a lista **substitui** a frase "Melhor que na última vez!". O card "Esta partida" começa abaixo do último (11º com a lista cheia) e, após 0,5 s, sobe uma posição a cada 0,1 s enquanto for melhor. Quem passa para 11º sai da lista. Se não entrar entre os 10, o card **fica em último**, com "Esta partida: X. Cada treino conta!".
- **Som de comemoração** (gerado com Web Audio, só com o som ligado): quando o card sobe e também no **primeiro recorde** do jogo. Eram aplausos; na v3.5.1 viraram **sininhos que sobem** (~1,5 s), escolhidos pelo usuário entre 5 opções em `dev/teste-aplausos.html` (os aplausos sintetizados não ficaram bons).
- **"Ver recordes"** na apresentação de cada jogo abre `#recordes/<id>`; sem partidas, convite para jogar.
- Movimento reduzido: o card vai direto à posição final. O leitor de tela ouve só a frase final (`role="status"`).
- Dados: `jogos[id].recordes` (até 10 `{valor, desempate, data}`); quem já jogava começa com a lista vazia. O contrato dos jogos ganhou `pontos` e `desempate`, e `info.js` ganhou `recorde`.
- Código: `js/core/recordes.js` (dados), `js/telas/recordes.js` (lista e animação), `tocarSininhos()` em `js/core/som.js`.

---

## D29 — Botão voltar no topo de todas as telas de jogo (v3.4.1)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.4.3

Pedido do usuário. O "X" (Sair do jogo) do topo virou a **seta de voltar**, igual às outras telas:
- **Durante a partida:** encerra a partida e volta para a apresentação do jogo (sem salvar nada).
- **Na apresentação e no fim:** volta para a lista de jogos (pelo histórico, se a pessoa veio dela).
- A página de recordes já tinha a seta. O "Sair do jogo" da pausa continua levando ao início.
- v3.4.2: ícones da barra com a cor do título (`on-surface`) e traço um pouco mais grosso.
- **v3.4.3 — ícones sumidos no Live Server (todos, em qualquer tema).** Causa: o Live Server injeta o script de recarga também em arquivos `.svg`, antes do **primeiro** `</svg>`. O comentário do topo de `img/simbolos.svg` tinha um exemplo de uso com `</svg>`; o `-->` do texto injetado fechava o comentário cedo, e os símbolos viravam elementos HTML soltos, que não desenham nada. Só acontecia no Live Server (o site publicado não tem injeção). Correção: o comentário não tem mais `</svg>`, e um aviso explica por quê. Conferido com o próprio Live Server da extensão do VS Code. Provavelmente também explica os ícones vazios da v3.1.4 (D23).
- Também entrou `<meta name="color-scheme" content="light dark">` no `index.html` (o app tem tema escuro próprio).

---

## D30 — Card "Este app ocupa N,N MB no seu celular" (v3.5.0)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.5.0

Pedido do usuário: na tela inicial, logo abaixo de "…é a constância que faz a diferença".
- **O que conta:** os arquivos guardados pelo Service Worker para o app funcionar sem internet (só o cache da versão em uso, para não contar em dobro durante uma atualização) mais os dados salvos (configurações, progresso e recordes). Código em `js/core/espaco.js`.
- **Formato:** vírgula decimal e 1 MB = 1.000.000 bytes, como o celular mostra (ex.: "0,2 MB"). Mínimo de 0,1 MB.
- O card só aparece quando o tamanho é conhecido (na primeira visita, depois que os arquivos foram guardados) e é recalculado a cada volta à tela inicial.
- Na v3.4.3 o total medido foi de 47 arquivos, 0,247 MB.

---

## D31 — Quarto jogo: Contas (v3.6.0)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.6.1

Escolhido pelo usuário entre os jogos restantes do plano. "Cores e Palavras" ficou para depois: só funciona com pressa, o que contraria D23.
- **Como é:** uma conta grande ("7 + 5 = ?") e 3 respostas (níveis 1–2) ou 4 (a partir do 3), em botões grandes e em ordem crescente. 10 contas por partida. Sem tempo para responder.
- **Níveis:** 1 somas até 10; 2 somas até 20; 3 somas e subtrações até 20; 4 dezena com unidade; 5 duas dezenas até 100; 6 tabuada do 2 ao 5; 7 tabuada do 2 ao 9; 8 dois passos pequenos (8 + 6 − 3); 9 tabuada e soma (4 × 7 + 5); 10 dois passos até 100. Ajuste padrão (2 acertos seguidos sobem meio nível; 1 erro desce meio).
- **Respostas erradas** parecidas com a certa (±1, ±2, ±10, tabuada vizinha), nunca negativas nem repetidas. Conferido com 50.000 contas geradas.
- **Errou:** a certa fica verde com o número, a tocada fica tracejada (sem vermelho), o texto diz "Quase! 7 mais 5 é 12." e o jogo segue. Som neutro.
- **Recordes:** cada conta certa vale o nível dela (1 a 10 pontos); desempate por menos erros.
- **Leitor de tela:** a conta é lida por extenso ("7 mais 5, igual a quanto?"); nova classe `.visualmente-oculto` em `css/base.css`.
- **v3.6.1 — engrenagem em todas as telas** (pedido do usuário): início, escolha do jogo, recordes e jogo (apresentação e fim). Durante a partida ela some e fica o botão de pausa, porque abrir as Configurações encerraria o jogo. O "voltar" das Configurações agora retorna à tela de onde a pessoa veio (pelo histórico); aberta direto pelo endereço, vai para o início.
- **Referência (Contas):** Uchida & Kawashima (2008), estudo controlado com pessoas idosas saudáveis no Japão (leitura em voz alta + contas simples). Metadados conferidos no Crossref; a conclusão ainda precisa ser conferida (D05). Mais Simons et al. (2016).

---

## D32 — Quinto jogo: Palavras ("Qual não combina?") e som ligado por padrão (v3.7.0)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.7.0

**Palavras**
- **Como é:** de 4 a 6 palavras; todas da mesma categoria, menos uma. A pessoa toca na que não combina. 8 rodadas, sem tempo. Depois de cada resposta, o jogo explica: "Cadeira é um móvel; as outras são frutas.".
- **Por que esse formato:** a ideia antiga (formar palavras com letras) exigiria um dicionário grande e frustraria quando a palavra pensada não estivesse na lista. Aqui as listas são pequenas, escolhidas a dedo e leves.
- **Dados:** `games/palavras/categorias.js`, com 17 categorias e 169 palavras do dia a dia, sem duplo sentido. Nenhuma palavra fica em duas categorias ("laranja" só em frutas; "pato" e "galinha" ficaram de fora). Pares que confundem nunca aparecem juntos: cores × flores (rosa), aves × animais selvagens (tucano), aves × fazenda.
- **Níveis:** 1–4 categorias distantes (frutas × móveis), 5–10 parecidas, do mesmo grupo (frutas × legumes, móveis × utensílios de cozinha). 4 palavras nos níveis 1–2 e 5–6; 5 nos níveis 3–4 e 7–8; 6 nos níveis 9–10. A categoria base não se repete em duas rodadas seguidas.
- **Errou:** a palavra certa fica verde, a tocada fica tracejada (sem vermelho), som neutro. **Recordes:** cada acerto vale o nível (1 a 10 pontos); desempate por menos erros.
- **Letra "Maior":** uma palavra por linha.
- **Referência:** Shao et al. (2014), sobre o que as tarefas de fluência verbal medem em pessoas idosas (metadados conferidos no Crossref; a conclusão ainda precisa ser conferida, D05). Mais Simons et al. (2016).
- Testes: 30.000 rodadas geradas sem falha; partidas completas no navegador.

**Som ligado por padrão** (pedido do usuário): `som: true` em `js/core/settings.js`. Vale para quem nunca salvou as Configurações; quem já salvou mantém a escolha que fez.

---

## D33 — Card "Instalar no celular" (v3.8.0)
**Data:** 2026-12-11 · **Status:** Aceita · publicada na v3.8.1

Pedido do usuário: alguns vicentinos tiveram dificuldade para instalar o PWA.
- Na tela inicial, abaixo de "Compartilhar este webapp", um **card que abre e fecha** ("Instalar no celular"; no computador, "Instalar no computador"), com uma explicação curta do que é um webapp/PWA: instala sem loja, ganha ícone, abre em tela cheia e funciona sem internet.
- **Botão "Instalar"** quando o navegador oferece o pedido de instalação (`beforeinstallprompt`: Chrome e Edge, no Android e no computador). Um script no `<head>` guarda o pedido, porque ele pode chegar antes de o app carregar. Ao aceitar, o card some e aparece um aviso; ao recusar, o card mostra o passo a passo.
- **Passo a passo** quando não há pedido: iPhone/iPad (Safari → Compartilhar → Adicionar à Tela de Início), Android (menu ⋮ → Instalar app) ou computador (Chrome/Edge, ícone na barra de endereço). Os ícones do navegador aparecem no meio do texto.
- **Já instalado** (aberto pelo ícone, em tela cheia): o card não aparece.
- v3.8.1: texto do card ajustado pelo usuário: "Este webapp é um PWA (Progressive Web Application). Pode ser instalado como aplicativo…".
- Código: `js/core/instalar.js`. Testado com iPhone, Android e computador simulados, e com o pedido de instalação simulado (aceito e recusado).

---

## D34 — Sexto jogo: Desenho de Luzes (v3.9.1)
**Data:** 2026-12-14 · **Status:** Aceita · publicada na v3.9.1

O usuário gostou da Sequência de Luzes e pediu jogos no mesmo estilo. Ordem combinada, um por vez (fazer, testar no Live Server, ajustar, publicar): **Desenho de Luzes**, **Espelho**, O que mudou?, Luzes ao Contrário (talvez como opção dentro da Sequência) e Melodia.
- **Como é:** as luzes aparecem **todas juntas**; a pessoa olha o quanto quiser e toca em **"Já vi"**; elas apagam, e a pessoa acende as mesmas, em qualquer ordem. 8 desenhos. Nada tem tempo (D23, D25).
- **Contra a frustração:** tocar numa luz acesa apaga; **"Ver de novo"** sem limite (guarda o que já foi aceso; o acerto vale igual, mas o nível não sobe); a resposta só vale em **"Pronto"**, que liga quando o número de luzes está certo; depois de um erro, a pessoa toca em "Continuar" quando quiser.
- **Errou:** "Quase! Você lembrou de 8 de 9." O desenho certo fica verde, com ✓ nas lembradas; as que não eram ficam tracejadas (sem vermelho).
- **Tremor (D20):** outro toque no mesmo quadrado em menos de 0,4 s é ignorado; os botões "Já vi" e "Continuar" aparecem 0,8 s depois, para um toque duplo não pular o desenho; a grade e os botões não mudam de lugar durante a rodada.
- **Níveis:** a grade cresce com o nível (pedido do usuário): 3×3 (níveis 1–2, 3 e 4 luzes), 4×4 (3–5, de 4 a 6), 5×5 (6–8, de 6 a 8) e 6×6 (9–10, 9 e 10). No 6×6 os quadrados têm de 54 a 60px, abaixo dos 64px da regra; aceito porque tocar errado não é erro (dá para apagar). **Recordes:** soma das luzes dos desenhos certos.
- **Referência:** Della Sala et al. (1999), sobre a memória de desenhos de quadrados (metadados conferidos no Crossref; falta conferir a conclusão, D05). Mais Melby-Lervåg e Hulme (2013).

---

## D35 — Sétimo jogo: Desvie das Luzes (v3.10.1)
**Data:** 2026-12-14 · **Status:** Aceita · publicada na v3.10.1

Ideia do usuário: andar do início ao fim sem tocar em luzes que se apagaram.
- **Como é:** o quadro mostra a pessoa, a bandeira e as luzes; "Já vi" apaga as luzes; a pessoa anda tocando nos quadrados vizinhos (sem diagonal). 6 caminhos. Nada tem tempo (D23, D25). A pessoa e a bandeira continuam sempre à vista. As luzes são só o fundo preenchido, sem ícone (pedido do usuário).
- **Tocou numa luz:** ela acende e fica à vista; a pessoa continua de onde estava. **"Voltar"** (um passo) e **"Ver de novo"** não tiram pontos; quem usa "Ver de novo" só não sobe de nível.
- **Pontos (pedido do usuário: menos com erros):** as luzes do quadro menos as tocadas; chegar vale pelo menos 1.
- **Níveis:** 4×4 (1–3, de 3 a 5 luzes), 5×5 (4–7, de 5 a 8), 6×6 (8–10, de 8 a 10). Nenhuma luz tocada sobe; uma não muda; duas ou mais descem meio nível.
- **Quadros:** sorteados até haver saída e os dois caminhos óbvios (uma curva só) terem luz. Conferido com 30.000 quadros.
- **Referências:** Pietrzak et al. (2007, Labirinto de Groton) e Lövdén et al. (2012). Só os resumos foram lidos; faltam os artigos completos (D05), e o texto diz que o jogo nunca foi testado em pesquisas.

---

## D36 — Oitavo jogo: Espelho (v3.11.2)
**Data:** 2026-12-14 · **Status:** Aceita · publicada na v3.11.2

- Quadro dividido por uma linha. Um lado mostra um desenho de luzes; "Já vi" apaga o desenho, e a pessoa acende o reflexo no outro lado, de memória. Nada tem tempo (D23, D25).
- O desenho se apaga a pedido do usuário: com ele à vista, ficava fácil demais. "Ver de novo" não tira pontos; só não deixa subir de nível.
- Níveis: 4x4 com 2 a 4 luzes; 6x6 com 4 a 6 luzes e a linha em pé; do 7 em diante, linha deitada ou sorteada, com 5 a 8 luzes.
- Pontos: 1 por luz no lugar certo. Uma luz fora do lugar não muda o nível; duas ou mais deixam o próximo mais fácil.
- O lado da pessoa tem contorno azul. Tocar no lado do desenho só mostra um aviso.
- "Pronto" antes da hora fica só com o contorno e, se tocado, diz quantas luzes faltam.
- Referências: Uttal (2013) e Wagemans (1997). Só os resumos foram lidos (D05).

---

## D37 — Nono jogo: O que mudou? (v3.12.1)
**Data:** 2026-12-14 · **Status:** Aceita · publicada na v3.12.1

- **Como é:** a pessoa olha as luzes e toca em "Já vi"; o quadro se apaga por 1,2 s e volta com uma mudança (luz a mais, a menos ou que trocou de lugar). Ela toca no quadrado que mudou. 10 quadros, sem tempo para responder (D23, D25).
- **Pausa apagada:** sem ela, a mudança "pisca" e fica óbvia (Rensink, 1997).
- **Trocou de lugar:** vale tocar no lugar antigo ou no novo.
- **Pontos:** as luzes do primeiro quadro, se achou a mudança. "Ver de novo" não tira pontos; só não deixa subir de nível.
- **Níveis:** 3×3 (2 a 4 luzes), 4×4 (4 a 6), 5×5 (6 e 7), 6×6 (8 e 9).
- **Referências:** Rensink et al. (1997) e Luck e Vogel (1997). Só os resumos foram lidos (D05).
- **Junto:** no Desenho de Luzes, "Pronto" antes da hora diz quantas luzes faltam, como no Espelho (D36).

---

## D38 — Décimo jogo e primeiro em 3D: Mesma Figura? (v3.13.2)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.13.2

Ideia do usuário: jogos em 3D para assistidos treinarem. Antes, um protótipo em `testes/rotacao/` mostrou que o 3D roda bem no celular dele.
- **Como é:** duas figuras feitas de cubos, A em cima e B embaixo. B é a mesma figura girada, ou o **espelho** dela girado. A pessoa toca em "Iguais" ou "Diferentes". 10 figuras, sem tempo para responder (D23, D25). É o teste de rotação mental de Shepard e Metzler (1971).
- **Depois da resposta, B gira devagar (2,2 s) até a posição de A**, para a pessoa ver por que eram iguais ou não. Com "reduzir movimento" do aparelho, B vai direto para a posição final. O giro para junto com a pausa.
- **Nenhum cubo escondido:** o jogo sorteia várias posições e fica com a que mostra melhor todos os cubos de A e de B ao mesmo tempo (a menor distância na tela entre dois cubos). Sem isso, uma figura podia parecer outra.
- **Figuras:** uma fileira de cubos que dobra nas três direções. Só valem figuras cujo espelho é diferente delas giradas (senão "Diferentes" nunca seria a resposta certa).
- **Níveis:** 5 cubos e giro só em volta do eixo vertical (1–2); 6 cubos (3–4, giros maiores); a partir do 5, giro em qualquer direção; 7 cubos (6–7), 8 (8–9) e 9 (10). Ajuste padrão: 2 acertos seguidos sobem meio nível; 1 erro desce meio nível (plano-jogos, 2.4).
- **Pontos:** cada acerto vale o nível da rodada (1 a 10), como em Contas e Palavras.
- **Desenho 3D:** biblioteca Three.js (licença MIT, `js/lib/three/`, cerca de 800 KB, guardada pelo sw.js para funcionar sem internet). Só desenha quando algo muda, para não gastar bateria. O fundo segue o tema (claro, escuro, alto contraste). Celular sem 3D (WebGL): aviso e a pessoa sai pelo botão de voltar.
- **Letra Maior:** as figuras encolhem para os botões caberem sem rolar (testado em 360×780).
- **Referências:** Shepard e Metzler (1971) e Uttal et al. (2013). Metadados conferidos no Crossref; faltam os artigos completos (D05).
- **Ícone:** `deployed_code` (um cubo), Material Symbols.

---

## D39 — Lista de jogos por categoria (v3.13.2)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.13.2

Pedido do usuário, com 10 jogos na lista:
- No alto, a **Sugestão de hoje**, como antes.
- Abaixo, um título e uma lista para cada categoria: **Memória** (Sequência de Luzes, Pares, Desenho de Luzes, O que mudou?), **Noção de espaço** (Espelho, Mesma Figura?, Desvie das Luzes) e **Raciocínio** (Caminho Alternado, Contas, Palavras).
- O jogo sugerido aparece **também** na categoria dele: cada jogo fica sempre no mesmo lugar.
- As categorias ficam em `CATEGORIAS`, em `js/core/jogos.js`. Jogo novo: incluir também numa categoria.

---

## D40 — Categorias que abrem e fecham; botão Atualizar nunca fica preso (v3.13.2)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.13.2

**Categorias** (pedido do usuário):
- Cada categoria da lista (D39) é uma faixa que abre e fecha com um toque, com o nome, quantos jogos tem e uma seta. Começam fechadas; o app lembra quais a pessoa deixou abertas (`categoriasAbertas`, nos dados salvos).
- A Sugestão de hoje continua sempre à vista, no alto.

**Atualizar preso em "Atualizando…"** (o usuário esperou mais de 10 s no celular):
- Causa provável: com duas versões novas seguidas (3.13.0 e 3.13.1, publicadas com menos de um minuto de diferença), o botão mandava o pedido para a versão do aviso, já descartada, que não responde.
- Correção em `js/core/atualizacao.js`: o pedido vai para a versão que está esperando no momento do toque; e, se a troca não acontecer em 5 s, o app recarrega mesmo assim.
- A correção só vale a partir da versão seguinte à que está instalada: a primeira atualização ainda usa o código antigo.

## D41 — Prévias dos níveis na apresentação do jogo (v3.14.1)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.14.1

**Pedido do usuário:** mostrar, na tela de cada jogo, que ele tem níveis, com uma prévia do mais baixo, do intermediário e do mais alto.

- Novo card que abre e fecha, **"Níveis"**.
- Nova ordem da apresentação, logo abaixo da habilidade: **Por que treinar isso?**, **Como jogar?**, **Níveis** e, depois, o botão **Começar**. A frase curta do jogo (`frase` do `info.js`) saiu desta tela, pedido do usuário. O campo ficou nos `info.js`, mas hoje não aparece em nenhuma tela.
- Texto curto: o jogo tem 10 níveis, começa fácil e muda com o ritmo da pessoa (acertou, fica um pouco mais difícil; errou, fica mais fácil).
- Três exemplos: **nível 1, 5 e 10**, cada um com um desenho pequeno e uma frase ("5 luzes, num quadro 4×4").
- **Não mostra o nível atual da pessoa** (escolha do usuário): a tela só explica o jogo, sem comparar.
- Os desenhos são feitos em SVG por `js/telas/previas.js`, a partir do campo `niveis` de cada `info.js` (sem imagens). Tipos: `grade` (luzes, cartas, números e letras, a pessoa e a bandeira), `texto` (contas), `palavras` e `cubos` (vista isométrica).
- Com Letra Maior, os exemplos ficam um por linha, com o desenho ao lado da frase.
- Exceção aos tokens: as três cores dos cubos (azul claro, médio e escuro) ficam fixas no CSS, porque precisam de três tons do mesmo azul para dar a ideia de volume, nos dois temas.

## D42 — Categoria Escola e o jogo Fecha o Cubo? (v3.15.0)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.15.0

**Pedido do usuário:** jogos em 3D que estimulem os filhos adolescentes dos assistidos e ajudem no desempenho escolar, numa nova categoria, no topo da lista.

**Motivo da escolha dos jogos:** jogos de "treino cerebral" em geral melhoram pouco o desempenho escolar. O que tem melhor evidência é treinar visão espacial ligada ao conteúdo da escola (Uttal e colegas, 2013; Cheng e Mix, 2014). Por isso a categoria usa o 3D para treinar o que cai na prova, a começar por geometria do Ensino Fundamental.

**Categoria Escola:** a primeira da lista, logo abaixo da Sugestão de hoje. A lista agora diz "1 jogo" (no singular) quando a categoria tem um só.

**Fecha o Cubo?** (`games/cubo/`, habilidade "Geometria"):
- Um molde de 6 quadrados, aberto, em 3D. Níveis 1 a 4: "Este molde fecha um cubo?". Níveis 5 a 10: "★ e ● ficam frente a frente?" (níveis 7 e 10 misturam as duas perguntas).
- Os 35 moldes possíveis são calculados no próprio jogo: 11 fecham (6 com uma fileira de 4, mais fáceis; 5 sem, mais difíceis) e 24 não fecham (12 óbvios, com um quadrado 2×2 ou fileira de 5 ou 6; 12 que parecem fechar).
- Depois da resposta, o molde se dobra devagar e o cubo dá uma volta. Para de frente para o que explica a resposta: as marcas, ou o buraco e as faces que caíram no mesmo lugar (em vermelho).
- A resposta certa é calculada com os mesmos objetos 3D que aparecem na tela: o que o jogo diz é sempre o que a animação mostra.
- Sem tempo para responder; cada acerto vale o nível da rodada; respeita "menos movimento" (sem animação).
- Como no Mesma Figura? (D38), as cores do 3D ficam fixas no código (WebGL não lê os tokens), e o fundo segue o tema.

**Próximo jogo planejado para a categoria:** Vistas (de cima, de frente e de lado de uma construção de cubos).

## D43 — Jogo Vistas, na categoria Escola (v3.16.0)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.16.0 (o usuário pediu para publicar direto no site, sem passar por testes)

- Uma construção de cubos em 3D e uma seta laranja que mostra de onde se olha: **de cima**, **de frente** ou **da direita**. A pessoa escolhe, entre 3 ou 4 desenhos, qual é a vista.
- Convenções dos desenhos (como na escola): vista de cima com a frente embaixo; vista da direita com a frente à esquerda; vistas de frente e da direita apoiadas no chão.
- Arrastar o dedo na construção gira a construção (só antes da resposta), para ver os cubos escondidos.
- Depois da resposta, a câmera vai devagar até o lugar da seta. A câmera não tem perspectiva (ortográfica): no fim, a construção fica exatamente igual ao desenho certo. A opção certa fica verde; a escolhida errada, tracejada.
- A construção é um mapa de alturas (cubos empilhados em cada casa do chão, sem cubo voando). Opções erradas: nos níveis fáceis, vistas de outras construções; nos outros, a vista espelhada e vistas de construções com um cubo a mais ou a menos.
- Níveis: chão 3×3 até 4×4, de 4 a 15 cubos, até 4 andares; níveis 1 e 2 só com uma vista (de cima; de frente); 3 opções até o nível 3, depois 4.
- Testado: 500 construções por nível, sem opção repetida e com a certa em todas as posições; partida no app sem erros. Com Letra Maior numa tela baixa (640 px), o botão "Próxima" pede rolagem, como no Mesma Figura?.

## D44 — Tela inicial: o tamanho do app desce, para "Treinar agora" aparecer sem rolar (v3.16.1)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.16.1

- Pedido do usuário: o card "Este app ocupa…" (D30) sai de cima do convite e vai para logo acima de "Instalar no celular", depois de "Compartilhar este webapp".
- Assim, "Treinar agora" aparece sem rolar a tela, mesmo em celulares de tela baixa (640 px de altura).


## D45 — Jogo Construa pelas Vistas: tocar no 3D (v3.17.0)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.17.0 (o usuário pediu para publicar direto quando terminasse)

**Pedido do usuário:** um jogo com interação por toque no 3D. Escolhido o "Construa pelas Vistas", o caminho inverso do Vistas (D43), na categoria Escola.

- A pessoa monta uma construção de cubos tocando nas casas de um chão em 3D. Toque numa casa ou numa pilha: põe um cubo; com "Tirar" ligado, tira. Cada pilha vai até o número de andares do nível.
- Níveis 1 a 3: copiar um modelo 3D (modelo em cima, a sua construção embaixo; lado a lado quando o espaço é baixo, como com Letra Maior). Níveis 4 a 10: montar só pelos desenhos (de cima e de frente no nível 4; as três vistas depois). Chão 3×3 até 4×4, até 4 andares.
- Vale qualquer construção com as mesmas vistas (com só os desenhos, às vezes há mais de uma resposta certa).
- Toque (D20): conta quando o dedo encosta. Girar é por botões de 90°, nunca arrastando, para o gesto de girar não se confundir com o de pôr cubo.
- Sem "perder": "Conferir" marca em vermelho o que não bate (as casas e os cubos no modo copiar; os quadradinhos dos desenhos no modo vistas). A pessoa ajusta e confere de novo, ou toca em "Ver resposta". O acerto e os pontos contam quando a primeira conferência já está certa. As marcas somem quando a pessoa mexe de novo.
- 8 construções por partida (montar leva mais tempo que escolher).
- Usa as funções de construção e de vistas do Vistas (`games/vistas/vistas.js`), para os dois jogos seguirem as mesmas regras.
- **v3.17.1** (pedido do usuário): cubos maiores, com enquadramento justo (o espaço da construção mais alta possível, em qualquer giro), e o pedido e a contagem ("1/8") na mesma linha. O modo copiar escolhe sozinho a arrumação (um em cima do outro, ou lado a lado) em que os cubos ficam maiores.
- Testado: conferência em 300 construções por nível; toques reais no navegador de teste (pôr cubo, conferir, girar, ver resposta), sem erros; cabe na tela de 780 px, também com Letra Maior.

## D46 — Jogo Quantos Cubos?, na categoria Escola (v3.18.0)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.18.0

- Uma pilha de cubos em 3D: "Quantos cubos tem aqui?". A pessoa toca num número (3 opções até o nível 3; depois 4).
- Níveis 1 a 7: pilhas (chão 3×3 até 4×4, de 3 a 17 cubos, até 4 andares), quase sempre com cubos escondidos (atrás e embaixo). Níveis 8 a 10: blocos cheios (até 4 × 4 × 4), para chegar ao volume.
- Opções erradas: o erro mais comum (contar só os cubos que aparecem) e números vizinhos do certo.
- Quais cubos aparecem é calculado com raios de visão a partir da câmera, nos mesmos cubos da tela (conferido: bloco 2×2×2 esconde 1 cubo; 3×3×3 esconde 8).
- Depois da resposta, os andares se separam, os cubos azuis ficam meio transparentes e os que ficavam escondidos aparecem em amarelo. O texto conta andar por andar; nos blocos, mostra a multiplicação ("Cada andar tem 3 × 4 = 12 cubos. São 2 andares: 2 × 12 = 24").
- Botões de girar 90° nos cantos do desenho, antes da resposta. Pergunta e contagem ("1/10") na mesma linha, como no Construa pelas Vistas.
- Testado: 100 pilhas por nível, opções sempre certas; rodadas na tela, com letra normal e com Letra Maior (cabe em 780 px), sem erros.

## D47 — Jogo Pinte o Cubo, na categoria Escola (v3.19.0)
**Data:** 2026-12-18 · **Status:** Aceita · publicada na v3.19.0

- Em cima, um molde com algumas faces coloridas; embaixo, um cubo branco em 3D. A pessoa escolhe uma cor e toca nas faces para pintar o cubo que o molde forma. Tocar de novo com a mesma cor apaga.
- Botões de girar (cima, baixo, esquerda, direita) nos cantos do desenho, para ver todas as faces.
- "Conferir" aceita o cubo em qualquer posição (testa os 24 jeitos de girar). Se errar, as faces erradas ganham um X vermelho e a pessoa pode corrigir ou tocar em "Ver resposta". Sem "perder": ponto só quando acerta de primeira.
- Níveis: de 2 faces e 2 cores no molde em cruz (nível 1) até 6 faces e 6 cores nos moldes difíceis (nível 10). O molde pode vir espelhado; nos níveis altos o espelho do cubo certo é sempre diferente, para não acertar por acaso.
- Reaproveita os moldes e a dobra do Fecha o Cubo? (`moldes`, `simular`, `SIMETRIAS`, `encostar`).
- Letra Maior: as cores ficam só com a bolinha (o leitor de tela fala o nome) e os botões quebram o texto em duas linhas.
- Testado: lógica em Node, sem falhas; rodadas na tela com toques de verdade, letra normal e Letra Maior (cabe em 780 px), sem erros.

---

## Fases planejadas

1. **Fundação:** estrutura, tokens, tela inicial, PWA instalável e offline, configurações de acessibilidade.
2. **MVP com 3 jogos:** Stroop, sequência (Corsi) e velocidade visual, cada um com "Por que treinar isso?".
3. **Progresso:** treino diário sugerido, histórico e gráficos simples.
4. **Expansão:** mais jogos e um modo "jogar junto" para visitas vicentinas.
5. **Teste real:** uso com a conferência e com assistidos, seguido de ajustes.

---

## Pendências

- [x] Definir o nome do app: **Treinos Cerebrais** (v3.8.2).
- [x] Extrair cores e fontes do manual da marca (ver D09).
- [x] Iniciar o repositório Git (`git init`), com branch `main`.
- [x] Conectar ao repositório no GitHub e fazer o primeiro push: github.com/LuizPulino/treinoscerebrais (público).
