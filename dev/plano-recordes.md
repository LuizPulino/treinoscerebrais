# Plano — Recordes de cada jogo

Planejamento dos recordes, para todos os jogos. **Implementado na v3.4.0 (D28).**
As decisões tomadas a partir daqui vão para o `decisoes.md`.

---

## 1. A ideia (definida pelo usuário)

- Cada jogo tem uma página **"Recordes de [nome do jogo]"** (ex.: "Recordes de Pares").
- A página é uma **lista de 10 cards**, cada um com **[lugar] [valor] [unidade]**:

  ```
  1   20 pares
  2   15 pares
  3   12 pares
  …
  10   4 pares
  ```

- **1º lugar com aparência de ouro, 2º de prata, 3º de bronze.**
- **Ao terminar o jogo**, a pontuação da partida aparece num card na **11ª posição**, logo abaixo da lista.
- Se ela for **maior** que a do card de cima, os dois **trocam de lugar em 0,1 s**, e assim por diante. Se for o novo recorde, o card **sobe até o topo**.
- Se o card subiu, ao chegar à posição final toca um **som de aplausos**.

Os recordes são **só da própria pessoa**, guardados no aparelho. Não há comparação com outras pessoas (`plano-jogos.md`, Parte 1).

---

## 2. A pontuação de cada jogo

Para a lista funcionar, cada partida precisa virar **um número**, em que **maior é melhor**. Proposta:

| Jogo | Pontuação | Unidade | Desempate (para quem tem o mesmo valor) | Por quê |
|---|---|---|---|---|
| **Sequência de Luzes** | soma das luzes das sequências acertadas | **luzes** | — | Acertar uma sequência de 6 luzes vale mais que uma de 2. Ex.: acertou 2+2+3+3+3+4+4 = **21 luzes**. Só contar "7 de 8" deixaria quase todas as partidas empatadas. |
| **Pares** | pares encontrados nos 3 tabuleiros | **pares** | menos jogadas fica acima | Tabuleiros maiores dão mais pares. Assim quem sobe de nível sobe na lista. |
| **Caminho Alternado** | alvos tocados na ordem nos 3 caminhos | **alvos** | menos toques fora da ordem fica acima | Caminhos maiores dão mais alvos. |

**Sobre "movimentos" (exemplo do usuário):** no Pares, "menos jogadas" é melhor. Isso inverte a regra "maior sobe" e é injusto entre tabuleiros de tamanhos diferentes: 3 pares sempre gastam menos jogadas que 8. Por isso a proposta usa **pares** como pontuação e as **jogadas** como desempate, mostradas no card em letra menor:

```
1   20 pares   em 26 jogadas
```

**Empate:** a partida nova só passa a de cima se for **maior**, ou igual e melhor no desempate. Se empatar em tudo, fica **abaixo** da mais antiga, que chegou lá primeiro.

---

## 3. A animação (fim da partida)

```
 1  🥇  21 luzes                 ← ouro
 2  🥈  18 luzes                 ← prata
 3  🥉  15 luzes                 ← bronze
 4      14 luzes
 …
10       6 luzes
──────────────────
    ★  17 luzes  Esta partida    ← começa aqui (11º)
```

1. A tela mostra a lista e, abaixo, o card **"Esta partida"** na 11ª posição, destacado.
2. Uma pausa curta (cerca de 0,5 s), para a pessoa ver de onde ele parte.
3. Enquanto o valor for maior que o do card de cima, os dois **trocam de lugar em 0,1 s**.
4. Ao parar:
   - **se subiu:** som de aplausos (com o som ligado) e a frase "Sua partida ficou em **3º lugar**!";
   - **se é o novo 1º lugar:** "**Novo recorde!**";
   - **se não entrou entre os 10:** o card fica onde está, sem frase negativa. Só "Esta partida: 5 luzes."
5. A lista é salva com no máximo 10. Quem estava em 10º e foi ultrapassado sai da lista.

**Detalhes:**
- **Lista com menos de 10:** o card começa logo abaixo do último. Exemplo: com 4 partidas na lista, começa em 5º.
- **Primeira partida do jogo:** a lista está vazia e o card já começa em 1º. Não sobe, então não há aplausos; a tela diz "Primeira partida! Este é o seu primeiro recorde." Fica a decidir se toca os aplausos assim mesmo (item 7).
- **Movimento reduzido** (configuração do aparelho): o card vai direto para a posição final, sem subir de 0,1 em 0,1 s. A frase e os aplausos continuam.
- **Leitor de tela:** anuncia só o resultado ("Sua partida ficou em 3º lugar"), e não cada troca.
- **Duração:** no pior caso, 10 trocas × 0,1 s = **1 segundo**.

---

## 4. Ouro, prata e bronze

