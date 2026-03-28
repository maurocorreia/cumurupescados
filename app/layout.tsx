import type { Metadata } from 'next'
import { Geist, Bebas_Neue } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })

export const metadata: Metadata = {
  title: 'Cumuru Pescados — Produtos Frescos do Mar',
  description: 'Peixes, camarões e frutos do mar frescos. Faça seu pedido pelo WhatsApp.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${geist.variable} ${bebas.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" style={{ background: 'var(--sand)' }}>
        {children}
      </body>
    </html>
  )
}
