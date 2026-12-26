import { useMemo, useState } from 'react';
import { BookOpen, Compass, Layers, Search, Sparkles, X } from 'lucide-react';
import type { PatternItem } from '../types';
import { PatternArtwork } from './PatternArtwork';

const PATTERN_CATEGORIES = ['All', 'Temple & Architecture', 'Flora & Fauna', 'Geometric & Checks', 'Celestial & Ritual'];

export function PatternGalleryView({ patterns }: { patterns: PatternItem[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activePattern, setActivePattern] = useState<PatternItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patterns.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (q) {
        const hay = [p.name, p.localName, p.originRegion, p.symbolism, p.technique, ...p.associatedTextiles]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [patterns, query, category]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-zari)]">
          <Compass className="h-3.5 w-3.5" />
          Iconography & Woven Motifs
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Textile Pattern Gallery</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Click any traditional motif to inspect its cultural symbolism, weaving mechanics, historical era, and natural dye palette.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Temple, Annapakshi, Mayil, Sungudi, Patola..."
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PATTERN_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  category === c
                    ? 'bg-[var(--accent-crimson)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((pattern) => (
          <article
            key={pattern.id}
            onClick={() => setActivePattern(pattern)}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--accent-zari)] hover:shadow-md"
          >
            <PatternArtwork svgKey={pattern.svgKey} colors={pattern.palette} className="h-40 w-full rounded-xl" />
            <div className="mt-3">
              <div className="font-mono-meta text-[11px] text-[var(--accent-crimson)]">{pattern.category}</div>
              <h3 className="font-display mt-0.5 text-xl font-bold group-hover:text-[var(--accent-crimson)]">
                {pattern.name}
              </h3>
              <p className="text-xs font-medium text-[var(--text-secondary)]">Local: {pattern.localName}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {pattern.description}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-xs">
                <span className="truncate text-[11px] text-[var(--text-secondary)]">{pattern.originRegion}</span>
                <span className="shrink-0 font-semibold text-[var(--accent-crimson)]">Inspect →</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activePattern && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setActivePattern(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              aria-label="Close pattern detail"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-zari)]">
              {activePattern.category} • {activePattern.era}
            </span>
            <h2 className="font-display mt-1 text-3xl font-bold">{activePattern.name}</h2>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Vernacular Name: {activePattern.localName} — {activePattern.originRegion}
            </p>

            <div className="mt-4">
              <PatternArtwork svgKey={activePattern.svgKey} colors={activePattern.palette} className="h-56 w-full rounded-xl" />
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-crimson)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Cultural & Spiritual Symbolism
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">{activePattern.symbolism}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-hairline)] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <Layers className="h-3.5 w-3.5 text-[var(--accent-indigo)]" />
                    Weaving Technique
                  </div>
                  <p className="text-xs leading-relaxed">{activePattern.technique}</p>
                </div>
                <div className="rounded-xl border border-[var(--border-hairline)] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    <BookOpen className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
                    Loom & Execution Notes
                  </div>
                  <p className="text-xs leading-relaxed">{activePattern.weaveNotes}</p>
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Authentic Dye Palette & Sources
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {activePattern.palette.map((c) => (
                    <div key={c.name} className="flex items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] p-2.5 text-xs">
                      <span className="h-7 w-7 shrink-0 rounded-lg border border-black/10" style={{ backgroundColor: c.hex }} />
                      <div>
                        <div className="font-semibold">{c.name}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{c.source || c.hex}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Featured In These Textiles
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activePattern.associatedTextiles.map((name) => (
                    <span key={name} className="rounded-full bg-[var(--accent-crimson)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-crimson)]">
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
