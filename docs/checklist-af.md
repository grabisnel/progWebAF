# Checklist da AF (segunda 30/11, 19h-21h)

Junta o que está em `docs/revisao-enunciado.md` (letras A a H) e em
`docs/consideracoes-estilo-front.md` (números 1 a 8) numa lista só, pra
marcar. Nenhum código foi alterado.

**Tamanho:** rápido = até 10 min, médio = 15 a 30 min, grande = 30 a 45 min.

## Resumo

- **Front:** 7 itens obrigatórios (1 já feito, faltam 6), 1 importante, 6 de
  limpeza, 1 bônus.
- **Obrigatório (front + back):** cerca de **2h**, no limite (back ~20 min,
  front ~1h30). Cabe na segunda **só sem a limpeza e sem o F8**. O que mais
  come tempo é o F6 (editar). Se apertar, o teste completo (F7) vira o
  começo do ensaio de terça.
- **Ordem:** faça o **back primeiro** (uns 20 min). O editar e a data do front
  dependem dele.

---

## 1. Back (pouca coisa, fazer primeiro)

Branch `feat/backend-api`, pasta `backend/`.

- [ ] **B1. Campo data no model** · rápido
  `models/Movimentacao.ts`: `data: { type: Date, required: true },`
  `controllers/movimentacaoController.ts` (`criar`): incluir `data` no
  `req.body` e no `create`. (revisão C)
- [ ] **B2. Rota PUT** · médio
  `routes/movimentacaoRoutes.ts`: `router.put('/:id', atualizar);`
  `controllers/movimentacaoController.ts`: função `atualizar` com
  `findByIdAndUpdate(..., { new: true, runValidators: true })` e 404 se não
  achar. O código pronto está na revisão G.
- [ ] **B3. Ordenar por data** · rápido
  `listar`: `sort({ _id: -1 })` vira `sort({ data: -1 })`.
- [ ] **B4. Teste rápido do PUT** · rápido
  Um PUT pelo Postman/Insomnia, ver o 200. O resto você testa pelo próprio
  app no F7.

Se não der tempo: o `/kpis` (o front não usa) pode ficar. Só não cite na banca.

---

## 2. Front: adequar ao enunciado (obrigatório)

Pasta `frontend/src/app/`.

- [x] **F1. `descricao` vira `nome`** · rápido · (revisão A)
  Já feito por você no `feat/backend-api` (commit 49e19d7). Só falta chegar
  na `main` com o merge (item D).
- [ ] **F2. Campo valor com `type="number"`** · rápido · (revisão B, estilo 1)
  `components/formulario/formulario.html`: `type="number" min="0.01" step="0.01"`.
  `formulario.ts`: `valor` vira número e o `converterValor` sai.
  Teste: digitar `12.50` tem que salvar R$ 12,50.
- [ ] **F3. Tirar o `.reverse()` da lista** · rápido · (revisão E)
  `services/movimentacao.service.ts`: `listar()` devolve a lista direto e o
  `adicionar` põe a nova no começo: `[criada, ...this.movimentacoes()]`.
- [ ] **F4. Desfazer copia tudo menos o `_id`** · rápido · (revisão C, estilo 4)
  `services/movimentacao.service.ts`: trocar o objeto `copia` por
  `const { _id, ...copia } = alvo;`. Sem isso o desfazer quebra com a data.
- [ ] **F5. Campo data no formulário e na lista** · médio · (revisão C)
  `models/movimentacao.ts`: `data: string`.
  `formulario.html`: `<input type="date">` com `[(ngModel)]="data"`.
  `formulario.ts`: `data` no objeto `nova` e validação "informe a data".
  `lista.html`: `{{ m.data | date: 'dd/MM/yyyy' }}` (importar `DatePipe` em
  `lista.ts`).
- [ ] **F6. Editar (PUT)** · grande · (revisão G)
  1. `movimentacao.service.ts`: signal `editando` e método `atualizar` com
     `http.put` que troca o item na lista.
  2. `lista.html`: botão de lápis ao lado da lixeira, que chama
     `mov.editando.set(m)`.
  3. `formulario.ts`: quando `editando` mudar, preencher os campos; no botão,
     se está editando chama `atualizar`, senão `adicionar`. Botão vira
     "Salvar" e aparece um "Cancelar".
- [ ] **F7. Teste do fluxo inteiro** · médio
  Banco vazio: criar entrada, criar saída, filtrar, editar, excluir, ver o
  saldo mudar e conferir os documentos no Atlas. Rode também `ng test`: o
  `app.spec.ts` testa o formulário e pode precisar de ajuste depois do F5
  (data obrigatória).

---

## 3. Front: importante, mas não obrigatório

