import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  GitCompare,
  Heart,
  HelpCircle,
  History,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api';
import type {
  AppView,
  Artisan,
  CatalogSummary,
  FestivalItem,
  HistoryEra,
  LearningResource,
  PatternItem,
  Technique,
  Textile,
  UserProfile,
} from './types';
import { WeaveLogo } from './components/WeaveLogo';
import { Avatar } from './components/Avatar';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { TextileCatalogView } from './components/TextileCatalogView';
import { TextileDetailModal } from './components/TextileDetailModal';
import { PatternGalleryView } from './components/PatternGalleryView';
import { TechniquesView } from './components/TechniquesView';
import { HistoryView } from './components/HistoryView';
import { IndiaTextileMapView } from './components/IndiaTextileMapView';
import { ArtisansView } from './components/ArtisansView';
import { FestivalsView } from './components/FestivalsView';
import { CompareView } from './components/CompareView';
import { QuizView } from './components/QuizView';
import { ResourcesView } from './components/ResourcesView';
import { UserDashboardView } from './components/UserDashboardView';
import { FavoritesView } from './components/FavoritesView';
import { ProfileView } from './components/ProfileView';
import { FeedbackView } from './components/FeedbackView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { UsersDashboardView } from './components/UsersDashboardView';

export function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('weavora_heritage_theme');
    return saved === 'dark';
  });

  const [view, setView] = useState<AppView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);

  const [summary, setSummary] = useState<CatalogSummary | null>(null);
  const [textiles, setTextiles] = useState<Textile[]>([]);
  const [patterns, setPatterns] = useState<PatternItem[]>([]);
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [techniques, setTechniques] = useState<Technique[]>([]);
  const [historyEras, setHistoryEras] = useState<HistoryEra[]>([]);
  const [festivals, setFestivals] = useState<FestivalItem[]>([]);
  const [resources, setResources] = useState<LearningResource[]>([]);

  const [globalQuery, setGlobalQuery] = useState('');
  const [activeTextile, setActiveTextile] = useState<Textile | null>(null);
  const [comparedIds, setComparedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [usersRefreshSignal, setUsersRefreshSignal] = useState(0);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('weavora_heritage_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const loadCatalog = useCallback(async () => {
    try {
      const [sumRes, txRes, patRes, artRes, techRes, histRes, festRes, resRes] = await Promise.all([
        api.getSummary(),
        api.getTextiles(),
        api.getPatterns(),
        api.getArtisans(),
        api.getTechniques(),
        api.getHistory(),
        api.getFestivals(),
        api.getResources(),
      ]);
      setSummary(sumRes);
      setTextiles(txRes.textiles);
      setPatterns(patRes.patterns);
      setArtisans(artRes.artisans);
      setTechniques(techRes.techniques);
      setHistoryEras(histRes.eras);
      setFestivals(festRes.festivals);
      setResources(resRes.resources);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not load textile catalog');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const restoreSession = useCallback(async () => {
    if (!getStoredToken()) return;
    try {
      const res = await api.getMe();
      setCurrentUser(res.user);
    } catch {
      setStoredToken(null);
      setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    restoreSession().then(() => loadCatalog());
  }, [restoreSession, loadCatalog]);

  function navigate(nextView: AppView) {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleAuthSuccess(token: string, user: UserProfile) {
    setStoredToken(token);
    setCurrentUser(user);
    setAuthModalMode(null);
    setUsersRefreshSignal((n) => n + 1);
    notify(`Welcome, ${user.name}!`);
    await loadCatalog();
  }

  async function handleLogout() {
    setStoredToken(null);
    setCurrentUser(null);
    if (view === 'admin' || view === 'dashboard' || view === 'profile' || view === 'favorites') {
      setView('home');
    }
    notify('Signed out.');
    await loadCatalog();
  }

  async function handleToggleFavorite(t: Textile) {
    if (!currentUser) {
      setAuthModalMode('login');
      notify('Please sign in to save textiles to your Favorites collection.');
      return;
    }
    try {
      const res = await api.toggleFavorite(t.id);
      setTextiles((prev) => prev.map((item) => (item.id === t.id ? { ...item, isFavorite: res.favorited } : item)));
      if (activeTextile?.id === t.id) {
        setActiveTextile({ ...activeTextile, isFavorite: res.favorited });
      }
      setUsersRefreshSignal((n) => n + 1);
      notify(res.favorited ? `Saved ${t.name} to Favorites.` : `Removed ${t.name} from Favorites.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update favorite');
    }
  }

  function handleToggleCompare(t: Textile) {
    setComparedIds((prev) => {
      if (prev.includes(t.id)) {
        return prev.filter((id) => id !== t.id);
      }
      if (prev.length >= 3) {
        notify('You can compare up to 3 textiles side-by-side.');
        return prev;
      }
      notify(`Added ${t.name} to Comparison Studio.`);
      return [...prev, t.id];
    });
  }

  const primaryNav: Array<{ id: AppView; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'textiles', label: 'Indian Textiles', icon: Sparkles },
    { id: 'tamil-nadu', label: 'Tamil Nadu', icon: Sparkles },
    { id: 'patterns', label: 'Patterns', icon: Compass },
    { id: 'map', label: 'India Map', icon: MapIcon },
    { id: 'techniques', label: 'Techniques', icon: Wrench },
    { id: 'history', label: 'History', icon: History },
    { id: 'artisans', label: 'Artisans', icon: Users },
    { id: 'festivals', label: 'Festivals', icon: Calendar },
    { id: 'compare', label: `Compare${comparedIds.length ? ` (${comparedIds.length})` : ''}`, icon: GitCompare },
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
    { id: 'resources', label: 'Learn', icon: BookOpen },
    { id: 'users-dashboard', label: 'Users Analytics', icon: BarChart3 },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  ];

  const favoriteCount = textiles.filter((t) => t.isFavorite).length;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="zari-border-strip h-1 w-full" />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <WeaveLogo size={34} />
            <div>
              <div className="font-display text-2xl font-bold leading-none tracking-tight">Weavora</div>
              <div className="font-mono-meta text-[10px] uppercase tracking-widest text-[var(--text-secondary)]">
                Indian Textile Heritage
              </div>
            </div>
          </button>

          {/* Desktop Action Strip */}
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => navigate('favorites')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                view === 'favorites'
                  ? 'bg-[var(--accent-crimson)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:text-[var(--accent-crimson)]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favoriteCount > 0 ? 'fill-current text-[var(--accent-crimson)]' : ''}`} />
              Favorites {favoriteCount > 0 && `(${favoriteCount})`}
            </button>

            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    view === 'dashboard'
                      ? 'bg-[var(--accent-crimson)] text-white'
                      : 'bg-[var(--bg-subtle)] hover:text-[var(--accent-crimson)]'
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </button>

                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      view === 'admin'
                        ? 'bg-[var(--accent-zari)] text-[#1F1916]'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold hover:border-[var(--accent-crimson)]"
                >
                  <Avatar name={currentUser.name} hue={currentUser.avatarHue} size="sm" />
                  <span className="max-w-[110px] truncate">{currentUser.name.split(' ')[0]}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className="rounded-xl p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-crimson)]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModalMode('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--accent-crimson)]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalMode('register')}
                  className="rounded-xl bg-[var(--accent-crimson)] px-3.5 py-2 text-xs font-semibold text-white shadow-sm"
                >
                  Register
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle color theme"
              className="rounded-xl border border-[var(--border-hairline)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-xl border border-[var(--border-hairline)] p-2"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="rounded-xl border border-[var(--border-hairline)] p-2"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav Rail */}
        <nav className="hidden border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 md:block">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--accent-crimson)] text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-4 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {primaryNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                      view === item.id
                        ? 'bg-[var(--accent-crimson)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => navigate('favorites')}
                className="flex items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold"
              >
                <Heart className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                Favorites ({favoriteCount})
              </button>
              {currentUser && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="flex items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('profile')}
                    className="flex items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold"
                  >
                    <User className="h-3.5 w-3.5" />
                    Profile
                  </button>
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => navigate('admin')}
                      className="flex items-center gap-2 rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Admin Dashboard
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="mt-3 flex gap-2 border-t border-[var(--border-hairline)] pt-3">
              {currentUser ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] py-2 text-xs font-semibold"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({currentUser.name})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthModalMode('login');
                    }}
                    className="flex-1 rounded-xl border border-[var(--border-hairline)] py-2 text-xs font-semibold"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthModalMode('register');
                    }}
                    className="flex-1 rounded-xl bg-[var(--accent-crimson)] py-2 text-xs font-semibold text-white"
                  >
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        {loading ? (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
            Loading Weavora’s Indian & Tamil Nadu handloom archive...
          </div>
        ) : (
          <>
            {view === 'home' && (
              <HomeView
                summary={summary}
                featuredTextiles={textiles}
                festivals={festivals}
                comparedIds={comparedIds}
                globalQuery={globalQuery}
                onSearchChange={setGlobalQuery}
                onSearchSubmit={() => navigate('textiles')}
                onNavigate={navigate}
                onSelectTextile={setActiveTextile}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
              />
            )}

            {view === 'textiles' && (
              <TextileCatalogView
                key={`all-${globalQuery}`}
                textiles={textiles}
                tamilNaduOnly={false}
                initialQuery={globalQuery}
                comparedIds={comparedIds}
                onSelectTextile={setActiveTextile}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
              />
            )}

            {view === 'tamil-nadu' && (
              <TextileCatalogView
                key="tamil-nadu"
                textiles={textiles}
                tamilNaduOnly
                comparedIds={comparedIds}
                onSelectTextile={setActiveTextile}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
              />
            )}

            {view === 'patterns' && <PatternGalleryView patterns={patterns} />}
            {view === 'techniques' && <TechniquesView techniques={techniques} />}
            {view === 'history' && <HistoryView eras={historyEras} />}
            {view === 'map' && <IndiaTextileMapView textiles={textiles} onSelectTextile={setActiveTextile} />}
            {view === 'artisans' && (
              <ArtisansView artisans={artisans} textiles={textiles} onSelectTextile={setActiveTextile} />
            )}
            {view === 'festivals' && (
              <FestivalsView
                festivals={festivals}
                textiles={textiles}
                comparedIds={comparedIds}
                onSelectTextile={setActiveTextile}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
              />
            )}
            {view === 'compare' && (
              <CompareView
                textiles={textiles}
                comparedIds={comparedIds}
                onSetComparedIds={setComparedIds}
                onSelectTextile={setActiveTextile}
              />
            )}
            {view === 'quiz' && (
              <QuizView
                currentUser={currentUser}
                onRequireAuth={() => setAuthModalMode('login')}
                onScoreSaved={() => {
                  restoreSession();
                  setUsersRefreshSignal((n) => n + 1);
                }}
              />
            )}
            {view === 'resources' && (
              <ResourcesView
                resources={resources}
                currentUser={currentUser}
                onRequireAuth={() => setAuthModalMode('login')}
                onResourcesChange={(next) => {
                  setResources(next);
                  setUsersRefreshSignal((n) => n + 1);
                }}
              />
            )}
            {view === 'dashboard' && (
              <UserDashboardView
                currentUser={currentUser}
                comparedIds={comparedIds}
                onNavigate={navigate}
                onSelectTextile={setActiveTextile}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                onRequireAuth={() => setAuthModalMode('login')}
              />
            )}
            {view === 'users-dashboard' && <UsersDashboardView refreshSignal={usersRefreshSignal} />}
            {view === 'favorites' && (
              <FavoritesView
                textiles={textiles}
                currentUser={currentUser}
                comparedIds={comparedIds}
                onSelectTextile={setActiveTextile}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                onRequireAuth={() => setAuthModalMode('login')}
              />
            )}
            {view === 'profile' && (
              <ProfileView
                currentUser={currentUser}
                onRequireAuth={() => setAuthModalMode('login')}
                onUserUpdated={(u) => {
                  setCurrentUser(u);
                  setUsersRefreshSignal((n) => n + 1);
                }}
              />
            )}
            {view === 'feedback' && (
              <FeedbackView
                currentUser={currentUser}
                textiles={textiles}
                onFeedbackSubmitted={() => {
                  restoreSession();
                  setUsersRefreshSignal((n) => n + 1);
                }}
              />
            )}
            {view === 'admin' && (
              <AdminDashboardView currentUser={currentUser} onCatalogChanged={loadCatalog} />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <WeaveLogo size={26} />
            <span>
              <strong className="text-[var(--text-primary)]">Weavora</strong> — Celebrating Indian Traditional Textiles & Tamil Nadu Handloom Heritage.
            </span>
          </div>
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={() => navigate('tamil-nadu')} className="hover:text-[var(--accent-crimson)]">
              Tamil Nadu Weaves
            </button>
            <button type="button" onClick={() => navigate('map')} className="hover:text-[var(--accent-crimson)]">
              India Map
            </button>
            <button type="button" onClick={() => navigate('quiz')} className="hover:text-[var(--accent-crimson)]">
              Quiz
            </button>
            <button type="button" onClick={() => navigate('users-dashboard')} className="hover:text-[var(--accent-crimson)]">
              Users Analytics
            </button>
            <button type="button" onClick={() => navigate('feedback')} className="hover:text-[var(--accent-crimson)]">
              Feedback
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {activeTextile && (
        <TextileDetailModal
          textile={activeTextile}
          isCompared={comparedIds.includes(activeTextile.id)}
          onClose={() => setActiveTextile(null)}
          onToggleFavorite={handleToggleFavorite}
          onToggleCompare={handleToggleCompare}
        />
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#1F1916] px-4 py-2.5 text-xs font-semibold text-white shadow-xl dark:bg-[#F5EFE6] dark:text-[#1F1916]">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
