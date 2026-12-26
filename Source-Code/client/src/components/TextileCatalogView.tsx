import { useMemo, useState } from 'react';
import { Award, Filter, Search, Sparkles } from 'lucide-react';
import type { Textile } from '../types';
import { TextileCard } from './TextileCard';

const CATEGORIES = ['All', 'Silk', 'Cotton', 'Brocade & Zari', 'Resist-Dyed', 'Wool & Shawl', 'Embroidery', 'Durrie & Floor'];
const REGIONS = ['All', 'Tamil Nadu', 'South India', 'North India', 'West India', 'East & North-East'];

export function TextileCatalogView({
  textiles,
  tamilNaduOnly = false,
  initialQuery = '',
  comparedIds,
  onSelectTextile,
  onToggleFavorite,
  onToggleCompare,
}: {
  textiles: Textile[];
  tamilNaduOnly?: boolean;
  initialQuery?: string;
  comparedIds: number[];
  onSelectTextile: (t: Textile) => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState(tamilNaduOnly ? 'Tamil Nadu' : 'All');
  const [giOnly, setGiOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return textiles.filter((t) => {
      if (tamilNaduOnly && !t.isTamilNadu) return false;
      if (!tamilNaduOnly && region !== 'All' && t.region !== region) return false;
      if (category !== 'All' && t.category !== category) return false;
      if (giOnly && !t.giTagged) return false;
      if (q) {
        const hay = [
          t.name,
          t.originCity,
          t.originState,
          t.category,
          t.fiber,
          t.techniqueName,
          t.motifStyle,
          t.shortDescription,
          ...t.motifs,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [textiles, tamilNaduOnly, region, category, giOnly, query]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
              {tamilNaduOnly ? 'Tamil Nadu GI & Loom Archive' : 'Pan-India Handloom Registry'}
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
              {tamilNaduOnly ? 'Tamil Nadu Textile Collection' : 'Indian Traditional Textiles'}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {tamilNaduOnly
                ? 'Explore Kanchipuram Silk, Chettinad Kandangi, Madurai Sungudi, Bhavani Jamakkalam, Kovai Kora, Salem Venpattu, Toda Poothkuli, and more.'
                : 'Search and filter living handloom, resist-dyed, and embroidered textile traditions across India.'}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] px-4 py-2 text-right">
            <div className="font-display text-2xl font-bold text-[var(--accent-crimson)]">{filtered.length}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">Matching Weaves</div>
          </div>
        </div>

        {/* Search & filters */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by weave, city, fiber, motif..."
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>

          {!tamilNaduOnly && (
            <div className="md:col-span-4">
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                aria-label="Filter by region"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    Region: {r}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={tamilNaduOnly ? 'md:col-span-4' : 'md:col-span-3'}>
            <button
              type="button"
              onClick={() => setGiOnly((v) => !v)}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                giOnly
                  ? 'border-[var(--accent-zari)] bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              <Award className="h-4 w-4" />
              {giOnly ? 'GI Tagged Only ✓' : 'All / GI Filter'}
            </button>
          </div>
        </div>

        {/* Category pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
            <Filter className="h-3.5 w-3.5" />
            Category:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[var(--accent-crimson)] text-white shadow-sm'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="font-display text-2xl font-semibold">No textiles match those filters</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Try clearing your search or switching category pills.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              if (!tamilNaduOnly) setRegion('All');
              setGiOnly(false);
            }}
            className="mt-4 rounded-xl bg-[var(--accent-crimson)] px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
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
      )}
    </div>
  );
}
