# Plano dos jogos e padrões

Este documento define **como o app cria o hábito de treinar**, **quais regras todo jogo segue** e **quais jogos serão feitos, em que ordem**.

As decisões gerais do projeto ficam em [decisoes.md](decisoes.md).

---

## Parte 1 — Micro-hábitos

### A ideia

Hábitos se formam mais pela **repetição de algo fácil** do que pela força de vontade. O app não tenta motivar a pessoa a treinar muito: ele torna **muito fácil treinar um pouco, todo dia**.

Base usada:
- **Tiny Habits** (BJ Fogg, Universidade Stanford): um comportamento acontece quando há, ao mesmo tempo, **motivação**, **capacidade** (facilidade) e um **lembrete** (*B = MAP*). Como a motivação varia, o que se ajusta é a facilidade e o lembrete. A receita é: *"Depois que eu [hábito que já tenho], vou [comportamento minúsculo]"*, seguido de uma **celebração** imediata.
- **Hábitos Atômicos** (James Clear): tornar o hábito **óbvio, atraente, fácil e satisfatório**. A "regra dos 2 minutos" diz que a versão inicial deve levar menos de 2 minutos.
- **Lally et al. (2010)**: um estudo sobre formação de hábitos mostrou que **perder um dia não atrapalhou** de forma significativa a formação do hábito. Isso fundamenta a regra de não punir falhas. *(referência a conferir na Parte 4)*

### Como isso vira regra no app

| Princípio | Regra no app |
|---|---|
| **Comportamento minúsculo** | O **treino mínimo do dia é 1 jogo, de cerca de 1 minuto**. Fazer só isso já conta como "treinei hoje". |
| **Fácil** | Ao abrir o app, o botão principal é **"Treinar agora"**. Ele leva à lista de jogos, com a **sugestão de hoje** em primeiro lugar: um toque nela e o jogo começa, mas a pessoa pode escolher outro (D22). |
| **Âncora (lembrete)** | Na primeira vez, o app ajuda a pessoa a montar sua frase: *"Depois que eu ___, vou fazer um treino"*. Sugestões: tomar o café da manhã, tomar o remédio, voltar da missa, almoçar. A frase aparece na tela inicial. |
| **Celebração** | Ao terminar, aparece uma mensagem calorosa e curta ("Treino feito!"), com um ícone de celebração (ex.: `celebration` ou `eco`). Nunca uma nota ou crítica. |
| **Crescer naturalmente** | Depois do treino mínimo, o app oferece **"Mais um?"**, que é opcional. Quem quiser faz o treino completo (3 jogos, de 5 a 10 minutos). |
| **Sem punição** | Não existe "sequência perdida" nem contador que zera. O app mostra **dias treinados no mês** (ex.: "12 dias em novembro"). |
| **Satisfatório** | Um calendário simples marca os dias treinados, como uma plantinha que cresce. O progresso aparece em comparação com a **própria pessoa**, nunca com outras. |

### O que o app **não** faz (ética)

- Não usa culpa ("Você vai perder sua sequência!").
- Não tem ranking, comparação com outras pessoas, propaganda nem recompensas viciantes.
- Não prende a pessoa: depois do treino completo, sugere parar ("Bom trabalho por hoje. Até amanhã!").

### Limitação técnica dos lembretes

Um PWA **sem servidor** não consegue enviar notificações em horários programados de forma confiável. Por isso, o lembrete principal é a **âncora** (o hábito que a pessoa já tem), e não uma notificação. Notificações podem ser estudadas em uma fase futura.

---

## Parte 2 — Padrões que todo jogo segue

### 2.1 Experiência

- **Partida curta:** cerca de **60 a 90 segundos** (ou um número fixo de rodadas, ex.: 10).
- **Instrução em uma frase** + **demonstração animada** de uma rodada, antes da primeira partida. Botão "Como jogar?" sempre disponível.
- **Pausa sempre disponível**, com um botão grande.
- **Retorno imediato** a cada resposta, sempre com **ícone + texto + cor** (nunca só cor):
  - acerto: ícone `check_circle` em verde (`--app-color-acerto`);
  - erro: ícone `cancel` em vermelho (`--md-sys-color-error`), com tom gentil ("Quase!").
