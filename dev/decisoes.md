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

O app terá um aviso geral de que **complementa a reabilitação e não substitui** acompanhamento médico, fonoaudiológico ou de terapia ocupacional.

**Motivo:** A evidência sobre treino cerebral é mista (ver Simons et al., 2016, *Psychological Science in the Public Interest*). Os jogos melhoram a habilidade treinada, mas a transferência para a vida diária é discutida.

**Regra:** toda referência é conferida manualmente (link, autores, ano e conclusão) antes de ser publicada.

---

## D06 — Ambiente de desenvolvimento e testes
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:**
- **No computador:** extensão Live Server do VS Code em **HTTP** comum. O navegador considera `localhost` um contexto seguro, então o Service Worker funciona sem HTTPS.
- **No celular:** publicar no GitHub Pages (já usa HTTPS) ou usar o redirecionamento de porta do Chrome (`chrome://inspect` → *Port forwarding*).

**Motivo:** O HTTPS local só seria necessário para acessar pelo IP da rede (`192.168.x.x`), e certificados próprios costumam dar problema no celular.

---

## D07 — Hospedagem no GitHub Pages
**Data:** 2026-11-29 · **Status:** Aceita

**Decisão:** O app será publicado no GitHub Pages, que é gratuito, tem HTTPS e não precisa de servidor.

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
  icons/            → ícones 192px e 512px
  dev/
    decisoes.md     → este arquivo
```

**Motivo:** Cada jogo é independente, então adicionar um jogo novo não afeta os outros.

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
- [ ] Extrair cores e fontes do manual da marca.
- [x] Iniciar o repositório Git (`git init`), com branch `main`.
- [ ] Conectar ao repositório no GitHub e fazer o primeiro push.
