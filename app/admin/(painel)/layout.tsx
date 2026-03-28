import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from '@/components/LogoutButton'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/admin/login')

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--sand)' }}>
      <header className="text-white shadow"
              style={{ background: 'linear-gradient(135deg, #0c4a6e 0%, #0e7490 60%, #0891b2 100%)' }}>
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-lg">🐟 Cumuru Pescados — Painel</h1>
            <p className="text-cyan-200 text-xs">{user.email}</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="/" className="text-cyan-200 hover:text-white text-sm transition-colors" target="_blank">
              Ver loja
            </a>
            <LogoutButton />
          </div>
        </div>

        {/* Navegação */}
        <div className="max-w-5xl mx-auto px-4 flex gap-1 pb-0">
          <a href="/admin"
             className="text-sm font-medium px-4 py-2.5 border-b-2 border-transparent hover:border-white/60 hover:text-white text-cyan-200 transition-colors">
            Produtos
          </a>
          <a href="/admin/movimentacoes"
             className="text-sm font-medium px-4 py-2.5 border-b-2 border-transparent hover:border-white/60 hover:text-white text-cyan-200 transition-colors">
            Movimentações
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {children}
      </main>
    </div>
  )
}
