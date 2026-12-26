import { useState, type FormEvent } from 'react';
import { ShieldCheck, Sparkles, UserCheck, X } from 'lucide-react';
import { api } from '../api';
import type { UserProfile } from '../types';
import { WeaveLogo } from './WeaveLogo';

export function AuthModal({
  initialMode = 'login',
  onClose,
  onSuccess,
}: {
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (token: string, user: UserProfile) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Tamil Nadu');
  const [preferredRegion, setPreferredRegion] = useState('Tamil Nadu');
  const [preferredCraft, setPreferredCraft] = useState('Silk');
  const [bio, setBio] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password, city, state, preferredRegion, preferredCraft, bio });
      onSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo(demoEmail: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await api.demoLogin(demoEmail);
      onSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <WeaveLogo size={38} />
          <div>
            <h2 className="font-display text-2xl font-bold">
              {mode === 'login' ? 'Welcome back to Weavora' : 'Join the Weavora Heritage Archive'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Save favorite weaves, track quiz mastery, and share community feedback.
            </p>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-crimson)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'register'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-crimson)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Meera Krishnan"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-crimson)]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@weavora.in"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Madurai / Chennai"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    State
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Tamil Nadu"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    Favorite Region
                  </label>
                  <select
                    value={preferredRegion}
                    onChange={(e) => setPreferredRegion(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
                  >
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="South India">South India</option>
                    <option value="North India">North India</option>
                    <option value="West India">West India</option>
                    <option value="East & North-East">East & North-East</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    Preferred Craft
                  </label>
                  <select
                    value={preferredCraft}
                    onChange={(e) => setPreferredCraft(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
                  >
                    <option value="Silk">Silk</option>
                    <option value="Cotton">Cotton</option>
                    <option value="Brocade & Zari">Brocade & Zari</option>
                    <option value="Resist-Dyed">Resist-Dyed</option>
                    <option value="Embroidery">Embroidery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                  Short Bio (Optional)
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us what weaves or heritage crafts inspire you..."
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[var(--accent-crimson)] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In to Weavora' : 'Register & Explore'}
          </button>
        </form>

        <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
            Instant Demo Access
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('ananya@weavora.in')}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-left text-xs transition hover:border-[var(--accent-crimson)]"
            >
              <UserCheck className="h-4 w-4 shrink-0 text-[var(--accent-indigo)]" />
              <div>
                <div className="font-semibold">Ananya (Learner)</div>
                <div className="text-[11px] text-[var(--text-secondary)]">ananya@weavora.in</div>
              </div>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemo('admin@weavora.in')}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-left text-xs transition hover:border-[var(--accent-zari)]"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent-zari)]" />
              <div>
                <div className="font-semibold">Dr. Kavitha (Admin)</div>
                <div className="text-[11px] text-[var(--text-secondary)]">admin@weavora.in</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
