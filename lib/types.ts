export type Categoria = 'Peixes' | 'Camarão' | 'Frutos do Mar' | 'Mariscos' | 'Congelados'

export interface Produto {
  id: string
  nome: string
  descricao: string | null
  preco: number
  categoria: Categoria | null
  imagem_url: string | null
  disponivel: boolean
  quantidade: number
  criado_em: string
}

export type NovoProduto = Omit<Produto, 'id' | 'criado_em'>
