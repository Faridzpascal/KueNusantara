import React, { useState, useMemo } from 'react';
import { X, Upload, RotateCcw, Search, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import KueImage from './KueImage';
import { compressImageToDataUrl, formatRupiah } from '../utils/formatters';

export default function PhotoManagerModal({
  isOpen,
  onClose,
  menuList,
  customPhotos,
  onSavePhoto,
  onRemovePhoto,
  onResetAllPhotos,
}) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'uploaded' | 'empty'
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState('');

  const uploadedCount = Object.keys(customPhotos).length;

  const filteredMenu = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuList.filter((item) => {
      const matchesQuery = !q || item.name.toLowerCase().includes(q);
      const hasCustom = Boolean(customPhotos[item.id]);
      if (filterMode === 'uploaded') return matchesQuery && hasCustom;
      if (filterMode === 'empty') return matchesQuery && !hasCustom;
      return matchesQuery;
    });
  }, [menuList, query, filterMode, customPhotos]);

  if (!isOpen) return null;

  const handleFileChange = async (item, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusyId(item.id);
    setFeedback('');
    try {
      const dataUrl = await compressImageToDataUrl(file, 800, 0.8);
      const saved = onSavePhoto(item.id, dataUrl);
      if (saved) {
        setFeedback(`Foto preview untuk "${item.name}" berhasil diperbarui.`);
      } else {
        setFeedback('Penyimpanan browser penuh. Hapus beberapa foto preview terlebih dahulu.');
      }
    } catch (err) {
      setFeedback(err?.message || 'Gagal memproses foto.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3E2723]/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-manager-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] border border-[#E6DDD0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E6DDD0] bg-white px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-[#C9A227]" />
              <h2 id="photo-manager-title" className="font-display text-lg font-bold text-[#3E2723]">
                Kelola Foto (Preview Lokal)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#3E2723]/75">
              Coba upload foto kue dari galeri HP/laptop untuk melihat tampilannya langsung di browser.
              Untuk pemasangan permanen, simpan foto ke folder{' '}
              <code className="rounded bg-[#FAF6F0] px-1.5 py-0.5 font-mono text-[11px] text-[#1B4332] border border-[#E6DDD0]">
                public/images/
              </code>{' '}
              sesuai nama file di bawah.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kelola Foto"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6DDD0] bg-[#FAF6F0] text-[#3E2723] hover:bg-[#E6DDD0]/60 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Kontrol Pencarian & Filter */}
        <div className="border-b border-[#E6DDD0] bg-white/70 px-5 py-3 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3E2723]/45" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama kue untuk diganti fotonya..."
                className="w-full rounded-xl border border-[#E6DDD0] bg-white pl-9 pr-3 py-2 text-sm text-[#3E2723] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { key: 'all', label: `Semua (${menuList.length})` },
                { key: 'uploaded', label: `Preview (${uploadedCount})` },
                { key: 'empty', label: 'Belum Preview' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterMode(tab.key)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    filterMode === tab.key
                      ? 'bg-[#1B4332] text-white'
                      : 'bg-white border border-[#E6DDD0] text-[#3E2723]/80 hover:bg-[#FAF6F0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {feedback && (
            <div className="flex items-center gap-1.5 rounded-lg bg-[#1B4332]/10 border border-[#1B4332]/20 px-3 py-1.5 text-xs font-medium text-[#1B4332]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>

        {/* Daftar Menu */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {filteredMenu.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#3E2723]/65">
              Tidak ada menu kue yang cocok dengan pencarian Anda.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMenu.map((item) => {
                const hasCustom = Boolean(customPhotos[item.id]);
                const isBusy = busyId === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#E6DDD0] bg-white p-2.5"
                  >
                    <div className="w-24 shrink-0 overflow-hidden rounded-xl border border-[#E6DDD0]">
                      <KueImage
                        src={item.image}
                        customSrc={customPhotos[item.id]}
                        alt={item.name}
                        styleType={item.style}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-[#3E2723] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#1B4332]">
                        {formatRupiah(item.price)}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[#3E2723]/55" title={item.image}>
                        {item.image}
                      </p>

                      <div className="mt-2 flex items-center gap-1.5">
                        <label className="inline-flex items-center gap-1 rounded-lg bg-[#1B4332] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#2D6A4F] cursor-pointer">
                          <Upload className="h-3 w-3 text-[#E9C46A]" />
                          <span>{isBusy ? 'Memproses...' : hasCustom ? 'Ganti Foto' : 'Upload Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isBusy}
                            onChange={(e) => handleFileChange(item, e)}
                            className="hidden"
                          />
                        </label>

                        {hasCustom && (
                          <button
                            type="button"
                            onClick={() => onRemovePhoto(item.id)}
                            title="Kembalikan ke gambar default"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] px-2 py-1 text-[11px] font-semibold text-[#3E2723]/80 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reset</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DDD0] bg-white px-5 py-3">
          <span className="text-xs text-[#3E2723]/70">
            {uploadedCount} dari {menuList.length} foto menggunakan preview lokal
          </span>

          <div className="flex items-center gap-2">
            {uploadedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onResetAllPhotos();
                  setFeedback('Semua foto preview lokal telah direset.');
                }}
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                Reset Semua Preview
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#3E2723] px-4 py-1.5 text-xs font-semibold text-[#FAF6F0] hover:bg-[#3E2723]/90 cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
