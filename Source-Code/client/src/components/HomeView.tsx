import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  GitCompare,
  HelpCircle,
  Map as MapIcon,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import type { AppView, CatalogSummary, FestivalItem, Textile } from '../types';
import { TextileCard } from './TextileCard';

export function HomeView({
  summary,
  featuredTextiles,
  festivals,
  comparedIds,
  globalQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onSelectTextile,
  onToggleFavorite,
  onToggleCompare,
}: {
  summary: CatalogSummary | null;
  featuredTextiles: Textile[];
  festivals: FestivalItem[];
  comparedIds: number[];
  globalQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  onNavigate: (view: AppView) => void;
  onSelectTextile: (t: Textile) => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
}) {
  const tnHighlights = featuredTextiles.filter((t) => t.isTamilNadu).slice(0, 3);
  const panIndiaHighlights = featuredTextiles.filter((t) => !t.isTamilNadu).slice(0, 3);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm">
        <div className="zari-border-strip h-2 w-full" />
        <div className="handloom-grid-bg px-6 py-10 sm:px-10 sm:py-14">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-semibold text-[var(--accent-crimson)] shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
                Living Archive of Indian Handlooms & Tamil Nadu Weaves
              </div>

              <h1 className="font-display mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Threads of India, <span className="italic text-[var(--accent-crimson)]">Woven</span> Across Centuries.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Explore GI-tagged Tamil Nadu silks and cottons alongside iconic pan-Indian crafts—from Kanchipuram’s
                three-shuttle Korvai borders and Madurai Sungudi tie-dye to Banarasi brocade, Patan Patola, and Assam
                Muga silk.
              </p>

              {/* Quick search */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchSubmit();
                }}
                className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={globalQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search Kanchipuram, Sungudi, Korvai, Ikat, Pashmina..."
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent-crimson)]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-crimson)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
                >
                  Search Archive
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('tamil-nadu')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#9E1B24]/10 px-4 py-2 text-xs font-semibold text-[#9E1B24] transition hover:bg-[#9E1B24]/20 dark:text-[#f08b93]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Tamil Nadu Collection
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-indigo)]"
                >
                  <MapIcon className="h-3.5 w-3.5 text-[var(--accent-indigo)]" />
                  Interactive Textile Map
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('patterns')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-zari)]"
                >
                  <Compass className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
                  Pattern Gallery
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-crimson)]"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                  Take Heritage Quiz
                </button>
              </div>
            </div>

            {/* Summary KPI mosaic */}
            <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
              {[
                { label: 'Curated Textiles', value: summary?.totalTextiles ?? 20, sub: 'Pan-India Craft Archive', accent: 'text-[var(--accent-crimson)]' },
                { label: 'Tamil Nadu Weaves', value: summary?.tamilNaduTextiles ?? 10, sub: 'Kanchipuram to Nilgiris', accent: 'text-[var(--accent-zari)]' },
                { label: 'GI-Tagged Crafts', value: summary?.giTaggedCount ?? 20, sub: 'Verified Heritage Seals', accent: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Master Artisans', value: summary?.totalArtisans ?? 8, sub: `${summary?.totalPatterns ?? 8} Traditional Motifs`, accent: 'text-[var(--accent-indigo)]' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 p-4 shadow-sm"
                >
                  <div className={`font-display text-3xl font-bold ${stat.accent}`}>{stat.value}+</div>
                  <div className="mt-1 text-xs font-semibold">{stat.label}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tamil Nadu Spotlight */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
              Regional Spotlight
            </span>
            <h2 className="font-display text-3xl font-bold">Tamil Nadu Handloom Treasures</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              From Pallava-era Kanchipuram Korvai silks to Karaikudi Kandangi checks and Nilgiri Toda needlework.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tamil-nadu')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-crimson)]"
          >
            Explore All Tamil Nadu Weaves
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tnHighlights.map((t) => (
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
      </section>

      {/* Pan-India Icons */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-indigo)]">
              Pan-India Collection
            </span>
            <h2 className="font-display text-3xl font-bold">Iconic Weaves Across India</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Discover Banarasi Kadwa brocades, double-ikat Patan Patola, Himalayan Kani Pashmina, and golden Muga silk.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('textiles')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-indigo)]"
          >
            Browse Full Catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {panIndiaHighlights.map((t) => (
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
      </section>

      {/* Interactive Journeys & Festival Strip */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div
          onClick={() => onNavigate('festivals')}
          className="cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--accent-crimson)]"
        >
          <div className="mb-3 inline-flex rounded-xl bg-[var(--accent-crimson)]/10 p-2.5 text-[var(--accent-crimson)]">
            <Calendar className="h-5 w-5" />
          </div>
          <h3 className="font-display text-2xl font-bold">Festival Textile Collection</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Explore ceremonial drapes for {festivals.slice(0, 3).map((f) => f.name).join(', ')}, and Muhurtham weddings.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-crimson)]">
            View Festival Guide <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('techniques')}
          className="cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--accent-zari)]"
        >
          <div className="mb-3 inline-flex rounded-xl bg-amber-500/15 p-2.5 text-[var(--accent-zari)]">
            <Award className="h-5 w-5" />
          </div>
          <h3 className="font-display text-2xl font-bold">Traditional Weaving Techniques</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Step-by-step loom breakdowns of Korvai & Petni, Double Ikat, Kadwa brocade, and Sungudi micro-knots.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-zari)]">
            Study Techniques <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('compare')}
          className="cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition hover:border-[var(--accent-indigo)]"
        >
          <div className="mb-3 inline-flex rounded-xl bg-[var(--accent-indigo)]/10 p-2.5 text-[var(--accent-indigo)]">
            <GitCompare className="h-5 w-5" />
          </div>
          <h3 className="font-display text-2xl font-bold">Side-by-Side Comparison</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Compare fibers, loom complexity, drape, GI status, and care instructions across up to 3 weaves at once.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-indigo)]">
            Open Comparison Studio <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </section>

      {/* Quick bottom shortcuts */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-6 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('artisans')}
          className="flex items-center gap-3 rounded-xl bg-[var(--bg-surface)] p-4 text-left shadow-sm transition hover:shadow"
        >
          <Users className="h-5 w-5 shrink-0 text-[var(--accent-crimson)]" />
          <div>
            <div className="text-sm font-semibold">Master Artisans</div>
            <div className="text-xs text-[var(--text-secondary)]">Meet weavers & GI custodians</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="flex items-center gap-3 rounded-xl bg-[var(--bg-surface)] p-4 text-left shadow-sm transition hover:shadow"
        >
          <Compass className="h-5 w-5 shrink-0 text-[var(--accent-zari)]" />
          <div>
            <div className="text-sm font-semibold">4,500-Year History</div>
            <div className="text-xs text-[var(--text-secondary)]">Indus Valley to Sangam & GI era</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('resources')}
          className="flex items-center gap-3 rounded-xl bg-[var(--bg-surface)] p-4 text-left shadow-sm transition hover:shadow"
        >
          <BookOpen className="h-5 w-5 shrink-0 text-[var(--accent-indigo)]" />
          <div>
            <div className="text-sm font-semibold">Learning Resources</div>
            <div className="text-xs text-[var(--text-secondary)]">Silk authenticity & weave glossary</div>
          </div>
        </button>
      </section>
    </div>
  );
}
