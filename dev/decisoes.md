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
      storage.js    → salvar e ler o progresso
      settings.js   → fonte, contraste, modo sem tempo
      difficulty.js → dificuldade adaptativa
  games/
    <jogo>/
      <jogo>.js     → lógica do jogo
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
**Data:** 2026-12-10 · **Status:** Aceita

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
