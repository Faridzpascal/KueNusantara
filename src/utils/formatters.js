import { PAYMENT_METHODS } from '../config/storeConfig.js';

/**
 * Format angka ke mata uang Rupiah (contoh: 3000 -> "Rp 3.000")
 */
export function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

/**
 * Sanitasi teks input agar bebas karakter kontrol, zero-width, tag HTML,
 * maupun karakter format WhatsApp yang bisa memanipulasi tampilan pesan.
 */
export function sanitizeTextInput(value, maxLength = 200) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/[<>`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validasi nama pembeli (hanya huruf/angka/spasi dan tanda baca nama umum, wajib mengandung huruf)
 */
export function isValidBuyerName(name, minLen = 2, maxLen = 60) {
  const raw = String(name ?? '').trim();
  if (raw.length < minLen || raw.length > maxLen) return false;
  if (/[<>`*_~{}[\]\\]/.test(raw)) return false;
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(raw)) return false;
  return /^[A-Za-zÀ-ÖØ-öø-ÿ0-9\s.,'/-]+$/.test(raw);
}

/**
 * Format tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca
 */
export function formatTanggalIndonesia(dateStr) {
  if (!dateStr) return '-';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return '-';
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Ambil tanggal hari ini dalam format YYYY-MM-DD (zona waktu lokal)
 */
export function getTodayDateInput() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Hitung batas maksimal tanggal pemesanan (misal 90 hari ke depan)
 */
export function getMaxDateInput(daysAhead = 90) {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Validasi tanggal pengiriman/pengambilan berada dalam rentang [hari ini, +daysAhead]
 */
export function isValidDeliveryDate(dateStr, daysAhead = 90) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return false;
  const minDate = getTodayDateInput();
  const maxDate = getMaxDateInput(daysAhead);
  return dateStr >= minDate && dateStr <= maxDate;
}

/**
 * Buat key keranjang unik berdasarkan ID menu dan varian (jika ada)
 */
export function getCartItemKey(id, variant) {
  return variant ? `${id}::${variant}` : String(id);
}

/**
 * Pecah key keranjang menjadi { id, variant }
 */
export function parseCartItemKey(rawKey) {
  const str = String(rawKey || '');
  const sepIdx = str.indexOf('::');
  if (sepIdx === -1) {
    return { id: Number(str), variant: '' };
  }
  return {
    id: Number(str.slice(0, sepIdx)),
    variant: str.slice(sepIdx + 2),
  };
}

/**
 * Sanitasi objek keranjang dari localStorage agar hanya berisi ID & varian menu valid,
 * jumlah bilangan bulat positif, serta mematuhi batas per item dan total keranjang.
 */
export function sanitizeCartQuantities(rawCart, menuList, limits) {
  if (!rawCart || typeof rawCart !== 'object' || Array.isArray(rawCart)) {
    return {};
  }

  const menuById = new Map(menuList.map((m) => [m.id, m]));
  const maxPerItem = limits?.maxQtyPerItem ?? 200;
  const maxTotal = limits?.maxTotalItems ?? 1000;

  const cleaned = {};
  let runningTotal = 0;

  for (const [rawKey, rawQty] of Object.entries(rawCart)) {
    const { id, variant } = parseCartItemKey(rawKey);
    if (!Number.isInteger(id)) continue;

    const menuItem = menuById.get(id);
    if (!menuItem) continue;

    let normalizedKey = String(id);
    if (menuItem.variants && menuItem.variants.length > 0) {
      if (!menuItem.variants.includes(variant)) continue;
      normalizedKey = getCartItemKey(id, variant);
    } else if (variant) {
      continue;
    }

    const qty = Math.floor(Number(rawQty));
    if (!Number.isFinite(qty) || qty <= 0) continue;

    const allowedForItem = Math.min(qty, maxPerItem, maxTotal - runningTotal);
    if (allowedForItem <= 0) break;

    cleaned[normalizedKey] = allowedForItem;
    runningTotal += allowedForItem;
  }

  return cleaned;
}

/**
 * Ubah map keranjang menjadi daftar item terurut sesuai menu & urutan varian
 */
export function expandCartItems(cartQuantities, menuList) {
  const result = [];
  for (const item of menuList) {
    if (item.variants && item.variants.length > 0) {
      for (const variant of item.variants) {
        const cartKey = getCartItemKey(item.id, variant);
        const qty = cartQuantities[cartKey] || 0;
        if (qty > 0) {
          result.push({
            ...item,
            cartKey,
            variant,
            displayName: variant,
            qty,
          });
        }
      }
    } else {
      const cartKey = getCartItemKey(item.id);
      const qty = cartQuantities[cartKey] || 0;
      if (qty > 0) {
        result.push({
          ...item,
          cartKey,
          variant: '',
          displayName: item.name,
          qty,
        });
      }
    }
  }
  return result;
}

/**
 * Susun pesan WhatsApp terstruktur & tersanitasi untuk pesanan Kue Nusantara
 */
export function buildWhatsAppOrderText({
  items,
  buyerName,
  deliveryDate,
  notes,
  brandName,
  paymentMethodId,
}) {
  const safeBrand = sanitizeTextInput(brandName, 50) || 'Kue Nusantara';
  const safeBuyer = sanitizeTextInput(buyerName, 60);
  const safeNotes = sanitizeTextInput(notes, 200);
  const payment =
    PAYMENT_METHODS.find((m) => m.id === paymentMethodId) || PAYMENT_METHODS[0];

  const lines = [
    `Halo *${safeBrand}*, saya ingin memesan kue tradisional:`,
    '',
    `*Nama Pembeli:* ${safeBuyer}`,
    `*Tanggal Ambil/Kirim:* ${formatTanggalIndonesia(deliveryDate)}`,
    '',
    '*Rincian Pesanan:*',
  ];

  let totalQty = 0;
  let totalPrice = 0;

  items.forEach((item, idx) => {
    const qty = Math.max(1, Math.floor(Number(item.qty) || 0));
    const price = Math.max(0, Number(item.price) || 0);
    const subtotal = price * qty;
    totalQty += qty;
    totalPrice += subtotal;
    const itemName = item.displayName || item.name;
    lines.push(
      `${idx + 1}. ${itemName} (${qty} pcs × ${formatRupiah(price)}) = *${formatRupiah(subtotal)}*`
    );
  });

  lines.push('');
  lines.push(`*Total Item:* ${totalQty} pcs`);
  lines.push(`*Total Pembayaran:* ${formatRupiah(totalPrice)}`);

  if (payment) {
    lines.push('');
    lines.push(`*Metode Pembayaran:* ${payment.label}`);
    lines.push(`*Tujuan Transfer:* ${payment.accountNumber} (a.n. ${payment.accountName})`);
  }

  if (safeNotes) {
    lines.push('');
    lines.push(`*Catatan Tambahan:* ${safeNotes}`);
  }

  lines.push('');
  lines.push('Mohon konfirmasi pesanan, bukti transfer akan saya kirimkan. Terima kasih!');
  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(params) {
  const phone = String(params.whatsappNumber || '').replace(/\D/g, '');
  if (!/^62\d{8,13}$/.test(phone)) {
    throw new Error('Konfigurasi nomor WhatsApp toko tidak valid.');
  }
  const text = buildWhatsAppOrderText(params);
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  if (!url.startsWith('https://wa.me/')) {
    throw new Error('URL tujuan tidak valid.');
  }
  return url;
}

/**
 * Kompres gambar upload ke Data URL JPEG (max width 800px) agar ringan di localStorage
 */
export function compressImageToDataUrl(file, maxWidth = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
