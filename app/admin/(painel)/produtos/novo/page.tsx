import FormularioProduto from '@/components/FormularioProduto'

export default function NovoProduto() {
  return (
    <div>
      <div className="mb-6">
        <a href="/admin" className="text-sm text-slate-400 hover:text-slate-600">← Voltar</a>
        <h2 className="text-xl font-bold mt-1">Novo produto</h2>
      </div>
      <FormularioProduto />
    </div>
  )
}
