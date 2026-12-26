import { useState } from 'react';
import { CheckCircle2, History, MapPin } from 'lucide-react';
import type { HistoryEra } from '../types';

export function HistoryView({ eras }: { eras: HistoryEra[] }) {
  const [selectedEraId, setSelectedEraId] = useState<number | 'all'>('all');

  const visibleEras = selectedEraId === 'all' ? eras : eras.filter((e) => e.id === selectedEraId);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-zari)]">
          <History className="h-3.5 w-3.5" />
          4,500 Years of Living Craft
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Indian Textile History</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Trace Indian weaving from Indus Valley cotton fragments and Sangam-era Tamilakam looms through Pallava-Chola temple guilds to GI-protected handlooms.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedEraId('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedEraId === 'all'
                ? 'bg-[var(--accent-crimson)] text-white'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            Full Timeline ({eras.length} Eras)
          </button>
          {eras.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setSelectedEraId(e.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedEraId === e.id
                  ? 'bg-[var(--accent-crimson)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {e.period}
            </button>
          ))}
        </div>
      </div>

      <div className="relative space-y-5 pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-0.5 before:bg-[var(--accent-zari)]/50">
        {visibleEras.map((era) => (
          <article
            key={era.id}
            className="relative rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm"
          >
            <span className="absolute -left-[22px] top-7 h-4 w-4 rounded-full border-2 border-[var(--bg-surface)] bg-[var(--accent-crimson)] shadow" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-amber-500/15 px-3 py-1 font-mono-meta text-xs font-semibold text-amber-800 dark:text-amber-300">
                {era.period}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                {era.regionFocus}
              </span>
            </div>

            <h2 className="font-display mt-3 text-2xl font-bold">{era.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{era.summary}</p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Key Historical Milestones
                </div>
                <ul className="space-y-1.5 text-xs">
                  {era.keyMilestones.map((m) => (
                    <li key={m} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson)]" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Living Heirloom Textiles
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {era.linkedTextiles.map((tx) => (
                    <span
                      key={tx}
                      className="rounded-full bg-[var(--accent-crimson)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-crimson)]"
                    >
                      {tx}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
