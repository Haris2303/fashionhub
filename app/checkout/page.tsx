'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'

// Tipe data untuk Alamat
type Address = {
  id: number
  title: string | null
  recipient: string
  complete_address: string
  // Tambahkan field lain jika perlu (city, postal_code)
}

export default function CheckoutPage() {
  const router = useRouter()
  
  // 1. Ambil data Auth & Cart
  const { user, loading: authLoading } = useAuth()
  const { cartItems, totalPrice, totalItems } = useCart()

  // 2. State untuk halaman ini
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [loadingAddresses, setLoadingAddresses] = useState(true)
  
  // State untuk form alamat baru
  const [showNewAddressForm, setShowNewAddressForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newRecipient, setNewRecipient] = useState('')
  const [newCompleteAddress, setNewCompleteAddress] = useState('')

  // 3. Cek Status Login (WAJIB)
  useEffect(() => {
    // Jika selesai loading dan user-nya TIDAK ADA (null)
    if (!authLoading && !user) {
      alert('Anda harus login untuk checkout.')
      router.push('/login') // Paksa ke halaman login
    }
  }, [user, authLoading, router])

  // 4. Ambil data alamat user
  useEffect(() => {
    const fetchAddresses = async () => {
      if (user) { // Hanya ambil jika user sudah login
        setLoadingAddresses(true)
        const { data, error } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id) // Hanya alamat milik user ini
        
        if (error) {
          console.error('Error ambil alamat:', error)
        } else if (data) {
          setAddresses(data)
          // Otomatis pilih alamat pertama jika ada
          if (data.length > 0) {
            setSelectedAddressId(data[0].id)
          }
        }
        setLoadingAddresses(false)
      }
    }
    fetchAddresses()
  }, [user]) // Dijalankan setiap 'user' berubah

  // 5. Fungsi untuk simpan alamat baru
  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: user.id,
        title: newTitle,
        recipient: newRecipient,
        complete_address: newCompleteAddress,
        is_default: false // Bisa diatur nanti
      })
      .select() // Minta data yang baru dibuat dikembalikan

    if (error) {
      alert('Gagal menyimpan alamat baru: ' + error.message)
    } else if (data) {
      // Tambahkan alamat baru ke state & sembunyikan form
      setAddresses([...addresses, data[0]])
      setSelectedAddressId(data[0].id)
      setShowNewAddressForm(false)
      // Kosongkan form
      setNewTitle('')
      setNewRecipient('')
      setNewCompleteAddress('')
    }
  }
  
  // 6. Fungsi untuk Tombol "Buat Pesanan"
  const handlePlaceOrder = () => {
    if (!selectedAddressId) {
      alert('Silakan pilih alamat pengiriman.')
      return
    }
    
    // Nanti di sini kita akan panggil API Route (sesuai todo list)
    console.log('Pesanan dibuat!')
    console.log('User ID:', user?.id)
    console.log('Alamat ID:', selectedAddressId)
    console.log('Items:', cartItems)
    console.log('Total:', totalPrice)
    
    alert('Pesanan Dibuat! (Cek Console F12)')
    // (Arahkan ke halaman "menunggu pembayaran"...)
  }

  // --- Tampilan Loading ---
  if (authLoading || loadingAddresses) {
    return <p style={{ padding: '40px', textAlign: 'center' }}>Loading data checkout...</p>
  }

  // --- Tampilan Utama ---
  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: 'auto' }}>
      <h1>Checkout</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        
        {/* Kolom Kiri: Alamat & Pengiriman */}
        <div>
          <h2>Alamat Pengiriman</h2>
          {addresses.length > 0 ? (
            addresses.map(addr => (
              <div 
                key={addr.id}
                onClick={() => setSelectedAddressId(addr.id)}
                style={{
                  border: `2px solid ${selectedAddressId === addr.id ? 'blue' : '#ddd'}`,
                  padding: '15px',
                  borderRadius: '5px',
                  marginBottom: '10px',
                  cursor: 'pointer'
                }}
              >
                <strong>{addr.title || 'Alamat'}</strong>
                <p style={{ margin: '5px 0' }}>{addr.recipient}</p>
                <p style={{ margin: '5px 0', color: '#555' }}>{addr.complete_address}</p>
              </div>
            ))
          ) : (
            <p>Anda belum punya alamat tersimpan.</p>
          )}

          <button onClick={() => setShowNewAddressForm(!showNewAddressForm)} style={{ marginTop: '10px' }}>
            {showNewAddressForm ? 'Batal' : '+ Tambah Alamat Baru'}
          </button>

          {/* Form Alamat Baru (Tersembunyi) */}
          {showNewAddressForm && (
            <form onSubmit={handleSaveNewAddress} style={{ marginTop: '20px', border: '1px solid #ccc', padding: '15px', borderRadius: '5px' }}>
              <h4>Form Alamat Baru</h4>
              <input type="text" placeholder="Judul (Cth: Rumah)" value={newTitle} onChange={e => setNewTitle(e.target.value)} style={{ width: '100%', padding: '8px', marginBottom: '10px' }} />
              <input type="text" placeholder="Nama Penerima" value={newRecipient} onChange={e => setNewRecipient(e.target.value)} required style={{ width: '100%', padding: '8px', marginBottom: '10px' }} />
              <textarea placeholder="Alamat Lengkap" value={newCompleteAddress} onChange={e => setNewCompleteAddress(e.target.value)} required style={{ width: '100%', padding: '8px', marginBottom: '10px', minHeight: '80px' }} />
              <button type="submit" style={{ padding: '10px 20px', background: 'green', color: 'white', border: 'none' }}>Simpan Alamat</button>
            </form>
          )}
        </div>

        {/* Kolom Kanan: Ringkasan Belanja */}
        <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px', height: 'fit-content' }}>
          <h2>Ringkasan Belanja</h2>
          {cartItems.map(item => (
            <div key={item.variant_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '5px' }}>
              <span>{item.product_name} ({item.quantity}x)</span>
              <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
            </div>
          ))}
          <hr style={{ margin: '15px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
            <span>Total ({totalItems} item)</span>
            <span>Rp {totalPrice.toLocaleString('id-ID')}</span>
          </div>
          <button 
            onClick={handlePlaceOrder}
            disabled={cartItems.length === 0 || !selectedAddressId}
            style={{ width: '100%', padding: '15px', background: 'blue', color: 'white', border: 'none', fontSize: '16px', cursor: 'pointer', marginTop: '20px' }}
          >
            Buat Pesanan
          </button>
        </div>

      </div>
    </div>
  )
}
