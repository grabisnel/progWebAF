import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Movimentacao, MovimentacaoService } from '../../services/movimentacao.service';

@Component({
  selector: 'app-lista',
  imports: [FormsModule],
  templateUrl: './lista.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './lista.css',
})
export class Lista {
  filtroTipo = 'todas';
  categoriasMarcadas: string[] = [];

  idEmEdicao = '';
  nomeEdicao = '';
  valorEdicao: number | null = null;
  tipoEdicao = 'despesa';
  categoriaEdicao = '';
  dataEdicao = '';
  erroEdicao = '';

  movimentacaoService = inject(MovimentacaoService);

  movimentacoesFiltradas(): Movimentacao[] {
    const filtradas: Movimentacao[] = [];
    for (const movimentacao of this.movimentacaoService.movimentacoes()) {
      const passaNoTipo = this.filtroTipo === 'todas' || movimentacao.tipo === this.filtroTipo;
      const passaNaCategoria = this.categoriasMarcadas.length === 0 || this.estaMarcada(movimentacao.categoria);
      if (passaNoTipo && passaNaCategoria) {
        filtradas.push(movimentacao);
      }
    }
    return filtradas;
  }

  estaMarcada(nomeCategoria: string): boolean {
    return this.categoriasMarcadas.includes(nomeCategoria);
  }

  alternarCategoria(nomeCategoria: string): void {
    if (this.estaMarcada(nomeCategoria)) {
      this.categoriasMarcadas = this.categoriasMarcadas.filter((marcada) => marcada !== nomeCategoria);
    } else {
      this.categoriasMarcadas = [...this.categoriasMarcadas, nomeCategoria];
    }
  }

  temFiltroAtivo(): boolean {
    return this.filtroTipo !== 'todas' || this.categoriasMarcadas.length > 0;
  }

  limparFiltros(): void {
    this.filtroTipo = 'todas';
    this.categoriasMarcadas = [];
  }

  iniciarEdicao(movimentacao: Movimentacao): void {
    this.nomeEdicao = movimentacao.nome;
    this.valorEdicao = movimentacao.valor;
    this.tipoEdicao = movimentacao.tipo;
    this.categoriaEdicao = movimentacao.categoria;
    this.dataEdicao = movimentacao.data ? movimentacao.data.slice(0, 10) : '';
    this.erroEdicao = '';
    this.idEmEdicao = movimentacao._id;
  }

  salvarEdicao(): void {
    if (!this.nomeEdicao.trim() || !this.valorEdicao || this.valorEdicao <= 0 || !this.categoriaEdicao || !this.dataEdicao) {
      this.erroEdicao = 'Preencha descrição, valor maior que zero, categoria e data.';
      return;
    }
    this.movimentacaoService.atualizar(this.idEmEdicao, {
      tipo: this.tipoEdicao,
      nome: this.nomeEdicao.trim(),
      valor: this.valorEdicao,
      categoria: this.categoriaEdicao,
      data: this.dataEdicao,
    });
    this.cancelarEdicao();
  }

  excluir(id: string): void {
    this.movimentacaoService.remover(id);
  }

  cancelarEdicao(): void {
    this.idEmEdicao = '';
    this.erroEdicao = '';
  }

  formatarDataBr(dataIso: string): string {
    return dataIso ? dataIso.slice(0, 10).split('-').reverse().join('/') : '';
  }
}
