import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Award, Layers, MessageSquare, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { api } from '../api';
import type { AdminOverviewData, UserProfile } from '../types';

export function AdminDashboardView({
  currentUser,
  onCatalogChanged,
}: {
  currentUser: UserProfile | null;
  onCatalogChanged: () => void;
}) {
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'textiles' | 'feedback' | 'users'>('textiles');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add textile form
  const [name, setName] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [originState, setOriginState] = useState('Tamil Nadu');
  const [category, setCategory] = useState('Cotton');
  const [fiber, setFiber] = useState('');
  const [techniqueName, setTechniqueName] = useState('');
  const [giTagged, setGiTagged] = useState(true);
  const [giYear, setGiYear] = useState('2024');
  const [shortDescription, setShortDescription] = useState('');

  // Feedback reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<number, { status: string; adminReply: string }>>({});

  const loadOverview = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
      const drafts: Record<number, { status: string; adminReply: string }> = {};
      for (const fb of data.feedback) {
        drafts[fb.id] = { status: fb.status, adminReply: fb.adminReply || '' };
      }
      setReplyDrafts(drafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin dashboard');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[var(--accent-zari)]" />
        <h2 className="font-display mt-3 text-2xl font-bold">Admin Curator Access Required</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Sign in with the Admin demo account (<code>admin@weavora.in</code>) to manage textiles, feedback, and user analytics.
        </p>
      </div>
    );
  }

  async function handleAddTextile(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.createAdminTextile({
        name,
        originCity,
        originState,
        category,
        fiber: fiber || 'Pure Handloom Yarn',
        techniqueName: techniqueName || 'Traditional Pit-Loom Weave',
        giTagged,
        giYear,
        shortDescription,
      });
      setName('');
      setOriginCity('');
      setFiber('');
      setTechniqueName('');
      setShortDescription('');
      setNotice(`Added "${name}" to the live archive.`);
      await loadOverview();
      onCatalogChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add textile');
    }
  }

  async function handleDeleteTextile(id: number, textileName: string) {
    setError(null);
    setNotice(null);
    try {
      await api.deleteAdminTextile(id);
      setNotice(`Removed "${textileName}" from the catalog.`);
      await loadOverview();
      onCatalogChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete textile');
    }
  }

  async function handleSaveFeedback(id: number) {
    const draft = replyDrafts[id];
    if (!draft) return;
    setError(null);
    setNotice(null);
    try {
      await api.updateAdminFeedback(id, draft);
      setNotice('Feedback status and curator reply updated.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update feedback');
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-zari)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Curator Control Center
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Weavora Admin Dashboard</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Curate Indian & Tamil Nadu textiles, moderate community feedback, and monitor platform learning activity.
            </p>
          </div>
        </div>

        {overview && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Textiles', val: overview.metrics.totalTextiles },
              { label: 'Tamil Nadu', val: overview.metrics.tamilNaduTextiles },
              { label: 'Registered Users', val: overview.metrics.totalUsers },
              { label: 'Saved Favorites', val: overview.metrics.totalFavorites },
              { label: 'Avg Quiz Score', val: `${overview.metrics.avgQuizScore}%` },
              { label: 'Pending Feedback', val: overview.metrics.pendingFeedback },
            ].map((m) => (
              <div key={m.label} className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
                <div className="font-display text-2xl font-bold text-[var(--accent-crimson)]">{m.val}</div>
                <div className="text-[11px] font-semibold text-[var(--text-secondary)]">{m.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('textiles')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === 'textiles' ? 'bg-[var(--accent-crimson)] text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Manage Textiles
          </button>
          <button
            type="button"
            onClick={() => setTab('feedback')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === 'feedback' ? 'bg-[var(--accent-crimson)] text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Feedback Queue ({overview?.feedback.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === 'users' ? 'bg-[var(--accent-crimson)] text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Users & Quiz Stats
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {loading && !overview ? (
        <div className="p-8 text-center text-sm text-[var(--text-secondary)]">Loading admin telemetry...</div>
      ) : (
        <>
          {tab === 'textiles' && overview && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddTextile}
                className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm lg:col-span-5"
              >
                <h2 className="font-display flex items-center gap-2 text-2xl font-bold">
                  <Plus className="h-5 w-5 text-[var(--accent-crimson)]" />
                  Add New Heritage Textile
                </h2>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Textile Name (e.g., Woraiyur Cotton)"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    placeholder="City / Cluster"
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={originState}
                    onChange={(e) => setOriginState(e.target.value)}
                    placeholder="State (e.g., Tamil Nadu)"
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
                  >
                    <option value="Silk">Silk</option>
                    <option value="Cotton">Cotton</option>
                    <option value="Brocade & Zari">Brocade & Zari</option>
                    <option value="Resist-Dyed">Resist-Dyed</option>
                    <option value="Wool & Shawl">Wool & Shawl</option>
                    <option value="Embroidery">Embroidery</option>
                    <option value="Durrie & Floor">Durrie & Floor</option>
                  </select>
                  <input
                    type="text"
                    value={fiber}
                    onChange={(e) => setFiber(e.target.value)}
                    placeholder="Fiber (e.g., 80s Cotton)"
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={techniqueName}
                  onChange={(e) => setTechniqueName(e.target.value)}
                  placeholder="Weaving Technique"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
                <div className="flex items-center gap-3 text-xs">
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input type="checkbox" checked={giTagged} onChange={(e) => setGiTagged(e.target.checked)} />
                    GI Tagged
                  </label>
                  {giTagged && (
                    <input
                      type="text"
                      value={giYear}
                      onChange={(e) => setGiYear(e.target.value)}
                      placeholder="GI Year"
                      className="w-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs"
                    />
                  )}
                </div>
                <textarea
                  rows={3}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Short cultural & craft description..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[var(--accent-crimson)] py-2.5 text-sm font-semibold text-white"
                >
                  Publish to Catalog
                </button>
              </form>

              <div className="space-y-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm lg:col-span-7">
                <h2 className="font-display text-2xl font-bold">Catalog Entries ({overview.textiles.length})</h2>
                <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
                  {overview.textiles.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                          <span>{t.name}</span>
                          {t.isTamilNadu && (
                            <span className="rounded bg-[#9E1B24]/15 px-1.5 py-0.5 text-[10px] text-[#9E1B24]">TN</span>
                          )}
                          {t.giTagged && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-800 dark:text-amber-300">
                              <Award className="h-2.5 w-2.5" />
                              GI
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {t.originCity}, {t.originState} • {t.category}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteTextile(t.id, t.name)}
                        className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${t.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'feedback' && overview && (
            <div className="space-y-4">
              {overview.feedback.map((fb) => {
                const draft = replyDrafts[fb.id] || { status: fb.status, adminReply: fb.adminReply || '' };
                return (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold">{fb.subject}</h3>
                        <p className="text-xs text-[var(--text-secondary)]">
                          From {fb.userName} ({fb.userEmail}) • {fb.category} • {fb.rating}/5 ★
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-semibold">
                        {fb.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed">{fb.message}</p>

                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [fb.id]: { ...draft, status: e.target.value },
                          }))
                        }
                        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <input
                        type="text"
                        value={draft.adminReply}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [fb.id]: { ...draft, adminReply: e.target.value },
                          }))
                        }
                        placeholder="Write curator reply..."
                        className="flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveFeedback(fb.id)}
                        className="rounded-xl bg-[var(--accent-crimson)] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'users' && overview && (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="p-3.5">Member</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">Preferred Region</th>
                    <th className="p-3.5">Favorites</th>
                    <th className="p-3.5">Quizzes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {overview.users.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3.5">
                        <div className="font-semibold">{u.name}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{u.email}</div>
                      </td>
                      <td className="p-3.5 capitalize">{u.role}</td>
                      <td className="p-3.5">{[u.city, u.state].filter(Boolean).join(', ') || '—'}</td>
                      <td className="p-3.5">{u.preferredRegion}</td>
                      <td className="p-3.5 font-mono-meta">{u.favoritesCount}</td>
                      <td className="p-3.5 font-mono-meta">{u.quizCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
