import { useMemo, useState } from 'react';
import { Award, MapPin, Sparkles } from 'lucide-react';
import type { Textile } from '../types';

export function IndiaTextileMapView({
  textiles,
  onSelectTextile,
}: {
  textiles: Textile[];
  onSelectTextile: (t: Textile) => void;
}) {
  const [focusMode, setFocusMode] = useState<'india' | 'tamil-nadu'>('india');
  const [selectedSlug, setSelectedSlug] = useState<string>(textiles[0]?.slug || 'kanchipuram-silk');

  const visiblePins = useMemo(() => {
    return focusMode === 'tamil-nadu' ? textiles.filter((t) => t.isTamilNadu) : textiles;
  }, [textiles, focusMode]);

  const activeTextile =
    visiblePins.find((t) => t.slug === selectedSlug) ||
    visiblePins[0] ||
    textiles[0];

  // Map coordinates in 0..100 space; for Tamil Nadu zoom transform (32..45 x, 78..90 y)
  const projectPoint = (t: Textile) => {
    if (focusMode === 'tamil-nadu') {
      const nx = ((t.mapX - 32.5) / 11) * 260 + 80;
      const ny = ((t.mapY - 79) / 10) * 320 + 60;
      return { x: Math.max(45, Math.min(365, nx)), y: Math.max(45, Math.min(410, ny)) };
    }
    return { x: (t.mapX / 100) * 400 + 10, y: (t.mapY / 100) * 450 + 10 };
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-indigo)]">
              <MapPin className="h-3.5 w-3.5" />
              Geospatial Craft Atlas
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Interactive Indian Textile Map</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Click any weaving cluster pin on the map—or zoom into Tamil Nadu’s dense handloom belt—to inspect regional weaves.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setFocusMode('india')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                focusMode === 'india'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-indigo)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              All India Atlas
            </button>
            <button
              type="button"
              onClick={() => {
                setFocusMode('tamil-nadu');
                const firstTn = textiles.find((t) => t.isTamilNadu);
                if (firstTn) setSelectedSlug(firstTn.slug);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                focusMode === 'tamil-nadu'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-crimson)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Tamil Nadu Zoom
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map SVG Canvas */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-sm lg:col-span-7">
          <svg
            viewBox="0 0 420 470"
            className="mx-auto h-[420px] w-full max-w-md rounded-xl bg-[#F4EFE4] dark:bg-[#121621]"
            role="img"
            aria-label="Interactive Indian Textile Map"
          >
            <defs>
              <pattern id="map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M24 0H0V24" fill="none" stroke="#C78B1B" strokeOpacity="0.12" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="420" height="470" fill="url(#map-grid)" rx="12" />

            {focusMode === 'india' ? (
              <g>
                {/* Stylized geometric cartographic silhouette of India */}
                <path
                  d="M142 36 L176 48 L192 78 L224 102 L264 134 L305 148 L344 132 L384 146 L372 184 L336 202 L292 206 L278 242 L252 276 L216 318 L190 364 L170 416 L154 416 L136 370 L118 310 L96 254 L76 226 L68 190 L98 168 L106 130 L124 92 L126 56 Z"
                  fill="#E8DEC9"
                  className="dark:fill-[#202737]"
                  stroke="#B89B72"
                  strokeWidth="2"
                />
                {/* Highlight Tamil Nadu region */}
                <path
                  d="M152 344 L182 344 L190 366 L172 414 L154 414 L144 378 Z"
                  fill="#9E1B24"
                  fillOpacity="0.22"
                  stroke="#9E1B24"
                  strokeWidth="1.5"
                />
                <text x="166" y="434" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9E1B24">
                  Tamil Nadu Cluster (10 GI Weaves)
                </text>
              </g>
            ) : (
              <g>
                {/* Stylized Tamil Nadu state map silhouette */}
                <path
                  d="M195 38 L272 52 L295 102 L286 168 L314 218 L292 268 L244 302 L206 364 L166 420 L132 406 L124 338 L94 274 L74 218 L108 170 L138 118 L168 68 Z"
                  fill="#9E1B24"
                  fillOpacity="0.14"
                  stroke="#9E1B24"
                  strokeWidth="2.4"
                />
                <text x="210" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9E1B24">
                  Tamil Nadu Handloom Clusters
                </text>
              </g>
            )}

            {visiblePins.map((t) => {
              const { x, y } = projectPoint(t);
              const isSelected = activeTextile?.slug === t.slug;
              return (
                <g
                  key={t.id}
                  onClick={() => setSelectedSlug(t.slug)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle cx={x} cy={y} r="13" fill={t.isTamilNadu ? '#9E1B24' : '#1E3A6E'} fillOpacity="0.22" />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 7.5 : 5.5}
                    fill={t.isTamilNadu ? '#9E1B24' : '#1E3A6E'}
                    stroke="#FBF8F3"
                    strokeWidth="2"
                  />
                  {(isSelected || focusMode === 'tamil-nadu') && (
                    <text
                      x={x + 9}
                      y={y + 3}
                      fontSize="9.5"
                      fontWeight={isSelected ? '700' : '500'}
                      fill="currentColor"
                      className="fill-[#1F1916] dark:fill-[#F5EFE6]"
                    >
                      {t.originCity.split(' ')[0]}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Cluster Details & Quick Pin Directory */}
        <div className="space-y-4 lg:col-span-5">
          {activeTextile && (
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                  {activeTextile.originCity}, {activeTextile.originState}
                </span>
                {activeTextile.giTagged && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-800 dark:text-amber-300">
                    <Award className="h-3.5 w-3.5" />
                    GI {activeTextile.giYear}
                  </span>
                )}
              </div>

              <h2 className="font-display mt-3 text-2xl font-bold">{activeTextile.name}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeTextile.shortDescription}
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl bg-[var(--bg-subtle)] p-3.5 text-xs">
                <div><strong>Fiber:</strong> {activeTextile.fiber}</div>
                <div><strong>Technique:</strong> {activeTextile.techniqueName}</div>
                <div><strong>Motifs:</strong> {activeTextile.motifStyle}</div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTextile(activeTextile)}
                className="mt-4 w-full rounded-xl bg-[var(--accent-crimson)] py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
              >
                Open Full Textile Dossier →
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-sm">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
              Jump to Cluster ({visiblePins.length})
            </div>
            <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
              {visiblePins.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedSlug(t.slug)}
                  className={`rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    activeTextile?.slug === t.slug
                      ? 'bg-[var(--accent-crimson)] text-white font-semibold'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.originCity} — {t.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
