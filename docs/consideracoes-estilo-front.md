# Considerações de estilo: front da AF x AC2

Revisão do `frontend/` (branch `main`, commit `89b80e6`) comparado com a AC2
(`grabisnel/AC2_Prog_web`, pasta `AC2/`). Segui o método da skill
**ponytail-audit** (repo `DietrichGebert/ponytail`): primeiro o que está
errado, depois o que é arriscado, e por último o que é código a mais. Nada do
código foi alterado; este arquivo é só leitura e sugestão.

## Resumo em uma frase

O front da AF não está "errado", está **grande**: faz o que a AC2 fazia
(listar, adicionar, remover) e mais quatro coisas extras (cores de tag,
filtros, desfazer exclusão, tema claro/escuro), e é aí que mora o "over".

> Analogia: a AC2 é uma bicicleta. A AF virou uma bicicleta com marcha, farol,
> buzina e GPS. Anda igual, mas tem mais peça pra quebrar e mais coisa pra
> explicar na banca.

## O tamanho, lado a lado

Linhas de código em `src/` (sem os `.spec.ts`):

| | AC2 | AF | Diferença |
|---|---:|---:|---:|
| TypeScript | 147 | 512 | 3,5x |
| HTML | 34 | 306 | 9x |
| CSS | 66 | 626 | 9,5x |
| **Total** | **247** | **1.444** | **~6x** |

Parte disso é justa: a AF fala com uma API de verdade (HTTP, carregando, erro)
e a AC2 guardava tudo num array. Mas a maior parte vem dos extras.

## O que já está no estilo da AC2 (pode ficar)

Antes das críticas, o que está bom e parecido com o que você fez à mão:

- **Um serviço que fala com o back.** Na AC2 era o `PedidosService`; na AF é o
  `MovimentacaoService`. Mesma ideia.
- **Injeção pelo construtor**, igual à AC2:

  ```ts
  // AC2 (lista-pedidos.ts)
  constructor(public pedidoService: PedidosService) {}

  // AF (resumo.ts)
  constructor(public mov: MovimentacaoService) {}
  ```

- **Componentes pequenos.** `Lista`, `Resumo`, `Filtros` e `Toast` têm de 12 a
  20 linhas de TS cada, o mesmo tamanho dos da AC2.
- **`@for` e `[(ngModel)]`**, como na AC2.
- **Os `signal`s no serviço são necessários**, não exagero: no Angular 22 a tela
  só atualiza sozinha quando a resposta do HTTP chega se o dado estiver num
  signal. A AC2 não precisava porque não tinha HTTP.

---

## Achados

Numerados pra você poder dizer "vou fazer o 2 e o 4".

### Precisa arrumar (bug)

**1. Valor com ponto vira um número 100 vezes maior** (`components/formulario/formulario.ts:L70-74`)

- **O que é:** `converterValor` transforma o texto do campo "Valor" em número.
- **Problema:** ele apaga todos os pontos, achando que são separador de milhar.
  Quem digita `12.50` (com ponto, como muita gente faz no celular ou no teclado
  numérico) salva **R$ 1.250,00**.
- **Correção, que também apaga código:** usar o campo de número do próprio
  navegador, como um input simples da AC2, e jogar fora o `converterValor`:

  ```html
  <!-- hoje -->
  <input type="text" inputmode="decimal" [(ngModel)]="valor" ... />

  <!-- sugestão -->
  <input type="number" min="0.01" step="0.01" [(ngModel)]="valor" ... />
  ```

  ```ts
  // hoje: valor = '' + converterValor() com regex
  // sugestão: valor: number | null = null;  e usar this.valor direto
  ```

- **Se não arrumar:** numa demo ao vivo, alguém digita `12.50` e o saldo pula
  pra mais de mil reais na frente da banca.

**2. Front manda `descricao`, back espera `nome`** (`models/movimentacao.ts:L7`)

