# Frontend — padrão das aulas do professor

Este projeto é a AF da disciplina. O código segue o que o professor mostrou nas
aulas (Aula 08.04 - Consumir API), não as recomendações genéricas do Angular.
Na dúvida, faça como a aula faz.

## Detecção de mudança

- Usa `zone.js`: `provideZoneChangeDetection({ eventCoalescing: true })` no
  `app.config.ts` e `zone.js` nos polyfills do `angular.json`.
- Estado em variáveis e arrays comuns (`lista: Tipo[] = []`). Não usar
  `signal`, `computed`, `linkedSignal` nem `model()`.
- Todo componente declara `changeDetection: ChangeDetectionStrategy.Eager`.
  No Angular 22 o padrão é `OnPush`, e com ele a tela não atualiza quando o
  HTTP responde.

## Componentes e serviços

- Injeção com `inject()`: `movimentacaoService = inject(MovimentacaoService);`.
- Serviço com `@Injectable({ providedIn: 'root' })` e `HttpClient`.
- Formulários template-driven: `FormsModule` + `[(ngModel)]`.
- Templates com `templateUrl` e `styleUrl` em arquivos separados.
- Controle de fluxo nativo: `@if`, `@for` (com `track`), `@else`.
- O HTML só chama métodos do componente para alterar estado; quem grava os
  dados do serviço é o próprio serviço.

## Nomes

- Em português e descritivos. Nada de nomes de uma letra (`m`, `c`, `e`)
  nem abreviações (`mov`).
