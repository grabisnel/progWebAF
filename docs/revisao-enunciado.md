# Revisão pelo enunciado da AF (Gestor Financeiro Pessoal)

Revisão do projeto inteiro contra o enunciado oficial: o front (`frontend/`,
igual na `main` e no `feat/backend-api`) e o back (`backend/`, que só existe
no `feat/backend-api`). Mesmo método da revisão anterior (skill
**ponytail-audit**): primeiro o que tira nota, depois o que é exagero. Nenhum
código foi alterado. A revisão de estilo anterior continua em
`docs/consideracoes-estilo-front.md`.

## Resumo em uma frase

A base está boa e cobre quase tudo, mas hoje o **CRUD não fecha**: o front e o
back não conversam (`descricao` x `nome`), não existe **editar (PUT)** e não
existe **data**. Esses três são o que mais pesa nos 30% técnicos e, pior, na
**demo**, que está dentro dos 70% da apresentação.

> Analogia: o carro está montado, bonito e com som (os extras), mas o motor
> ainda não está ligado na roda. Primeiro faz andar, depois enfeita.

Legenda: **Atende** / **Em parte** / **Falta**

---

## 1. Checklist do enunciado

### O que o usuário precisa conseguir fazer

| Item do enunciado | Situação | Por quê |
|---|---|---|
| Registrar entradas e saídas | **Em parte** | O formulário existe, mas manda `descricao` e o back exige `nome`. Todo POST volta erro 400. Ver correção A. |
| Classificar por categoria, **data** e valor | **Em parte** | Categoria e valor existem. **Data não existe** nem no model do back nem no front. Ver correção C. |
| Visualizar a lista | **Em parte** | A lista existe, mas a ordem fica errada quando ligar no back. Ver correção E. |
| Filtrar e colorir conforme a categoria | **Atende (com ressalva)** | Chips de filtro por categoria e cor na lista funcionam. Ressalva: as cores ficam no navegador, não no MongoDB. Ver correção F. |
| Identificar o saldo | **Atende** | Saldo, entradas e saídas no topo, saldo negativo em vermelho. |

### Requisitos do backend

| Item | Situação | Por quê |
|---|---|---|
| Projeto em Node.js | **Atende** | Express 5, rodando TypeScript direto no Node. |
| Conexão com MongoDB (local ou Atlas) | **Atende** | `config/db.ts` conecta no Atlas. |
| Uso de Mongoose | **Atende** | Models `Movimentacao` e `Categoria`. |
| `.env` com string de conexão e porta | **Atende** | `MONGO_URI` e `PORT` lidos de `process.env`, `.env` no `.gitignore` e `.env.example` no repo. |

### Requisitos do frontend

| Item | Situação | Por quê |
|---|---|---|
| Criado com Angular CLI | **Atende** | `angular.json`, scripts `ng`. |
| Uso de componentes e serviços | **Atende** | 5 componentes (formulario, lista, filtros, resumo, toast) e 3 serviços. |
| Um serviço para consumo da API | **Atende** | `MovimentacaoService` é o único que chama o HTTP. |

### Implementação técnica (30%)

| Critério | Situação | Por quê |
|---|---|---|
| CRUD Angular → API → MongoDB | **Falta** | Tem C (POST), R (GET) e D (DELETE) no back, mas não tem **U (PUT)** em lugar nenhum. E o C quebra pelo `nome`. |
| Estrutura organizada | **Atende** | Back em MVC (models, controllers, routes, config). Front com components, services, models. |
| Verbos HTTP e respostas JSON | **Em parte** | GET 200, POST 201, DELETE 204, 404 e 400 com `{ erro }` estão certinhos. Falta o PUT. |
| Código legível | **Atende** | Nomes em português, claros, funções curtas. |

### Bônus

| Item | Situação | Por quê |
|---|---|---|
| Gráfico de pizza por categoria | **Falta** | Não existe. Dá pra fazer sem biblioteca. Ver correção G. |

### Entrega

| Item | Situação | Por quê |
|---|---|---|
| Repositório no GitHub | **Em parte** | A `main` só tem o front; o back está só no `feat/backend-api`. Quem abrir o repo pela página inicial não vê o back. Ver correção D. |

