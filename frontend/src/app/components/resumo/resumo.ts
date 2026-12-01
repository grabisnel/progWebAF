import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MovimentacaoService } from '../../services/movimentacao.service';

@Component({
  selector: 'app-resumo',
  templateUrl: './resumo.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './resumo.css',
})
export class Resumo {
  movimentacaoService = inject(MovimentacaoService);
}
