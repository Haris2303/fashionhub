import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

type Product = {
  id: number
  name: string
  description: string
}

type Category = {
  id: number
  name: string
}

export default async function HomePage() {
  const [productsResponse, categoriesResponse] = await Promise.all([
    supabase.from('products').select('id, name, description'),
    supabase.from('categories').select('id, name')
  ])

  const products: Product[] = productsResponse.data || []
  const categories: Category[] = categoriesResponse.data || []

  if (productsResponse.error || categoriesResponse.error) {
    return <p>Error mengambil data: {productsResponse.error?.message || categoriesResponse.error?.message}</p>
  }

  return (
    <div style={{ padding: '20px' }}>
      <header>
        <h1>Selamat Datang di FashionHub</h1>
        <p>Produk terbaru kami</p>
      </header>

      {/* Tampilkan Kategori */}
      <section style={{ marginBottom: '30px' }}>
        <h2>Kategori</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {categories.length > 0 ? (
            categories.map((category) => (
              <div
                key={category.id}
                style={{ padding: '10px 20px', background: '#555', borderRadius: '20px' }}
              >
                {category.name}
              </div>
            ))
          ) : (
            <p>Belum ada kategori.</p>
          )}
        </div>
      </section>

      {/* Tampilkan Produk */}
      <section>
        <h2>Produk</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {products.length > 0 ? (
            products.map((product) => (
              <div key={product.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
                <div style={{ height: '160px', background: '#ccc', marginBottom: '10px', borderRadius: '4px' }}>
                  {/* Nanti di sini tempat gambar */}
                </div>
                <h3 style={{ marginBottom: '5px' }}>{product.name}</h3>
                <p style={{ fontSize: '14px', color: '#555', marginBottom: '15px' }}>
                  {product.description?.substring(0, 100) || 'Tidak ada deskripsi'}...
                </p>
                <Link 
                  href={`/product/${product.id}`} 
                  style={{ textDecoration: 'none', color: 'blue' }}
                >
                  Lihat Detail
                </Link>
              </div>
            ))
          ) : (
            <p>Belum ada produk untuk ditampilkan.</p>
          )}
        </div>
      </section>
    </div>
  )
}