Você já sabe deste. Só registro aqui porque, pelo método da ponytail, bug vem
antes de tudo: com o back do branch `feat/backend-api`, todo POST falha porque
`nome` é obrigatório no schema. A correção é trocar `descricao` por `nome` no
model e nos lugares que usam (formulário, lista, toast, filtro de busca).

### Vale arrumar (código a mais ou duplicado)

**3. As cores das tags ficam no navegador, mas o back já guarda cor** (`services/tag.service.ts`, 88 linhas)

- **O que é:** o `TagService` guarda nome e cor das tags no `localStorage` e
  inventa cores pela ordem pras categorias que vieram da API.
- **Problema:** o back já tem `/api/categorias` com `nome` e `cor`
  (`backend/models/Categoria.ts`). São duas "verdades" diferentes. Caso
  concreto: você cria a tag "Mercado" em vinho no seu notebook e apresenta no
  computador da sala. Lá a tag não existe, e a cor de "Mercado" sai outra.
- **Correção:** escolher um lado só.
  - Se o enunciado pede categoria no banco: trocar o `localStorage` por um
    `GET`/`POST` em `/api/categorias` (o mesmo jeito do `MovimentacaoService`).
  - Se não pede: apagar o bloco "Nova tag" do formulário e o seletor de cor, e
    deixar a cor só pela ordem. Isso corta perto de **100 linhas** (TS + HTML +
    CSS do formulário e metade do `TagService`).
- **Se não arrumar:** funciona no seu navegador, mas é a parte mais difícil de
  explicar se perguntarem "onde fica salva a cor?".

**4. "Desfazer exclusão" é uma feature inteira a mais** (`services/movimentacao.service.ts:L96-125` + `components/toast/`)

- **O que é:** depois de excluir, aparece um aviso por 6 segundos com o botão
  Desfazer, que cria a movimentação de novo.
- **Lado a lado com a AC2:**

  ```ts
  // AC2: remover é 1 linha
  remover(id: number) {
    this.pedidos = this.pedidos.filter(pedido => pedido.id !== id);
  }
  ```

  ```ts
  // AF: excluir + signal "apagada" + timer + mostrarAviso + fecharAviso
  //     + desfazer + componente Toast (12 TS, 7 HTML, 51 CSS)
  ```

- **Problema concreto:** o `desfazer` copia os campos um por um:

  ```ts
  const copia: NovaMovimentacao = {
    descricao: alvo.descricao,
    valor: alvo.valor,
    tipo: alvo.tipo,
    categoria: alvo.categoria,
  };
  ```

  Quando você adicionar o campo **data** (que está na sua lista pra quarta),
  o desfazer vai recriar a movimentação **sem a data**, a não ser que você
  lembre de mexer aqui também.
- **Correção:**
  - Opção enxuta (estilo AC2): apagar o Toast e o desfazer. Corta uns **100
    linhas**. Em `app.html` sai só o `<app-toast />`.
  - Se quiser manter: trocar a cópia manual por uma linha que copia tudo menos
    o `_id`, assim campo novo entra sozinho:

    ```ts
    const { _id, ...copia } = alvo;
    ```

- **Se não arrumar:** o desfazer perde a data das movimentações.

**5. O formulário tem um mini-formulário dentro** (`components/formulario/`, 104 TS + 121 HTML + 77 CSS)

- **Lado a lado:**

  ```ts
  // AC2 (cadastrar-pedido.ts): o componente inteiro
  nome: string = '';
  cadastrarPedido() {
    this.pedidoService.adicionar(this.nome);
    this.nome = '';
  }
  ```

  ```ts
  // AF (formulario.ts): 11 campos de estado
  tipo, valor, descricao, tag, erroValor, erroDescricao,
  mostrandoNovaTag, nomeNovaTag, corNovaTag, erroNovaTag, cores
  ```

