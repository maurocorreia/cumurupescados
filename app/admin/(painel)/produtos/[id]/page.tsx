import { createClient } from '@/lib/supabase/server'
import { Produto } from '@/lib/types'
import FormularioProduto from '@/components/FormularioProduto'
import { notFound } from 'next/navigation'

export default async function EditarProduto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('produtos')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) notFound()

  return (
    <div>
      <div className="mb-6">
        <a href="/admin" className="text-sm text-slate-400 hover:text-slate-600">← Voltar</a>
        <h2 className="text-xl font-bold mt-1">Editar produto</h2>
      </div>
      <FormularioProduto produto={data as Produto} />
    </div>
  )
}
