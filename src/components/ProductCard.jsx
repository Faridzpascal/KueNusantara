import React from 'react';
import { Plus, Minus, SlidersHorizontal } from 'lucide-react';
import KueImage from './KueImage';
import { formatRupiah, getCartItemKey } from '../utils/formatters';

export default function ProductCard({
  item,
  cartQuantities,
  customPhoto,
  maxQtyPerItem = 200,
  totalCartItems = 0,
  maxTotalItems = 1000,
  onAdd,
  onDecrement,
  onOpenVariants,
}) {
  const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;
  const singleKey = getCartItemKey(item.id);
  const singleQty = cartQuantities[singleKey] || 0;

  const selectedVariants = hasVariants
    ? item.variants
        .map((variant) => ({
          variant,
          qty: cartQuantities[getCartItemKey(item.id, variant)] || 0,
        }))
        .filter((v) => v.qty > 0)
    : [];

  const totalForCard = hasVariants
    ? selectedVariants.reduce((sum, v) => sum + v.qty, 0)
    : singleQty;

  const canAddSingle = singleQty < maxQtyPerItem && totalCartItems < maxTotalItems;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white border transition-all duration-200 ${
        totalForCard > 0
          ? 'border-[#1B4332] ring-1 ring-[#1B4332]/20 shadow-md shadow-[#1B4332]/5'
          : 'border-[#E6DDD0] shadow-sm hover:border-[#C9A227]/65 hover:shadow-md'
      }`}
    >
      {/* Foto Kue Rasio 4:3 */}
      <div className="relative">
        <KueImage
          src={item.image}
          customSrc={customPhoto}
          alt={item.name}
          styleType={item.style}
        />
        {totalForCard > 0 && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center justify-center rounded-full bg-[#1B4332] px-2.5 py-0.5 text-[11px] font-bold text-[#E9C46A] shadow-sm">
            {totalForCard} dipilih
          </span>
        )}
      </div>

      {/* Konten Kartu */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div>
          {/* Badge Kategori Harga berwarna emas/hijau */}
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/45 bg-[#FAF6F0] px-2.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
            <span className="text-xs font-bold text-[#1B4332]">
              {formatRupiah(item.price)}
            </span>
            <span className="text-[10px] font-medium text-[#3E2723]/65">/ pcs</span>
          </div>

          {/* Nama Kue */}
          <h3 className="font-display text-sm sm:text-base font-semibold text-[#3E2723] leading-snug line-clamp-2">
            {item.name}
          </h3>

          {/* Info singkat 1 baris untuk menu yang punya varian */}
          {hasVariants && (
            <p className="mt-0.5 text-[11px] font-medium text-[#1B4332]/85 truncate">
              {selectedVariants.length > 0
                ? selectedVariants.map((v) => `${v.variant} (${v.qty})`).join(', ')
                : `${item.variants.length} pilihan varian`}
            </p>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="mt-3">
          {hasVariants ? (
            <button
              type="button"
              onClick={() => onOpenVariants(item)}
              aria-label={`Pilih varian ${item.name}`}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] cursor-pointer ${
                totalForCard > 0
                  ? 'border border-[#1B4332] bg-[#FAF6F0] text-[#1B4332] hover:bg-[#E9C46A]/25'
                  : 'bg-[#1B4332] text-white hover:bg-[#2D6A4F]'
              }`}
            >
              {totalForCard > 0 ? (
                <>
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#1B4332]" />
                  <span>Ubah Varian ({totalForCard})</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-[#E9C46A]" strokeWidth={2.5} />
                  <span>Pilih Varian</span>
                </>
              )}
            </button>
          ) : singleQty === 0 ? (
            <button
              type="button"
              disabled={!canAddSingle}
              onClick={() => onAdd(item)}
              aria-label={`Tambah ${item.name} ke keranjang`}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1B4332] px-3 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#2D6A4F] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#E9C46A]" strokeWidth={2.5} />
              <span>Tambah</span>
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-[#1B4332]/25 bg-[#FAF6F0] p-1">
              <button
                type="button"
                onClick={() => onDecrement(singleKey)}
                aria-label={`Kurangi jumlah ${item.name}`}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-white text-[#3E2723] border border-[#E6DDD0] transition-colors hover:bg-[#E9C46A]/25 active:scale-95 cursor-pointer"
              >
                <Minus className="h-4 w-4" strokeWidth={2.5} />
              </button>

              <span className="text-sm font-bold text-[#1B4332] tabular-nums px-2">
                {singleQty}
              </span>

              <button
                type="button"
                disabled={!canAddSingle}
                onClick={() => onAdd(item)}
                title={canAddSingle ? `Tambah lagi ${item.name}` : 'Batas maksimal pesanan tercapai'}
                aria-label={`Tambah lagi ${item.name}`}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#1B4332] text-white transition-colors hover:bg-[#2D6A4F] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