- **Problema:** dos 11 campos, 5 são só do bloco "Nova tag" (achado 3). E o
  `focar()` usa `setTimeout` + `document.getElementById` pra pôr o cursor no
  campo, que é um "jeitinho" fora do Angular.
- **Correção:** se cortar o bloco de tag (achado 3), o formulário cai pra perto
  da metade. O `focar()` pode sair sem perda nenhuma: é só conforto.
- **Se não arrumar:** funciona, mas é o componente que mais "grita" que não foi
  feito à mão.

### Seria bom (pequeno)

**6. Totais em centavos espalhados entre serviço e tela** (`movimentacao.service.ts:L37-48, L127-135` e `resumo.html`)

O serviço soma em centavos e a tela divide por 100 três vezes
(`mov.saldo() / 100`), com um comentário pra lembrar disso. Se `somar` já
devolver reais (`return soma / 100;` no final), os três `/ 100` e o comentário
somem do HTML, e quem chama `saldo()` recebe o que espera.

**7. CSS: tema claro/escuro e uma classe sem uso** (`styles.css`, `app.css`)

- `.acoes-erro` (`app.css:L62-72`) não é usada em nenhum HTML. Pode apagar.
- `styles.css` tem 243 linhas com variáveis de tema `light-dark()`,
  `color-mix()`, `font-feature-settings`. É bonito, mas é o oposto do CSS da
  AC2 (66 linhas no projeto todo). Não é bug: só corte se quiser que o projeto
  pareça seu. Não é prioridade antes de quarta.

**8. Filtros: só se o enunciado não pedir** (`services/filtro.service.ts` + `components/filtros/`, ~200 linhas)

Abas Entrada/Saída, busca, chips de tag com várias seleções e contador. O
código em si é limpo. Mas se o enunciado da AF não pede filtro, é o maior
bloco extra depois das tags. Não consegui ver o enunciado, então não corto
nada aqui: decida você.

---

## Uma observação sobre de onde veio o "over"

Tem um `frontend/CLAUDE.md` (o arquivo de regras pra IA que o Angular CLI gera)
cheio de "boas práticas" de projeto grande: Signal Forms, `inject()`,
acessibilidade AXE, `linkedSignal`... Isso empurra qualquer IA que mexa no
projeto a escrever no estilo "app de empresa", e não no estilo de exercício da
AC2. Junto tem o `.mcp.json` do Angular CLI. Nenhum dos dois afeta o app
rodando. Se você vai continuar usando IA no projeto, vale apagar ou trocar por
uma regra curta tipo "escreva simples, no estilo da AC2".

Alguns comentários do código também têm cara de tutorial ("Por que signal?",
"igual ao CarrinhoService dos exercícios"). Se te ajudam a explicar na banca,
deixa. Se não, dá pra enxugar.

---

## Prioridade antes de quarta (2/12)

Você tem dom e seg 19h-21h, e ainda falta coisa obrigatória (nome/descricao,
data, PUT). Então a ordem que eu sugiro:

1. **Achado 2** (`nome`): sem isso nada salva.
2. **Achado 1** (valor com ponto): rápido, e evita vexame na demo.
3. Suas pendências obrigatórias (data, PUT).
4. **Achado 4**: no mínimo a linha `const { _id, ...copia } = alvo;` quando
   for pôr a data. Se sobrar tempo, apagar o Toast inteiro.
5. **Achado 3**: decidir tag no banco ou sem seletor de cor.
6. O resto (5 a 8) só se sobrar tempo. Não muda nota de funcionalidade.

## Veredito

- **Arrumar primeiro:** 2 e 1.
- **Enxugar:** cortando toast/desfazer, bloco de nova tag e CSS sem uso, dá pra
  tirar uns **-250 a -300 linhas** sem perder nada que a AF obrigatoriamente
  pede (pelo que eu sei dela).
- **Não verifiquei:** o enunciado da AF (então não sei se filtro e cor de tag
  são obrigatórios), e não rodei o app nem os testes.
