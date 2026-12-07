import React from 'react';
import { ShoppingBag, ChevronRight } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export default function CartBar({ totalItems, totalPrice, onOpenCart }) {
  if (totalItems <= 0) return null;

  return (
    <div className="fixed bottom-4 inset-x-3 sm:left-auto sm:right-6 sm:w-[400px] z-30">
      <button
        type="button"
        onClick={onOpenCart}
        className="w-full flex items-center justify-between gap-3 rounded-2xl bg-[#1B4332] px-4 py-3.5 text-left text-white shadow-xl shadow-[#1B4332]/30 ring-1 ring-[#E9C46A]/40 transition-all hover:bg-[#2D6A4F] active:scale-[0.99] cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9C46A] text-[#3E2723]">
            <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#3E2723] px-1 text-[11px] font-bold text-[#FAF6F0]">
              {totalItems}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#FAF6F0]/80">
              {totalItems} kue dipilih
            </p>
            <p className="text-base font-bold text-[#E9C46A] tabular-nums truncate">
              {formatRupiah(totalPrice)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 rounded-xl bg-white/10 px-3 py-2 text-xs sm:text-sm font-semibold text-white">
          <span>Keranjang</span>
          <ChevronRight className="h-4 w-4 text-[#E9C46A]" />
        </div>
      </button>
    </div>
  );
}
