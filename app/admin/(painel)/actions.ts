'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { NovoProduto } from '@/lib/types'

async function verificarAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autorizado')
  return supabase
}

async function registrar(
  supabase: Awaited<ReturnType<typeof verificarAdmin>>,
  tipo: 'criacao' | 'edicao' | 'exclusao' | 'disponibilidade' | 'quantidade',
  produto_nome: string,
  descricao: string,
  produto_id?: string
) {
  await supabase.from('movimentacoes').insert({ tipo, produto_nome, descricao, produto_id: produto_id ?? null })
}

function fmt(v: unknown): string {
  if (typeof v === 'boolean') return v ? 'Disponível' : 'Indisponível'
  if (typeof v === 'number') return String(v)
  return String(v ?? '—')
}

export async function alternarDisponibilidade(id: string, disponivel: boolean) {
  const supabase = await verificarAdmin()
  const { data: produto } = await supabase.from('produtos').select('nome').eq('id', id).single()
  const { error } = await supabase.from('produtos').update({ disponivel: !disponivel }).eq('id', id)
  if (error) throw new Error('Erro ao atualizar disponibilidade')

  await registrar(supabase, 'disponibilidade', produto?.nome ?? id,
    `Disponibilidade: ${fmt(disponivel)} → ${fmt(!disponivel)}`, id)

  revalidatePath('/admin')
  revalidatePath('/')
}

export async function atualizarQuantidade(id: string, quantidade: number) {
  if (quantidade < 0) throw new Error('Quantidade inválida')
  const supabase = await verificarAdmin()
  const { data: produto } = await supabase.from('produtos').select('nome, quantidade').eq('id', id).single()
  const { error } = await supabase.from('produtos').update({ quantidade }).eq('id', id)
  if (error) throw new Error('Erro ao atualizar quantidade')

  await registrar(supabase, 'quantidade', produto?.nome ?? id,
    `Quantidade: ${produto?.quantidade ?? '?'} → ${quantidade}`, id)

  revalidatePath('/admin')
  revalidatePath('/')
}

export async function criarProduto(dados: NovoProduto, imagemFormData: FormData | null) {
  const supabase = await verificarAdmin()

  let imagem_url: string | null = null

  if (imagemFormData) {
    const arquivo = imagemFormData.get('imagem') as File | null
    if (arquivo && arquivo.size > 0) {
      if (!arquivo.type.startsWith('image/')) throw new Error('Arquivo inválido')
      if (arquivo.size > 5 * 1024 * 1024) throw new Error('Imagem muito grande (máx 5MB)')
      const ext = arquivo.name.split('.').pop()
      const caminho = `${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('produtos').upload(caminho, arquivo)
      if (uploadError) throw new Error('Erro ao enviar imagem')
      const { data: urlData } = supabase.storage.from('produtos').getPublicUrl(caminho)
      imagem_url = urlData.publicUrl
    }
  }

  const { data: novo, error } = await supabase.from('produtos').insert({ ...dados, imagem_url }).select().single()
  if (error) throw new Error('Erro ao criar produto')

  await registrar(supabase, 'criacao', dados.nome,
    `Categoria: ${dados.categoria ?? '—'} | Preço: R$${dados.preco.toFixed(2)} | Quantidade: ${dados.quantidade} | ${fmt(dados.disponivel)}`,
    novo?.id)

  revalidatePath('/admin')
  revalidatePath('/')
  redirect('/admin')
}

export async function atualizarProduto(id: string, dados: NovoProduto, imagemFormData: FormData | null) {
  const supabase = await verificarAdmin()

  // Busca estado anterior
  const { data: anterior } = await supabase
    .from('produtos')
    .select('nome, preco, categoria, quantidade, disponivel, descricao')
    .eq('id', id)
    .single()

  let imagem_url = dados.imagem_url

  if (imagemFormData) {
    const arquivo = imagemFormData.get('imagem') as File | null
    if (arquivo && arquivo.size > 0) {
      if (!arquivo.type.startsWith('image/')) throw new Error('Arquivo inválido')
      if (arquivo.size > 5 * 1024 * 1024) throw new Error('Imagem muito grande (máx 5MB)')
      const ext = arquivo.name.split('.').pop()
      const caminho = `${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('produtos').upload(caminho, arquivo)
      if (uploadError) throw new Error('Erro ao enviar imagem')
      const { data: urlData } = supabase.storage.from('produtos').getPublicUrl(caminho)
      imagem_url = urlData.publicUrl
    }
  }

  const { error } = await supabase.from('produtos').update({ ...dados, imagem_url }).eq('id', id)
  if (error) throw new Error('Erro ao atualizar produto')

  // Monta lista de campos alterados com antes → depois
  const campos: { label: string; antes: string; depois: string }[] = []
  if (anterior) {
    if (anterior.nome !== dados.nome)
      campos.push({ label: 'Nome', antes: anterior.nome, depois: dados.nome })
    if (String(anterior.preco) !== String(dados.preco))
      campos.push({ label: 'Preço', antes: `R$${Number(anterior.preco).toFixed(2)}`, depois: `R$${dados.preco.toFixed(2)}` })
    if (anterior.categoria !== dados.categoria)
      campos.push({ label: 'Categoria', antes: anterior.categoria ?? '—', depois: dados.categoria ?? '—' })
    if (anterior.quantidade !== dados.quantidade)
      campos.push({ label: 'Quantidade', antes: String(anterior.quantidade), depois: String(dados.quantidade) })
    if (anterior.disponivel !== dados.disponivel)
      campos.push({ label: 'Disponibilidade', antes: fmt(anterior.disponivel), depois: fmt(dados.disponivel) })
    if ((anterior.descricao ?? '') !== (dados.descricao ?? ''))
      campos.push({ label: 'Descrição', antes: anterior.descricao ?? '—', depois: dados.descricao ?? '—' })
  }

  const descricao = campos.length > 0
    ? campos.map(c => `${c.label}: ${c.antes} → ${c.depois}`).join(' | ')
    : 'Nenhuma alteração detectada'

  await registrar(supabase, 'edicao', dados.nome, descricao, id)

  revalidatePath('/admin')
  revalidatePath('/')
  redirect('/admin')
}

export async function excluirProduto(id: string) {
  const supabase = await verificarAdmin()
  const { data: produto } = await supabase
    .from('produtos')
    .select('nome, preco, categoria, quantidade')
    .eq('id', id)
    .single()

  const { error } = await supabase.from('produtos').delete().eq('id', id)
  if (error) throw new Error('Erro ao excluir produto')

  const detalhe = produto
    ? `${produto.categoria ?? '—'} | R$${Number(produto.preco).toFixed(2)} | ${produto.quantidade} un.`
    : ''

  await registrar(supabase, 'exclusao', produto?.nome ?? id,
    `Produto excluído${detalhe ? ` — ${detalhe}` : ''}`)

  revalidatePath('/admin')
  revalidatePath('/')
}
