'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient' // <- Klien Supabase kita
import { useRouter } from 'next/navigation' // <- Untuk redirect

export default function LoginPage() {
  // Buat 'state' untuk menyimpan nilai dari setiap input
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // State untuk UI
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()

  // Fungsi yang akan dijalankan saat form di-submit
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault() // Mencegah halaman refresh
    setLoading(true) // Mulai loading
    setError(null) // Hapus error lama

    // === Panggil supabase.auth.signInWithPassword() ===
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    })

    if (error) {
      setError(error.message) // Tampilkan error jika login gagal
      setLoading(false)
      return // Berhenti
    }

    // === LOGIN BERHASIL ===
    setLoading(false)
    console.log('Login berhasil:', data.user)
    
    // Arahkan pengguna ke halaman utama (atau dashboard nanti)
    router.push('/')
  }

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto' }}>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginBottom: '20px' }}
          />
        </div>

        {/* Tampilkan pesan error jika ada */}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button
          type="submit"
          disabled={loading} // Tombol tidak bisa diklik saat loading
          style={{ width: '100%', padding: '10px', background: 'blue', color: 'white', border: 'none' }}
        >
          {loading ? 'Loading...' : 'Login'}
        </button>
      </form>
    </div>
  )
}