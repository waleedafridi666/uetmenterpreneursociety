import { useState } from 'react';

export default function LogoBadge({ size = 'md', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'lg'
        ? 'w-16 h-16'
        : size === 'xl'
          ? 'w-24 h-24'
          : 'w-12 h-12';

  if (imgFailed) {
    return (
      <div
        className={`${dims} rounded-full bg-white border-2 border-[#0B1F44] shadow-sm flex flex-col items-center justify-center shrink-0 select-none ${className}`}
        aria-label="Entrepreneurship Society UET Mardan Logo"
      >
        <span className="font-display font-black text-black leading-none text-sm tracking-tight">
          E<span className="text-[#8A5A00]">•</span>S
        </span>
        <span className="font-display font-bold text-black text-[7px] tracking-widest mt-0.5">
          UETM
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-full bg-white border border-[#0B1F44]/15 shadow-sm overflow-hidden shrink-0 flex items-center justify-center ${className}`}
    >
      <img
        src="/images/es-logo.jpg"
        alt="Entrepreneurship Society UET Mardan Logo"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover scale-[1.24] object-center"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}
