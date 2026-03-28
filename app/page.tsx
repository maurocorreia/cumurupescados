import { createClient } from '@/lib/supabase/server'
import { Suspense } from 'react'
import CartaoProduto from '@/components/CartaoProduto'
import SeletorOrdenacao from '@/components/SeletorOrdenacao'
import { Produto, Categoria } from '@/lib/types'

const CATEGORIAS: { label: Categoria; emoji: string }[] = [
  { label: 'Peixes',        emoji: '🐟' },
  { label: 'Camarão',       emoji: '🦐' },
  { label: 'Frutos do Mar', emoji: '🦑' },
  { label: 'Mariscos',      emoji: '🦪' },
  { label: 'Congelados',    emoji: '❄️' },
]

type Ordenacao = 'nome' | 'preco_asc' | 'preco_desc' | 'quantidade_asc'

function buildHref(categoria?: string, ordenar?: string) {
  const params = new URLSearchParams()
  if (categoria) params.set('categoria', categoria)
  if (ordenar && ordenar !== 'nome') params.set('ordenar', ordenar)
  const qs = params.toString()
  return qs ? `/?${qs}` : '/'
}

export const revalidate = 60

export default async function PaginaInicial({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; ordenar?: string }>
}) {
  const { categoria, ordenar = 'nome' } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('produtos')
    .select('*')
    .eq('disponivel', true)

  if (categoria && CATEGORIAS.some(c => c.label === categoria)) {
    query = query.eq('categoria', categoria)
  }

  // Ordenação
  if (ordenar === 'preco_asc')      query = query.order('preco', { ascending: true })
  else if (ordenar === 'preco_desc') query = query.order('preco', { ascending: false })
  else if (ordenar === 'quantidade_asc') query = query.order('quantidade', { ascending: true })
  else                               query = query.order('nome', { ascending: true })

  const { data: produtos, error } = await query
  if (error) console.error('Erro ao buscar produtos:', error)

  const categoriaAtiva = CATEGORIAS.find(c => c.label === categoria)

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── Cabeçalho ── */}
      <header className="relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #0c4a6e 0%, #0e7490 60%, #0891b2 100%)' }}>
        <div className="absolute inset-0 opacity-10 pointer-events-none select-none"
             style={{
               backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255,255,255,0.15) 0%, transparent 50%),
                                 radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 40%)`,
             }} />

        <div className="relative max-w-5xl mx-auto px-4 pt-7 pb-4 flex flex-col items-center text-center gap-3">
          <div className="flex items-center gap-3">
            <span className="text-5xl drop-shadow-lg">🐟</span>
            <div>
              <h1 className="text-5xl text-white leading-none tracking-normal uppercase" style={{ fontFamily: 'var(--font-bebas)' }}>CUMURU PESCADOS</h1>
              <p className="text-cyan-200 text-sm font-medium tracking-wider uppercase mt-1">
                Produtos frescos do mar
              </p>
            </div>
          </div>
          <p className="text-cyan-100 text-base max-w-md mt-1">
            Entregas em Itamaraju, Teixeira de Freitas e Cumuruxatiba.
          </p>
        </div>

        <div className="wave-divider -mb-1">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" style={{ fill: 'var(--sand)' }}>
            <path d="M0,32 C360,0 1080,48 1440,16 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </header>

      {/* ── Conteúdo principal ── */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 pb-12 pt-4">

        {/* Filtros de categoria + ordenação */}
        <div className="relative flex flex-wrap justify-start gap-2 mb-3 sm:pr-40">
          <a href={buildHref(undefined, ordenar)}
             className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
               !categoria
                 ? 'text-white border-transparent shadow-md shadow-cyan-200/50 categoria-pill-active'
                 : 'bg-white text-slate-600 border-slate-200 hover:border-cyan-400 hover:text-cyan-700'
             }`}>
            🌊 Todos
          </a>
          {CATEGORIAS.map(({ label, emoji }) => (
            <a key={label}
               href={buildHref(label, ordenar)}
               className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                 categoria === label
                   ? 'text-white border-transparent shadow-md shadow-cyan-200/50 categoria-pill-active'
                   : 'bg-white text-slate-600 border-slate-200 hover:border-cyan-400 hover:text-cyan-700'
               }`}>
              {emoji} {label}
            </a>
          ))}
          <div className="ml-auto sm:absolute sm:right-0 sm:top-0">
            <Suspense>
              <SeletorOrdenacao ordenar={ordenar as Ordenacao} />
            </Suspense>
          </div>
        </div>

        {/* Título da seção */}
        {categoriaAtiva && (
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
              {categoriaAtiva.emoji} {categoriaAtiva.label}
            </h2>
            <div className="h-1 w-12 rounded-full mt-2" style={{ background: 'var(--ocean-mid)' }} />
          </div>
        )}

        {/* Grade de produtos */}
        {!produtos || produtos.length === 0 ? (
          <div className="text-center py-24 text-slate-400">
            <p className="text-6xl mb-4">🐠</p>
            <p className="text-lg font-medium text-slate-500">
              Nenhum produto disponível no momento.
            </p>
            {categoria && (
              <a href="/" className="text-cyan-600 underline text-sm mt-2 inline-block">
                Ver todos os produtos
              </a>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-400 mb-5 text-right">
              {produtos.length} {produtos.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(produtos as Produto[]).map((produto) => (
                <CartaoProduto key={produto.id} produto={produto} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* ── Rodapé ── */}
      <footer style={{ background: 'linear-gradient(135deg, #0c4a6e, #0e7490)' }}
              className="text-cyan-200 text-sm py-8 mt-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-bold text-white">🐟 Cumuru Pescados</span>
          <span className="text-xs text-cyan-300">Produtos frescos do mar — Pedidos via WhatsApp</span>
          <a href="https://wa.me/5573999459447"
             target="_blank"
             rel="noopener noreferrer"
             className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.557 4.122 1.527 5.855L0 24l6.335-1.502A11.942 11.942 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.006-1.369l-.36-.213-3.76.892.952-3.657-.234-.376A9.818 9.818 0 1112 21.818z" />
            </svg>
            Falar conosco
          </a>
        </div>
      </footer>

    </div>
  )
}
