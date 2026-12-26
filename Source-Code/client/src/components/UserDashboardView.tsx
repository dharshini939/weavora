import { useEffect, useState } from 'react';
import { Award, BookOpen, Heart, HelpCircle, MessageSquare, Sparkles, User } from 'lucide-react';
import { api } from '../api';
import type { AppView, Textile, UserDashboardData, UserProfile } from '../types';
import { TextileCard } from './TextileCard';

export function UserDashboardView({
  currentUser,
  comparedIds,
  onNavigate,
  onSelectTextile,
  onToggleFavorite,
  onToggleCompare,
  onRequireAuth,
}: {
  currentUser: UserProfile | null;
  comparedIds: number[];
  onNavigate: (view: AppView) => void;
  onSelectTextile: (t: Textile) => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
  onRequireAuth: () => void;
}) {
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    api
      .getDashboard()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center shadow-sm">
        <User className="mx-auto h-10 w-10 text-[var(--accent-crimson)]" />
        <h2 className="font-display mt-3 text-3xl font-bold">Sign in to open your Personal Dashboard</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Track favorite textiles, quiz scores, saved learning guides, and community feedback.
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="mt-5 rounded-xl bg-[var(--accent-crimson)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
              Personal Loom Workspace
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold">Vanakkam, {currentUser.name}</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Preferred Region: <strong>{currentUser.preferredRegion}</strong> • Craft Focus:{' '}
              <strong>{currentUser.preferredCraft}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="rounded-xl border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
            >
              Edit Profile
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="rounded-xl bg-[var(--accent-crimson)] px-3.5 py-2 text-xs font-semibold text-white"
            >
              Take Heritage Quiz
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 md:grid-cols-4">
          <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              <Heart className="h-4 w-4 text-[var(--accent-crimson)]" />
              Saved Favorites
            </div>
            <div className="font-display mt-1 text-3xl font-bold">{data?.stats.favoritesCount ?? currentUser.stats?.favoritesCount ?? 0}</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              <Award className="h-4 w-4 text-[var(--accent-zari)]" />
              Best Quiz Score
            </div>
            <div className="font-display mt-1 text-3xl font-bold">{data?.stats.bestQuizScore ?? currentUser.stats?.bestQuizScore ?? 0}%</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              <BookOpen className="h-4 w-4 text-[var(--accent-indigo)]" />
              Saved Guides
            </div>
            <div className="font-display mt-1 text-3xl font-bold">{data?.stats.savedResources ?? currentUser.stats?.savedResources ?? 0}</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              <MessageSquare className="h-4 w-4 text-emerald-600" />
              Feedback Sent
            </div>
            <div className="font-display mt-1 text-3xl font-bold">{data?.stats.feedbackCount ?? currentUser.stats?.feedbackCount ?? 0}</div>
          </div>
        </div>
      </div>

      {loading && !data ? (
        <div className="p-6 text-center text-sm text-[var(--text-secondary)]">Loading dashboard insights...</div>
      ) : (
        <>
          {/* Favorites */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Your Favorite Textiles</h2>
              <button
                type="button"
                onClick={() => onNavigate('favorites')}
                className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
              >
                View All Favorites →
              </button>
            </div>
            {data && data.favorites.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.favorites.slice(0, 3).map((t) => (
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
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--text-secondary)]">
                No favorites saved yet. Click the heart icon on any textile to curate your collection.
              </div>
            )}
          </section>

          {/* Quiz history & Feedback */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display flex items-center gap-2 text-2xl font-bold">
                  <HelpCircle className="h-5 w-5 text-[var(--accent-crimson)]" />
                  Recent Quiz Attempts
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
                >
                  New Quiz
                </button>
              </div>
              {data && data.quizHistory.length > 0 ? (
                <div className="space-y-2">
                  {data.quizHistory.map((q) => (
                    <div key={q.id} className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs">
                      <div>
                        <div className="font-semibold">{q.category}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {new Date(q.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--bg-surface)] px-3 py-1 font-mono-meta font-bold text-[var(--accent-crimson)]">
                        {q.score}/{q.total} ({q.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">No quiz attempts recorded yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display flex items-center gap-2 text-2xl font-bold">
                  <MessageSquare className="h-5 w-5 text-[var(--accent-indigo)]" />
                  Your Feedback & Curator Replies
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('feedback')}
                  className="text-xs font-semibold text-[var(--accent-indigo)] hover:underline"
                >
                  Send Feedback
                </button>
              </div>
              {data && data.myFeedback.length > 0 ? (
                <div className="space-y-2.5">
                  {data.myFeedback.map((fb) => (
                    <div key={fb.id} className="rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{fb.subject}</span>
                        <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold">
                          {fb.status}
                        </span>
                      </div>
                      {fb.adminReply && (
                        <p className="mt-1.5 rounded-lg bg-[var(--bg-subtle)] p-2 text-[11px] text-[var(--text-secondary)]">
                          <strong>Curator Reply:</strong> {fb.adminReply}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">You haven’t submitted any feedback yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
