import React from 'react';

/**
 * Ornamen kecil motif Batik Kawung (4 kelopak simetris tradisional)
 */
export function KawungMotifMark({ className = 'w-6 h-6', color = '#C9A227' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="20" cy="10" rx="5.5" ry="8.5" stroke={color} strokeWidth="1.4" />
      <ellipse cx="20" cy="30" rx="5.5" ry="8.5" stroke={color} strokeWidth="1.4" />
      <ellipse cx="10" cy="20" rx="8.5" ry="5.5" stroke={color} strokeWidth="1.4" />
      <ellipse cx="30" cy="20" rx="8.5" ry="5.5" stroke={color} strokeWidth="1.4" />
      <circle cx="20" cy="20" r="2.6" fill={color} />
    </svg>
  );
}

/**
 * Garis ornamen tipis bermotif Batik Kawung untuk Header dan Footer
 */
export function KawungBorderLine({ variant = 'light', className = '' }) {
  const stroke = variant === 'dark' ? '#E9C46A' : '#C9A227';
  const opacity = variant === 'dark' ? '0.42' : '0.45';

  return (
    <div className={`w-full overflow-hidden flex items-center justify-center ${className}`} aria-hidden="true">
      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C9A227]/40 to-[#C9A227]/60" />
      <svg
        width="120"
        height="18"
        viewBox="0 0 120 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mx-2 shrink-0"
      >
        <g stroke={stroke} strokeOpacity={opacity} strokeWidth="1">
          {[18, 42, 60, 78, 102].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, 9)`}>
              <circle cx="0" cy="-4" r={i === 2 ? 3.5 : 2.5} />
              <circle cx="0" cy="4" r={i === 2 ? 3.5 : 2.5} />
              <circle cx="-4" cy="0" r={i === 2 ? 3.5 : 2.5} />
              <circle cx="4" cy="0" r={i === 2 ? 3.5 : 2.5} />
              <circle cx="0" cy="0" r="1.2" fill={stroke} fillOpacity="0.65" />
            </g>
          ))}
        </g>
      </svg>
      <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#C9A227]/40 to-[#C9A227]/60" />
    </div>
  );
}

/**
 * Tipografi Wordmark elegan "Kue Nusantara"
 */
export function BrandWordmark({ dark = false, size = 'md' }) {
  const textColor = dark ? 'text-[#FAF6F0]' : 'text-[#3E2723]';
  const subColor = dark ? 'text-[#E9C46A]' : 'text-[#C9A227]';
  const markColor = dark ? '#E9C46A' : '#C9A227';
  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-tight'
      : 'text-xl sm:text-2xl tracking-tight';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <span className="inline-flex items-center justify-center rounded-full border border-[#C9A227]/40 bg-[#C9A227]/10 p-1.5">
        <KawungMotifMark className="w-5 h-5 sm:w-6 sm:h-6" color={markColor} />
      </span>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold ${sizeClass} ${textColor}`}>
          Kue <span className="italic font-semibold">Nusantara</span>
        </span>
        <span className={`text-[9px] sm:text-[10px] uppercase tracking-[0.22em] font-semibold mt-0.5 ${subColor}`}>
          Jajanan Pasar Tradisional
        </span>
      </div>
    </div>
  );
}
