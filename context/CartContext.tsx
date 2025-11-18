'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

// 1. Tentukan bentuk data 'CartItem'
export type CartItem = {
  variant_id: number       // Kunci unik adalah ID varian
  product_name: string
  variant_name: string // Misal: "Merah - L"
  price: number
  quantity: number
  image: string | null   // URL gambar
}

// 2. Tentukan bentuk 'Context'
type CartContextType = {
  cartItems: CartItem[]
  addToCart: (item: CartItem) => void
  removeFromCart: (variant_id: number) => void
  updateQuantity: (variant_id: number, quantity: number) => void
  totalItems: number
  totalPrice: number
}

// 3. Buat Context
const CartContext = createContext<CartContextType | undefined>(undefined)

const getInitialCart = (): CartItem[] => {
  if (typeof window === 'undefined') {
    return []
  }

  const storedCart = localStorage.getItem('fashionhub_cart')
  if (storedCart) {
    try {
      // Coba parse, jika error (misal JSON rusak), kembalikan array kosong
      return JSON.parse(storedCart)
    } catch (e) {
      console.error('Gagal parse keranjang dari localStorage', e)
      return []
    }
  }
  return []
}

// 4. Buat 'Provider'
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  // Simpan ke localStorage setiap kali 'cartItems' berubah
  useEffect(() => {
    const storedCart = localStorage.getItem('fashionhub_cart')
    // if (typeof window !== 'undefined') {
    //   localStorage.setItem('fashionhub_cart', JSON.stringify(cartItems))
    // }
    if (storedCart) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCartItems(JSON.parse(storedCart))
      } catch (e) {
        console.error('Gagal parse keranjang dari localstorage', e)
      }
    }
  }, [])

  // --- Fungsi-Fungsi Keranjang ---

  const addToCart = (itemToAdd: CartItem) => {
    setCartItems((prevItems) => {
      // Cek apakah item (varian) sudah ada di keranjang
      const existingItem = prevItems.find((i) => i.variant_id === itemToAdd.variant_id)

      if (existingItem) {
        // Jika sudah ada, update kuantitasnya
        return prevItems.map((i) =>
          i.variant_id === itemToAdd.variant_id
            ? { ...i, quantity: i.quantity + itemToAdd.quantity }
            : i
        )
      } else {
        // Jika belum ada, tambahkan item baru ke keranjang
        return [...prevItems, itemToAdd]
      }
    })
    alert(`${itemToAdd.product_name} ditambahkan ke keranjang!`)
  }

  const removeFromCart = (variant_id: number) => {
    setCartItems((prevItems) => {
      return prevItems.filter((i) => i.variant_id !== variant_id)
    })
  }

  const updateQuantity = (variant_id: number, quantity: number) => {
    if (quantity <= 0) {
      // Jika kuantitas 0 atau kurang, hapus item
      removeFromCart(variant_id)
    } else {
      setCartItems((prevItems) => {
        return prevItems.map((i) =>
          i.variant_id === variant_id ? { ...i, quantity: quantity } : i
        )
      })
    }
  }

  // --- Kalkulasi Total ---

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0)
  const totalPrice = cartItems.reduce((total, item) => total + item.price * item.quantity, 0)


  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// 5. Buat 'useCart' Hook
export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
