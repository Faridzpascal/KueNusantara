/**
 * Konfigurasi Utama & Batasan Keamanan Toko Kue Nusantara
 * Ubah nomor WhatsApp dan informasi toko di file ini saja.
 */
export const STORE_CONFIG = Object.freeze({
  brandName: 'Kue Nusantara',
  tagline: 'Aneka Jajanan Pasar & Kue Tradisional Pilihan, Segar Setiap Hari',
  // Gunakan format internasional tanpa tanda '+' atau spasi (contoh: 6287885728112)
  whatsappNumber: '6287885728112',
  currency: 'Rp',
  footerNote: 'Dibuat dengan resep tradisional pilihan, segar setiap pagi.',
  warungName: 'Warung Pecel Bude Parmin',
  warungAddress:
    'C4 No 3, Jl. Lumba-Lumba Raya, Kuta Baru, Kec. Ps. Kemis, Kabupaten Tangerang, Banten 15560',
  gofoodAvailable: true,
});

export const PRICE_CATEGORIES = Object.freeze([
  Object.freeze({ label: 'Semua Menu', value: 'all' }),
  Object.freeze({ label: 'Rp 2.500', value: 2500 }),
  Object.freeze({ label: 'Rp 3.000', value: 3000 }),
  Object.freeze({ label: 'Rp 3.500', value: 3500 }),
  Object.freeze({ label: 'Rp 4.000', value: 4000 }),
  Object.freeze({ label: 'Rp 4.500', value: 4500 }),
  Object.freeze({ label: 'Rp 5.500', value: 5500 }),
  Object.freeze({ label: 'Rp 6.500', value: 6500 }),
]);

export const PAYMENT_METHODS = Object.freeze([
  Object.freeze({
    id: 'bca',
    label: 'Transfer Bank BCA',
    shortLabel: 'BCA',
    accountNumber: '5875697444',
    accountName: 'FARIDZ ARYA PASCAL',
  }),
  Object.freeze({
    id: 'dana',
    label: 'DANA',
    shortLabel: 'DANA',
    accountNumber: '087885728112',
    accountName: 'FARIDZ ARYA PASCAL',
  }),
]);

/**
 * Batasan keamanan & anti-penyalahgunaan untuk tampilan publik:
 * - Publik hanya dapat melihat katalog dan memesan via WhatsApp.
 * - Mode kelola foto hanya aktif di lingkungan development lokal, nonaktif di produksi.
 */
export const SECURITY_LIMITS = Object.freeze({
  allowLocalPhotoPreview: Boolean(import.meta?.env?.DEV),
  maxSearchLength: 60,
  maxQtyPerItem: 200,
  maxTotalItems: 1000,
  minNameLength: 2,
  maxNameLength: 60,
  maxNotesLength: 200,
  maxOrderDaysAhead: 90,
  checkoutCooldownMs: 5000,
});