- **Som desligado por padrão**, com opção de ligar.
- **Fim de partida:** celebração (Parte 1), resultado simples ("8 de 10") e comparação **só com a própria pessoa** ("Melhor que na última vez!").

### 2.2 Visual (D12)

- Seguir os princípios do **Material Design 3**: usar só os tokens de `css/tokens.css` (nunca cores ou tamanhos soltos no código do jogo).
- Botões de resposta no estilo **filled** ou **tonal button** do Material, com camada de estado ao tocar.
- Ícones **Material Symbols Rounded** de `img/simbolos.svg`.

### 2.3 Acessibilidade (D04)

- Áreas de toque de **no mínimo 64px**, com espaço entre elas para evitar toques errados (tremor, falta de coordenação).
- Nada depende de toque duplo, arrastar ou gestos precisos: **só toque simples**.
- **Toque tolerante a tremor** (D20), obrigatório nos jogos:
  - registrar no instante em que o dedo **encosta** (`pointerdown`), sem exigir que ele solte parado (o `click` exige);
  - `touch-action: none` na área do jogo, para o toque não virar rolagem nem zoom;
  - a área de toque cobre também os **vãos** entre os alvos (o desenho visível fica por dentro);
  - ignorar toques repetidos no mesmo alvo quando a regra do jogo permitir;
  - manter o teclado funcionando (`click` com `detail === 0`).
- **Sem limite de tempo para responder** em nenhum jogo (D25). O **modo sem cronômetro** deixa o que é mostrado mais lento: luzes da Sequência e cartas do Pares.
- Textos com no mínimo 18px. Elementos do jogo grandes e com contraste.
- Respeita "reduzir movimento" do aparelho.
- Funciona na vertical (retrato), em celulares a partir de 360px de largura.

### 2.4 Dificuldade adaptativa

- Cada jogo tem **níveis de 1 a 10**. Cada nível define parâmetros do jogo (ex.: tamanho da sequência, tempo de exibição, número de itens).
- **Regra padrão:** **2 acertos seguidos sobem** meio passo e **1 erro desce** meio passo. Assim a pessoa acerta cerca de 70% das vezes: é desafiador sem frustrar.
- O jogo **começa no nível em que a pessoa terminou** da última vez, com um passo a menos de aquecimento.
- Nunca se mostra "nível 3 de 10" como nota. Aparece no máximo como progresso pessoal.

### 2.5 Contrato técnico (para o código)

Cada jogo fica em `games/<id>/` com dois arquivos:

**`info.js`**: dados do jogo, sem lógica.
```js
export default {
  id: 'stroop',
  nome: 'Cores e Palavras',
  habilidade: 'Controle da atenção',
  frase: 'Toque na COR da tinta, não na palavra escrita.',
  porQue: 'Texto curto e honesto explicando o que o jogo treina...',
  referencias: [
    {
      autores: 'Sobrenome, A.; Sobrenome, B.',
      ano: 2013,
      titulo: 'Título do artigo',
      revista: 'Nome da revista',
      doi: '10.xxxx/xxxxx',
      idioma: 'en',
      conferida: false // vira true só depois de conferida (D05)
    }
  ]
};
```

**`<id>.js`**: a lógica do jogo.
```js
// Monta o jogo dentro de `area` e devolve o resultado quando a partida termina.
export async function iniciar(area, { nivel, semTempo, som, relogio, rodadas }) {
  // ... jogo acontece, usando relogio.esperar(ms) em vez de setTimeout ...
  return { acertos, erros, tempoMedioMs, nivelFinal };
}
```

