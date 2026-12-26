import { useMemo, useState } from 'react';
import { Bookmark, BookOpen, CheckCircle2, Clock, Search, X } from 'lucide-react';
import { api } from '../api';
import type { LearningResource, UserProfile } from '../types';

const RESOURCE_TYPES = ['All', 'Care & Authenticity', 'Glossary', 'Guide', 'Research Digest'];

export function ResourcesView({
  resources,
  currentUser,
  onRequireAuth,
  onResourcesChange,
}: {
  resources: LearningResource[];
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onResourcesChange: (next: LearningResource[]) => void;
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [activeResource, setActiveResource] = useState<LearningResource | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (typeFilter !== 'All' && r.resourceType !== typeFilter) return false;
      if (q) {
        const hay = [r.title, r.summary, r.regionTag, r.content, ...r.keyTerms].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, query, typeFilter]);

  async function handleToggleBookmark(resItem: LearningResource) {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const updated = await api.toggleResourceBookmark(resItem.id, !resItem.completed);
      const next = resources.map((r) =>
        r.id === resItem.id ? { ...r, bookmarked: updated.bookmarked, completed: updated.completed } : r
      );
      onResourcesChange(next);
      if (activeResource?.id === resItem.id) {
        setActiveResource({ ...resItem, bookmarked: updated.bookmarked, completed: updated.completed });
      }
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-indigo)]">
          <BookOpen className="h-3.5 w-3.5" />
          Curated Study & Field Guides
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Learning Resources</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Practical guides on identifying authentic pure zari, decoding Tamil weaving terminology, natural mordant chemistry, and GI craft research.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search glossary terms, Silk Mark, natural dyes, Korvai..."
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RESOURCE_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  typeFilter === t
                    ? 'bg-[var(--accent-crimson)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((r) => (
          <article
            key={r.id}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-[var(--accent-indigo)]/10 px-2.5 py-0.5 font-semibold text-[var(--accent-indigo)]">
                  {r.resourceType}
                </span>
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {r.durationMins} min
                  </span>
                  <span>• {r.level}</span>
                </div>
              </div>

              <h3 className="font-display mt-3 text-2xl font-bold">{r.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{r.summary}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {r.keyTerms.map((term) => (
                  <span key={term} className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-meta text-[11px]">
                    {term}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
              <button
                type="button"
                onClick={() => handleToggleBookmark(r)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  r.completed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--text-secondary)] hover:text-[var(--accent-crimson)]'
                }`}
              >
                {r.completed ? <CheckCircle2 className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {r.completed ? 'Saved & Completed' : 'Save to Study List'}
              </button>

              <button
                type="button"
                onClick={() => setActiveResource(r)}
                className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
              >
                Read Full Guide →
              </button>
            </div>
          </article>
        ))}
      </div>

      {activeResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveResource(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              aria-label="Close guide"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="font-mono-meta text-xs uppercase tracking-wider text-[var(--accent-indigo)]">
              {activeResource.resourceType} • {activeResource.regionTag} • {activeResource.durationMins} min read
            </span>
            <h2 className="font-display mt-1 text-3xl font-bold">{activeResource.title}</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{activeResource.summary}</p>

            <div className="mt-4 whitespace-pre-line rounded-xl bg-[var(--bg-subtle)] p-5 text-sm leading-relaxed">
              {activeResource.content}
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => handleToggleBookmark(activeResource)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-crimson)] px-4 py-2 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                {activeResource.completed ? 'Completed ✓' : 'Mark Completed & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
