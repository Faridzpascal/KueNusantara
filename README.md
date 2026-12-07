# Kue Nusantara — Katalog & Pemesanan Kue Tradisional

Website katalog dan pemesanan jajanan pasar serta kue tradisional Nusantara modern, mobile-first, dengan checkout langsung ke WhatsApp.

## Fitur Utama
- **54 Menu Kue Nusantara** lengkap dengan kategori harga (`Rp 2.500` hingga `Rp 6.500`).
- **Pencarian Cepat & Filter Harga** real-time.
- **Keranjang Belanja & Checkout WhatsApp** (otomatis menyusun rincian item, jumlah, subtotal, total pembayaran, nama pembeli, tanggal ambil/kirim, dan catatan).
- **Kelola Foto (Preview Lokal)** di footer untuk mencoba unggah foto kue langsung dari galeri HP/laptop.

## Pengaturan Cepat
1. **Nomor WhatsApp Penjual:** ubah `whatsappNumber` pada [`src/config/storeConfig.js`](src/config/storeConfig.js).
2. **Foto Menu:** ganti atau tambahkan file `.jpg` di [`public/images/`](public/images/) sesuai nama file pada [`src/data/menuKue.js`](src/data/menuKue.js).

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Build & Deploy ke Vercel
```bash
npm run build
```
Proyek sudah siap di-deploy ke **Vercel** (framework preset: **Vite**, build command: `npm run build`, output directory: `dist`).
