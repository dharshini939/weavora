import { offlineApi } from './offlineApi';
import type {
  AdminOverviewData,
  Artisan,
  CatalogSummary,
  FeedbackItem,
  FestivalItem,
  HistoryEra,
  LearningResource,
  PatternItem,
  QuizQuestion,
  QuizSubmitResult,
  Technique,
  Textile,
  UserDashboardData,
  UserProfile,
  UsersDashboardData,
} from './types';

const TOKEN_KEY = 'weavora_heritage_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function isStandaloneMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  const proto = window.location.protocol;
  return proto === 'file:' || host === 'appassets.androidplatform.net' || getStoredToken()?.startsWith('offline-user:') === true;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

async function withFallback<T>(onlineFn: () => Promise<T>, offlineFn: () => Promise<T>): Promise<T> {
  if (isStandaloneMobile()) {
    return offlineFn();
  }
  try {
    return await onlineFn();
  } catch (err) {
    // Only fall back on network errors when no backend server is reachable
    if (err instanceof TypeError) {
      return offlineFn();
    }
    throw err;
  }
}

export const api = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    city?: string;
    state?: string;
    preferredRegion?: string;
    preferredCraft?: string;
    bio?: string;
  }) =>
    withFallback(
      () => request<{ token: string; user: UserProfile }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
      () => offlineApi.register(payload)
    ),

  login: (payload: { email: string; password: string }) =>
    withFallback(
      () => request<{ token: string; user: UserProfile }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
      () => offlineApi.login(payload)
    ),

  demoLogin: (email: string) =>
    withFallback(
      () => request<{ token: string; user: UserProfile }>('/api/auth/demo-login', { method: 'POST', body: JSON.stringify({ email }) }),
      () => offlineApi.demoLogin(email)
    ),

  getMe: () =>
    withFallback(
      () => request<{ user: UserProfile }>('/api/auth/me'),
      () => offlineApi.getMe(getStoredToken())
    ),

  getSummary: () =>
    withFallback(
      () => request<CatalogSummary>('/api/catalog/summary'),
      () => offlineApi.getSummary()
    ),

  getTextiles: (params: { q?: string; category?: string; region?: string; tamilNadu?: boolean; giOnly?: boolean; festival?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.region && params.region !== 'All') qs.set('region', params.region);
    if (params.tamilNadu) qs.set('tamilNadu', 'true');
    if (params.giOnly) qs.set('giOnly', 'true');
    if (params.festival) qs.set('festival', params.festival);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(
      () => request<{ textiles: Textile[] }>(`/api/catalog/textiles${suffix}`),
      () => offlineApi.getTextiles(getStoredToken(), params)
    );
  },

  getPatterns: (params: { q?: string; category?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(
      () => request<{ patterns: PatternItem[] }>(`/api/catalog/patterns${suffix}`),
      () => offlineApi.getPatterns(params)
    );
  },

  getArtisans: (params: { q?: string; tamilNadu?: boolean } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.tamilNadu) qs.set('tamilNadu', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(
      () => request<{ artisans: Artisan[] }>(`/api/catalog/artisans${suffix}`),
      () => offlineApi.getArtisans(params)
    );
  },

  getTechniques: () =>
    withFallback(
      () => request<{ techniques: Technique[] }>('/api/catalog/techniques'),
      () => offlineApi.getTechniques()
    ),

  getHistory: () =>
    withFallback(
      () => request<{ eras: HistoryEra[] }>('/api/catalog/history'),
      () => offlineApi.getHistory()
    ),

  getFestivals: () =>
    withFallback(
      () => request<{ festivals: FestivalItem[] }>('/api/catalog/festivals'),
      () => offlineApi.getFestivals()
    ),

  getResources: () =>
    withFallback(
      () => request<{ resources: LearningResource[] }>('/api/catalog/resources'),
      () => offlineApi.getResources(getStoredToken())
    ),

  getDashboard: () =>
    withFallback(
      () => request<UserDashboardData>('/api/user/dashboard'),
      () => offlineApi.getDashboard(getStoredToken())
    ),

  getUsersDashboard: (params: { q?: string; filter?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.filter && params.filter !== 'all') qs.set('filter', params.filter);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(
      () => request<UsersDashboardData>(`/api/users/dashboard${suffix}`),
      () => offlineApi.getUsersDashboard(params)
    );
  },

  updateProfile: (payload: {
    name: string;
    bio: string;
    city: string;
    state: string;
    preferredRegion: string;
    preferredCraft: string;
    avatarHue: number;
  }) =>
    withFallback(
      () => request<{ user: UserProfile }>('/api/user/profile', { method: 'PUT', body: JSON.stringify(payload) }),
      () => offlineApi.updateProfile(getStoredToken(), payload)
    ),

  toggleFavorite: (textileId: number) =>
    withFallback(
      () => request<{ favorited: boolean; favoriteIds: number[]; count: number }>(`/api/user/favorites/${textileId}`, { method: 'POST' }),
      () => offlineApi.toggleFavorite(getStoredToken(), textileId)
    ),

  toggleResourceBookmark: (resourceId: number, completed?: boolean) =>
    withFallback(
      () =>
        request<{ bookmarked: boolean; completed: boolean }>(`/api/user/resources/${resourceId}/bookmark`, {
          method: 'POST',
          body: JSON.stringify(typeof completed === 'boolean' ? { completed } : {}),
        }),
      () => offlineApi.toggleResourceBookmark(getStoredToken(), resourceId, completed)
    ),

  getQuizQuestions: (category = 'All') =>
    withFallback(
      () => request<{ questions: QuizQuestion[] }>(`/api/quiz/questions?category=${encodeURIComponent(category)}`),
      () => offlineApi.getQuizQuestions(category)
    ),

  submitQuiz: (payload: { category: string; answers: Array<{ questionId: number; selectedIndex: number }> }) =>
    withFallback(
      () => request<QuizSubmitResult>('/api/quiz/submit', { method: 'POST', body: JSON.stringify(payload) }),
      () => offlineApi.submitQuiz(getStoredToken(), payload)
    ),

  submitFeedback: (payload: {
    userName?: string;
    userEmail?: string;
    category: string;
    rating: number;
    textileName?: string;
    subject: string;
    message: string;
  }) =>
    withFallback(
      () => request<{ feedback: FeedbackItem }>('/api/feedback', { method: 'POST', body: JSON.stringify(payload) }),
      () => offlineApi.submitFeedback(getStoredToken(), payload)
    ),

  getMyFeedback: () =>
    withFallback(
      () => request<{ feedback: FeedbackItem[] }>('/api/feedback/my'),
      () => offlineApi.getMyFeedback(getStoredToken())
    ),

  getAdminOverview: () =>
    withFallback(
      () => request<AdminOverviewData>('/api/admin/overview'),
      () => offlineApi.getAdminOverview(getStoredToken())
    ),

  createAdminTextile: (payload: Record<string, unknown>) =>
    withFallback(
      () => request<{ textile: Textile }>('/api/admin/textiles', { method: 'POST', body: JSON.stringify(payload) }),
      () => offlineApi.createAdminTextile(getStoredToken(), payload)
    ),

  updateAdminTextile: (id: number, payload: Record<string, unknown>) =>
    request<{ textile: Textile }>(`/api/admin/textiles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  deleteAdminTextile: (id: number) =>
    withFallback(
      () => request<{ deleted: boolean; id: number }>(`/api/admin/textiles/${id}`, { method: 'DELETE' }),
      () => offlineApi.deleteAdminTextile(getStoredToken(), id)
    ),

  updateAdminFeedback: (id: number, payload: { status: string; adminReply: string }) =>
    withFallback(
      () => request<{ feedback: FeedbackItem }>(`/api/admin/feedback/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
      () => offlineApi.updateAdminFeedback(getStoredToken(), id, payload)
    ),
};
