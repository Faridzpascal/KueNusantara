/**
 * Data Terpusat 54 Menu Kue Nusantara
 *
 * Cara mengganti foto asli:
 * 1. Siapkan foto kue (disarankan rasio 4:3, format .jpg).
 * 2. Beri nama file sesuai field `image` di bawah (misal: `ketimus.jpg`, `putu-ayu.jpg`).
 * 3. Masukkan ke folder `public/images/` — tampilan akan otomatis memuat foto asli.
 */

const RAW_MENU_KUE = [
  // === Kategori Rp 2.500 / pcs (3 item) ===
  { id: 1, name: 'Ketimus', price: 2500, image: '/images/ketimus.jpg', style: 'daun' },
  { id: 2, name: 'Putu Ayu', price: 2500, image: '/images/putu-ayu.jpg', style: 'kukus' },
  { id: 3, name: 'Jely', price: 2500, image: '/images/jely.jpg', style: 'manis' },

  // === Kategori Rp 3.000 / pcs (35 item) ===
  {
    id: 4,
    name: 'Aneka Donat',
    price: 3000,
    image: '/images/aneka-donat.jpg',
    style: 'panggang',
    variants: ['Donat Gula', 'Donat Dancow', 'Donat Sate Mesis', 'Donat Mesis', 'Donat Keju'],
  },
  { id: 5, name: 'Pie Susu', price: 3000, image: '/images/pie-susu.jpg', style: 'panggang' },
  { id: 6, name: 'Pie Buah', price: 3000, image: '/images/pie-buah.jpg', style: 'panggang' },
  { id: 7, name: 'Pie Cokelat', price: 3000, image: '/images/pie-cokelat.jpg', style: 'panggang' },
  { id: 8, name: 'Sus Original', price: 3000, image: '/images/sus-original.jpg', style: 'panggang' },
  { id: 9, name: 'Ketan Putih', price: 3000, image: '/images/ketan-putih.jpg', style: 'kukus' },
  { id: 10, name: 'Ketan Serundeng', price: 3000, image: '/images/ketan-serundeng.jpg', style: 'kukus' },
  { id: 11, name: 'Lemper Abon', price: 3000, image: '/images/lemper-abon.jpg', style: 'daun' },
  { id: 12, name: 'Dadar Gulung', price: 3000, image: '/images/dadar-gulung.jpg', style: 'daun' },
  { id: 13, name: 'Nagasari', price: 3000, image: '/images/nagasari.jpg', style: 'daun' },
  { id: 14, name: 'Bugis', price: 3000, image: '/images/bugis.jpg', style: 'daun' },
  { id: 15, name: 'Lapis Pepe Rainbow', price: 3000, image: '/images/lapis-pepe-rainbow.jpg', style: 'kukus' },
  { id: 16, name: 'Lapis Singkong', price: 3000, image: '/images/lapis-singkong.jpg', style: 'kukus' },
  { id: 17, name: 'Nona Manis', price: 3000, image: '/images/nona-manis.jpg', style: 'kukus' },
  { id: 18, name: 'Boltantem', price: 3000, image: '/images/boltantem.jpg', style: 'panggang' },
  { id: 19, name: 'Bolu Caramel', price: 3000, image: '/images/bolu-caramel.jpg', style: 'panggang' },
  { id: 20, name: 'Bolu Pisang', price: 3000, image: '/images/bolu-pisang.jpg', style: 'panggang' },
  { id: 21, name: 'Bolu Nangka', price: 3000, image: '/images/bolu-nangka.jpg', style: 'panggang' },
  { id: 22, name: 'Bolu Kukus', price: 3000, image: '/images/bolu-kukus.jpg', style: 'kukus' },
  { id: 23, name: 'Risol Sayur', price: 3000, image: '/images/risol-sayur.jpg', style: 'gurih' },
  {
    id: 24,
    name: 'Pastel (Sayur / Bihun)',
    price: 3000,
    image: '/images/pastel-sayur.jpg',
    style: 'gurih',
    variants: ['Pastel Sayur', 'Pastel Bihun'],
  },
  { id: 25, name: 'Soslo', price: 3000, image: '/images/soslo.jpg', style: 'gurih' },
  { id: 26, name: 'Kroket', price: 3000, image: '/images/kroket.jpg', style: 'gurih' },
  { id: 27, name: 'Lontong', price: 3000, image: '/images/lontong.jpg', style: 'daun' },
  { id: 28, name: 'Martabak Telor', price: 3000, image: '/images/martabak-telor.jpg', style: 'gurih' },
  { id: 29, name: 'Onde-onde', price: 3000, image: '/images/onde-onde.jpg', style: 'gurih' },
  { id: 30, name: 'Mochie', price: 3000, image: '/images/mochie.jpg', style: 'manis' },
  { id: 31, name: 'Talam Ubi', price: 3000, image: '/images/talam-ubi.jpg', style: 'kukus' },
  { id: 32, name: 'Talam Singkong', price: 3000, image: '/images/talam-singkong.jpg', style: 'kukus' },
  { id: 33, name: 'Kue Ku', price: 3000, image: '/images/kue-ku.jpg', style: 'kukus' },
  { id: 34, name: 'Lupis', price: 3000, image: '/images/lupis.jpg', style: 'daun' },
  { id: 35, name: 'Lumpang', price: 3000, image: '/images/lumpang.jpg', style: 'kukus' },
  { id: 36, name: 'Wajik', price: 3000, image: '/images/wajik.jpg', style: 'kukus' },
  { id: 37, name: 'Singkong Serut', price: 3000, image: '/images/singkong-serut.jpg', style: 'kukus' },
  { id: 38, name: 'Kue Lumpur', price: 3000, image: '/images/kue-lumpur.jpg', style: 'panggang' },

  // === Kategori Rp 3.500 / pcs (8 item) ===
  { id: 39, name: 'Lemper Ayam', price: 3500, image: '/images/lemper-ayam.jpg', style: 'daun' },
  { id: 40, name: 'Gabin Tape', price: 3500, image: '/images/gabin-tape.jpg', style: 'gurih' },
  { id: 41, name: 'Sus Buah', price: 3500, image: '/images/sus-buah.jpg', style: 'panggang' },
  { id: 42, name: 'Molen', price: 3500, image: '/images/molen.jpg', style: 'gurih' },
  { id: 43, name: 'Cireng Ayam & Wortel', price: 3500, image: '/images/cireng-ayam-wortel.jpg', style: 'gurih' },
  { id: 44, name: 'Tahu Sakura', price: 3500, image: '/images/tahu-sakura.jpg', style: 'gurih' },
  { id: 45, name: 'Rainbowcake', price: 3500, image: '/images/rainbowcake.jpg', style: 'panggang' },
  { id: 46, name: 'Bakpao (isi Kacang/Coklat)', price: 3500, image: '/images/bakpao-kacang-coklat.jpg', style: 'kukus' },

  // === Kategori Rp 4.000 / pcs (4 item) ===
  { id: 47, name: 'Bakpia', price: 4000, image: '/images/bakpia.jpg', style: 'panggang' },
  { id: 48, name: 'Risol Mayonaise', price: 4000, image: '/images/risol-mayonaise.jpg', style: 'gurih' },
  { id: 49, name: 'Lumpur Syurga', price: 4000, image: '/images/lumpur-syurga.jpg', style: 'manis' },
  { id: 50, name: 'Puding Puyo', price: 4000, image: '/images/puding-puyo.jpg', style: 'manis' },

  // === Kategori Rp 4.500 / pcs (1 item) ===
  { id: 51, name: 'Bronis Fudgy', price: 4500, image: '/images/bronis-fudgy.jpg', style: 'panggang' },

  // === Kategori Rp 5.500 / pcs (2 item) ===
  { id: 52, name: 'Roti Pizza', price: 5500, image: '/images/roti-pizza.jpg', style: 'panggang' },
  { id: 53, name: 'Roti Kopi', price: 5500, image: '/images/roti-kopi.jpg', style: 'panggang' },

  // === Kategori Rp 6.500 / pcs (1 item) ===
  { id: 54, name: 'Makaroni Sekutel', price: 6500, image: '/images/makaroni-sekutel.jpg', style: 'gurih' },
];

export const MENU_KUE = Object.freeze(
  RAW_MENU_KUE.map((item) =>
    Object.freeze({
      ...item,
      variants: item.variants ? Object.freeze([...item.variants]) : undefined,
    })
  )
);
