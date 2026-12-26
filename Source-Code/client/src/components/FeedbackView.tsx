import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageSquare, Send, Star } from 'lucide-react';
import { api } from '../api';
import type { FeedbackItem, Textile, UserProfile } from '../types';

const CATEGORIES = ['General', 'Tamil Nadu Collection', 'Textile Data Correction', 'Feature Request', 'Bug Report'];

export function FeedbackView({
  currentUser,
  textiles,
  onFeedbackSubmitted,
}: {
  currentUser: UserProfile | null;
  textiles: Textile[];
  onFeedbackSubmitted: () => void;
}) {
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [userEmail, setUserEmail] = useState(currentUser?.email || '');
  const [category, setCategory] = useState('Tamil Nadu Collection');
  const [rating, setRating] = useState(5);
  const [textileName, setTextileName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [myFeedback, setMyFeedback] = useState<FeedbackItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setUserName(currentUser.name);
      setUserEmail(currentUser.email);
      api
        .getMyFeedback()
        .then((res) => setMyFeedback(res.feedback))
        .catch(() => {});
    } else {
      setMyFeedback([]);
    }
  }, [currentUser]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await api.submitFeedback({
        userName: currentUser ? undefined : userName,
        userEmail: currentUser ? undefined : userEmail,
        category,
        rating,
        textileName,
        subject,
        message,
      });
      setSubject('');
      setMessage('');
      setTextileName('');
      setSuccessMsg('Thank you! Your feedback has been delivered to our heritage curation team.');
      if (currentUser) {
        setMyFeedback((prev) => [res.feedback, ...prev]);
      }
      onFeedbackSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit feedback');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm lg:col-span-7">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
          <MessageSquare className="h-3.5 w-3.5" />
          Community Curation & Suggestions
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold">Share Feedback with Weavora</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Suggest regional weaves to add, flag historical corrections, or rate your experience exploring Indian & Tamil Nadu textiles.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{error}</div>
        )}
        {successMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!currentUser && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Your Name</label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Your Email</label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Related Textile (Optional)
              </label>
              <select
                value={textileName}
                onChange={(e) => setTextileName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
              >
                <option value="">General Platform</option>
                {textiles.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Experience Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1"
                >
                  <Star
                    className={`h-6 w-6 transition ${
                      star <= rating ? 'fill-[var(--accent-zari)] text-[var(--accent-zari)]' : 'text-[var(--text-secondary)]/40'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold">{rating} / 5</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Subject</label>
            <input
              type="text"
              required
              minLength={3}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Add Woraiyur cotton sarees to Tamil Nadu collection"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Message</label>
            <textarea
              required
              minLength={8}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details, historical references, or suggestions..."
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-crimson)] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm lg:col-span-5">
        <h2 className="font-display text-2xl font-bold">Your Submitted Feedback</h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Track curator status updates and replies on your suggestions.
        </p>

        <div className="mt-4 space-y-3">
          {!currentUser ? (
            <div className="rounded-xl bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-secondary)]">
              Sign in to view your submitted feedback history and admin curator replies.
            </div>
          ) : myFeedback.length === 0 ? (
            <div className="rounded-xl bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-secondary)]">
              No feedback submitted yet. Use the form to share your thoughts!
            </div>
          ) : (
            myFeedback.map((fb) => (
              <div key={fb.id} className="rounded-xl border border-[var(--border-hairline)] p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{fb.subject}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      fb.status === 'Resolved'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : fb.status === 'Reviewed'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {fb.status}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  {fb.category} • {fb.rating}/5 ★ {fb.textileName ? `• ${fb.textileName}` : ''}
                </div>
                <p className="mt-2 leading-relaxed">{fb.message}</p>
                {fb.adminReply && (
                  <div className="mt-2.5 rounded-lg bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                    <strong>Curator Response:</strong> {fb.adminReply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