- `nivel`: nível inicial (1 a 10, com meios passos), já com o aquecimento aplicado.
- `relogio` (`js/core/relogio.js`): **toda espera do jogo passa por `relogio.esperar(ms)`**, para a pausa e o cancelamento funcionarem. `relogio.agora()` mede o tempo sem contar pausas. Para exibições curtas (60 a 500 ms), use `relogio.mostrarPor(ms)`, que conta quadros da tela (D21).
- Toque: `aguardarEscolha(container, relogio)` de `js/core/toque.js` espera o toque num botão `[data-valor]` já com as regras de D20 (encostar conta, teclado funciona, toques em pausa são ignorados) e devolve o `data-valor`.
- `info.js` também tem `rodadas`, `comoJogar` (lista de passos) e `unidade` (como contar o resultado: "Você acertou 8 de 10 **rodadas**").
- `info.js` tem `niveis`: três exemplos (nível 1, 5 e 10), cada um `{ nivel, frase, desenho }`, mostrados no card "Níveis" da apresentação (D41). Os tipos de `desenho` estão no começo de `js/telas/previas.js`.
- `som`: se `true`, o jogo pode usar `js/core/som.js`.
- Ajuste de nível durante a partida: `criarAjuste(nivel)` de `js/core/difficulty.js`.

**`<id>.css`** (opcional): estilos do jogo, usando só os tokens. A moldura carrega este arquivo sozinha.

A **moldura** (`js/telas/jogo.js`) cuida do que é comum: apresentação, "Como jogar?", "Por que treinar isso?", pausa, sair, salvar resultado, celebração e dias treinados. O jogo só cuida de si mesmo.

### 2.6 Dados salvos no aparelho (D01)

```js
// localStorage, chave 'treinos'
{
  ancora: 'tomar o café da manhã',
  diasTreinados: ['2026-12-01', '2026-12-02', ...],
  jogos: {
    stroop: { nivel: 4.5, historico: [{ data: '2026-12-02', acertos: 8, erros: 2, tempoMedioMs: 1400 }] }
  },
  config: { tamanhoFonte: 'normal', altoContraste: false, semTempo: false, som: false }
}
```

### 2.7 Definição de "pronto" de um jogo

Um jogo só é publicado quando:
- [ ] segue todos os padrões das seções 2.1 a 2.5;
- [ ] funciona no **modo sem cronômetro**;
- [ ] foi testado no celular, em pé e sentado, com uma mão só;
- [ ] foi testado com modo escuro e com fonte grande;
- [ ] tem o texto "Por que treinar isso?" revisado;
- [ ] tem pelo menos uma referência **conferida** (`conferida: true`);
- [ ] foi jogado por pelo menos uma pessoa além do desenvolvedor.

---

## Parte 3 — Catálogo de jogos

### Rotação do jogo do dia

A **sugestão de hoje** (primeira da lista do "Treinar agora") alterna as **habilidades** ao longo da semana, para não treinar sempre a mesma coisa. O treino completo (3 jogos) sempre combina **3 habilidades diferentes**.

### Fase 2 — MVP (os 3 primeiros)

#### 1. Olhar Rápido
- **Status:** feito e **retirado** antes de publicar (D23): a imagem rápida frustrava. Código em `dev/arquivo/olhar/`.
- **Habilidade:** velocidade de processamento e atenção visual.
- **Como funciona:** uma figura aparece rapidamente no centro e outra na borda da tela. Depois, a pessoa responde qual era a figura do centro e onde estava a da borda.
- **Dificuldade:** tempo de exibição (de 1,5 s até 80 ms), número de figuras distratoras.
- **Modo sem tempo:** não há limite para responder. A exibição rápida faz parte do treino, então diminui mais devagar.
- **Por que:** é o tipo de treino com uma das melhores evidências (estudo ACTIVE), associado a menor risco de demência após 10 anos.
- **Referências candidatas:** Ball et al. 2002; Edwards et al. 2017.

