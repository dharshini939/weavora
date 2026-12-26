import { Award, GitCompare, Heart, MapPin, Sparkles } from 'lucide-react';
import type { Textile } from '../types';
import { PatternArtwork } from './PatternArtwork';

function pickArtworkKey(textile: Textile): string {
  const hay = `${textile.slug} ${textile.motifStyle} ${textile.motifs.join(' ')}`.toLowerCase();
  if (hay.includes('sungudi')) return 'sungudi';
  if (hay.includes('kandangi') || hay.includes('kattam') || hay.includes('jamakkalam') || hay.includes('negamam')) return 'kattam';
  if (hay.includes('patola') || hay.includes('ikat')) return 'patola';
  if (hay.includes('annapakshi') || hay.includes('kalamkari')) return 'annapakshi';
  if (hay.includes('mayil') || hay.includes('arni')) return 'mayil';
  if (hay.includes('rudraksham') || hay.includes('salem')) return 'rudraksham';
  if (hay.includes('paisley') || hay.includes('banarasi') || hay.includes('pashmina') || hay.includes('muga')) return 'paisley';
  return 'temple';
}

export function TextileCard({
  textile,
  isCompared,
  onSelect,
  onToggleFavorite,
  onToggleCompare,
}: {
  textile: Textile;
  isCompared: boolean;
  onSelect: (t: Textile) => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
}) {
  const svgKey = pickArtworkKey(textile);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative cursor-pointer p-3 pb-0" onClick={() => onSelect(textile)}>
        <PatternArtwork svgKey={svgKey} colors={textile.colors} className="h-40 w-full rounded-xl" />

        <div className="absolute left-5 top-5 flex flex-wrap gap-1.5">
          {textile.isTamilNadu && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#9E1B24]/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Tamil Nadu
            </span>
          )}
          {textile.giTagged && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D49B27]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#1F1916] shadow-sm">
              <Award className="h-3 w-3" />
              GI {textile.giYear || 'Tagged'}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(textile);
          }}
          aria-label={textile.isFavorite ? `Remove ${textile.name} from favorites` : `Save ${textile.name} to favorites`}
          className={`absolute right-5 top-5 rounded-full p-2 shadow-sm transition ${
            textile.isFavorite
              ? 'bg-[var(--accent-crimson)] text-white'
              : 'bg-[var(--bg-surface)]/90 text-[var(--text-secondary)] hover:text-[var(--accent-crimson)]'
          }`}
        >
          <Heart className={`h-4 w-4 ${textile.isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
            {textile.originCity}, {textile.originState}
          </span>
          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-meta text-[11px]">
            {textile.category}
          </span>
        </div>

        <h3
          onClick={() => onSelect(textile)}
          className="font-display cursor-pointer text-xl font-bold leading-snug transition group-hover:text-[var(--accent-crimson)]"
        >
          {textile.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          {textile.shortDescription}
        </p>

        <div className="mt-3 flex items-center gap-1.5">
          {textile.colors.slice(0, 4).map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-4 w-4 rounded-full border border-black/15"
              style={{ backgroundColor: c.hex }}
            />
          ))}
          <span className="ml-1 truncate text-[11px] text-[var(--text-secondary)]">{textile.techniqueName}</span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 mt-4">
          <button
            type="button"
            onClick={() => onToggleCompare(textile)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              isCompared
                ? 'bg-[var(--accent-indigo)] text-white'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            {isCompared ? 'Selected' : 'Compare'}
          </button>

          <button
            type="button"
            onClick={() => onSelect(textile)}
            className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
          >
            View Details →
          </button>
        </div>
      </div>
    </article>
  );
}
