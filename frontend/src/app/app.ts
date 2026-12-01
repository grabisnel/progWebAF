import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Formulario } from './components/formulario/formulario';
import { Lista } from './components/lista/lista';
import { Resumo } from './components/resumo/resumo';
import { MovimentacaoService } from './services/movimentacao.service';

@Component({
  selector: 'app-root',
  imports: [Resumo, Formulario, Lista],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.css',
})
export class App {
  movimentacaoService = inject(MovimentacaoService);

  ngOnInit(): void {
    this.movimentacaoService.carregar();
  }

  fecharErro(): void {
    this.movimentacaoService.limparErro();
  }
}
