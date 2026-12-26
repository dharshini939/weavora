import { useState } from 'react';
import { Calendar, MapPin, Sparkles } from 'lucide-react';
import type { FestivalItem, Textile } from '../types';
import { TextileCard } from './TextileCard';

export function FestivalsView({
  festivals,
  textiles,
  comparedIds,
  onSelectTextile,
  onToggleFavorite,
  onToggleCompare,
}: {
  festivals: FestivalItem[];
  textiles: Textile[];
  comparedIds: number[];
  onSelectTextile: (t: Textile) => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
}) {
  const [activeSlug, setActiveSlug] = useState<string>(festivals[0]?.slug || 'pongal');
  const active = festivals.find((f) => f.slug === activeSlug) || festivals[0];

  if (!active) return null;

  const matchedTextiles = textiles.filter((t) => active.textileSlugs.includes(t.slug));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
          <Calendar className="h-3.5 w-3.5" />
          Ceremonial & Seasonal Weaves
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Festival Textile Collection</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Discover the auspicious weaves, sacred palettes, and styling traditions behind India’s vibrant festivals—from Thai Pongal and Deepavali to Muhurtham weddings.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {festivals.map((f) => (
            <button
              key={f.slug}
              type="button"
              onClick={() => setActiveSlug(f.slug)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                active.slug === f.slug
                  ? 'bg-[var(--accent-crimson)] text-white shadow-sm'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-bold">{active.name}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                {active.region}
              </span>
              <span>• {active.season}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Auspicious Palette:</span>
            {active.auspiciousColors.map((hex) => (
              <span
                key={hex}
                className="h-6 w-6 rounded-full border border-black/15 shadow-sm"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-crimson)]">
              <Sparkles className="h-3.5 w-3.5" />
              Cultural Significance
            </div>
            <p className="text-xs leading-relaxed">{active.culturalSignificance}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] p-4">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Traditional Styling & Drape Notes
            </div>
            <p className="text-xs leading-relaxed">{active.stylingNotes}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {matchedTextiles.map((t) => (
          <TextileCard
            key={t.id}
            textile={t}
            isCompared={comparedIds.includes(t.id)}
            onSelect={onSelectTextile}
            onToggleFavorite={onToggleFavorite}
            onToggleCompare={onToggleCompare}
          />
        ))}
      </div>
    </div>
  );
}
