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
- Modo normal: barra de tempo para responder. **Modo sem cronômetro:** sem barra, sem limite, e luzes 30% mais lentas.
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

## Fases planejadas

1. **Fundação:** estrutura, tokens, tela inicial, PWA instalável e offline, configurações de acessibilidade.
2. **MVP com 3 jogos:** Stroop, sequência (Corsi) e velocidade visual, cada um com "Por que treinar isso?".
3. **Progresso:** treino diário sugerido, histórico e gráficos simples.
4. **Expansão:** mais jogos e um modo "jogar junto" para visitas vicentinas.
5. **Teste real:** uso com a conferência e com assistidos, seguido de ajustes.

---

## Pendências

- [ ] Definir o nome do app.
- [x] Extrair cores e fontes do manual da marca (ver D09).
- [x] Iniciar o repositório Git (`git init`), com branch `main`.
- [ ] Conectar ao repositório no GitHub e fazer o primeiro push.
