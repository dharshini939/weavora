import { Heart, Sparkles } from 'lucide-react';
import type { Textile, UserProfile } from '../types';
import { TextileCard } from './TextileCard';

export function FavoritesView({
  textiles,
  currentUser,
  comparedIds,
  onSelectTextile,
  onToggleFavorite,
  onToggleCompare,
  onRequireAuth,
}: {
  textiles: Textile[];
  currentUser: UserProfile | null;
  comparedIds: number[];
  onSelectTextile: (t: Textile) => void;
  onToggleFavorite: (t: Textile) => void;
  onToggleCompare: (t: Textile) => void;
  onRequireAuth: () => void;
}) {
  const favorites = textiles.filter((t) => t.isFavorite);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
          <Heart className="h-3.5 w-3.5 fill-current" />
          Curated Personal Loom
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Favorite Textile Collection</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Keep your treasured Tamil Nadu silks, cottons, and pan-Indian weaves in one personal gallery.
        </p>
      </div>

      {!currentUser ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
          <Heart className="mx-auto h-10 w-10 text-[var(--accent-crimson)]" />
          <h2 className="font-display mt-3 text-2xl font-bold">Sign in to save & sync your Favorites</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your saved weaves are stored in your Weavora account across sessions.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="mt-5 rounded-xl bg-[var(--accent-crimson)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Sign In or Register
          </button>
        </div>
      ) : favorites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
          <Sparkles className="mx-auto h-9 w-9 text-[var(--accent-zari)]" />
          <h2 className="font-display mt-3 text-2xl font-bold">Your Favorites collection is empty</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Tap the heart icon on any textile card in Indian Textiles or Tamil Nadu Collection to add it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {favorites.map((t) => (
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
      )}
    </div>
  );
}
