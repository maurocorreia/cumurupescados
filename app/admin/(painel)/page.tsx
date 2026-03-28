import { createClient } from '@/lib/supabase/server'
import { Produto } from '@/lib/types'
import TabelaProdutos from '@/components/TabelaProdutos'

export default async function PainelAdmin() {
  const supabase = await createClient()
  const { data: produtos, error } = await supabase
    .from('produtos')
    .select('*')
    .order('nome')

  if (error) console.error('Erro ao buscar produtos:', error)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Produtos</h2>
        <a
          href="/admin/produtos/novo"
          className="text-white text-sm font-medium px-4 py-2 rounded-lg transition-opacity hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #0c4a6e, #0e7490)' }}
        >
          + Novo produto
        </a>
      </div>

      {!produtos || produtos.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-4xl mb-3">📦</p>
          <p>Nenhum produto cadastrado ainda.</p>
          <a href="/admin/produtos/novo" className="text-cyan-600 underline text-sm mt-2 inline-block">
            Cadastrar primeiro produto
          </a>
        </div>
      ) : (
        <TabelaProdutos produtos={produtos as Produto[]} />
      )}
    </div>
  )
}
