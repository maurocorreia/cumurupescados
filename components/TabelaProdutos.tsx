'use client'

import { useState, useTransition } from 'react'
import { Produto } from '@/lib/types'
import { alternarDisponibilidade, atualizarQuantidade, excluirProduto } from '@/app/admin/(painel)/actions'
import Image from 'next/image'

function formatarPreco(preco: number): string {
  return preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function LinhasProduto({ produto }: { produto: Produto }) {
  const [isPending, startTransition] = useTransition()
  const [quantidade, setQuantidade] = useState(produto.quantidade)
  const [editandoQtd, setEditandoQtd] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  function handleAlternarDisponibilidade() {
    startTransition(async () => {
      try {
        await alternarDisponibilidade(produto.id, produto.disponivel)
      } catch {
        setErro('Erro ao atualizar disponibilidade.')
      }
    })
  }

  function handleSalvarQuantidade() {
    startTransition(async () => {
      try {
        await atualizarQuantidade(produto.id, quantidade)
        setEditandoQtd(false)
      } catch {
        setErro('Erro ao atualizar quantidade.')
      }
    })
  }

  function handleExcluir() {
    if (!confirm(`Excluir "${produto.nome}"? Esta ação não pode ser desfeita.`)) return
    startTransition(async () => {
      try {
        await excluirProduto(produto.id)
      } catch {
        setErro('Erro ao excluir produto.')
      }
    })
  }

  return (
    <tr className={`border-t border-slate-100 ${isPending ? 'opacity-50' : ''}`}>
      <td className="py-3 px-4">
        <span className="font-mono text-xs text-slate-400">#{produto.id.slice(0, 8)}</span>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
            {produto.imagem_url ? (
              <Image src={produto.imagem_url} alt={produto.nome} fill className="object-cover" sizes="40px" />
            ) : (
              <span className="flex items-center justify-center h-full text-lg">🐟</span>
            )}
          </div>
          <div>
            <p className="font-medium text-sm">{produto.nome}</p>
            {produto.categoria && (
              <p className="text-xs text-slate-400">{produto.categoria}</p>
            )}
          </div>
        </div>
      </td>

      <td className="py-3 px-4 text-sm">{formatarPreco(produto.preco)}</td>

      <td className="py-3 px-4">
        {editandoQtd ? (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              value={quantidade}
              onChange={(e) => setQuantidade(parseInt(e.target.value) || 0)}
              className="w-20 border border-slate-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSalvarQuantidade}
              disabled={isPending}
              className="text-xs text-white px-2 py-1 rounded disabled:opacity-50 hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #0c4a6e, #0e7490)' }}
            >
              Salvar
            </button>
            <button
              onClick={() => { setQuantidade(produto.quantidade); setEditandoQtd(false) }}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditandoQtd(true)}
            className="text-sm text-slate-600 hover:text-blue-700 underline decoration-dashed"
          >
            {produto.quantidade}
          </button>
        )}
      </td>

      <td className="py-3 px-4">
        <button
          onClick={handleAlternarDisponibilidade}
          disabled={isPending}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:opacity-50 ${
            produto.disponivel ? 'bg-green-500' : 'bg-slate-300'
          }`}
          title={produto.disponivel ? 'Clique para marcar como indisponível' : 'Clique para marcar como disponível'}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              produto.disponivel ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </td>

      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <a
            href={`/admin/produtos/${produto.id}`}
            className="text-sm text-cyan-700 hover:underline"
          >
            Editar
          </a>
          <button
            onClick={handleExcluir}
            disabled={isPending}
            className="text-sm text-red-500 hover:underline disabled:opacity-50"
          >
            Excluir
          </button>
        </div>
        {erro && <p className="text-xs text-red-500 mt-1">{erro}</p>}
      </td>
    </tr>
  )
}

export default function TabelaProdutos({ produtos }: { produtos: Produto[] }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
            <th className="py-3 px-4">ID</th>
            <th className="py-3 px-4">Produto</th>
            <th className="py-3 px-4">Preço</th>
            <th className="py-3 px-4">Quantidade</th>
            <th className="py-3 px-4">Disponível</th>
            <th className="py-3 px-4">Ações</th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((produto) => (
            <LinhasProduto key={produto.id} produto={produto} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