#### 2. Sequência de Luzes
- **Habilidade:** memória de trabalho visual e espacial.
- **Como funciona:** quadrados acendem um de cada vez numa grade, e a pessoa repete a sequência tocando neles na mesma ordem.
- **Dificuldade:** tamanho da sequência (de 2 até 9), tamanho da grade (3×3 a 4×4), velocidade.
- **Modo sem tempo:** não há limite para repetir.
- **Por que:** a memória de trabalho é a "mesa de trabalho" da mente, usada para guardar um número de telefone ou seguir uma receita.
- **Referências candidatas:** Kessels et al. 2000 (teste de Corsi); Klingberg 2010.

#### 3. Cores e Palavras
- **Habilidade:** controle da atenção (inibição).
- **Como funciona:** aparece o nome de uma cor escrito com tinta de outra cor (ex.: "AZUL" em vermelho), e a pessoa toca na cor da **tinta**.
- **Dificuldade:** proporção de palavras "conflitantes", tempo para responder, número de cores.
- **Acessibilidade:** usar cores bem distintas e evitar a dupla vermelho/verde (daltonismo). Variante alternativa **"Setas"**: a palavra "ESQUERDA" aparece apontando para a direita, e a pessoa toca na direção da seta.
- **Por que:** treina a capacidade de ignorar o automático e focar no que importa.
- **Referências candidatas:** Stroop 1935; Diamond 2013.

### Fase 4 — Expansão

#### 4. Caminho Alternado
- **Status:** feito na v3.2.0 (D24).
- **Habilidade:** atenção alternada e flexibilidade mental.
- **Como funciona:** a pessoa toca em círculos alternando números e letras (1 → A → 2 → B → ...).
- **Referências candidatas:** Reitan 1958; Bowie & Harvey 2006.

#### 5. Pares
- **Status:** feito na v3.1.3 (D23), no lugar do Olhar Rápido.
- **Habilidade:** memória visual.
- **Como funciona:** é o jogo da memória clássico. Começa com poucas cartas grandes.
- **Referências candidatas:** das Nair et al. 2016 (Cochrane).

#### 6. Palavras
- **Status:** feito na v3.7.0 (D32), no formato **"Qual não combina?"**.
- **Habilidade:** vocabulário (categorias de palavras).
- **Como funciona:** de 4 a 6 palavras, uma de outra categoria (ex.: banana, maçã, uva, cadeira); a pessoa toca na que não combina. **Em português.** A ideia antiga (formar palavras com letras) foi deixada de lado: exigiria um dicionário grande e frustraria quando a palavra pensada não estivesse na lista.
- **Referências candidatas:** Shao et al. 2014.

#### 7. Contas (antes "Contas Rápidas")
- **Status:** feito na v3.6.0 (D31). Sem tempo, por isso saiu o "Rápidas" do nome.
- **Habilidade:** cálculo mental (e memória de trabalho).
- **Como funciona:** contas simples com 3 ou 4 respostas em botões grandes, em ordem crescente (sem teclado). 10 contas por partida.
- **Referências:** Uchida & Kawashima 2008 (conferida no Crossref); Simons et al. 2016.

#### 10. Mesma Figura? (primeiro jogo em 3D)
- **Status:** feito na v3.13.2 (D38).
- **Habilidade:** visão espacial (rotação mental).
- **Como funciona:** duas figuras de cubos em 3D; a pessoa diz se B é a mesma figura girada ou o espelho dela. Depois da resposta, B gira até a posição de A.
- **Referências:** Shepard & Metzler 1971; Uttal et al. 2013.

#### 11. Fecha o Cubo? (categoria Escola)
- **Status:** feito na v3.15.0 (D42).
- **Habilidade:** geometria (planificação do cubo), com visão espacial.
- **Como funciona:** um molde aberto em 3D; a pessoa diz se ele fecha um cubo ou, nos níveis altos, se ★ e ● ficam frente a frente. Depois da resposta, o molde se dobra e o cubo dá uma volta.
- **Referências:** Uttal et al. 2013; Cheng & Mix 2014.

