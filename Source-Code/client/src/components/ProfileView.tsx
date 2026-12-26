import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Check, MapPin, Shield, User } from 'lucide-react';
import { api } from '../api';
import type { UserProfile } from '../types';
import { Avatar } from './Avatar';

const HUE_PRESETS = [12, 28, 42, 148, 212, 265, 330];

export function ProfileView({
  currentUser,
  onRequireAuth,
  onUserUpdated,
}: {
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onUserUpdated: (user: UserProfile) => void;
}) {
  const [name, setName] = useState(currentUser?.name || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [state, setState] = useState(currentUser?.state || '');
  const [preferredRegion, setPreferredRegion] = useState(currentUser?.preferredRegion || 'Tamil Nadu');
  const [preferredCraft, setPreferredCraft] = useState(currentUser?.preferredCraft || 'Silk');
  const [avatarHue, setAvatarHue] = useState(currentUser?.avatarHue ?? 28);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setBio(currentUser.bio);
    setCity(currentUser.city);
    setState(currentUser.state);
    setPreferredRegion(currentUser.preferredRegion);
    setPreferredCraft(currentUser.preferredCraft);
    setAvatarHue(currentUser.avatarHue);
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
        <User className="mx-auto h-10 w-10 text-[var(--accent-crimson)]" />
        <h2 className="font-display mt-3 text-2xl font-bold">Sign in to manage your Profile</h2>
        <button
          type="button"
          onClick={onRequireAuth}
          className="mt-4 rounded-xl bg-[var(--accent-crimson)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await api.updateProfile({
        name,
        bio,
        city,
        state,
        preferredRegion,
        preferredCraft,
        avatarHue,
      });
      onUserUpdated(res.user);
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={name || currentUser.name} hue={avatarHue} size="lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold">{currentUser.name}</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold">
                <Shield className="h-3 w-3 text-[var(--accent-zari)]" />
                {currentUser.role === 'admin' ? 'Curator Admin' : 'Heritage Member'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{currentUser.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
              {(currentUser.city || currentUser.state) && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                  {[currentUser.city, currentUser.state].filter(Boolean).join(', ')}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
                Joined {new Date(currentUser.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm"
      >
        <h2 className="font-display text-2xl font-bold">Edit Profile & Craft Preferences</h2>

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">{error}</div>
        )}
        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            <Check className="h-4 w-4" />
            {savedMsg}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Avatar Accent Color
          </label>
          <div className="flex flex-wrap gap-2">
            {HUE_PRESETS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setAvatarHue(h)}
                aria-label={`Select hue ${h}`}
                className={`h-8 w-8 rounded-full transition ${
                  avatarHue === h ? 'ring-2 ring-[var(--accent-crimson)] ring-offset-2' : ''
                }`}
                style={{ backgroundColor: `hsl(${h}, 68%, 42%)` }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              State
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Preferred Region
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
            Bio
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-crimson)]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[var(--accent-crimson)] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
