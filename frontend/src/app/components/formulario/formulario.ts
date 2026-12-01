import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MovimentacaoService } from '../../services/movimentacao.service';

@Component({
  selector: 'app-formulario',
  imports: [FormsModule],
  templateUrl: './formulario.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './formulario.css',
})
export class Formulario {
  tipo = 'despesa';
  nome = '';
  valor: number | null = null;
  categoria = '';
  data = '';
  erroValidacao = '';
  nomeNovaCategoria = '';
  corNovaCategoria = '#2f6b45';

  movimentacaoService = inject(MovimentacaoService);

  adicionarMovimentacao(): void {
    if (!this.nome.trim() || !this.valor || this.valor <= 0 || !this.categoria || !this.data) {
      this.erroValidacao = 'Preencha descrição, valor maior que zero, categoria e data.';
      return;
    }
    this.movimentacaoService.adicionar({
      tipo: this.tipo,
      nome: this.nome.trim(),
      valor: this.valor,
      categoria: this.categoria,
      data: this.data,
    });
    this.limparCampos();
  }

  criarCategoria(): void {
    const nome = this.nomeNovaCategoria.trim();
    if (!nome) {
      return;
    }
    this.movimentacaoService.criarCategoria(nome, this.corNovaCategoria);
    this.categoria = nome;
    this.nomeNovaCategoria = '';
  }

  limparCampos(): void {
    this.erroValidacao = '';
    this.nome = '';
    this.valor = null;
    this.data = '';
  }
}
