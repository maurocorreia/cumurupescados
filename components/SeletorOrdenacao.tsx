'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const OPCOES = [
  { value: 'nome',           label: 'Nome (A–Z)' },
  { value: 'preco_asc',      label: 'Menor preço' },
  { value: 'preco_desc',     label: 'Maior preço' },
  { value: 'quantidade_asc', label: 'Acabando primeiro' },
]

export default function SeletorOrdenacao({ ordenar }: { ordenar: string }) {
  const router = useRouter()
  const params = useSearchParams()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = new URLSearchParams(params.toString())
    next.set('ordenar', e.target.value)
    router.push(`/?${next.toString()}`)
  }

  return (
    <select
      value={ordenar}
      onChange={handleChange}
      className="text-sm border border-slate-200 rounded-full pl-4 pr-8 py-2 bg-white text-slate-600 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer appearance-none"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
    >
      {OPCOES.map(({ value, label }) => (
        <option key={value} value={value}>{label}</option>
      ))}
    </select>
  )
}