- [ ] **F8. Cores das categorias no Mongo** · médio · (revisão F, estilo 3)
  `services/tag.service.ts`: trocar o `localStorage` por `GET`/`POST`
  `/api/categorias`. Apaga `lerDoNavegador` e `CHAVE_NAVEGADOR`.
  Sem isso, no computador da sala as categorias criadas em casa não aparecem.
  **Plano B se não der tempo:** apresentar no seu notebook, que já tem as
  cores salvas.

---

## Corte: se não der tempo, deixa tudo daqui pra baixo

---

## 4. Front: limpeza (enxugar)

Nada disso tira nota. Faça só se sobrar tempo, ou na terça antes da revisão
com a Duda.

- [ ] **L1. Apagar `.acoes-erro`** · rápido · (estilo 7)
  `app.css`, linhas 62 a 72. Classe sem uso.
- [ ] **L2. Apagar o `focar()`** · rápido · (estilo 5)
  `components/formulario/formulario.ts`: a função e as 3 chamadas. É só
  conforto.
- [ ] **L3. Totais em reais, não em centavos** · rápido · (estilo 6)
  `movimentacao.service.ts` (`somar` devolve `soma / 100`) e tirar os 3
  `/ 100` de `components/resumo/resumo.html`.
- [ ] **L4. Apagar `frontend/CLAUDE.md` e `frontend/.mcp.json`** · rápido
  Não afetam o app. Evitam pergunta da banca.
- [ ] **L5. Enxugar comentários de tutorial** · rápido
  Ex.: "Por que signal?", "igual aos exercícios". Mantenha os que te ajudam a
  explicar.
- [ ] **L6. Apagar o Toast e o desfazer** · médio · (estilo 4)
  Só se o desfazer der problema ou você não quiser explicar. Apaga
  `components/toast/`, o `<app-toast />` em `app.html`, e em
  `movimentacao.service.ts` o `apagada`, `timerAviso`, `desfazer`,
  `fecharAviso` e `mostrarAviso`. São uns 100 linhas.

Não mexer agora: tema claro/escuro, busca por texto e abas Entrada/Saída. Já
funcionam e não atrapalham.

## 5. Bônus

- [ ] **H. Gráfico de pizza por categoria** · grande · (revisão H)
  CSS `conic-gradient`, sem biblioteca. Esboço na revisão H. Só depois de
  tudo do item 2 funcionando.

---

## 6. Entrega (não esquecer)

- [ ] **D. Merge do `feat/backend-api` na `main`** · rápido · (revisão D)
  Na segunda, depois de testar. Não deixar pra quarta de manhã.
- [ ] **Atlas, Network Access:** liberar o IP da faculdade (ou `0.0.0.0/0`
  só durante a apresentação).
- [ ] **Node 26+** no computador da apresentação (o back roda TypeScript
  direto no Node).
- [ ] **`.env` no notebook** (ele não está no GitHub).
- [ ] **Plano B:** prints ou vídeo curto do fluxo funcionando.

---

## 7. Revisão com a Duda (terça 1/12, 19h-21h)

Sugestão de divisão. Troquem como fizer mais sentido pra vocês.

### Ensaio (uns 6 minutos, cronometrar)

| Parte | Quem | O que mostrar |
|---|---|---|
| Problema (30 s) | Duda | "As pessoas não sabem pra onde vai o dinheiro. O app registra entradas e saídas por categoria e mostra o saldo." |
| Arquitetura (1 min) | Gabriel | O desenho: Angular → `MovimentacaoService` → API Express → rotas → controllers → Mongoose → Atlas. |
| Demo do fluxo (3 min) | Duda usa o app, Gabriel narra a aba Network | Criar entrada, criar saída com categoria e data, filtrar, editar (PUT), excluir (DELETE), saldo mudando, documentos no Atlas, pizza se tiver. |
| Código (1 min) | Gabriel | Um caminho só: botão Adicionar → `adicionar()` no serviço → rota POST → `criar` no controller → schema. |
| Desafios e aprendizados (1 min) | os dois | Ver abaixo. |

### Desafios e aprendizados (cada um pega 2 ou 3)

- Contrato entre front e back (`descricao` x `nome`).
- Dinheiro e ponto flutuante (`0.1 + 0.2`), por isso os centavos.
- Signals: a tela só atualizava depois do HTTP com o dado num `signal`.
- Senha do Atlas no `.env`, fora do GitHub.
- CORS: porta 4200 e 8000 são "sites diferentes" pro navegador.
- Cor da categoria saindo do navegador e indo pro banco (se fizer o F8).

### Checklist da terça

- [ ] Rodar o ensaio inteiro com o banco **vazio**, do zero.
- [ ] A Duda consegue explicar o que acontece quando clica em Adicionar?
- [ ] Os dois sabem responder "onde fica salvo?" e "qual verbo HTTP é esse?".
- [ ] Ensaio cabe no tempo da apresentação.
- [ ] Prints/vídeo do plano B gravados.