---

## 2. Correções

Numeradas com letra pra não confundir com a revisão anterior. A ordem de
trabalho sugerida está na seção 4.

### A. Front e back com o mesmo nome de campo (obrigatório, rápido)

- **Problema:** o front usa `descricao`, o schema do back exige `nome`
  (`backend/models/Movimentacao.ts`). Caso concreto: na demo você clica em
  Adicionar e aparece "Não foi possível falar com o servidor".
- **Correção:** trocar `descricao` por `nome` no front. Lugares:

  ```text
  models/movimentacao.ts           descricao: string  ->  nome: string
  formulario.ts / formulario.html  campo e objeto "nova"
  lista.html                       {{ m.descricao }}
  toast.html                       {{ item.descricao }}
  filtro.service.ts                busca por m.descricao
  movimentacao.service.ts          objeto "copia" do desfazer
  ```

  O texto na tela pode continuar "Descrição"; só o nome do campo muda.

### B. Valor com ponto (obrigatório pra demo, rápido)

Mesmo achado 1 da revisão anterior: `12.50` vira R$ 1.250,00. Trocar o input
pra `type="number" step="0.01"` resolve.

### C. Campo data (obrigatório: está escrito no enunciado)

- **Problema:** "classificação por categoria, **data** e valor". Não existe
  data.
- **Correção no back** (`models/Movimentacao.ts`) e no controller:

  ```ts
  // model: uma linha nova
  data: { type: Date, required: true },

  // controller criar: incluir data
  const { nome, valor, tipo, categoria, data } = req.body ?? {};
  ```

- **Correção no front:** `data: string` no model, um
  `<input type="date" [(ngModel)]="data">` no formulário (o próprio input já
  manda `"2026-12-02"`), e na lista `{{ m.data | date: 'dd/MM/yyyy' }}`.
- **Cuidado:** o `desfazer` copia campo por campo. Se não mudar, ele recria a
  movimentação sem data e o back recusa (data obrigatória). Trocar a cópia por
  `const { _id, ...copia } = alvo;`.

### D. Juntar o back na main (obrigatório: entrega)

- **Problema:** o enunciado diz que o repositório é obrigatório. Hoje a `main`
  tem só `backend/.gitkeep`.
- **Correção:** depois de tudo pronto no `feat/backend-api`, fazer o merge pra
  `main` (pelo GitHub com um PR, ou `git merge` local). Não esquecer: o `.env`
  não vai junto (está certo assim), só o `.env.example`.

### E. Lista em ordem invertida (bug que aparece ao ligar no back)

- **Problema:** o back já devolve "mais recentes primeiro" (`sort({ _id: -1 })`)
  e o front inverte de novo em `listar()` (`[...].reverse()`). Resultado: ao
  abrir a página, a mais **antiga** fica no topo; mas as que você adiciona na
  hora vão pro topo também. Ordem misturada na frente da banca.
- **Correção:** tirar o `.reverse()` do `listar()` e, no `adicionar`, colocar a
  nova no começo:

  ```ts
  listar() { return this.movimentacoes(); }
  // no adicionar:
  this.movimentacoes.set([criada, ...this.movimentacoes()]);
  ```

  Quando a data existir, o melhor é ordenar por data no back
  (`sort({ data: -1 })`).

### F. Cor da categoria no MongoDB, não no navegador (pesa na explicação)

- **Problema:** o enunciado diz que os dados ficam no MongoDB, e "colorir
  conforme a categoria" é requisito. O back já tem `GET/POST /api/categorias`
  com `cor`, mas o front ignora e guarda cor no `localStorage`. Caso concreto:
  você cria a categoria "Mercado" em casa e no computador da sala ela não
  existe ou aparece com outra cor.
- **Correção:** no `TagService`, trocar o `localStorage` por HTTP, do mesmo
  jeito do `MovimentacaoService`:

  ```ts
  // hoje
  localStorage.setItem(CHAVE_NAVEGADOR, JSON.stringify(...));

  // sugestão
  carregar() { this.http.get<Tag[]>(urlCategorias).subscribe(l => this.tags.set(l)); }
  criar(nome, cor) { this.http.post<Tag>(urlCategorias, { nome, cor }).subscribe(t => this.tags.set([...this.tags(), t])); }
  ```

  Isso **apaga** código: some o `lerDoNavegador`, a `CHAVE_NAVEGADOR` e o
  laço que inventa cor pela ordem.