- Cores **metálicas suaves**, com texto escuro e contraste mínimo de 4,5:1, em versões para tema claro e escuro:
  - ouro: amarelo-dourado (pode vir do amarelo do manual, #F2B90C, D09);
  - prata: cinza-azulado claro;
  - bronze: laranja-acastanhado.
- Nunca **só cor** (D04): os três primeiros também têm um **ícone de medalha** e o lugar escrito ("1º").
- **Alto contraste:** fundo branco com contorno grosso e o ícone de medalha. A cor vira detalhe.
- Do 4º ao 10º: cards neutros, como os da lista de jogos.

---

## 5. Som de aplausos (substituído por sininhos na v3.5.1: os aplausos sintetizados não ficaram bons; ver D28)

- **Gerado pelo próprio app** (Web Audio, como os outros sons de `js/core/som.js`): pequenas rajadas de ruído, como palmas de várias pessoas, por cerca de 1,5 s. Sem arquivo de áudio (fica leve e funciona sem internet) e sem questão de direitos autorais.
- Só toca com o **som ligado** nas Configurações.
- Volume moderado e sem susto: começa suave, cresce e termina suave.
- A ideia é refinar o som ouvindo junto com você.

---

## 6. Onde a página aparece

- **No fim de cada partida:** a lista com a animação entra na tela final, junto de "Treino feito!", e os botões "Mais um?", "Jogar de novo" e "Voltar ao início" continuam abaixo dela.
- **Para ver sem jogar:** um botão **"Ver recordes"** na apresentação de cada jogo, perto de "Compartilhar este jogo", que abre `#recordes/<id>` (ex.: `#recordes/pares`). A lista aparece parada, sem card de partida.
- **Sem partidas ainda:** "Você ainda não tem recordes neste jogo. Jogue uma partida para começar a lista." e o botão "Começar".

---

## 7. Decisões do usuário (2026-12-11)

1. **Pontuação:** uma pontuação por jogo, como na seção 2 (luzes, pares, alvos).
2. **Na tela final:** a lista **substitui** a frase "Melhor que na última vez!".
3. **Primeiro recorde:** **tem aplausos**, mesmo sem subir. Frase: "Primeira partida! Este é o seu primeiro recorde."
4. **Fora dos 10:** o card **aparece em último**, como "Esta partida".
5. **"Ver recordes"** na apresentação de cada jogo: **sim**.

Detalhe da implementação: quando a lista ainda não está cheia e a partida entra logo abaixo do último (sem subir), a frase é "Sua partida entrou na lista, em 5º lugar." e não há aplausos.

---

## 8. Dados

Acrescentar a cada jogo a lista dos 10 melhores, sem mudar o que já existe:

```js
jogos: {
  pares: {
    nivel: 4,            // já existe
    historico: [ ... ],  // já existe
    recordes: [          // novo: até 10, do 1º ao 10º
      { valor: 20, desempate: 26, data: '2026-12-20' },
      { valor: 15, desempate: 19, data: '2026-12-18' }
    ]
  }
}
```

- **Quem já jogou antes da atualização:** o histórico atual não tem a pontuação nova (luzes, pares e alvos por partida). A lista **começa vazia** e se forma a partir da próxima partida.
- Como só **acrescenta** campos, a versão sobe na casa do meio (**3.4.0**).

### Contrato dos jogos (`plano-jogos.md`, 2.5)

- `iniciar()` passa a devolver também `pontos` e `desempate`:
  `{ acertos, erros, tempoMedioMs, nivelFinal, pontos: 20, desempate: 26 }`
- `info.js` diz como mostrar:

```js
recorde: {
  unidade: 'pares',                           // "20 pares"
  desempate: (d) => `em ${d} jogadas`,        // texto menor no card (opcional)
  menorDesempateEhMelhor: true,
},
```

- A moldura (`js/telas/jogo.js`) e um módulo novo (`js/core/recordes.js`) cuidam de comparar, salvar, animar e aplaudir. Um jogo novo só informa `pontos` e ganha recordes sem mudar a tela.

---

## 9. Ordem de trabalho (depois das decisões)

1. `js/core/recordes.js`: inserir a partida na lista, desempate e limite de 10.
2. Os três jogos devolvendo `pontos` e `desempate`; os três `info.js` com `recorde`.
3. Cards com ouro, prata e bronze nos temas claro, escuro e alto contraste.
4. Animação na tela final (0,1 s por troca), frase final e movimento reduzido.
5. Som de aplausos em `js/core/som.js`.
6. Página `#recordes/<id>` e o botão "Ver recordes".
7. Testes: lista vazia, lista cheia, novo 1º lugar, fora dos 10, empate, letra "Maior", escuro, alto contraste e movimento reduzido. Fotos e gravação da animação para conferência.
8. Registrar no `decisoes.md` e subir a versão para 3.4.0.
