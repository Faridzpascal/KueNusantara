import React, { useState, useEffect } from 'react';

const STYLE_PALETTES = {
  daun: {
    bgFrom: '#EDF3EC',
    bgTo: '#DCE7DA',
    accent: '#1B4332',
    gold: '#C9A227',
    label: 'Kue Bungkus Daun',
  },
  kukus: {
    bgFrom: '#F9F3E7',
    bgTo: '#EFE2CA',
    accent: '#9C6615',
    gold: '#C9A227',
    label: 'Kue Kukus Tradisional',
  },
  panggang: {
    bgFrom: '#FAF1E6',
    bgTo: '#EEDCC6',
    accent: '#6F4E37',
    gold: '#C9A227',
    label: 'Kue & Roti Panggang',
  },
  gurih: {
    bgFrom: '#FBF4E4',
    bgTo: '#F1DFBA',
    accent: '#8D5B1C',
    gold: '#1B4332',
    label: 'Gorengan & Gurih',
  },
  manis: {
    bgFrom: '#F8EFEF',
    bgTo: '#EFE0DA',
    accent: '#7A3E3E',
    gold: '#C9A227',
    label: 'Puding & Kudapan Manis',
  },
};

function KueIllustration({ styleType = 'kukus', accent, gold }) {
  if (styleType === 'daun') {
    // Ilustrasi daun pisang & kue tradisional (lemper/nagasari/ketimus)
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="60" cy="68" rx="44" ry="8" fill={accent} fillOpacity="0.1" />
        <path d="M22 48C32 30 56 26 98 34C86 52 54 62 22 48Z" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M24 47C48 44 74 39 95 34" stroke={accent} strokeWidth="1.3" strokeLinecap="round" strokeDasharray="3 3" />
        <rect x="40" y="34" width="40" height="20" rx="8" fill="#FAF6F0" stroke={gold} strokeWidth="1.8" />
        <path d="M52 34V54M68 34V54" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (styleType === 'panggang') {
    // Ilustrasi pie / bolu / roti hangat
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="60" cy="68" rx="42" ry="7" fill={accent} fillOpacity="0.1" />
        <path d="M28 46H92L84 62H36L28 46Z" fill={gold} fillOpacity="0.22" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M26 46C26 39 34 35 42 38C48 31 72 31 78 38C86 35 94 39 94 46" fill="#FAF6F0" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="60" cy="29" r="4" fill={gold} />
      </svg>
    );
  }

  if (styleType === 'gurih') {
    // Ilustrasi jajanan gurih / pastel / risol / onde-onde
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="60" cy="68" rx="42" ry="7" fill={accent} fillOpacity="0.1" />
        <path d="M28 54C28 36 44 26 60 26C76 26 92 36 92 54C74 58 46 58 28 54Z" fill="#FAF6F0" stroke={accent} strokeWidth="1.8" />
        <path d="M32 52C35 47 40 48 44 53C48 48 54 48 58 53C62 48 68 48 72 53C76 48 82 48 87 52" stroke={gold} strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="52" cy="38" r="1.8" fill={gold} />
        <circle cx="64" cy="36" r="1.8" fill={gold} />
        <circle cx="72" cy="42" r="1.8" fill={gold} />
      </svg>
    );
  }

  if (styleType === 'manis') {
    // Ilustrasi puding / cup manis
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="60" cy="68" rx="38" ry="7" fill={accent} fillOpacity="0.1" />
        <path d="M38 60L43 38H77L82 60H38Z" fill="#FAF6F0" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M43 38C43 29 77 29 77 38C71 42 64 38 60 41C55 38 49 42 43 38Z" fill={gold} fillOpacity="0.45" stroke={accent} strokeWidth="1.6" />
        <circle cx="60" cy="27" r="3.5" fill={accent} fillOpacity="0.8" />
      </svg>
    );
  }

  // Default 'kukus' — kue lapis / putu ayu / bolu kukus di atas piring daun
  return (
    <svg viewBox="0 0 120 84" className="w-24 h-16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="68" rx="44" ry="7" fill={accent} fillOpacity="0.1" />
      <rect x="34" y="30" width="52" height="10" rx="3" fill="#1B4332" fillOpacity="0.2" stroke={accent} strokeWidth="1.6" />
      <rect x="34" y="40" width="52" height="10" rx="3" fill="#FAF6F0" stroke={accent} strokeWidth="1.6" />
      <rect x="34" y="50" width="52" height="10" rx="3" fill={gold} fillOpacity="0.35" stroke={accent} strokeWidth="1.6" />
      <path d="M52 24C55 20 65 20 68 24" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Komponen gambar rasio 4:3 dengan prioritas:
 * 1. Preview lokal (jika diupload via mode Kelola Foto)
 * 2. File gambar asli di `public/images/...`
 * 3. Placeholder ilustrasi kue tradisional jika file belum tersedia
 */
export default function KueImage({ src, customSrc, alt, styleType = 'kukus' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const rawSrc = customSrc || src;
  const activeSrc =
    rawSrc && rawSrc.startsWith('/') && !rawSrc.startsWith('//')
      ? `${import.meta.env.BASE_URL}${rawSrc.slice(1)}`
      : rawSrc;

  useEffect(() => {
    setImgFailed(false);
  }, [activeSrc]);

  const palette = STYLE_PALETTES[styleType] || STYLE_PALETTES.kukus;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EFE6]">
      {!imgFailed && activeSrc ? (
        <img
          src={activeSrc}
          alt={alt}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center px-3 text-center relative"
          style={{
            background: `linear-gradient(145deg, ${palette.bgFrom} 0%, ${palette.bgTo} 100%)`,
          }}
        >
          {/* Ornamen sudut kawung halus */}
          <div className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t border-l border-[#C9A227]/45 rounded-tl-sm" />
          <div className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b border-r border-[#C9A227]/45 rounded-br-sm" />

          <KueIllustration styleType={styleType} accent={palette.accent} gold={palette.gold} />
          <span className="mt-1 text-[10px] font-medium tracking-wide uppercase text-[#3E2723]/55">
            {palette.label}
          </span>
        </div>
      )}
    </div>
  );
}
