export function WeaveLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#weavoraGrad)" />
      <path d="M10 13H30M10 20H30M10 27H30" stroke="#FBF8F3" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 9V31M20 9V31M26 9V31" stroke="#FBF8F3" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M20 8L30 20L20 32L10 20L20 8Z"
        stroke="#F6D365"
        strokeWidth="2.2"
        fill="#9E1B24"
        fillOpacity="0.82"
      />
      <circle cx="20" cy="20" r="3.4" fill="#FBF8F3" />
      <defs>
        <linearGradient id="weavoraGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9E1B24" />
          <stop offset="0.55" stopColor="#7C1D38" />
          <stop offset="1" stopColor="#1E3A6E" />
        </linearGradient>
      </defs>
    </svg>
  );
}
