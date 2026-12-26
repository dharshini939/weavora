import { Award, Calendar, GitCompare, Heart, Layers, MapPin, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Textile } from '../types';
import { PatternArtwork } from './PatternArtwork';

export function TextileDetailModal({
  textile,
  isCompared,
  onClose,
  onToggleFavorite,
  onToggleCompare,
}: {
  textile: Textile;
  isCompared: boolean;
  onClose: () => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
}) {
  const svgKey = textile.slug.includes('sungudi')
    ? 'sungudi'
    : textile.slug.includes('kandangi') || textile.slug.includes('negamam') || textile.slug.includes('jamakkalam')
      ? 'kattam'
      : textile.slug.includes('patola') || textile.slug.includes('ikat')
        ? 'patola'
        : textile.slug.includes('arni')
          ? 'mayil'
          : textile.slug.includes('salem')
            ? 'rudraksham'
            : textile.slug.includes('banarasi') || textile.slug.includes('pashmina') || textile.slug.includes('muga')
              ? 'paisley'
              : 'temple';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="zari-border-strip h-1.5 w-full" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-5 rounded-full bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] shadow hover:bg-[var(--bg-subtle)]"
          aria-label="Close textile details"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 font-medium">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
              {textile.originCity}, {textile.originState}
            </span>
            {textile.isTamilNadu && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#9E1B24]/15 px-2.5 py-1 font-semibold text-[#9E1B24] dark:text-[#e05a64]">
                <Sparkles className="h-3 w-3" />
                Tamil Nadu Heritage
              </span>
            )}
            {textile.giTagged && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-800 dark:text-amber-300">
                <Award className="h-3.5 w-3.5" />
                GI Certified ({textile.giYear || 'Registered'})
              </span>
            )}
            <span className="rounded-full border border-[var(--border-hairline)] px-2.5 py-1 font-mono-meta">
              {textile.category}
            </span>
          </div>

          <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">{textile.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{textile.shortDescription}</p>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <PatternArtwork svgKey={svgKey} colors={textile.colors} className="h-52 w-full rounded-xl" />

            <div className="space-y-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-xs">
              <div>
                <span className="font-semibold text-[var(--text-secondary)]">Fiber & Yarn:</span>{' '}
                <span>{textile.fiber}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-secondary)]">Loom Architecture:</span>{' '}
                <span>{textile.loomType}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-secondary)]">Signature Technique:</span>{' '}
                <span>{textile.techniqueName}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-secondary)]">Dye Method:</span>{' '}
                <span>{textile.dyeType}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-secondary)]">Texture & Drape:</span>{' '}
                <span>{textile.textureDrape}</span>
              </div>
              <div className="flex flex-wrap gap-4 pt-1">
                <span>
                  <strong className="text-[var(--text-secondary)]">Weight:</strong> {textile.weightGsm}
                </span>
                <span>
                  <strong className="text-[var(--text-secondary)]">Range:</strong> {textile.priceRange}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-hairline)] p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Layers className="h-4 w-4 text-[var(--accent-zari)]" />
                Traditional Palette & Motifs
              </div>
              <div className="mb-3 flex flex-wrap gap-2">
                {textile.colors.map((c) => (
                  <div
                    key={c.name}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
                  >
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.hex }} />
                    <span>{c.name}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {textile.motifs.map((m) => (
                  <span key={m} className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Calendar className="h-4 w-4 text-[var(--accent-crimson)]" />
                Festivals & Preservation Care
              </div>
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {textile.festivals.map((f) => (
                  <span key={f} className="rounded-full bg-[var(--accent-crimson)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--accent-crimson)]">
                    {f}
                  </span>
                ))}
              </div>
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{textile.careInstructions}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[var(--bg-subtle)] p-4 text-xs leading-relaxed">
            <strong className="block text-sm font-semibold text-[var(--text-primary)]">Historical Lineage</strong>
            <p className="mt-1 text-[var(--text-secondary)]">{textile.historyNote}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onToggleCompare(textile)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                isCompared
                  ? 'bg-[var(--accent-indigo)] text-white'
                  : 'border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <GitCompare className="h-4 w-4" />
              {isCompared ? 'Added to Compare' : 'Compare Textile'}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(textile)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                textile.isFavorite
                  ? 'bg-[var(--accent-crimson)] text-white'
                  : 'bg-[var(--accent-zari)] text-[#1F1916] hover:opacity-90'
              }`}
            >
              <Heart className={`h-4 w-4 ${textile.isFavorite ? 'fill-current' : ''}`} />
              {textile.isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
