import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Calendar,
  User,
  FileText,
  ShoppingBag,
  Copy,
  Check,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  formatRupiah,
  getTodayDateInput,
  getMaxDateInput,
  isValidBuyerName,
  isValidDeliveryDate,
  sanitizeTextInput,
  buildWhatsAppOrderText,
  buildWhatsAppOrderUrl,
} from '../utils/formatters';
import { STORE_CONFIG, SECURITY_LIMITS, PAYMENT_METHODS } from '../config/storeConfig';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  totalItems,
  totalPrice,
  onAdd,
  onDecrement,
  onRemove,
  onClearCart,
}) {
  const [buyerName, setBuyerName] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(getTodayDateInput);
  const [notes, setNotes] = useState('');
  const [paymentMethodId, setPaymentMethodId] = useState(PAYMENT_METHODS[0].id);
  const [copiedAccountId, setCopiedAccountId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const minDate = getTodayDateInput();
  const maxDate = getMaxDateInput(SECURITY_LIMITS.maxOrderDaysAhead);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setCopied(false);
    }
  }, [isOpen]);

  // Countdown cooldown anti-spam antar klik WhatsApp
  useEffect(() => {
    if (!cooldownUntil) {
      setCooldownSeconds(0);
      return;
    }
    const tick = () => {
      const remaining = Math.ceil((cooldownUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setCooldownUntil(0);
        setCooldownSeconds(0);
      } else {
        setCooldownSeconds(remaining);
      }
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [cooldownUntil]);

  // Tutup drawer dengan tombol Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateForm = () => {
    if (cartItems.length === 0 || totalItems <= 0) {
      setErrorMsg('Keranjang masih kosong. Pilih kue terlebih dahulu.');
      return false;
    }
    if (totalItems > SECURITY_LIMITS.maxTotalItems) {
      setErrorMsg(`Maksimal total pesanan adalah ${SECURITY_LIMITS.maxTotalItems} pcs per transaksi.`);
      return false;
    }
    if (!buyerName.trim()) {
      setErrorMsg('Mohon isi Nama Pembeli terlebih dahulu.');
      return false;
    }
    if (!isValidBuyerName(buyerName, SECURITY_LIMITS.minNameLength, SECURITY_LIMITS.maxNameLength)) {
      setErrorMsg(
        `Nama pembeli harus ${SECURITY_LIMITS.minNameLength}–${SECURITY_LIMITS.maxNameLength} karakter dan hanya berisi huruf/angka wajar.`
      );
      return false;
    }
    if (!isValidDeliveryDate(deliveryDate, SECURITY_LIMITS.maxOrderDaysAhead)) {
      setErrorMsg(
        `Tanggal pengambilan/pengiriman harus antara hari ini hingga ${SECURITY_LIMITS.maxOrderDaysAhead} hari ke depan.`
      );
      return false;
    }
    if (!PAYMENT_METHODS.some((m) => m.id === paymentMethodId)) {
      setErrorMsg('Mohon pilih metode pembayaran yang tersedia (BCA atau DANA).');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const handleCopyAccount = async (method) => {
    try {
      await navigator.clipboard.writeText(method.accountNumber);
      setCopiedAccountId(method.id);
      setTimeout(() => setCopiedAccountId(''), 2000);
    } catch {
      // Abaikan jika clipboard tidak tersedia
    }
  };

  const handleWhatsAppCheckout = (e) => {
    e.preventDefault();
    if (cooldownSeconds > 0) {
      setErrorMsg(`Mohon tunggu ${cooldownSeconds} detik sebelum mengirim pesanan lagi.`);
      return;
    }
    if (!validateForm()) return;

    try {
      const url = buildWhatsAppOrderUrl({
        items: cartItems,
        buyerName: sanitizeTextInput(buyerName, SECURITY_LIMITS.maxNameLength),
        deliveryDate,
        notes: sanitizeTextInput(notes, SECURITY_LIMITS.maxNotesLength),
        brandName: STORE_CONFIG.brandName,
        whatsappNumber: STORE_CONFIG.whatsappNumber,
        paymentMethodId,
      });

      setCooldownUntil(Date.now() + SECURITY_LIMITS.checkoutCooldownMs);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyiapkan tautan WhatsApp.');
    }
  };

  const handleCopyOrder = async () => {
    if (!validateForm()) return;
    const text = buildWhatsAppOrderText({
      items: cartItems,
      buyerName: sanitizeTextInput(buyerName, SECURITY_LIMITS.maxNameLength),
      deliveryDate,
      notes: sanitizeTextInput(notes, SECURITY_LIMITS.maxNotesLength),
      brandName: STORE_CONFIG.brandName,
      paymentMethodId,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setErrorMsg('Tidak dapat menyalin otomatis. Silakan klik Pesan via WhatsApp.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3E2723]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-md flex-col bg-[#FAF6F0] shadow-2xl border-l border-[#E6DDD0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Drawer */}
        <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B4332] text-[#E9C46A]">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div>
              <h2 id="cart-drawer-title" className="font-display text-lg font-bold text-[#3E2723]">
                Keranjang Pesanan
              </h2>
              <p className="text-xs text-[#3E2723]/70">
                {totalItems > 0 ? `${totalItems} item terpilih` : 'Belum ada kue dipilih'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] text-[#3E2723] hover:bg-[#E6DDD0]/60 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Konten Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6DDD0] bg-white/80 py-12 px-6 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF6F0] border border-[#C9A227]/40 text-[#C9A227]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display text-base font-semibold text-[#3E2723]">
                Keranjang masih kosong
              </p>
              <p className="mt-1 text-xs text-[#3E2723]/70">
                Pilih aneka jajanan pasar favorit Anda dari katalog untuk mulai memesan.
              </p>
            </div>
          ) : (
            <>
              {/* Daftar Item */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#3E2723]/70">
                    Daftar Kue (Maks {SECURITY_LIMITS.maxTotalItems} pcs)
                  </span>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>

                {cartItems.map((item) => {
                  const canAddItem =
                    item.qty < SECURITY_LIMITS.maxQtyPerItem &&
                    totalItems < SECURITY_LIMITS.maxTotalItems;
                  const displayName = item.displayName || item.name;
                  return (
                    <div
                      key={item.cartKey || item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E6DDD0] bg-white p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-[#3E2723] truncate">
                          {displayName}
                        </h3>
                        <p className="text-xs text-[#3E2723]/70">
                          {formatRupiah(item.price)} × {item.qty} ={' '}
                          <span className="font-bold text-[#1B4332]">
                            {formatRupiah(item.price * item.qty)}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onDecrement(item.cartKey || String(item.id))}
                          aria-label={`Kurangi ${displayName}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] text-[#3E2723] hover:bg-[#E9C46A]/30 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#1B4332] tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          disabled={!canAddItem}
                          onClick={() => onAdd(item, item.variant)}
                          aria-label={`Tambah ${displayName}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B4332] text-white hover:bg-[#2D6A4F] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(item.cartKey || String(item.id))}
                          aria-label={`Hapus ${displayName}`}
                          className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-[#3E2723]/50 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Form Data Pembeli */}
              <form id="wa-checkout-form" onSubmit={handleWhatsAppCheckout} className="space-y-3.5 rounded-2xl border border-[#E6DDD0] bg-white p-4">
                <p className="font-display text-sm font-bold text-[#3E2723]">
                  Data Pemesan
                </p>

                <div>
                  <label htmlFor="buyer-name" className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#3E2723]">
                    <User className="h-3.5 w-3.5 text-[#C9A227]" />
                    Nama Pembeli <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="buyer-name"
                    type="text"
                    required
                    minLength={SECURITY_LIMITS.minNameLength}
                    maxLength={SECURITY_LIMITS.maxNameLength}
                    autoComplete="name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Contoh: Ibu Sari / Bapak Budi"
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/70 px-3 py-2.5 text-sm text-[#3E2723] placeholder:text-[#3E2723]/45 focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="delivery-date" className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#3E2723]">
                    <Calendar className="h-3.5 w-3.5 text-[#C9A227]" />
                    Tanggal Pengambilan / Pengiriman <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="delivery-date"
                    type="date"
                    required
                    min={minDate}
                    max={maxDate}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/70 px-3 py-2.5 text-sm text-[#3E2723] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="order-notes" className="flex items-center gap-1.5 text-xs font-semibold text-[#3E2723]">
                      <FileText className="h-3.5 w-3.5 text-[#C9A227]" />
                      Catatan Tambahan <span className="text-[#3E2723]/50 font-normal">(opsional)</span>
                    </label>
                    <span className="text-[10px] text-[#3E2723]/55 tabular-nums">
                      {notes.length}/{SECURITY_LIMITS.maxNotesLength}
                    </span>
                  </div>
                  <textarea
                    id="order-notes"
                    rows={2}
                    maxLength={SECURITY_LIMITS.maxNotesLength}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Diambil jam 07.00 pagi, mohon dikemas dus isi 20 pcs"
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF6F0]/70 px-3 py-2 text-sm text-[#3E2723] placeholder:text-[#3E2723]/45 focus:border-[#1B4332] focus:bg-white focus:outline-none resize-none"
                  />
                </div>

                {/* Pilihan Metode Pembayaran */}
                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3E2723]">
                    <Wallet className="h-3.5 w-3.5 text-[#C9A227]" />
                    Metode Pembayaran <span className="text-red-600">*</span>
                  </span>
                  <div className="space-y-2">
                    {PAYMENT_METHODS.map((method) => {
                      const isActive = paymentMethodId === method.id;
                      const isCopied = copiedAccountId === method.id;
                      return (
                        <div
                          key={method.id}
                          onClick={() => setPaymentMethodId(method.id)}
                          role="radio"
                          aria-checked={isActive}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setPaymentMethodId(method.id);
                            }
                          }}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-all cursor-pointer ${
                            isActive
                              ? 'border-[#1B4332] bg-[#1B4332]/5 ring-1 ring-[#1B4332]/20'
                              : 'border-[#E6DDD0] bg-[#FAF6F0]/60 hover:border-[#C9A227]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                isActive
                                  ? 'border-[#1B4332] bg-[#1B4332]'
                                  : 'border-[#3E2723]/35 bg-white'
                              }`}
                            >
                              {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#E9C46A]" />}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#3E2723]">
                                {method.label}
                              </p>
                              <p className="text-xs font-semibold text-[#1B4332] tabular-nums">
                                {method.accountNumber}
                              </p>
                              <p className="text-[11px] text-[#3E2723]/75 truncate">
                                a.n. {method.accountName}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyAccount(method);
                            }}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E6DDD0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3E2723] hover:bg-[#FAF6F0] cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3 text-[#1B4332]" />
                                <span className="text-[#1B4332]">Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 text-[#C9A227]" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-start gap-2 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] px-3 py-2 text-[11px] text-[#3E2723]/75">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#1B4332] mt-0.5" />
                  <span>
                    Pesanan langsung dikirim ke WhatsApp resmi <strong>{STORE_CONFIG.brandName}</strong> tanpa menyimpan data pribadi ke server.
                  </span>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer Total & Tombol Pesan WhatsApp */}
        {cartItems.length > 0 && (
          <div className="border-t border-[#E6DDD0] bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#3E2723]/75 font-medium">
                Total ({totalItems} pcs)
              </span>
              <span className="text-lg font-bold text-[#1B4332] tabular-nums">
                {formatRupiah(totalPrice)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                form="wa-checkout-form"
                disabled={cooldownSeconds > 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#2D6A4F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
              >
                <MessageCircle className="h-5 w-5 text-[#E9C46A]" />
                <span>
                  {cooldownSeconds > 0
                    ? `Tunggu ${cooldownSeconds} detik...`
                    : 'Pesan via WhatsApp'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyOrder}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#3E2723] hover:bg-[#E6DDD0]/50 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1B4332]" />
                    <span>Format Pesanan Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#C9A227]" />
                    <span>Salin Rincian Pesanan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