#### 12. Vistas (categoria Escola)
- **Status:** feito na v3.16.0 (D43).
- **Habilidade:** geometria (vistas ortogonais), com visão espacial.
- **Como funciona:** construção de cubos em 3D com uma seta; a pessoa escolhe o desenho da vista de cima, de frente ou da direita. Depois, a câmera vai até a seta e a construção vira o desenho certo.
- **Referências:** Uttal et al. 2013; Cheng & Mix 2014.

#### 13. Construa pelas Vistas (categoria Escola)
- **Status:** feito na v3.17.0 (D45). Primeiro jogo com toque no 3D.
- **Habilidade:** geometria (desenho técnico: das vistas ao objeto), com visão espacial.
- **Como funciona:** tocar no chão em 3D para empilhar cubos, copiando um modelo (níveis 1 a 3) ou seguindo os desenhos das vistas (4 a 10). "Conferir" marca o que não bate; dá para ajustar ou ver a resposta.
- **Referências:** Uttal et al. 2013; Cheng & Mix 2014.

#### 14. Quantos Cubos? (categoria Escola)
- **Status:** feito na v3.18.0 (D46).
- **Habilidade:** geometria (contagem e volume), com visão espacial.
- **Como funciona:** pilha de cubos em 3D; a pessoa diz quantos cubos tem, contando os escondidos. Depois, os andares se separam e os escondidos aparecem em amarelo; nos blocos cheios, a explicação mostra andar × andares.
- **Referências:** Uttal et al. 2013; Cheng & Mix 2014.

#### 15. Pinte o Cubo (categoria Escola)
- **Status:** feito na v3.19.0 (D47).
- **Habilidade:** geometria (planificação), com visão espacial.
- **Como funciona:** um molde colorido; a pessoa pinta as faces de um cubo branco em 3D, girando-o, para ficar igual ao cubo que o molde forma. "Conferir" marca com X as faces erradas; dá para tentar de novo ou ver a resposta.
- **Referências:** Uttal et al. 2013; Cheng & Mix 2014.

#### Próximos da categoria Escola (ideias, D42)
- **Faces, arestas e vértices**, **Cortes** (que forma aparece ao cortar um sólido), **Frações com blocos** e **Labirinto 3D** (apontar onde ficou a entrada).

### Ideias para depois

- **Jogar junto:** modo para duas pessoas no mesmo celular, para visitas e encontros.
- **Atenção sustentada:** tocar só quando aparecer um alvo específico, numa sequência longa.
- **N-back** (lembrar o que apareceu N passos atrás). Evidência de benefício geral é **controversa**; só faz sentido com um texto honesto sobre isso.

---

## Parte 4 — Referências candidatas

⚠️ **Todas precisam ser conferidas** (D05) antes de entrar no app: abrir o link, confirmar autores, ano e conclusão, e procurar versão em português (SciELO) quando houver.

