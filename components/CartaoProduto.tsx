'use client'

import Image from 'next/image'
import { Produto, Categoria } from '@/lib/types'

const WHATSAPP = '5573999459447'

const CATEGORIA_CONFIG: Record<Categoria, { emoji: string; from: string; to: string }> = {
  'Peixes':        { emoji: '🐟', from: '#0ea5e9', to: '#0c4a6e' },
  'Camarão':       { emoji: '🦐', from: '#fb923c', to: '#be185d' },
  'Frutos do Mar': { emoji: '🦑', from: '#14b8a6', to: '#065f46' },
  'Mariscos':      { emoji: '🦪', from: '#22c55e', to: '#0f766e' },
  'Congelados':    { emoji: '❄️', from: '#38bdf8', to: '#1d4ed8' },
}

const DEFAULT_CONFIG = { emoji: '🐠', from: '#0e7490', to: '#0c4a6e' }

function formatarPreco(preco: number): string {
  return preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function montarLinkWhatsApp(produto: Produto): string {
  const texto = encodeURIComponent(
    `Olá! Gostaria de pedir: *${produto.nome}* — ${formatarPreco(produto.preco)}`
  )
  return `https://wa.me/${WHATSAPP}?text=${texto}`
}

export default function CartaoProduto({ produto }: { produto: Produto }) {
  const config = produto.categoria
    ? (CATEGORIA_CONFIG[produto.categoria] ?? DEFAULT_CONFIG)
    : DEFAULT_CONFIG

  return (
    <div className="produto-card bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col group">
      {/* Imagem */}
      <div className="relative w-full h-52 overflow-hidden"
           style={{ background: `linear-gradient(135deg, ${config.from}, ${config.to})` }}>
        {produto.imagem_url ? (
          <Image
            src={produto.imagem_url}
            alt={produto.nome}
            fill
            className="object-cover produto-imagem"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl drop-shadow-lg select-none">{config.emoji}</span>
          </div>
        )}

        {/* Badge categoria */}
        {produto.categoria && (
          <span className="absolute top-3 left-3 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/30">
            {produto.categoria}
          </span>
        )}

        {/* Badge esgotado */}
        {produto.quantidade === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-sm tracking-widest uppercase bg-black/60 px-4 py-2 rounded-full">
              Esgotado
            </span>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <h2 className="font-bold text-slate-800 text-base leading-tight">{produto.nome}</h2>
          {produto.descricao && (
            <p className="text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {produto.descricao}
            </p>
          )}
        </div>

        <div className="flex items-end justify-between mt-auto pt-1">
          <div>
            <p className="text-2xl font-extrabold text-cyan-700 leading-none">
              {formatarPreco(produto.preco)}
            </p>
            {produto.quantidade > 0 && (
              <span className={`inline-flex items-center gap-1 mt-2 text-xs font-bold px-2.5 py-1 rounded-full ${
                produto.quantidade <= 3
                  ? 'bg-red-100 text-red-600'
                  : produto.quantidade <= 8
                  ? 'bg-orange-100 text-orange-600'
                  : 'bg-emerald-100 text-emerald-700'
              }`}>
                {produto.quantidade <= 3 ? '🔴' : produto.quantidade <= 8 ? '🟠' : '🟢'}
                {produto.quantidade} {produto.quantidade === 1 ? 'unidade' : 'unidades'}
              </span>
            )}
          </div>

          {produto.quantidade > 0 && (
            <a
              href={montarLinkWhatsApp(produto)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-green-200"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.557 4.122 1.527 5.855L0 24l6.335-1.502A11.942 11.942 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.006-1.369l-.36-.213-3.76.892.952-3.657-.234-.376A9.818 9.818 0 1112 21.818z" />
              </svg>
              Pedir
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
