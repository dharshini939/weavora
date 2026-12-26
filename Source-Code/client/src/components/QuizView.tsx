import { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { api } from '../api';
import type { QuizQuestion, QuizSubmitResult, UserProfile } from '../types';

const QUIZ_CATEGORIES = ['All', 'Tamil Nadu Heritage', 'Pan-India Textiles', 'Techniques & Motifs'];

export function QuizView({
  currentUser,
  onRequireAuth,
  onScoreSaved,
}: {
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onScoreSaved: () => void;
}) {
  const [category, setCategory] = useState('All');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadQuestions = useCallback(async (cat: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswers({});
    try {
      const data = await api.getQuizQuestions(cat);
      setQuestions(data.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions(category);
  }, [category, loadQuestions]);

  async function handleSubmit() {
    const payloadAnswers = questions
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] }));

    if (payloadAnswers.length < questions.length) {
      setError(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await api.submitQuiz({ category, answers: payloadAnswers });
      setResult(res);
      if (res.saved) {
        onScoreSaved();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not grade quiz');
    } finally {
      setSubmitting(false);
    }
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
              <HelpCircle className="h-3.5 w-3.5" />
              Interactive Knowledge Challenge
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Indian & Tamil Nadu Textile Quiz</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Test your mastery of Korvai borders, Madurai Sungudi, GI crafts, and pan-Indian looms.
            </p>
          </div>
          {!currentUser && (
            <button
              type="button"
              onClick={onRequireAuth}
              className="rounded-xl border border-[var(--accent-crimson)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-crimson)] hover:bg-[var(--accent-crimson)]/10"
            >
              Sign in to save your rank & history
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUIZ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-[var(--accent-crimson)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          Loading heritage quiz questions...
        </div>
      ) : result ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-crimson)]/10 text-[var(--accent-crimson)]">
                  <Award className="h-9 w-9" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-zari)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {result.rank}
                  </div>
                  <h2 className="font-display text-3xl font-bold">
                    You scored {result.score} / {result.total} ({result.percentage}%)
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {result.saved
                      ? 'Attempt saved to your User Dashboard.'
                      : 'Sign in next time to record attempts on your dashboard.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => loadQuestions(category)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-crimson)] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Retake Quiz
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {result.review.map((item, idx) => (
              <div
                key={item.questionId}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm"
              >
                <div className="flex items-start gap-2.5">
                  {item.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  )}
                  <div className="flex-1">
                    <h3 className="text-sm font-bold">
                      Q{idx + 1}. {item.question}
                    </h3>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {item.options.map((opt, optIdx) => {
                        const isCorrectOpt = optIdx === item.correctIndex;
                        const isChosen = optIdx === item.selectedIndex;
                        return (
                          <div
                            key={opt}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              isCorrectOpt
                                ? 'border-emerald-500 bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-300'
                                : isChosen
                                  ? 'border-red-400 bg-red-500/10 text-red-700 dark:text-red-300'
                                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                    <p className="mt-2.5 rounded-lg bg-[var(--bg-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                      <strong>Heritage Note:</strong> {item.explanation}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>
              Answered {answeredCount} of {questions.length} questions
            </span>
            <div className="h-2 w-40 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full bg-[var(--accent-crimson)] transition-all"
                style={{ width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%` }}
              />
            </div>
          </div>

          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm"
            >
              <div className="mb-2 flex items-center justify-between text-[11px] font-mono-meta text-[var(--text-secondary)]">
                <span>
                  Question {idx + 1} • {q.category}
                </span>
                <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5">{q.difficulty}</span>
              </div>
              <h3 className="text-sm font-bold sm:text-base">{q.question}</h3>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        chosen
                          ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson)]/10 text-[var(--accent-crimson)] font-semibold'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-zari)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="rounded-xl bg-[var(--accent-crimson)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? 'Grading...' : 'Submit Quiz & View Explanations'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
