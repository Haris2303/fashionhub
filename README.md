This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## SQL Query

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100),
  telp VARCHAR(20),
  role TEXT DEFAULT 'customer' CHECK (role IN ('admin', 'customer'))
);

-- 3. PRODUCTS
-- Tabel utama untuk produk, terhubung ke 'categories'.
CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT REFERENCES categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. PRODUCT_VARIANTS
-- Menyimpan variasi (warna, ukuran), harga, dan stok. Terhubung ke 'products'.
CREATE TABLE product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(100) UNIQUE,
  color VARCHAR(50),
  size VARCHAR(50),
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  variant_image TEXT
);

-- 5. ADDRESSES
-- Menyimpan alamat user. Terhubung ke 'auth.users'.
CREATE TABLE addresses (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(50),
  recipient VARCHAR(100) NOT NULL,
  complete_address TEXT NOT NULL,
  city VARCHAR(50),
  postal_code VARCHAR(10),
  is_default BOOLEAN DEFAULT false
);

-- 6. TRANSACTIONS (atau Pesanan)
-- Menyimpan data pesanan. Terhubung ke 'auth.users' dan 'addresses'.
-- CATATAN: Kolom 'product_id' dari ERD dihilangkan di sini karena
-- transaksi terhubung ke BANYAK produk melalui 'transaction_items'.
CREATE TABLE transactions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  address_id BIGINT REFERENCES addresses(id) ON DELETE SET NULL,
  product_id BIGINT REFERENCES products(id) ON DELETE SET NULL,
  total DECIMAL(10, 2) NOT NULL,
  shipping_costs DECIMAL(10, 2) NOT NULL,
  delivery_courier VARCHAR(50),
  tracking_number VARCHAR(100),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'paid', 'shipped')),
  date TIMESTAMPTZ DEFAULT now()
);

-- 7. TRANSACTION_ITEMS
-- Tabel perantara yang menghubungkan 'transactions' dan 'product_variants'.
CREATE TABLE transaction_items (
  id BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT REFERENCES transactions(id) ON DELETE CASCADE,
  product_variant_id BIGINT REFERENCES product_variants(id) ON DELETE SET NULL,
  number_of_product INT NOT NULL,
  price_at_time_of_transaction DECIMAL(10, 2) NOT NULL
);

-- 8. PAYMENTS
-- Menyimpan data pembayaran. Terhubung 1-ke-1 dengan 'transactions'.
CREATE TABLE payments (
  id BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT UNIQUE REFERENCES transactions(id) ON DELETE CASCADE,
  method VARCHAR(50),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('success', 'failed', 'pending')),
  date TIMESTAMPTZ DEFAULT now(),
  unique_code VARCHAR(100)
);

-- 9. PRODUCT_REVIEWS
-- Menyimpan ulasan. Terhubung ke 'auth.users' dan 'products'.
CREATE TABLE product_reviews (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```
