'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { User } from '@supabase/supabase-js'

// Tipe untuk data context kita
type AuthContextType = {
  user: User | null
  loading: boolean
}

// Buat Context-nya
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Buat Provider Component
// Ini adalah komponen yang akan "membungkus" aplikasi kita
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 1. Cek sesi yang sedang berjalan saat aplikasi dimuat
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getSession()

    // 2. Dengarkan perubahan status auth (Login / Logout)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    // 'unsubscribe' saat komponen di-unmount
    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const value = {
    user,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Buat Custom Hook untuk memakai context
// Ini cara mudah kita mengambil data user di komponen lain
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}