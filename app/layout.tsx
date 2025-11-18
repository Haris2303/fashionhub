import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
// 1. Impor AuthProvider
import { AuthProvider } from '@/context/AuthContext'
import Navbar from '@/components/Navbar'
import { CartProvider } from '@/context/CartContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FashionHub',
  description: 'Your fashion e-commerce',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <Navbar />
            {children}  
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
