import { useMemo, useState } from 'react';
import { Award, MapPin, Search, Sparkles, Users } from 'lucide-react';
import type { Artisan, Textile } from '../types';
import { Avatar } from './Avatar';

export function ArtisansView({
  artisans,
  textiles,
  onSelectTextile,
}: {
  artisans: Artisan[];
  textiles: Textile[];
  onSelectTextile: (t: Textile) => void;
}) {
  const [query, setQuery] = useState('');
  const [tnOnly, setTnOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return artisans.filter((a) => {
      if (tnOnly && !a.isTamilNadu) return false;
      if (q) {
        const hay = [a.name, a.cluster, a.state, a.specialty, a.recognition, a.bio].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [artisans, query, tnOnly]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
          <Users className="h-3.5 w-3.5" />
          Custodians of the Loom
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Master Artisans & Weaving Clusters</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Meet the multi-generational handloom masters, dyers, and tribal embroiderers preserving Tamil Nadu and pan-Indian textile craft.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artisan name, cluster (Kanchipuram, Karaikudi, Patan...)"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>
          <button
            type="button"
            onClick={() => setTnOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              tnOnly
                ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tamil Nadu Artisans Only
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((artisan) => {
          const linked = textiles.find((t) => t.slug === artisan.textileSlug);
          return (
            <article
              key={artisan.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <Avatar name={artisan.name} hue={artisan.avatarHue} size="md" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-2xl font-bold">{artisan.name}</h3>
                      {artisan.isTamilNadu && (
                        <span className="rounded-full bg-[#9E1B24]/15 px-2 py-0.5 text-[10px] font-semibold text-[#9E1B24] dark:text-[#f08b93]">
                          Tamil Nadu
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                      {artisan.cluster}, {artisan.state}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-800 dark:text-amber-300">
                    <Award className="h-3.5 w-3.5" />
                    {artisan.recognition}
                  </span>
                  <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-meta">
                    {artisan.experienceYears} yrs experience
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">{artisan.bio}</p>

                <div className="mt-3 space-y-1 rounded-xl bg-[var(--bg-subtle)] p-3 text-xs">
                  <div><strong>Specialty:</strong> {artisan.specialty}</div>
                  <div><strong>Loom / Craft:</strong> {artisan.loomType}</div>
                  <div><strong>Signature Work:</strong> {artisan.signatureWork}</div>
                </div>
              </div>

              {linked && (
                <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectTextile(linked)}
                    className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
                  >
                    Explore {linked.name} →
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
