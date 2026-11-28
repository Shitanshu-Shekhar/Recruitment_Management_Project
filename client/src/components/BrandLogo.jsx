import React from 'react';

const variants = {
  nav: { mark: 'h-10 w-10 rounded-xl', text: 'text-lg', tagline: 'text-[9px]' },
  auth: { mark: 'h-11 w-11 rounded-2xl', text: 'text-xl', tagline: 'text-[9px]' },
  footer: { mark: 'h-7 w-7 rounded-lg', text: 'text-sm', tagline: 'text-[8px]' }
};

const BrandLogo = ({ size = 'nav', subtitle = '', className = '' }) => {
  const style = variants[size] || variants.nav;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-md shadow-indigo-200/70 ${style.mark}`}
      >
        <svg className="h-[70%] w-[70%]" viewBox="0 0 48 48" fill="none">
          <path
            d="M12 19.5h24a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H12a2.5 2.5 0 0 1-2.5-2.5V22a2.5 2.5 0 0 1 2.5-2.5Z"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M18 19v-2a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2" stroke="currentColor" strokeWidth="2.8" />
          <path d="M14 28c3-3 5 3 8 0s5 3 8 0 4 2 5 1" stroke="#A5F3FC" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className={`${style.text} font-extrabold leading-tight tracking-tight text-slate-900`}>
          Hire<span className="text-indigo-600">Wave</span>
        </span>
        {subtitle && (
          <span className={`${style.tagline} mt-0.5 font-bold uppercase tracking-[0.16em] text-slate-400`}>
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
