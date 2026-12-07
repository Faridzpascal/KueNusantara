import React, { useEffect } from 'react';
import { X, Plus, Minus, Check } from 'lucide-react';
import KueImage from './KueImage';
import { formatRupiah, getCartItemKey } from '../utils/formatters';

export default function VariantModal({
  item,
  customPhoto,
  cartQuantities,
  maxQtyPerItem = 200,
  totalCartItems = 0,
  maxTotalItems = 1000,
  onAdd,
  onDecrement,
  onClose,
}) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item || !Array.isArray(item.variants) || item.variants.length === 0) {
    return null;
  }

  const totalForItem = item.variants.reduce(
    (sum, variant) => sum + (cartQuantities[getCartItemKey(item.id, variant)] || 0),
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3E2723]/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] border border-[#E6DDD0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Produk */}
        <div className="flex items-center gap-3 border-b border-[#E6DDD0] bg-white p-4">
          <div className="w-20 shrink-0 overflow-hidden rounded-xl border border-[#E6DDD0]">
            <KueImage
              src={item.image}
              customSrc={customPhoto}
              alt={item.name}
              styleType={item.style}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 id="variant-modal-title" className="font-display text-base sm:text-lg font-bold text-[#3E2723] truncate">
              {item.name}
            </h2>
            <p className="mt-0.5 text-xs font-bold text-[#1B4332]">
              {formatRupiah(item.price)} <span className="font-normal text-[#3E2723]/65">/ pcs</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#3E2723]/70">
              Pilih varian dan jumlah yang diinginkan
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pilihan varian"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] text-[#3E2723] hover:bg-[#E6DDD0]/60 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Daftar Varian */}
        <div className="max-h-[55vh] overflow-y-auto p-4 space-y-2.5">
          {item.variants.map((variant) => {
            const cartKey = getCartItemKey(item.id, variant);
            const qty = cartQuantities[cartKey] || 0;
            const canAddMore = qty < maxQtyPerItem && totalCartItems < maxTotalItems;

            return (
              <div
                key={variant}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
                  qty > 0
                    ? 'border-[#1B4332] bg-white ring-1 ring-[#1B4332]/15'
                    : 'border-[#E6DDD0] bg-white'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#3E2723] truncate">{variant}</p>
                  <p className="text-xs text-[#3E2723]/65">
                    {formatRupiah(item.price)} / pcs
                  </p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    disabled={!canAddMore}
                    onClick={() => onAdd(item, variant)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#1B4332] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#E9C46A]" strokeWidth={2.5} />
                    <span>Tambah</span>
                  </button>
                ) : (
                  <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#1B4332]/25 bg-[#FAF6F0] p-1">
                    <button
                      type="button"
                      onClick={() => onDecrement(cartKey)}
                      aria-label={`Kurangi ${variant}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#3E2723] border border-[#E6DDD0] hover:bg-[#E9C46A]/25 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-[#1B4332] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={!canAddMore}
                      onClick={() => onAdd(item, variant)}
                      aria-label={`Tambah ${variant}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1B4332] text-white hover:bg-[#2D6A4F] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Modal */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E6DDD0] bg-white px-4 py-3.5">
          <div>
            <p className="text-[11px] text-[#3E2723]/70">
              {totalForItem > 0 ? `${totalForItem} pcs dipilih` : 'Belum ada varian dipilih'}
            </p>
            <p className="text-sm font-bold text-[#1B4332] tabular-nums">
              {formatRupiah(totalForItem * item.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#2D6A4F] cursor-pointer"
          >
            <Check className="h-4 w-4 text-[#E9C46A]" />
            <span>Selesai</span>
          </button>
        </div>
      </div>
    </div>
  );
}
