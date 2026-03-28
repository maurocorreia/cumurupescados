'use client'

import { useState, useTransition } from 'react'
import { Produto, Categoria, NovoProduto } from '@/lib/types'
import { criarProduto, atualizarProduto } from '@/app/admin/(painel)/actions'
import Image from 'next/image'

const CATEGORIAS: Categoria[] = ['Peixes', 'Camarão', 'Frutos do Mar', 'Mariscos', 'Congelados']

export default function FormularioProduto({ produto }: { produto?: Produto }) {
  const [isPending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)
  const [previewImagem, setPreviewImagem] = useState<string | null>(produto?.imagem_url ?? null)
  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null)

  function handleImagemChange(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    if (!arquivo.type.startsWith('image/')) { setErro('Selecione um arquivo de imagem válido.'); return }
    if (arquivo.size > 5 * 1024 * 1024) { setErro('Imagem muito grande. Máximo 5MB.'); return }
    setArquivoImagem(arquivo)
    setPreviewImagem(URL.createObjectURL(arquivo))
    setErro(null)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    const form = e.currentTarget
    const fd = new FormData(form)

    const dados: NovoProduto = {
      nome: fd.get('nome') as string,
      descricao: (fd.get('descricao') as string) || null,
      preco: parseFloat(fd.get('preco') as string),
      categoria: (fd.get('categoria') as Categoria) || null,
      disponivel: fd.get('disponivel') === 'true',
      quantidade: parseInt(fd.get('quantidade') as string) || 0,
      imagem_url: produto?.imagem_url ?? null,
    }

    if (!dados.nome.trim()) { setErro('O nome do produto é obrigatório.'); return }
    if (isNaN(dados.preco) || dados.preco < 0) { setErro('Preço inválido.'); return }

    const imagemFd = arquivoImagem ? (() => { const f = new FormData(); f.append('imagem', arquivoImagem); return f })() : null

    startTransition(async () => {
      try {
        if (produto) {
          await atualizarProduto(produto.id, dados, imagemFd)
        } else {
          await criarProduto(dados, imagemFd)
        }
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'Ocorreu um erro. Tente novamente.')
      }
    })
  }

  const camposFormulario = (
    <div className="flex flex-col gap-5">

      {/* Nome */}
      <div>
        <label htmlFor="nome" className="block text-sm font-medium text-slate-700 mb-1">
          Nome <span className="text-red-500">*</span>
        </label>
        <input
          id="nome"
          name="nome"
          type="text"
          required
          defaultValue={produto?.nome}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ex: Camarão Pistola"
        />
      </div>

      {/* Descrição */}
      <div>
        <label htmlFor="descricao" className="block text-sm font-medium text-slate-700 mb-1">
          Descrição
        </label>
        <textarea
          id="descricao"
          name="descricao"
          rows={3}
          defaultValue={produto?.descricao ?? ''}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="Descrição opcional do produto"
        />
      </div>

      {/* Preço e Quantidade */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="preco" className="block text-sm font-medium text-slate-700 mb-1">
            Preço (R$) <span className="text-red-500">*</span>
          </label>
          <input
            id="preco"
            name="preco"
            type="number"
            required
            min={0}
            step="0.01"
            defaultValue={produto?.preco}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0,00"
          />
        </div>
        <div>
          <label htmlFor="quantidade" className="block text-sm font-medium text-slate-700 mb-1">
            Quantidade
          </label>
          <input
            id="quantidade"
            name="quantidade"
            type="number"
            min={0}
            defaultValue={produto?.quantidade ?? 0}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Categoria */}
      <div>
        <label htmlFor="categoria" className="block text-sm font-medium text-slate-700 mb-1">
          Categoria
        </label>
        <select
          id="categoria"
          name="categoria"
          defaultValue={produto?.categoria ?? ''}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">Sem categoria</option>
          {CATEGORIAS.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Disponibilidade */}
      <div>
        <label htmlFor="disponivel" className="block text-sm font-medium text-slate-700 mb-1">
          Disponibilidade
        </label>
        <select
          id="disponivel"
          name="disponivel"
          defaultValue={produto?.disponivel === false ? 'false' : 'true'}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="true">Disponível</option>
          <option value="false">Indisponível</option>
        </select>
      </div>

      {!produto && <SeçãoImagem previewImagem={previewImagem} onChange={handleImagemChange} />}

      {erro && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {erro}
        </p>
      )}

      {/* Botões */}
      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 disabled:opacity-60 text-white font-medium py-2 rounded-lg transition-opacity hover:opacity-90 text-sm"
          style={{ background: 'linear-gradient(135deg, #0c4a6e, #0e7490)' }}
        >
          {isPending ? 'Salvando...' : produto ? 'Salvar alterações' : 'Criar produto'}
        </button>
        <a
          href="/admin"
          className="flex-1 text-center border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 rounded-lg transition-colors text-sm"
        >
          Cancelar
        </a>
      </div>

    </div>
  )

  if (produto) {
    return (
      <form onSubmit={handleSubmit} className="flex gap-6 items-center">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex-1">
          {camposFormulario}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 w-96 flex flex-col shrink-0">
          <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-100 mb-4">
            {previewImagem ? (
              <Image src={previewImagem} alt="Imagem do produto" fill className="object-cover" sizes="288px" />
            ) : (
              <span className="flex items-center justify-center h-full text-6xl">🐟</span>
            )}
          </div>
          <SeçãoImagem previewImagem={null} onChange={handleImagemChange} />
          {erro && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-3">
              {erro}
            </p>
          )}
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-xl">
      {camposFormulario}
    </form>
  )
}

function SeçãoImagem({ previewImagem, onChange }: { previewImagem: string | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        Imagem do produto
      </label>
      {previewImagem && (
        <div className="relative w-24 h-24 mb-2 rounded-lg overflow-hidden border border-slate-200">
          <Image src={previewImagem} alt="Preview" fill className="object-cover" sizes="96px" />
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        onChange={onChange}
        className="w-full text-sm text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-cyan-50 file:text-cyan-700 hover:file:bg-cyan-100"
      />
      <p className="text-xs text-slate-400 mt-1">PNG, JPG ou WebP — máx. 5MB</p>
    </div>
  )
}