### Sobre treino cerebral em geral
- Simons, D. J. et al. (2016). Do "Brain-Training" Programs Work? *Psychological Science in the Public Interest*, 17(3), 103–186. DOI: [10.1177/1529100616661983](https://doi.org/10.1177/1529100616661983)

### Sobre hábitos
- Lally, P. et al. (2010). How are habits formed: Modelling habit formation in the real world. *European Journal of Social Psychology*, 40(6), 998–1009. DOI: [10.1002/ejsp.674](https://doi.org/10.1002/ejsp.674)
- Gardner, B.; Lally, P.; Wardle, J. (2012). Making health habitual: the psychology of 'habit-formation' and general practice. *British Journal of General Practice*, 62(605), 664–666. DOI: [10.3399/bjgp12X659466](https://doi.org/10.3399/bjgp12X659466)
- Fogg, B. J. (2019). *Tiny Habits: The Small Changes That Change Everything*. Houghton Mifflin Harcourt. Em português: *Micro-hábitos*.
- Clear, J. (2018). *Atomic Habits*. Avery. Em português: *Hábitos Atômicos*.

### Por jogo
- **Olhar Rápido**
  - Ball, K. et al. (2002). Effects of cognitive training interventions with older adults: a randomized controlled trial. *JAMA*, 288(18), 2271–2281. DOI: [10.1001/jama.288.18.2271](https://doi.org/10.1001/jama.288.18.2271)
  - Edwards, J. D. et al. (2017). Speed of processing training results in lower risk of dementia. *Alzheimer's & Dementia: Translational Research & Clinical Interventions*, 3(4), 603–611. DOI: [10.1016/j.trci.2017.09.002](https://doi.org/10.1016/j.trci.2017.09.002)
- **Sequência de Luzes**
  - Kessels, R. P. C. et al. (2000). The Corsi Block-Tapping Task: standardization and normative data. *Applied Neuropsychology*, 7(4), 252–258. DOI: [10.1207/S15324826AN0704_8](https://doi.org/10.1207/S15324826AN0704_8)
  - Klingberg, T. (2010). Training and plasticity of working memory. *Trends in Cognitive Sciences*, 14(7), 317–324. DOI: [10.1016/j.tics.2010.05.002](https://doi.org/10.1016/j.tics.2010.05.002)
  - Contraponto: Melby-Lervåg, M.; Hulme, C. (2013). Is working memory training effective? A meta-analytic review. *Developmental Psychology*, 49(2), 270–291. DOI: [10.1037/a0028228](https://doi.org/10.1037/a0028228)
- **Cores e Palavras**
  - Stroop, J. R. (1935). Studies of interference in serial verbal reactions. *Journal of Experimental Psychology*, 18(6), 643–662. DOI: [10.1037/h0054651](https://doi.org/10.1037/h0054651)
  - Diamond, A. (2013). Executive Functions. *Annual Review of Psychology*, 64, 135–168. DOI: [10.1146/annurev-psych-113011-143750](https://doi.org/10.1146/annurev-psych-113011-143750)
- **Caminho Alternado**
  - Reitan, R. M. (1958). Validity of the Trail Making Test as an indicator of organic brain damage. *Perceptual and Motor Skills*, 8(3), 271–276. DOI: [10.2466/pms.1958.8.3.271](https://doi.org/10.2466/pms.1958.8.3.271)
  - Bowie, C. R.; Harvey, P. D. (2006). Administration and interpretation of the Trail Making Test. *Nature Protocols*, 1(5), 2277–2281. DOI: [10.1038/nprot.2006.390](https://doi.org/10.1038/nprot.2006.390)
- **Pares**
  - das Nair, R. et al. (2016). Cognitive rehabilitation for memory deficits after stroke. *Cochrane Database of Systematic Reviews*. DOI: [10.1002/14651858.CD002293.pub3](https://doi.org/10.1002/14651858.CD002293.pub3)
- **Atenção (geral)**
  - Loetscher, T. et al. (2019). Cognitive rehabilitation for attention deficits following stroke. *Cochrane Database of Systematic Reviews*. DOI: [10.1002/14651858.CD002842.pub3](https://doi.org/10.1002/14651858.CD002842.pub3)
- **Palavras**
  - Shao, Z. et al. (2014). What do verbal fluency tasks measure? Predictors of verbal fluency performance in older adults. *Frontiers in Psychology*, 5, 772. DOI: [10.3389/fpsyg.2014.00772](https://doi.org/10.3389/fpsyg.2014.00772)

---

## Ordem de trabalho

1. **Fase 1 — Fundação:** manifest, ícones, Service Worker, tela inicial com "Treinar agora", configurações de acessibilidade.
2. **Fase 2 — Núcleo do hábito + MVP:** âncora, celebração, calendário de dias treinados, dificuldade adaptativa e os jogos 1, 2 e 3.
3. **Fase 3 — Progresso:** histórico por jogo, evolução pessoal simples.
4. **Fase 4 — Expansão:** jogos 4 a 7 e "jogar junto".
5. **Fase 5 — Teste real** com pessoas da comunidade, seguido de ajustes.
