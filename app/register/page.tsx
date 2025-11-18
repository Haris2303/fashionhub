// Wajib ada di paling atas, karena kita akan menggunakan state (useState)
'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
// Impor 'useState' dari React untuk mengelola form
import { useState } from 'react'

export default function RegisterPage() {
  // Buat 'state' untuk menyimpan nilai dari setiap input
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('') // 'name' untuk tabel 'profiles'

  // State untuk UI
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()

  // Fungsi yang akan dijalankan saat form di-submit
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault() // Mencegah halaman refresh saat submit
    setLoading(true) // mulai loading
    setError(null) // Hapus error lama

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password
    })

    if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
        return
    }

    if (!signUpData.user) {
        setError('Gagal mendaftar, pengguna tidak dibuat.')
        setLoading(false)
        return
    }

    const { error: profileError } = await supabase.from('profiles').insert({
        id: signUpData.user.id,
        name: name
    })

    if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
    }

    setLoading(false)
    alert('Registrasi berhasil! Silakan cek email Anda untuk verifikasi.')

    router.push('/login')
  }

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto' }}>
      <h1>Registrasi Akun Baru</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Nama Lengkap:</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          />
        </div>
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

        { error && <p style={{ color: 'red' }}>{error}</p>}

        <button
          type="submit"
          style={{ width: '100%', padding: '10px', background: 'blue', color: 'white', border: 'none' }}
        >
          {loading ? 'Mendaftarkan...' : 'Daftar'}
        </button>
      </form>
    </div>
  )
}