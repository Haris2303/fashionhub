'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useCart, CartItem } from '@/context/CartContext' // <-- 1. Impor useCart

// (Tipe data Variant dan Product tetap sama)
type Variant = {
  id: number
  sku: string | null
  color: string | null
  size: string | null
  price: number
  stock: number
  variant_image: string | null
}

type Product = {
  id: number
  name: string
  description: string | null
  product_variants: Variant[]
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  
  const resolvedParams = React.use(params)
  const { id } = resolvedParams

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // --- State Baru untuk Keranjang ---
  const { addToCart } = useCart() // <-- 2. Ambil fungsi addToCart
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null)
  const [quantity, setQuantity] = useState(1)
  // ----------------------------------

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return
      setLoading(true)
      const { data, error } = await supabase
        .from('products')
        .select(`id, name, description, product_variants(*)`)
        .eq('id', id)
        .single()

      if (error) {
        setError(error.message)
      } else if (data) {
        setProduct(data)
        // Otomatis pilih varian pertama jika ada
        if (data.product_variants.length > 0) {
          setSelectedVariant(data.product_variants[0])
        }
      }
      setLoading(false)
    }
    fetchProduct()
  }, [id])

  // --- Fungsi untuk Tombol Add to Cart ---
  const handleAddToCart = () => {
    if (!product || !selectedVariant) return

    // 3. Buat objek CartItem
    const itemToAdd: CartItem = {
      variant_id: selectedVariant.id,
      product_name: product.name,
      variant_name: `${selectedVariant.color || ''} - ${selectedVariant.size || ''}`,
      price: selectedVariant.price,
      quantity: quantity,
      image: selectedVariant.variant_image
    }

    // 4. Panggil fungsi dari Context
    addToCart(itemToAdd)
  }
  // ----------------------------------------

  if (loading) return <p style={{ padding: '40px', textAlign: 'center' }}>Loading produk...</p>
  if (error) return <p style={{ padding: '40px', textAlign: 'center', color: 'red' }}>Error: {error}</p>
  if (!product) return <p style={{ padding: '40px', textAlign: 'center' }}>Produk tidak ditemukan.</p>

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Kolom Gambar */}
        <div style={{ flex: 1, background: '#eee', height: '400px', borderRadius: '8px' }}>
          {selectedVariant?.variant_image ? (
              <img src={selectedVariant.variant_image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  onError={(e) => (e.currentTarget.src = 'https://placehold.co/400x400/eee/ccc?text=Gambar')}
              />
          ) : (
              <img src="https://placehold.co/400x400/eee/ccc?text=Gambar" alt="Placeholder" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
        </div>

        {/* Kolom Info Produk */}
        <div style={{ flex: 1 }}>
          <h1 style={{ marginBottom: '10px' }}>{product.name}</h1>
          <p style={{ marginBottom: '20px', color: '#555' }}>
            {product.description || 'Tidak ada deskripsi.'}
          </p>
          
          <hr style={{ margin: '20px 0' }} />

          <h3>Pilih Varian:</h3>
          {product.product_variants.length > 0 ? (
            product.product_variants.map((variant) => (
              <div 
                key={variant.id} 
                onClick={() => setSelectedVariant(variant)} // <-- 5. Klik untuk pilih varian
                style={{ 
                  border: `2px solid ${selectedVariant?.id === variant.id ? 'blue' : '#ddd'}`, // <-- 6. Beri tanda visual
                  padding: '10px', 
                  marginBottom: '10px', 
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>
                    {variant.color || ''} {variant.size ? `- ${variant.size}` : ''}
                  </strong>
                  <span style={{ fontWeight: 'bold', color: 'green' }}>
                    Rp {variant.price.toLocaleString('id-ID')}
                  </span>
                </div>
                <small>Stok: {variant.stock}</small>
              </div>
            ))
          ) : (
            <p>Varian tidak tersedia.</p>
          )}

          {/* Input Kuantitas */}
          <input 
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))} // Minimal 1
            min="1"
            max={selectedVariant?.stock} // Maksimal adalah stok
            style={{ width: '80px', padding: '10px', marginTop: '10px' }}
          />

          <button 
            onClick={handleAddToCart} // <-- 7. Panggil fungsi handleAddToCart
            disabled={!selectedVariant || quantity > (selectedVariant?.stock || 0)} // <-- 8. Disable jika tidak ada stok
            style={{ 
              width: '100%', 
              padding: '15px', 
              marginTop: '20px', 
              background: (!selectedVariant || quantity > (selectedVariant?.stock || 0)) ? 'grey' : 'blue', 
              color: 'white', 
              border: 'none', 
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            {(!selectedVariant) ? 'Pilih Varian Dulu' : (quantity > (selectedVariant?.stock || 0)) ? 'Stok Habis' : '+ Tambah ke Keranjang'}
          </button>
        </div>
      </div>
    </div>
  )
}
