import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Movimentacao {
  _id: string;
  nome: string;
  valor: number;
  tipo: string;
  categoria: string;
  data: string;
}

export interface Categoria {
  _id: string;
  nome: string;
  cor: string;
}

@Injectable({ providedIn: 'root' })
export class MovimentacaoService {
  private http = inject(HttpClient);
  private urlApi = 'http://localhost:8000/api';

  private listaMovimentacoes: Movimentacao[] = [];
  private listaCategorias: Categoria[] = [];
  private erroAtual = '';

  movimentacoes(): Movimentacao[] {
    return this.listaMovimentacoes;
  }

  categorias(): Categoria[] {
    return this.listaCategorias;
  }

  erro(): string {
    return this.erroAtual;
  }

  carregar(): void {
    this.http.get<Movimentacao[]>(`${this.urlApi}/movimentacoes`).subscribe({
      next: (movimentacoes) => (this.listaMovimentacoes = movimentacoes),
      error: () => (this.erroAtual = 'Não foi possível carregar as movimentações.'),
    });
    this.http.get<Categoria[]>(`${this.urlApi}/categorias`).subscribe({
      next: (categorias) => (this.listaCategorias = categorias),
      error: () => (this.erroAtual = 'Não foi possível carregar as categorias.'),
    });
  }

  limparErro(): void {
    this.erroAtual = '';
  }

  adicionar(dados: object): void {
    this.http.post(`${this.urlApi}/movimentacoes`, dados).subscribe({
      next: () => this.carregar(),
      error: () => (this.erroAtual = 'Não foi possível salvar.'),
    });
  }

  atualizar(id: string, dados: object): void {
    this.http.put(`${this.urlApi}/movimentacoes/${id}`, dados).subscribe({
      next: () => this.carregar(),
      error: () => (this.erroAtual = 'Não foi possível salvar.'),
    });
  }

  remover(id: string): void {
    this.http.delete(`${this.urlApi}/movimentacoes/${id}`).subscribe({
      next: () => this.carregar(),
      error: () => (this.erroAtual = 'Não foi possível excluir.'),
    });
  }

  criarCategoria(nome: string, cor: string): void {
    this.http.post(`${this.urlApi}/categorias`, { nome, cor }).subscribe({
      next: () => this.carregar(),
      error: (falha) =>
        (this.erroAtual = falha.status === 409 ? 'Já existe uma categoria com esse nome.' : 'Não foi possível criar a categoria.'),
    });
  }

  corDaCategoria(nomeCategoria: string): string {
    const encontrada = this.listaCategorias.find((categoria) => categoria.nome === nomeCategoria);
    return encontrada ? encontrada.cor : '#4a4f57';
  }

  totalEntradas(): number {
    return this.somarPorTipo('receita');
  }

  totalSaidas(): number {
    return this.somarPorTipo('despesa');
  }

  saldo(): number {
    return Math.round((this.totalEntradas() - this.totalSaidas()) * 100) / 100;
  }

  private somarPorTipo(tipo: string): number {
    let soma = 0;
    for (const movimentacao of this.listaMovimentacoes) {
      if (movimentacao.tipo === tipo) soma += movimentacao.valor;
    }
    return Math.round(soma * 100) / 100;
  }
}
