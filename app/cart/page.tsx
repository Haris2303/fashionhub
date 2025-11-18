'use client'

import { useCart } from '@/context/CartContext'
import Link from 'next/link'

export default function CartPage() {
  // Ambil semua data dan fungsi dari Context
  const { cartItems, removeFromCart, updateQuantity, totalItems, totalPrice } = useCart()

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: 'auto' }}>
      <h1>Keranjang Belanja Anda</h1>

      {cartItems.length === 0 ? (
        <div>
          <p>Keranjang Anda kosong.</p>
          <Link href="/" style={{ color: 'blue' }}>Lanjut Belanja</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
          
          {/* Kolom Daftar Item */}
          <div>
            {cartItems.map((item) => (
              <div key={item.variant_id} style={{ display: 'flex', gap: '15px', borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '15px' }}>
                {/* Gambar */}
                <img 
                  src={item.image || 'https://placehold.co/100x100/eee/ccc?text=Img'}
                  alt={item.product_name} 
                  style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                  onError={(e) => (e.currentTarget.src = 'https://placehold.co/100x100/eee/ccc?text=Img')}
                />
                
                {/* Info Item */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{item.product_name}</h3>
                    <p style={{ margin: '5px 0', color: '#555' }}>{item.variant_name}</p>
                    <p style={{ margin: '5px 0', fontWeight: 'bold' }}>Rp {item.price.toLocaleString('id-ID')}</p>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.variant_id)} 
                    style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0 }}
                  >
                    Hapus
                  </button>
                </div>

                {/* Kuantitas */}
                <div style={{ textAlign: 'right' }}>
                  <input 
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.variant_id, parseInt(e.target.value))}
                    min="0" // Set ke 0 akan otomatis menghapus (dihandle oleh updateQuantity)
                    style={{ width: '60px', padding: '5px', textAlign: 'center' }}
                  />
                  <p style={{ fontWeight: 'bold', margin: '10px 0 0 0' }}>
                    Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Kolom Ringkasan Belanja */}
          <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px', height: 'fit-content' }}>
            <h2>Ringkasan Belanja</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span>Total Item:</span>
              <span>{totalItems}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '1.2rem', fontWeight: 'bold' }}>
              <span>Total Harga:</span>
              <span>Rp {totalPrice.toLocaleString('id-ID')}</span>
            </div>
            <Link href="/checkout" passHref>
              <button style={{ width: '100%', padding: '15px', background: 'blue', color: 'white', border: 'none', fontSize: '16px', cursor: 'pointer' }}>
                Lanjut ke Checkout
              </button>
            </Link>
          </div>

        </div>
      )}
    </div>
  )
}
