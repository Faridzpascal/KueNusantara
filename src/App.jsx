import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  ShoppingBag,
  Sparkles,
  Camera,
  ShieldCheck,
  MapPin,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { STORE_CONFIG, PRICE_CATEGORIES, SECURITY_LIMITS } from './config/storeConfig';
import { MENU_KUE } from './data/menuKue';
import {
  formatRupiah,
  sanitizeCartQuantities,
  expandCartItems,
  getCartItemKey,
} from './utils/formatters';
import { BrandWordmark, KawungBorderLine, KawungMotifMark } from './components/KawungOrnament';
import ProductCard from './components/ProductCard';
import CartBar from './components/CartBar';
import CartDrawer from './components/CartDrawer';
import VariantModal from './components/VariantModal';
import PhotoManagerModal from './components/PhotoManagerModal';

const CART_STORAGE_KEY = 'kue_nusantara_cart_v1';
const PHOTO_STORAGE_KEY = 'kue_nusantara_photos_v1';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeVariantItem, setActiveVariantItem] = useState(null);
  const [isPhotoManagerOpen, setIsPhotoManagerOpen] = useState(false);
  const [limitNotice, setLimitNotice] = useState('');

  const canUseLocalPhotoManager = SECURITY_LIMITS.allowLocalPhotoPreview;

  // State keranjang belanja tersanitasi: { [id]: qty }
  const [cartQuantities, setCartQuantities] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return {};
      return sanitizeCartQuantities(JSON.parse(saved), MENU_KUE, SECURITY_LIMITS);
    } catch {
      return {};
    }
  });

  // Foto preview lokal hanya aktif di mode development lokal, nonaktif untuk publik produksi
  const [customPhotos, setCustomPhotos] = useState(() => {
    if (!canUseLocalPhotoManager) return {};
    try {
      const saved = localStorage.getItem(PHOTO_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const safeCart = sanitizeCartQuantities(cartQuantities, MENU_KUE, SECURITY_LIMITS);
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(safeCart));
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [cartQuantities]);

  useEffect(() => {
    if (!limitNotice) return;
    const t = setTimeout(() => setLimitNotice(''), 3000);
    return () => clearTimeout(t);
  }, [limitNotice]);

  // Hitung jumlah menu per kategori harga untuk tampilan pill
  const categoryCounts = useMemo(() => {
    const counts = { all: MENU_KUE.length };
    MENU_KUE.forEach((item) => {
      counts[item.price] = (counts[item.price] || 0) + 1;
    });
    return counts;
  }, []);

  // Filter menu berdasarkan pencarian (termasuk nama varian) & kategori harga
  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_KUE.filter((item) => {
      const matchPrice = selectedPrice === 'all' || item.price === selectedPrice;
      const matchName = item.name.toLowerCase().includes(q);
      const matchVariant =
        Array.isArray(item.variants) &&
        item.variants.some((v) => v.toLowerCase().includes(q));
      const matchQuery = !q || matchName || matchVariant;
      return matchPrice && matchQuery;
    });
  }, [searchQuery, selectedPrice]);

  // Item keranjang beserta detail & ringkasan total (harga selalu diambil dari MENU_KUE)
  const cartItems = useMemo(() => {
    return expandCartItems(cartQuantities, MENU_KUE);
  }, [cartQuantities]);

  const { totalItems, totalPrice } = useMemo(() => {
    return cartItems.reduce(
      (acc, item) => {
        acc.totalItems += item.qty;
        acc.totalPrice += item.price * item.qty;
        return acc;
      },
      { totalItems: 0, totalPrice: 0 }
    );
  }, [cartItems]);

  // Handler keranjang dengan batasan jumlah per item & total keranjang
  const handleAddItem = (item, variant = '') => {
    const validVariant =
      Array.isArray(item.variants) && item.variants.length > 0
        ? item.variants.includes(variant)
          ? variant
          : item.variants[0]
        : '';
    const cartKey = getCartItemKey(item.id, validVariant);

    setCartQuantities((prev) => {
      const currentQty = prev[cartKey] || 0;
      const currentTotal = Object.values(prev).reduce((sum, n) => sum + n, 0);

      if (currentQty >= SECURITY_LIMITS.maxQtyPerItem) {
        setLimitNotice(`Maksimal ${SECURITY_LIMITS.maxQtyPerItem} pcs per varian/jenis kue.`);
        return prev;
      }
      if (currentTotal >= SECURITY_LIMITS.maxTotalItems) {
        setLimitNotice(`Maksimal total ${SECURITY_LIMITS.maxTotalItems} pcs dalam satu pesanan.`);
        return prev;
      }

      return {
        ...prev,
        [cartKey]: currentQty + 1,
      };
    });
  };

  const handleDecrementItem = (cartKey) => {
    const key = String(cartKey);
    setCartQuantities((prev) => {
      const current = prev[key] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: current - 1 };
    });
  };

  const handleRemoveItem = (cartKey) => {
    const key = String(cartKey);
    setCartQuantities((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleClearCart = () => {
    setCartQuantities({});
  };

  // Handler Kelola Foto (hanya tersedia di development lokal)
  const persistPhotos = (nextPhotos) => {
    if (!canUseLocalPhotoManager) return false;
    try {
      localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(nextPhotos));
      setCustomPhotos(nextPhotos);
      return true;
    } catch {
      return false;
    }
  };

  const handleSavePhoto = (id, dataUrl) => {
    return persistPhotos({ ...customPhotos, [id]: dataUrl });
  };

  const handleRemovePhoto = (id) => {
    const next = { ...customPhotos };
    delete next[id];
    persistPhotos(next);
  };

  const handleResetAllPhotos = () => {
    persistPhotos({});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#3E2723]">
      {/* Header dengan Wordmark Elegan & Ornamen Garis Kawung Tipis */}
      <header className="sticky top-0 z-30 bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#top" className="focus:outline-none">
            <BrandWordmark />
          </a>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Buka keranjang pesanan"
            className="relative inline-flex items-center gap-2 rounded-xl border border-[#E6DDD0] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#3E2723] shadow-xs transition-colors hover:border-[#C9A227] hover:bg-[#FAF6F0] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#1B4332]" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalItems > 0 ? (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#1B4332] px-1.5 text-[11px] font-bold text-[#E9C46A]">
                {totalItems}
              </span>
            ) : (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FAF6F0] px-1.5 text-[11px] font-semibold text-[#3E2723]/60 border border-[#E6DDD0]">
                0
              </span>
            )}
          </button>
        </div>
        <KawungBorderLine />
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section & Pencarian Cepat */}
        <section className="relative overflow-hidden border-b border-[#E6DDD0] bg-kawung-pattern">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FAF6F0]/55 via-transparent to-[#FAF6F0]" />

          <div className="relative mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C9A227]/45 bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#1B4332] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#C9A227]" />
              <span>{MENU_KUE.length} Pilihan Jajanan Pasar Nusantara</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#3E2723]">
              {STORE_CONFIG.brandName}
            </h1>

            <p className="mx-auto mt-2.5 max-w-xl text-sm sm:text-base font-medium text-[#3E2723]/80 leading-relaxed">
              {STORE_CONFIG.tagline}
            </p>

            {/* Kolom Pencarian Cepat */}
            <div className="mx-auto mt-6 max-w-lg">
              <label htmlFor="quick-search" className="sr-only">
                Cari nama kue tradisional
              </label>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 h-5 w-5 text-[#C9A227]" />
                <input
                  id="quick-search"
                  type="text"
                  maxLength={SECURITY_LIMITS.maxSearchLength}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama kue... (misal: Lemper, Putu Ayu, Risol)"
                  className="w-full rounded-2xl border border-[#E6DDD0] bg-white py-3.5 pl-11 pr-11 text-sm sm:text-base text-[#3E2723] shadow-sm placeholder:text-[#3E2723]/45 focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF6F0] text-[#3E2723]/70 hover:bg-[#E6DDD0] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Filter Kategori Harga (Tab / Pill Filter) */}
        <section
          aria-label="Filter Kategori Harga"
          className="sticky top-[68px] sm:top-[76px] z-20 border-b border-[#E6DDD0] bg-[#FAF6F0]/95 backdrop-blur-md"
        >
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {PRICE_CATEGORIES.map((cat) => {
                const isActive = selectedPrice === cat.value;
                const count = categoryCounts[cat.value] || 0;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedPrice(cat.value)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1B4332] text-white shadow-sm ring-1 ring-[#1B4332]'
                        : 'bg-white text-[#3E2723] border border-[#E6DDD0] hover:border-[#C9A227] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-[#E9C46A] text-[#3E2723]'
                          : 'bg-[#FAF6F0] text-[#3E2723]/65'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Notifikasi batas maksimal pemesanan */}
        {limitNotice && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 rounded-xl bg-[#3E2723] px-4 py-2 text-xs font-semibold text-[#E9C46A] shadow-lg">
            {limitNotice}
          </div>
        )}

        {/* Grid Katalog Produk */}
        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Bar Info Hasil */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-medium text-[#3E2723]/75">
              Menampilkan <span className="font-bold text-[#3E2723]">{filteredMenu.length}</span> menu
              {selectedPrice !== 'all' && (
                <>
                  {' '}
                  untuk kategori{' '}
                  <span className="font-bold text-[#1B4332]">{formatRupiah(selectedPrice)}</span>
                </>
              )}
              {searchQuery.trim() && (
                <>
                  {' '}
                  dengan kata kunci{' '}
                  <span className="font-bold text-[#3E2723]">"{searchQuery.trim()}"</span>
                </>
              )}
            </p>

            {(selectedPrice !== 'all' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPrice('all');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#1B4332] underline underline-offset-4 hover:text-[#2D6A4F] cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          {filteredMenu.length === 0 ? (
            <div className="my-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E6DDD0] bg-white px-6 py-14 text-center">
              <KawungMotifMark className="h-10 w-10 mb-3" color="#C9A227" />
              <h2 className="font-display text-lg font-bold text-[#3E2723]">
                Kue tidak ditemukan
              </h2>
              <p className="mt-1 max-w-sm text-xs sm:text-sm text-[#3E2723]/70">
                Tidak ada menu yang sesuai dengan pencarian Anda. Coba kata kunci lain atau lihat semua kategori harga.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPrice('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#2D6A4F] cursor-pointer"
              >
                Tampilkan Semua Menu
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredMenu.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  cartQuantities={cartQuantities}
                  customPhoto={canUseLocalPhotoManager ? customPhotos[item.id] : undefined}
                  maxQtyPerItem={SECURITY_LIMITS.maxQtyPerItem}
                  totalCartItems={totalItems}
                  maxTotalItems={SECURITY_LIMITS.maxTotalItems}
                  onAdd={handleAddItem}
                  onDecrement={handleDecrementItem}
                  onOpenVariants={setActiveVariantItem}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer dengan Ornamen Kawung Halus, Alamat Warung & Info GoFood */}
      <footer className={`mt-8 border-t border-[#E6DDD0] bg-kawung-dark text-[#FAF6F0] ${totalItems > 0 ? 'pb-24 sm:pb-20' : ''}`}>
        <KawungBorderLine variant="dark" className="pt-4 px-4" />

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
            <div className="flex flex-col items-center sm:items-start gap-2">
              <BrandWordmark dark />
              <p className="text-xs text-[#FAF6F0]/75 max-w-md">
                {STORE_CONFIG.footerNote}
              </p>
            </div>

            <div className="flex flex-col items-center sm:items-end gap-2.5">
              {canUseLocalPhotoManager ? (
                <button
                  type="button"
                  onClick={() => setIsPhotoManagerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9C46A]/35 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#E9C46A] transition-colors hover:bg-white/20 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Kelola Foto (Preview Lokal - Dev)</span>
                  {Object.keys(customPhotos).length > 0 && (
                    <span className="rounded-full bg-[#E9C46A] px-1.5 py-0.2 text-[10px] font-bold text-[#3E2723]">
                      {Object.keys(customPhotos).length}
                    </span>
                  )}
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9C46A]/30 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-[#E9C46A]/90">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Katalog Resmi • Pemesanan via WhatsApp</span>
                </div>
              )}
            </div>
          </div>

          {/* Kartu Informasi Lokasi Warung & Ketersediaan GoFood di Bagian Paling Bawah */}
          <div className="rounded-2xl border border-[#E9C46A]/30 bg-white/10 p-4 sm:p-5 backdrop-blur-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 text-left">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#E9C46A]">
                  <Store className="h-4 w-4 shrink-0" />
                  <span>{STORE_CONFIG.warungName}</span>
                </div>
                <p className="flex items-start gap-2 text-xs sm:text-sm text-[#FAF6F0]/90 leading-relaxed">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E9C46A] mt-0.5" />
                  <span>
                    <strong className="font-semibold text-white">Alamat:</strong>{' '}
                    {STORE_CONFIG.warungAddress}
                  </span>
                </p>
              </div>

              {STORE_CONFIG.gofoodAvailable && (
                <div className="inline-flex shrink-0 items-center gap-2.5 self-start md:self-center rounded-xl border border-[#E9C46A]/45 bg-[#FAF6F0] px-3.5 py-2.5 text-[#3E2723] shadow-sm">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00AA13] text-white">
                    <UtensilsCrossed className="h-4 w-4" />
                  </span>
                  <div className="text-left leading-tight">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3E2723]/65">
                      Layanan Antar
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#1B4332]">
                      Bisa dipesan lewat GoFood
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-[#E9C46A]/20 pt-4 text-center">
            <p className="text-[11px] text-[#FAF6F0]/65">
              &copy; {new Date().getFullYear()} {STORE_CONFIG.brandName} — {STORE_CONFIG.warungName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Bar Keranjang di Bawah Layar */}
      <CartBar
        totalItems={totalItems}
        totalPrice={totalPrice}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Drawer Keranjang & Checkout WhatsApp */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        totalItems={totalItems}
        totalPrice={totalPrice}
        onAdd={handleAddItem}
        onDecrement={handleDecrementItem}
        onRemove={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Modal Pilih Varian untuk Pastel & Aneka Donat */}
      <VariantModal
        item={activeVariantItem}
        customPhoto={
          activeVariantItem && canUseLocalPhotoManager
            ? customPhotos[activeVariantItem.id]
            : undefined
        }
        cartQuantities={cartQuantities}
        maxQtyPerItem={SECURITY_LIMITS.maxQtyPerItem}
        totalCartItems={totalItems}
        maxTotalItems={SECURITY_LIMITS.maxTotalItems}
        onAdd={handleAddItem}
        onDecrement={handleDecrementItem}
        onClose={() => setActiveVariantItem(null)}
      />

      {/* Modal Kelola Foto hanya aktif di development lokal */}
      {canUseLocalPhotoManager && (
        <PhotoManagerModal
          isOpen={isPhotoManagerOpen}
          onClose={() => setIsPhotoManagerOpen(false)}
          menuList={MENU_KUE}
          customPhotos={customPhotos}
          onSavePhoto={handleSavePhoto}
          onRemovePhoto={handleRemovePhoto}
          onResetAllPhotos={handleResetAllPhotos}
        />
      )}
    </div>
  );
}
