import type { ColorSwatch } from '../types';

export function PatternArtwork({
  svgKey,
  colors,
  className = 'h-44 w-full',
}: {
  svgKey: string;
  colors?: ColorSwatch[];
  className?: string;
}) {
  const c1 = colors?.[0]?.hex || '#9E1B24';
  const c2 = colors?.[1]?.hex || '#D49B27';
  const c3 = colors?.[2]?.hex || '#0F5E59';

  return (
    <svg viewBox="0 0 320 200" className={className} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={svgKey}>
      <defs>
        <pattern id={`weave-${svgKey}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={c1} fillOpacity="0.06" />
          <path d="M0 4H8M4 0V8" stroke={c2} strokeOpacity="0.16" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="320" height="200" rx="14" fill="#FBF6EC" className="dark:fill-[#151923]" />
      <rect width="320" height="200" rx="14" fill={`url(#weave-${svgKey})`} />

      {svgKey === 'temple' && (
        <g>
          <rect x="0" y="148" width="320" height="52" fill={c1} />
          <path
            d="M0 148 L20 110 L40 148 L60 110 L80 148 L100 110 L120 148 L140 110 L160 148 L180 110 L200 148 L220 110 L240 148 L260 110 L280 148 L300 110 L320 148 Z"
            fill={c1}
            stroke={c2}
            strokeWidth="2.5"
          />
          {[35, 95, 155, 215, 275].map((cx) => (
            <g key={cx}>
              <polygon points={`${cx},34 ${cx + 22},64 ${cx},94 ${cx - 22},64`} fill="none" stroke={c2} strokeWidth="2.2" />
              <circle cx={cx} cy="64" r="5" fill={c3} />
            </g>
          ))}
          <line x1="16" y1="168" x2="304" y2="168" stroke={c2} strokeWidth="3" strokeDasharray="8 6" />
        </g>
      )}

      {svgKey === 'annapakshi' && (
        <g>
          <rect x="14" y="14" width="292" height="172" rx="10" fill="none" stroke={c2} strokeWidth="2.5" />
          <circle cx="160" cy="100" r="64" fill={c1} fillOpacity="0.12" stroke={c2} strokeWidth="2" strokeDasharray="5 4" />
          {/* Stylized Mythical Swan */}
          <path
            d="M122 128 C110 105, 128 74, 158 76 C174 77, 182 62, 174 52 C168 45, 156 48, 160 56 C148 56, 146 40, 162 36 C182 32, 198 48, 190 68 C184 82, 206 96, 224 88 C215 112, 196 130, 166 134 C146 136, 130 135, 122 128 Z"
            fill={c1}
            stroke={c2}
            strokeWidth="2.2"
          />
          <path d="M196 104 C216 96, 228 110, 212 124 C202 132, 184 128, 176 118" fill={c3} fillOpacity="0.8" stroke={c2} strokeWidth="1.5" />
          <circle cx="174" cy="48" r="2.6" fill="#FFF" />
          {[56, 264].map((x) => (
            <polygon key={x} points={`${x},86 ${x + 12},100 ${x},114 ${x - 12},100`} fill={c2} />
          ))}
        </g>
      )}

      {svgKey === 'mayil' && (
        <g>
          {[80, 160, 240].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy="100" r="38" fill={i === 1 ? c1 : c3} fillOpacity="0.16" stroke={c2} strokeWidth="2.5" />
              <circle cx={cx} cy="100" r="24" fill="none" stroke={c3} strokeWidth="2" strokeDasharray="4 3" />
              <path
                d={`M${cx} 74 C${cx + 18} 84, ${cx + 18} 116, ${cx} 126 C${cx - 18} 116, ${cx - 18} 84, ${cx} 74 Z`}
                fill={c3}
                stroke={c2}
                strokeWidth="1.8"
              />
              <circle cx={cx} cy="100" r="7" fill={c2} />
              <circle cx={cx} cy="100" r="3" fill={c1} />
            </g>
          ))}
          <line x1="20" y1="36" x2="300" y2="36" stroke={c1} strokeWidth="4" />
          <line x1="20" y1="164" x2="300" y2="164" stroke={c1} strokeWidth="4" />
        </g>
      )}

      {svgKey === 'rudraksham' && (
        <g>
          <rect x="0" y="34" width="320" height="24" fill={c1} />
          <rect x="0" y="142" width="320" height="24" fill={c1} />
          {[32, 64, 96, 128, 160, 192, 224, 256, 288].map((x) => (
            <g key={x}>
              <circle cx={x} cy="100" r="12" fill={c2} fillOpacity="0.25" stroke={c2} strokeWidth="2.2" />
              <path d={`M${x} 88V112 M${x - 10} 94L${x + 10} 106 M${x + 10} 94L${x - 10} 106`} stroke={c1} strokeWidth="1.4" />
              <circle cx={x} cy="46" r="4" fill={c2} />
              <circle cx={x} cy="154" r="4" fill={c2} />
            </g>
          ))}
        </g>
      )}

      {svgKey === 'kattam' && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={`v-${i}`} x={i * 40 + 12} y="0" width="12" height="200" fill={i % 2 === 0 ? c1 : c3} fillOpacity="0.32" />
          ))}
          {[0, 1, 2, 3, 4].map((j) => (
            <rect key={`h-${j}`} x="0" y={j * 40 + 12} width="320" height="12" fill={j % 2 === 0 ? c2 : c1} fillOpacity="0.34" />
          ))}
          <rect x="0" y="172" width="320" height="28" fill={c1} />
          <path d="M0 172 L16 154 L32 172 L48 154 L64 172 L80 154 L96 172 L112 154 L128 172 L144 154 L160 172 L176 154 L192 172 L208 154 L224 172 L240 154 L256 172 L272 154 L288 172 L304 154 L320 172" fill={c2} />
        </g>
      )}

      {svgKey === 'sungudi' && (
        <g>
          <rect width="320" height="200" rx="14" fill={c1} />
          {[40, 80, 120, 160, 200, 240, 280].map((x, xi) =>
            [40, 80, 120, 160].map((y, yi) => (
              <g key={`${x}-${y}`}>
                <rect
                  x={x - 7}
                  y={y - 7}
                  width="14"
                  height="14"
                  rx="3"
                  transform={`rotate(45 ${x} ${y})`}
                  fill="none"
                  stroke="#FAF5EB"
                  strokeWidth="1.6"
                  strokeOpacity={(xi + yi) % 2 === 0 ? 0.95 : 0.6}
                />
                <circle cx={x} cy={y} r="2.5" fill={c2} />
              </g>
            ))
          )}
        </g>
      )}

      {svgKey === 'paisley' && (
        <g>
          {[75, 160, 245].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, 100)`}>
              <path
                d="M0 -48 C28 -44, 34 -4, 14 26 C0 46, -24 44, -26 18 C-28 -4, -10 -22, 2 -28 C-6 -36, -12 -46, 0 -48 Z"
                fill={i === 1 ? c1 : c3}
                fillOpacity="0.88"
                stroke={c2}
                strokeWidth="2.5"
              />
              <circle cx="-4" cy="12" r="9" fill="none" stroke="#FBF6EC" strokeWidth="1.8" />
              <circle cx="-4" cy="12" r="3.5" fill={c2} />
            </g>
          ))}
        </g>
      )}

      {svgKey === 'patola' && (
        <g>
          {[60, 160, 260].map((cx) =>
            [55, 145].map((cy) => (
              <g key={`${cx}-${cy}`}>
                <polygon points={`${cx},${cy - 34} ${cx + 38},${cy} ${cx},${cy + 34} ${cx - 38},${cy}`} fill={c1} fillOpacity="0.82" stroke={c2} strokeWidth="2.5" />
                <polygon points={`${cx},${cy - 18} ${cx + 20},${cy} ${cx},${cy + 18} ${cx - 20},${cy}`} fill={c3} stroke="#FAF5EB" strokeWidth="1.5" />
                <rect x={cx - 5} y={cy - 5} width="10" height="10" fill={c2} />
              </g>
            ))
          )}
        </g>
      )}

      {!['temple', 'annapakshi', 'mayil', 'rudraksham', 'kattam', 'sungudi', 'paisley', 'patola'].includes(svgKey) && (
        <g>
          <rect x="18" y="18" width="284" height="164" rx="10" fill={c1} fillOpacity="0.14" stroke={c2} strokeWidth="2" />
          <polygon points="160,34 230,100 160,166 90,100" fill={c1} fillOpacity="0.7" stroke={c2} strokeWidth="2.5" />
          <circle cx="160" cy="100" r="22" fill={c3} stroke="#FAF5EB" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
