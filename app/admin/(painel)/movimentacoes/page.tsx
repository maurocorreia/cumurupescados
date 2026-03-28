import { createClient } from '@/lib/supabase/server'

const TIPO_CONFIG = {
  criacao:        { label: 'Criação',       cor: 'bg-emerald-100 text-emerald-700' },
  edicao:         { label: 'Edição',         cor: 'bg-blue-100 text-blue-700' },
  exclusao:       { label: 'Exclusão',       cor: 'bg-red-100 text-red-600' },
  disponibilidade:{ label: 'Disponibilidade',cor: 'bg-orange-100 text-orange-600' },
  quantidade:     { label: 'Quantidade',     cor: 'bg-purple-100 text-purple-700' },
} as const

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  })
}

function formatarHora(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function chaveData(iso: string) {
  return iso.slice(0, 10) // YYYY-MM-DD
}

export default async function PaginaMovimentacoes() {
  const supabase = await createClient()
  const { data: movimentacoes, error } = await supabase
    .from('movimentacoes')
    .select('*')
    .order('criado_em', { ascending: false })
    .limit(500)

  if (error) console.error('Erro ao buscar movimentações:', error)

  // Agrupa por data
  const grupos: Record<string, typeof movimentacoes> = {}
  for (const m of movimentacoes ?? []) {
    const chave = chaveData(m.criado_em)
    if (!grupos[chave]) grupos[chave] = []
    grupos[chave]!.push(m)
  }

  const datas = Object.keys(grupos).sort((a, b) => b.localeCompare(a))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Movimentações de Estoque</h2>
        <span className="text-sm text-slate-400">{movimentacoes?.length ?? 0} registros</span>
      </div>

      {datas.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-4xl mb-3">📋</p>
          <p>Nenhuma movimentação registrada ainda.</p>
          <p className="text-sm mt-1">As alterações nos produtos aparecerão aqui.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {datas.map((chave) => (
            <div key={chave}>
              {/* Cabeçalho da data */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-sm font-semibold text-slate-600 capitalize">
                  {formatarData(grupos[chave]![0]!.criado_em)}
                </span>
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400">{grupos[chave]!.length} evento{grupos[chave]!.length !== 1 ? 's' : ''}</span>
              </div>

              {/* Registros do dia */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
                {grupos[chave]!.map((m) => {
                  const config = TIPO_CONFIG[m.tipo as keyof typeof TIPO_CONFIG]
                  return (
                    <div key={m.id} className="flex items-center gap-4 px-5 py-4">
                      <span className="text-xs text-slate-400 w-12 shrink-0 pt-0.5">
                        {formatarHora(m.criado_em)}
                      </span>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${config?.cor ?? 'bg-slate-100 text-slate-600'}`}>
                        {config?.label ?? m.tipo}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {m.produto_id && (
                            <span className="font-mono font-normal text-slate-400 mr-1.5">#{m.produto_id.slice(0, 8)}</span>
                          )}
                          {m.produto_nome}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{m.descricao}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