### G. Editar (PUT): o "U" do CRUD (obrigatório, o maior trabalho)

- **Back:** uma rota e uma função.

  ```ts
  // routes
  router.put('/:id', atualizar);

  // controller
  export const atualizar = async (req: Request, res: Response) => {
    const { nome, valor, tipo, categoria, data } = req.body ?? {};
    const movimentacao = await Movimentacao.findByIdAndUpdate(
      req.params.id,
      { nome, valor, tipo, categoria, data },
      { new: true, runValidators: true },
    );
    if (!movimentacao) {
      res.status(404).json({ erro: 'Movimentação não encontrada' });
      return;
    }
    res.json(movimentacao);
  };
  ```

  O `runValidators: true` é importante: sem ele o Mongoose aceita valor
  negativo no update.

- **Front, o jeito mais curto:** reaproveitar o formulário que já existe.
  1. Um botão de lápis na lista, ao lado da lixeira.
  2. Ao clicar, o formulário recebe a movimentação (guarda o `_id` num
     `editando` no serviço) e preenche os campos.
  3. No "Adicionar": se tem `editando`, chama `http.put(url/_id)` e troca o
     item na lista; senão, faz o POST de hoje. O botão vira "Salvar".

  Assim não precisa de tela nova nem de rota no Angular.

### H. Bônus: gráfico de pizza sem biblioteca

Dá pra fazer com CSS puro (`conic-gradient`), sem instalar Chart.js. Ideia:
somar as **saídas** por categoria, virar porcentagem e montar o fundo de um
círculo.

```ts
// no componente (ex.: um novo "grafico" ou dentro do Resumo)
fatias() {
  // esboço: porCategoria() soma as saídas de cada categoria, em centavos
  const total = this.mov.totalSaidas();           // também em centavos
  let inicio = 0;
  return this.porCategoria().map(({ nome, soma }) => {
    const fim = inicio + (soma / total) * 100;
    const fatia = `${this.tags.corDe(nome)} ${inicio}% ${fim}%`;
    inicio = fim;
    return fatia;
  }).join(', ');
}
```

```html
<div class="pizza" [style.background]="'conic-gradient(' + fatias() + ')'"></div>
```

```css
.pizza { width: 180px; aspect-ratio: 1; border-radius: 50%; }
```

E uma legenda com os chips de cor que já existem. Usa as mesmas cores das
categorias, então "colorir conforme a categoria" aparece duas vezes na demo.

Faça **por último**: é bônus, e só faz sentido com o CRUD funcionando.

---

## 3. O que vai além do enunciado (exagero)

Nada disso tira nota. A regra é: **só apague se estiver atrapalhando ou se
você não souber explicar.** Na apresentação (70%), código que você não sabe
explicar pesa mais contra do que a falta dele.

| Extra | Pedido? | O que eu faria antes de quarta |
|---|---|---|
| Desfazer exclusão + Toast | Não | Deixa, mas com o `{ _id, ...copia }` (correção C). Se der problema, apaga o componente. |
| Busca por texto e abas Entrada/Saída | Não (o pedido é filtro por categoria) | Deixa: já funciona e é pouco código. |
| Seletor de cor da nova categoria | Meio: colorir é pedido, escolher a cor não | Deixa, desde que salve no Mongo (correção F). |
| Tema claro/escuro (`light-dark()` no CSS) | Não | Deixa. Não mexe. |
| `GET /movimentacoes/kpis` no back | Não, e o front não usa | Ou apaga, ou usa no Resumo. Não deixa os dois cálculos de saldo, porque perguntam "qual vale?". |
| Filtros por query string no GET do back | Não, e o front filtra sozinho | Pode ficar. Se perguntarem, "o back também aceita filtro". |
| `frontend/CLAUDE.md` e `.mcp.json` | Não | Não afetam nada. Se o professor abrir, pode gerar pergunta. |

---

