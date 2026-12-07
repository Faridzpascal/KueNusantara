/**
 * Format angka ke mata uang Rupiah (contoh: 3000 -> "Rp 3.000")
 */
export function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

/**
 * Format tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca
 */
export function formatTanggalIndonesia(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return dateStr;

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
 * Susun pesan WhatsApp terstruktur untuk pesanan Kue Nusantara
 */
export function buildWhatsAppOrderText({ items, buyerName, deliveryDate, notes, brandName }) {
  const lines = [
    `Halo *${brandName}*, saya ingin memesan kue tradisional:`,
    '',
    `*Nama Pembeli:* ${buyerName.trim()}`,
    `*Tanggal Ambil/Kirim:* ${formatTanggalIndonesia(deliveryDate)}`,
    '',
    '*Rincian Pesanan:*',
  ];

  let totalQty = 0;
  let totalPrice = 0;

  items.forEach((item, idx) => {
    const subtotal = item.price * item.qty;
    totalQty += item.qty;
    totalPrice += subtotal;
    lines.push(
      `${idx + 1}. ${item.name} (${item.qty} pcs × ${formatRupiah(item.price)}) = *${formatRupiah(subtotal)}*`
    );
  });

  lines.push('');
  lines.push(`*Total Item:* ${totalQty} pcs`);
  lines.push(`*Total Pembayaran:* ${formatRupiah(totalPrice)}`);

  if (notes && notes.trim()) {
    lines.push('');
    lines.push(`*Catatan Tambahan:* ${notes.trim()}`);
  }

  lines.push('');
  lines.push('Terima kasih!');
  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(params) {
  const text = buildWhatsAppOrderText(params);
  const phone = String(params.whatsappNumber || '').replace(/\D/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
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
