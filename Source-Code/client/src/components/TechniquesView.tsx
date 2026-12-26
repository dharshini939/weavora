import { useState } from 'react';
import { Clock, Layers, MapPin, Wrench } from 'lucide-react';
import type { Technique } from '../types';

function TechniqueDiagram({ diagramKey }: { diagramKey: string }) {
  return (
    <svg viewBox="0 0 360 190" className="h-48 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FBF6EC] dark:bg-[#141822]">
      {diagramKey === 'korvai' && (
        <g>
          {/* Left border warp */}
          <rect x="20" y="25" width="70" height="140" fill="#9E1B24" fillOpacity="0.22" stroke="#9E1B24" strokeWidth="1.5" />
          {/* Body warp */}
          <rect x="96" y="25" width="168" height="140" fill="#D49B27" fillOpacity="0.18" stroke="#D49B27" strokeWidth="1.5" />
          {/* Right border warp */}
          <rect x="270" y="25" width="70" height="140" fill="#9E1B24" fillOpacity="0.22" stroke="#9E1B24" strokeWidth="1.5" />
          {/* Interlock zigzags */}
          <path d="M90 45 L98 55 L90 65 L98 75 L90 85 L98 95 L90 105 L98 115 L90 125 L98 135" fill="none" stroke="#0F5E59" strokeWidth="2.8" />
          <path d="M270 45 L262 55 L270 65 L262 75 L270 85 L262 95 L270 105 L262 115 L270 125 L262 135" fill="none" stroke="#0F5E59" strokeWidth="2.8" />
          <text x="55" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9E1B24">Shuttle 1</text>
          <text x="180" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#8A5A00">Shuttle 2 (Body)</text>
          <text x="305" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9E1B24">Shuttle 3</text>
          <text x="180" y="178" textAnchor="middle" fontSize="10" fill="#5C5048">Korvai Three-Shuttle Interlock Join</text>
        </g>
      )}

      {diagramKey === 'ikat' && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line x1={65 + i * 55} y1="25" x2={65 + i * 55} y2="155" stroke={i % 2 === 0 ? '#9E2326' : '#E3A71E'} strokeWidth="8" strokeDasharray="18 8" />
              <line x1="35" y1={45 + i * 24} x2="325" y2={45 + i * 24} stroke={i % 2 === 0 ? '#246B46' : '#9E2326'} strokeWidth="6" strokeDasharray="22 10" strokeOpacity="0.85" />
            </g>
          ))}
          <text x="180" y="178" textAnchor="middle" fontSize="10" fill="#5C5048">Pre-Dyed Resist Warp & Weft Alignment</text>
        </g>
      )}

      {diagramKey === 'kadwa' && (
        <g>
          <rect x="30" y="30" width="300" height="125" rx="8" fill="#B11E24" fillOpacity="0.12" stroke="#D4A838" strokeWidth="1.5" />
          {[95, 180, 265].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="92" r="24" fill="#D4A838" fillOpacity="0.28" stroke="#B11E24" strokeWidth="2" />
              <path d={`M${cx - 12} 92 Q${cx} 72 ${cx + 12} 92 Q${cx} 112 ${cx - 12} 92`} fill="#22385F" />
              <text x={cx} y="132" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#5C5048">Dedicated Spool</text>
            </g>
          ))}
          <text x="180" y="178" textAnchor="middle" fontSize="10" fill="#5C5048">Zero-Float Individual Tilli Interlock</text>
        </g>
      )}

      {diagramKey === 'sungudi' && (
        <g>
          <rect x="30" y="25" width="300" height="130" rx="10" fill="#1E3A6E" />
          {[80, 145, 210, 275].map((cx) =>
            [65, 115].map((cy) => (
              <g key={`${cx}-${cy}`}>
                <circle cx={cx} cy={cy} r="13" fill="none" stroke="#FAF5EB" strokeWidth="2" strokeDasharray="3 2" />
                <circle cx={cx} cy={cy} r="5" fill="#E07A16" />
              </g>
            ))
          )}
          <text x="180" y="178" textAnchor="middle" fontSize="10" fill="#5C5048">Hand-Pinched Micro-Knot Dye Resist</text>
        </g>
      )}
    </svg>
  );
}

export function TechniquesView({ techniques }: { techniques: Technique[] }) {
  const [selectedSlug, setSelectedSlug] = useState<string>(techniques[0]?.slug || '');
  const active = techniques.find((t) => t.slug === selectedSlug) || techniques[0];

  if (!active) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
          <Wrench className="h-3.5 w-3.5" />
          Loom Mechanics & Craft Science
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Traditional Weaving Techniques</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Select a heritage weaving or resist-dyeing discipline to trace how master artisans prepare yarn, set the loom, and build cloth.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {techniques.map((t) => (
            <button
              key={t.slug}
              type="button"
              onClick={() => setSelectedSlug(t.slug)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                active.slug === t.slug
                  ? 'bg-[var(--accent-crimson)] text-white shadow-sm'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm lg:col-span-5">
          <h2 className="font-display text-2xl font-bold">{active.name}</h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{active.summary}</p>

          <TechniqueDiagram diagramKey={active.svgDiagramKey} />

          <div className="space-y-2 rounded-xl bg-[var(--bg-subtle)] p-4 text-xs">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--accent-crimson)]" />
              <span>
                <strong>Cluster:</strong> {active.region}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-indigo)]" />
              <span>
                <strong>Loom:</strong> {active.loomType}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--accent-zari)]" />
              <span>
                <strong>Typical Time:</strong> {active.timePerPiece} ({active.complexity})
              </span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Textiles Built With This Technique
            </div>
            <div className="flex flex-wrap gap-1.5">
              {active.associatedTextiles.map((tx) => (
                <span key={tx} className="rounded-full bg-[var(--accent-crimson)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-crimson)]">
                  {tx}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm lg:col-span-7">
          <h3 className="font-display text-2xl font-bold">Step-by-Step Loom Process</h3>
          <div className="mt-4 space-y-4">
            {active.steps.map((s) => (
              <div
                key={s.step}
                className="flex gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-crimson)] font-mono-meta text-sm font-bold text-white">
                  {s.step}
                </div>
                <div>
                  <h4 className="text-sm font-bold">{s.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