## 4. Ordem de trabalho para seg (19h-21h) e ter

1. **A** (nome) e **B** (valor): uns 15 minutos. Já dá pra cadastrar.
2. **E** (ordem da lista): 5 minutos.
3. **C** (data): back + front.
4. **G** (PUT): back + botão de editar.
5. **F** (categorias no Mongo).
6. **D** (merge na main). Não deixar pra quarta de manhã.
7. **H** (pizza), se sobrar tempo.

Na terça com a Duda: ensaiar o roteiro abaixo inteiro, do zero, com o banco
vazio.

---

## 5. Apresentação (70% da nota)

### Roteiro da demonstração (uns 5 minutos)

1. **O problema (30 s):** "As pessoas não sabem pra onde vai o dinheiro. O app
   registra entradas e saídas, separa por categoria e mostra o saldo."
2. **A arquitetura (1 min), com um desenho simples:**

   ```text
   Angular (componentes)
      -> MovimentacaoService (HttpClient)
         -> API Express  /api/movimentacoes  /api/categorias
            -> rotas -> controllers -> models Mongoose
               -> MongoDB Atlas
   ```

3. **O fluxo, sempre com a aba Network do navegador aberta** (assim a banca vê
   os verbos e os status):
   1. Página vazia, saldo R$ 0,00 (`GET` 200).
   2. Cria a categoria "Mercado" com uma cor (`POST /categorias` 201, se
      tiver feito a correção F).
   3. Adiciona uma **entrada** "Salário", R$ 3.000, com data (`POST` 201).
      O saldo sobe.
   4. Adiciona uma **saída** "Mercado da semana", R$ 250, categoria Mercado.
      Aparece com a cor dela. O saldo desce.
   5. Adiciona mais duas saídas de outras categorias.
   6. **Filtra** por categoria nos chips.
   7. **Edita** uma movimentação, muda o valor (`PUT` 200). O saldo muda.
   8. **Exclui** uma (`DELETE` 204).
   9. Abre o **MongoDB Atlas** e mostra os documentos lá. Prova que é o banco.
   10. Mostra o **gráfico de pizza**, se tiver feito.
4. **Código (1 min):** mostrar um caminho só, de ponta a ponta: o botão
   Adicionar -> `adicionar()` no serviço -> rota `POST` -> `criar` no
   controller -> schema do Mongoose. Não tentar mostrar tudo.

### Desafios e aprendizados que você pode citar

- **Contrato entre front e back.** O front foi feito esperando `descricao` e o
  back saiu com `nome`, e nada salvava. Aprendizado: combinar o formato do JSON
  antes (o `backend/README.md` tem esse contrato).
- **Dinheiro e ponto flutuante.** `0.1 + 0.2` não dá `0.3` em JavaScript, por
  isso os totais são somados em centavos.
- **Signals no Angular 22.** A tela só atualizava sozinha depois da resposta do
  HTTP quando o dado estava num `signal`.
- **Segredos no `.env`.** A senha do Atlas não vai pro GitHub; vai o
  `.env.example`.
- **CORS.** Front na porta 4200 e back na 8000 são "sites diferentes" pro
  navegador; por isso o `cors()` no Express.
- **Onde guardar a cor da categoria** (se fizer a correção F): começou no
  navegador e foi pro banco, porque em outro computador sumia.

### Antes de sair de casa na quarta

- **Atlas, Network Access:** liberar o IP da rede da faculdade (ou
  `0.0.0.0/0` só durante a apresentação). Senão o back não conecta na sala.
- **Node:** o back roda TypeScript direto no Node e o README pede Node 26+.
  Confirme a versão no computador onde vai apresentar.
- **`.env` pronto** no notebook (ele não está no GitHub).
- **Plano B:** um vídeo curto ou prints do fluxo funcionando, caso a rede da
  sala falhe.

---

## Veredito

- **Tira nota se não fizer:** A, C, D e G (CRUD completo, data, back na main).
- **Quebra a demo se não fizer:** A, B e E.
- **Melhora a explicação:** F.
- **Bônus:** H.
- **Não verifiquei:** não rodei o front nem o back (não tenho o `.env` do
  Atlas), então tudo aqui vem da leitura do código.
