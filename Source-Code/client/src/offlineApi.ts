import {
  SEED_ARTISANS,
  SEED_FESTIVALS,
  SEED_HISTORY,
  SEED_PATTERNS,
  SEED_QUIZ_QUESTIONS,
  SEED_RESOURCES,
  SEED_TECHNIQUES,
  SEED_TEXTILES,
} from './offlineData';
import type {
  AdminOverviewData,
  Artisan,
  CatalogSummary,
  FeedbackItem,
  FestivalItem,
  HistoryEra,
  LearningResource,
  PatternItem,
  QuizAttempt,
  QuizQuestion,
  QuizSubmitResult,
  Technique,
  Textile,
  UserDashboardData,
  UserProfile,
  UsersDashboardData,
} from './types';

const STORE_KEY = 'weavora_offline_store_v1';

interface StoredUser extends UserProfile {
  password: string;
}

interface OfflineActivityLog {
  userId: number;
  action: string;
  createdAt: string;
}

interface OfflineStore {
  users: StoredUser[];
  textiles: Textile[];
  favoritesByUser: Record<number, number[]>;
  quizAttemptsByUser: Record<number, QuizAttempt[]>;
  resourceBookmarksByUser: Record<number, Record<number, boolean>>;
  feedback: Array<FeedbackItem & { userId: number | null }>;
  activityLogs?: OfflineActivityLog[];
  nextUserId: number;
  nextTextileId: number;
  nextAttemptId: number;
  nextFeedbackId: number;
}

function buildInitialStore(): OfflineStore {
  const now = new Date().toISOString();
  const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

  const users: StoredUser[] = [
    {
      id: 1,
      name: 'Ananya Sundaram',
      email: 'ananya@weavora.in',
      password: 'weavora123',
      role: 'user',
      bio: 'Textile researcher & handloom enthusiast documenting Kanchipuram Korvai borders and Madurai Sungudi natural dyes.',
      city: 'Chennai',
      state: 'Tamil Nadu',
      preferredRegion: 'Tamil Nadu',
      preferredCraft: 'Silk',
      avatarHue: 28,
      lastActiveAt: daysAgo(2),
      createdAt: daysAgo(21),
    },
    {
      id: 2,
      name: 'Dr. Kavitha Ramanathan',
      email: 'admin@weavora.in',
      password: 'admin123',
      role: 'admin',
      bio: 'Chief Archivist & Handloom Heritage Curator at Weavora India.',
      city: 'Kanchipuram',
      state: 'Tamil Nadu',
      preferredRegion: 'Tamil Nadu',
      preferredCraft: 'Brocade & Zari',
      avatarHue: 218,
      lastActiveAt: daysAgo(45),
      createdAt: daysAgo(45),
    },
  ];

  const textiles: Textile[] = SEED_TEXTILES.map((t, idx) => ({
    id: idx + 1,
    slug: t.slug,
    name: t.name,
    originState: t.origin_state,
    originCity: t.origin_city,
    region: t.region,
    isTamilNadu: Boolean(t.is_tamil_nadu),
    category: t.category,
    giTagged: Boolean(t.gi_tagged),
    giYear: t.gi_year,
    fiber: t.fiber,
    loomType: t.loom_type,
    techniqueName: t.technique_name,
    dyeType: t.dye_type,
    textureDrape: t.texture_drape,
    weightGsm: t.weight_gsm,
    priceRange: t.price_range,
    motifStyle: t.motif_style,
    motifs: t.motifs,
    colors: t.colors,
    festivals: t.festivals,
    careInstructions: t.care_instructions,
    shortDescription: t.short_description,
    historyNote: t.history_note,
    mapX: t.map_x,
    mapY: t.map_y,
    featured: Boolean(t.featured),
    isFavorite: false,
    createdAt: now,
  }));

  return {
    users,
    textiles,
    favoritesByUser: { 1: [1, 2, 3, 12] },
    quizAttemptsByUser: {
      1: [
        {
          id: 1,
          category: 'Tamil Nadu Heritage',
          score: 4,
          total: 5,
          percentage: 80,
          createdAt: daysAgo(2),
        },
      ],
    },
    resourceBookmarksByUser: { 1: { 1: true } },
    feedback: [
      {
        id: 1,
        userId: 1,
        userName: 'Ananya Sundaram',
        userEmail: 'ananya@weavora.in',
        category: 'Tamil Nadu Collection',
        rating: 5,
        textileName: 'Kanchipuram Silk (Kanjeevaram)',
        subject: 'Love the Korvai diagram & Tamil Nadu GI details',
        message:
          'The interactive explanation of Korvai vs Petni is super clear for textile design students. Would love to also see Paramakudi cotton weaves in a future update!',
        status: 'Reviewed',
        adminReply: 'Thank you Ananya! Paramakudi cotton and Woraiyur sarees are queued for our next Tamil Nadu archive expansion.',
        createdAt: daysAgo(2),
      },
      {
        id: 2,
        userId: null,
        userName: 'Karthik Balaji',
        userEmail: 'karthik@craftmail.in',
        category: 'Feature Request',
        rating: 4,
        textileName: 'Chettinad Cotton (Kandangi)',
        subject: 'Add care video link for starched Kandangi sarees',
        message:
          'Really helpful comparison table between Kandangi and Negamam cotton. Adding a quick rice-starch preparation note would make it even better.',
        status: 'Pending',
        adminReply: '',
        createdAt: daysAgo(1),
      },
    ],
    nextUserId: 3,
    nextTextileId: textiles.length + 1,
    nextAttemptId: 2,
    nextFeedbackId: 3,
    activityLogs: [
      { userId: 1, action: 'register', createdAt: daysAgo(21) },
      { userId: 1, action: 'resource_bookmark', createdAt: daysAgo(4) },
      { userId: 1, action: 'favorite', createdAt: daysAgo(3) },
      { userId: 1, action: 'quiz_submit', createdAt: daysAgo(2) },
      { userId: 1, action: 'feedback', createdAt: daysAgo(2) },
      { userId: 2, action: 'register', createdAt: daysAgo(45) },
    ],
  };
}

function loadStore(): OfflineStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw) as OfflineStore;
  } catch {
    // ignore corrupted storage
  }
  const initial = buildInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(store: OfflineStore) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function makeOfflineToken(userId: number): string {
  return `offline-user:${userId}`;
}

function getCurrentUser(store: OfflineStore, token: string | null): StoredUser | null {
  if (!token || !token.startsWith('offline-user:')) return null;
  const id = Number(token.split(':')[1]);
  return store.users.find((u) => u.id === id) || null;
}

function sanitizeUser(store: OfflineStore, u: StoredUser): UserProfile {
  const favCount = (store.favoritesByUser[u.id] || []).length;
  const attempts = store.quizAttemptsByUser[u.id] || [];
  const bestQuizScore = attempts.reduce((m, a) => Math.max(m, a.percentage), 0);
  const savedResources = Object.keys(store.resourceBookmarksByUser[u.id] || {}).length;
  const feedbackCount = store.feedback.filter((f) => f.userId === u.id).length;

  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    bio: u.bio,
    city: u.city,
    state: u.state,
    preferredRegion: u.preferredRegion,
    preferredCraft: u.preferredCraft,
    avatarHue: u.avatarHue,
    createdAt: u.createdAt,
    stats: {
      favoritesCount: favCount,
      quizzesTaken: attempts.length,
      bestQuizScore,
      savedResources,
      feedbackCount,
    },
  };
}

function applyFavorites(store: OfflineStore, userId: number | null): Textile[] {
  const favSet = new Set(userId ? store.favoritesByUser[userId] || [] : []);
  return store.textiles.map((t) => ({ ...t, isFavorite: favSet.has(t.id) }));
}

export const offlineApi = {
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    city?: string;
    state?: string;
    preferredRegion?: string;
    preferredCraft?: string;
    bio?: string;
  }) => {
    const store = loadStore();
    const cleanName = payload.name.trim();
    const cleanEmail = payload.email.trim().toLowerCase();
    if (cleanName.length < 2) throw new Error('Full name must be at least 2 characters.');
    if (!cleanEmail.includes('@')) throw new Error('Please provide a valid email address.');
    if (payload.password.length < 6) throw new Error('Password must be at least 6 characters.');
    if (store.users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const nowIso = new Date().toISOString();
    const newUser: StoredUser = {
      id: store.nextUserId++,
      name: cleanName,
      email: cleanEmail,
      password: payload.password,
      role: 'user',
      bio: (payload.bio || '').trim(),
      city: (payload.city || '').trim(),
      state: (payload.state || 'Tamil Nadu').trim(),
      preferredRegion: payload.preferredRegion || 'Tamil Nadu',
      preferredCraft: payload.preferredCraft || 'Silk',
      avatarHue: (cleanName.length * 37) % 360,
      lastActiveAt: nowIso,
      createdAt: nowIso,
    };
    store.users.push(newUser);
    store.activityLogs = store.activityLogs || [];
    store.activityLogs.push({ userId: newUser.id, action: 'register', createdAt: nowIso });
    saveStore(store);
    return { token: makeOfflineToken(newUser.id), user: sanitizeUser(store, newUser) };
  },

  login: async (payload: { email: string; password: string }) => {
    const store = loadStore();
    const cleanEmail = payload.email.trim().toLowerCase();
    const found = store.users.find((u) => u.email === cleanEmail && u.password === payload.password);
    if (!found) throw new Error('Invalid email or password.');
    const nowIso = new Date().toISOString();
    found.lastActiveAt = nowIso;
    store.activityLogs = store.activityLogs || [];
    store.activityLogs.push({ userId: found.id, action: 'login', createdAt: nowIso });
    saveStore(store);
    return { token: makeOfflineToken(found.id), user: sanitizeUser(store, found) };
  },

  demoLogin: async (email: string) => {
    const store = loadStore();
    const found = store.users.find((u) => u.email === email.trim().toLowerCase());
    if (!found) throw new Error('Demo account not found.');
    const nowIso = new Date().toISOString();
    found.lastActiveAt = nowIso;
    store.activityLogs = store.activityLogs || [];
    store.activityLogs.push({ userId: found.id, action: 'login', createdAt: nowIso });
    saveStore(store);
    return { token: makeOfflineToken(found.id), user: sanitizeUser(store, found) };
  },

  getMe: async (token: string | null) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user) throw new Error('Session expired.');
    return { user: sanitizeUser(store, user) };
  },

  getSummary: async (): Promise<CatalogSummary> => {
    const store = loadStore();
    const states = new Set(store.textiles.map((t) => t.originState));
    return {
      totalTextiles: store.textiles.length,
      tamilNaduTextiles: store.textiles.filter((t) => t.isTamilNadu).length,
      giTaggedCount: store.textiles.filter((t) => t.giTagged).length,
      totalPatterns: SEED_PATTERNS.length,
      totalArtisans: SEED_ARTISANS.length,
      statesCount: states.size,
    };
  },

  getTextiles: async (
    token: string | null,
    params: { q?: string; category?: string; region?: string; tamilNadu?: boolean; giOnly?: boolean; festival?: string } = {}
  ) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    const search = (params.q || '').trim().toLowerCase();
    const list = applyFavorites(store, user?.id ?? null).filter((t) => {
      if (params.tamilNadu && !t.isTamilNadu) return false;
      if (params.giOnly && !t.giTagged) return false;
      if (params.category && params.category !== 'All' && t.category !== params.category) return false;
      if (params.region && params.region !== 'All' && t.region !== params.region) return false;
      if (params.festival && !t.festivals.some((f) => f.toLowerCase().includes(params.festival!.toLowerCase()))) return false;
      if (search) {
        const hay = [t.name, t.originState, t.originCity, t.category, t.fiber, t.techniqueName, t.motifStyle, t.shortDescription, ...t.motifs]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    return { textiles: list };
  },

  getPatterns: async (params: { q?: string; category?: string } = {}): Promise<{ patterns: PatternItem[] }> => {
    const search = (params.q || '').trim().toLowerCase();
    const patterns: PatternItem[] = SEED_PATTERNS.map((p, idx) => ({
      id: idx + 1,
      slug: p.slug,
      name: p.name,
      localName: p.local_name,
      originRegion: p.origin_region,
      category: p.category,
      svgKey: p.svg_key,
      symbolism: p.symbolism,
      technique: p.technique,
      era: p.era,
      associatedTextiles: p.associated_textiles,
      palette: p.palette,
      weaveNotes: p.weave_notes,
      description: p.description,
    })).filter((p) => {
      if (params.category && params.category !== 'All' && p.category !== params.category) return false;
      if (search) {
        const hay = [p.name, p.localName, p.originRegion, p.symbolism, p.technique].join(' ').toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    return { patterns };
  },

  getArtisans: async (params: { q?: string; tamilNadu?: boolean } = {}): Promise<{ artisans: Artisan[] }> => {
    const search = (params.q || '').trim().toLowerCase();
    const artisans: Artisan[] = SEED_ARTISANS.map((a, idx) => ({
      id: idx + 1,
      name: a.name,
      cluster: a.cluster,
      state: a.state,
      isTamilNadu: Boolean(a.is_tamil_nadu),
      specialty: a.specialty,
      experienceYears: a.experience_years,
      recognition: a.recognition,
      loomType: a.loom_type,
      bio: a.bio,
      signatureWork: a.signature_work,
      avatarHue: a.avatar_hue,
      textileSlug: a.textile_slug,
    })).filter((a) => {
      if (params.tamilNadu && !a.isTamilNadu) return false;
      if (search) {
        const hay = [a.name, a.cluster, a.state, a.specialty, a.bio].join(' ').toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    return { artisans };
  },

  getTechniques: async (): Promise<{ techniques: Technique[] }> => ({
    techniques: SEED_TECHNIQUES.map((t, idx) => ({
      id: idx + 1,
      slug: t.slug,
      name: t.name,
      region: t.region,
      loomType: t.loom_type,
      complexity: t.complexity,
      timePerPiece: t.time_per_piece,
      summary: t.summary,
      steps: t.steps,
      associatedTextiles: t.associated_textiles,
      svgDiagramKey: t.svg_diagram_key,
    })),
  }),

  getHistory: async (): Promise<{ eras: HistoryEra[] }> => ({
    eras: SEED_HISTORY.map((h, idx) => ({
      id: idx + 1,
      period: h.period,
      title: h.title,
      regionFocus: h.region_focus,
      summary: h.summary,
      keyMilestones: h.key_milestones,
      linkedTextiles: h.linked_textiles,
      sortOrder: h.sort_order,
    })),
  }),

  getFestivals: async (): Promise<{ festivals: FestivalItem[] }> => ({
    festivals: SEED_FESTIVALS.map((f, idx) => ({
      id: idx + 1,
      slug: f.slug,
      name: f.name,
      region: f.region,
      season: f.season,
      auspiciousColors: f.auspicious_colors,
      culturalSignificance: f.cultural_significance,
      stylingNotes: f.styling_notes,
      textileSlugs: f.textile_slugs,
    })),
  }),

  getResources: async (token: string | null): Promise<{ resources: LearningResource[] }> => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    const bm = user ? store.resourceBookmarksByUser[user.id] || {} : {};
    return {
      resources: SEED_RESOURCES.map((r, idx) => {
        const id = idx + 1;
        return {
          id,
          title: r.title,
          resourceType: r.resource_type,
          level: r.level,
          durationMins: r.duration_mins,
          regionTag: r.region_tag,
          summary: r.summary,
          content: r.content,
          keyTerms: r.key_terms,
          bookmarked: Boolean(bm[id] !== undefined),
          completed: Boolean(bm[id]),
        };
      }),
    };
  },

  getDashboard: async (token: string | null): Promise<UserDashboardData> => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user) throw new Error('Authentication required.');
    const sanitized = sanitizeUser(store, user);
    const all = applyFavorites(store, user.id);
    const favorites = all.filter((t) => t.isFavorite);
    const quizHistory = store.quizAttemptsByUser[user.id] || [];
    const { resources } = await offlineApi.getResources(token);
    const savedResources = resources.filter((r) => r.bookmarked);
    const myFeedback = store.feedback.filter((f) => f.userId === user.id);
    const recommendations = all.filter((t) => t.isTamilNadu || t.region === user.preferredRegion).slice(0, 4);

    return {
      stats: sanitized.stats!,
      favorites,
      quizHistory,
      savedResources,
      myFeedback,
      recommendations,
    };
  },

  updateProfile: async (
    token: string | null,
    payload: {
      name: string;
      bio: string;
      city: string;
      state: string;
      preferredRegion: string;
      preferredCraft: string;
      avatarHue: number;
    }
  ) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user) throw new Error('Authentication required.');
    if (payload.name.trim().length < 2) throw new Error('Name must be at least 2 characters.');
    user.name = payload.name.trim();
    user.bio = payload.bio.trim();
    user.city = payload.city.trim();
    user.state = payload.state.trim();
    user.preferredRegion = payload.preferredRegion;
    user.preferredCraft = payload.preferredCraft;
    user.avatarHue = payload.avatarHue;
    saveStore(store);
    return { user: sanitizeUser(store, user) };
  },

  toggleFavorite: async (token: string | null, textileId: number) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user) throw new Error('Authentication required.');
    const current = store.favoritesByUser[user.id] || [];
    const exists = current.includes(textileId);
    const next = exists ? current.filter((id) => id !== textileId) : [textileId, ...current];
    store.favoritesByUser[user.id] = next;
    saveStore(store);
    return { favorited: !exists, favoriteIds: next, count: next.length };
  },

  toggleResourceBookmark: async (token: string | null, resourceId: number, completed?: boolean) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user) throw new Error('Authentication required.');
    const bm = store.resourceBookmarksByUser[user.id] || {};
    const exists = bm[resourceId] !== undefined;
    if (exists && typeof completed !== 'boolean') {
      delete bm[resourceId];
      store.resourceBookmarksByUser[user.id] = bm;
      saveStore(store);
      return { bookmarked: false, completed: false };
    }
    const nextCompleted = typeof completed === 'boolean' ? completed : true;
    bm[resourceId] = nextCompleted;
    store.resourceBookmarksByUser[user.id] = bm;
    saveStore(store);
    return { bookmarked: true, completed: nextCompleted };
  },

  getQuizQuestions: async (category = 'All'): Promise<{ questions: QuizQuestion[] }> => {
    const list = SEED_QUIZ_QUESTIONS.map((q, idx) => ({
      id: idx + 1,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      options: q.options,
    })).filter((q) => category === 'All' || q.category === category);
    return { questions: list };
  },

  submitQuiz: async (
    token: string | null,
    payload: { category: string; answers: Array<{ questionId: number; selectedIndex: number }> }
  ): Promise<QuizSubmitResult> => {
    const store = loadStore();
    const user = getCurrentUser(store, token);

    let score = 0;
    const review = payload.answers
      .map((ans) => {
        const q = SEED_QUIZ_QUESTIONS[ans.questionId - 1];
        if (!q) return null;
        const isCorrect = ans.selectedIndex === q.correct_index;
        if (isCorrect) score += 1;
        return {
          questionId: ans.questionId,
          question: q.question,
          options: q.options,
          selectedIndex: ans.selectedIndex,
          correctIndex: q.correct_index,
          isCorrect,
          explanation: q.explanation,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const total = review.length || 1;
    const percentage = Math.round((score / total) * 100);
    const rank =
      percentage >= 90
        ? 'Royal Loom Archivist'
        : percentage >= 70
          ? 'Master Korvai Weaver'
          : percentage >= 50
            ? 'Journeyman Dyer'
            : 'Apprentice Spinner';

    let attemptId: number | null = null;
    if (user) {
      attemptId = store.nextAttemptId++;
      const list = store.quizAttemptsByUser[user.id] || [];
      list.unshift({
        id: attemptId,
        category: payload.category,
        score,
        total,
        percentage,
        createdAt: new Date().toISOString(),
      });
      store.quizAttemptsByUser[user.id] = list;
      saveStore(store);
    }

    return { attemptId, score, total, percentage, rank, saved: Boolean(user), review };
  },

  submitFeedback: async (
    token: string | null,
    payload: {
      userName?: string;
      userEmail?: string;
      category: string;
      rating: number;
      textileName?: string;
      subject: string;
      message: string;
    }
  ) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    const item = {
      id: store.nextFeedbackId++,
      userId: user?.id ?? null,
      userName: user ? user.name : (payload.userName || 'Guest').trim(),
      userEmail: user ? user.email : (payload.userEmail || 'guest@weavora.in').trim(),
      category: payload.category,
      rating: payload.rating,
      textileName: payload.textileName || '',
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'Pending' as const,
      adminReply: '',
      createdAt: new Date().toISOString(),
    };
    store.feedback.unshift(item);
    saveStore(store);
    return { feedback: item };
  },

  getMyFeedback: async (token: string | null) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user) throw new Error('Authentication required.');
    return { feedback: store.feedback.filter((f) => f.userId === user.id) };
  },

  getAdminOverview: async (token: string | null): Promise<AdminOverviewData> => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user || user.role !== 'admin') throw new Error('Admin privileges required.');

    const allAttempts = Object.values(store.quizAttemptsByUser).flat();
    const avgQuizScore = allAttempts.length
      ? Math.round(allAttempts.reduce((s, a) => s + a.percentage, 0) / allAttempts.length)
      : 0;
    const totalFavorites = Object.values(store.favoritesByUser).reduce((s, arr) => s + arr.length, 0);

    return {
      metrics: {
        totalUsers: store.users.length,
        totalTextiles: store.textiles.length,
        tamilNaduTextiles: store.textiles.filter((t) => t.isTamilNadu).length,
        totalFavorites,
        quizAttempts: allAttempts.length,
        avgQuizScore,
        pendingFeedback: store.feedback.filter((f) => f.status === 'Pending').length,
      },
      users: store.users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        city: u.city,
        state: u.state,
        preferredRegion: u.preferredRegion,
        createdAt: u.createdAt,
        favoritesCount: (store.favoritesByUser[u.id] || []).length,
        quizCount: (store.quizAttemptsByUser[u.id] || []).length,
      })),
      feedback: store.feedback,
      textiles: store.textiles,
    };
  },

  createAdminTextile: async (token: string | null, payload: Record<string, unknown>) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user || user.role !== 'admin') throw new Error('Admin privileges required.');

    const name = String(payload.name || '').trim();
    const originCity = String(payload.originCity || '').trim();
    const originState = String(payload.originState || '').trim();
    const isTamilNadu = originState.toLowerCase() === 'tamil nadu';
    const created: Textile = {
      id: store.nextTextileId++,
      slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-3)}`,
      name,
      originState,
      originCity,
      region: isTamilNadu ? 'Tamil Nadu' : 'South India',
      isTamilNadu,
      category: String(payload.category || 'Cotton'),
      giTagged: Boolean(payload.giTagged),
      giYear: String(payload.giYear || ''),
      fiber: String(payload.fiber || 'Pure Handloom Yarn'),
      loomType: 'Traditional Pit Loom',
      techniqueName: String(payload.techniqueName || 'Handloom Interlock Weave'),
      dyeType: 'Natural & Vat Dyes',
      textureDrape: 'Supple handwoven drape',
      weightGsm: '400 - 550g',
      priceRange: 'INR 2,500 - 15,000',
      motifStyle: 'Traditional Border',
      motifs: ['Traditional Border'],
      colors: [
        { name: 'Heritage Crimson', hex: '#9E1B24' },
        { name: 'Handloom Gold', hex: '#D49B27' },
      ],
      festivals: ['Pongal', 'Deepavali'],
      careInstructions: 'Gentle cold wash or dry clean; dry in shade.',
      shortDescription: String(payload.shortDescription || `${name} handwoven heritage textile from ${originCity}, ${originState}.`),
      historyNote: `Preserved by traditional weaving guilds of ${originCity}, ${originState}.`,
      mapX: isTamilNadu ? 39.5 : 48,
      mapY: isTamilNadu ? 83.5 : 50,
      featured: false,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };
    store.textiles.unshift(created);
    saveStore(store);
    return { textile: created };
  },

  deleteAdminTextile: async (token: string | null, id: number) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user || user.role !== 'admin') throw new Error('Admin privileges required.');
    store.textiles = store.textiles.filter((t) => t.id !== id);
    saveStore(store);
    return { deleted: true, id };
  },

  updateAdminFeedback: async (token: string | null, id: number, payload: { status: string; adminReply: string }) => {
    const store = loadStore();
    const user = getCurrentUser(store, token);
    if (!user || user.role !== 'admin') throw new Error('Admin privileges required.');
    const fb = store.feedback.find((f) => f.id === id);
    if (!fb) throw new Error('Feedback entry not found.');
    fb.status = (payload.status as 'Pending' | 'Reviewed' | 'Resolved') || 'Reviewed';
    fb.adminReply = payload.adminReply;
    saveStore(store);
    return { feedback: fb };
  },

  getUsersDashboard: async (params: { q?: string; filter?: string } = {}): Promise<UsersDashboardData> => {
    const store = loadStore();
    const now = new Date();
    const nowMs = now.getTime();
    const dayMs = 86_400_000;
    const oneDayAgo = nowMs - dayMs;
    const sevenDaysAgo = nowMs - 7 * dayMs;
    const thirtyDaysAgo = nowMs - 30 * dayMs;
    const logs = store.activityLogs || [];

    const enrichedUsers = [...store.users]
      .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
      .map((u) => {
        const favoritesCount = (store.favoritesByUser[u.id] || []).length;
        const quizCount = (store.quizAttemptsByUser[u.id] || []).length;
        const resourcesCount = Object.keys(store.resourceBookmarksByUser[u.id] || {}).length;
        const feedbackCount = store.feedback.filter((f) => f.userId === u.id).length;
        const totalInteractions = favoritesCount + quizCount + resourcesCount + feedbackCount;
        const createdMs = Date.parse(u.createdAt) || 0;
        const lastActiveAt = u.lastActiveAt || u.createdAt;
        const lastActiveMs = Date.parse(lastActiveAt) || createdMs;

        return {
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          bio: u.bio,
          city: u.city,
          state: u.state,
          preferredRegion: u.preferredRegion,
          preferredCraft: u.preferredCraft,
          avatarHue: u.avatarHue,
          lastActiveAt,
          createdAt: u.createdAt,
          favoritesCount,
          quizCount,
          resourcesCount,
          feedbackCount,
          totalInteractions,
          isNew: createdMs >= sevenDaysAgo,
          isActive: lastActiveMs >= sevenDaysAgo,
          isActiveToday: lastActiveMs >= oneDayAgo,
          isInteractive: totalInteractions > 0,
        };
      });

    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const dailyStats = [];
    for (let i = 6; i >= 0; i--) {
      const start = new Date(todayStart.getTime() - i * dayMs);
      const startMs = start.getTime();
      const endMs = startMs + dayMs;
      const regs = enrichedUsers.filter((u) => {
        const t = Date.parse(u.createdAt) || 0;
        return t >= startMs && t < endMs;
      }).length;
      const dayLogs = logs.filter((l) => {
        const t = Date.parse(l.createdAt) || 0;
        return t >= startMs && t < endMs;
      });
      const activeSet = new Set(dayLogs.map((l) => l.userId));
      enrichedUsers.forEach((u) => {
        const la = Date.parse(u.lastActiveAt) || 0;
        if (la >= startMs && la < endMs) activeSet.add(u.id);
      });
      dailyStats.push({
        label: start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        registrations: regs,
        activeUsers: activeSet.size,
        interactions: dayLogs.filter((l) => l.action !== 'register' && l.action !== 'login').length,
      });
    }

    const weeklyStats = [];
    for (let w = 3; w >= 0; w--) {
      const endMs = todayStart.getTime() + dayMs - w * 7 * dayMs;
      const startMs = endMs - 7 * dayMs;
      const regs = enrichedUsers.filter((u) => {
        const t = Date.parse(u.createdAt) || 0;
        return t >= startMs && t < endMs;
      }).length;
      const weekLogs = logs.filter((l) => {
        const t = Date.parse(l.createdAt) || 0;
        return t >= startMs && t < endMs;
      });
      const activeSet = new Set(weekLogs.map((l) => l.userId));
      enrichedUsers.forEach((u) => {
        const la = Date.parse(u.lastActiveAt) || 0;
        if (la >= startMs && la < endMs) activeSet.add(u.id);
      });
      weeklyStats.push({
        label: w === 0 ? 'This Week' : `${w}w Ago`,
        registrations: regs,
        activeUsers: activeSet.size,
        interactions: weekLogs.filter((l) => l.action !== 'register' && l.action !== 'login').length,
      });
    }

    const monthlyStats = [];
    for (let m = 5; m >= 0; m--) {
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m, 1));
      const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m + 1, 1));
      const startMs = start.getTime();
      const endMs = end.getTime();
      const regs = enrichedUsers.filter((u) => {
        const t = Date.parse(u.createdAt) || 0;
        return t >= startMs && t < endMs;
      }).length;
      const monthLogs = logs.filter((l) => {
        const t = Date.parse(l.createdAt) || 0;
        return t >= startMs && t < endMs;
      });
      const activeSet = new Set(monthLogs.map((l) => l.userId));
      enrichedUsers.forEach((u) => {
        const la = Date.parse(u.lastActiveAt) || 0;
        if (la >= startMs && la < endMs) activeSet.add(u.id);
      });
      monthlyStats.push({
        label: start.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
        registrations: regs,
        activeUsers: activeSet.size,
        interactions: monthLogs.filter((l) => l.action !== 'register' && l.action !== 'login').length,
      });
    }

    const regionMap = new Map<string, number>();
    const craftMap = new Map<string, number>();
    enrichedUsers.forEach((u) => {
      regionMap.set(u.preferredRegion || 'Unspecified', (regionMap.get(u.preferredRegion || 'Unspecified') || 0) + 1);
      craftMap.set(u.preferredCraft || 'Unspecified', (craftMap.get(u.preferredCraft || 'Unspecified') || 0) + 1);
    });

    const q = (params.q || '').trim().toLowerCase();
    const filter = (params.filter || 'all').toLowerCase();
    const users = enrichedUsers.filter((u) => {
      if (filter === 'new' && !u.isNew) return false;
      if (filter === 'active' && !u.isActive) return false;
      if (filter === 'interactive' && !u.isInteractive) return false;
      if (filter === 'admin' && u.role !== 'admin') return false;
      if (q) {
        const hay = [u.name, u.email, u.city, u.state, u.preferredRegion, u.preferredCraft, u.role, u.bio]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      summary: {
        totalUsers: enrichedUsers.length,
        newUsersToday: enrichedUsers.filter((u) => (Date.parse(u.createdAt) || 0) >= oneDayAgo).length,
        newUsersWeekly: enrichedUsers.filter((u) => (Date.parse(u.createdAt) || 0) >= sevenDaysAgo).length,
        newUsersMonthly: enrichedUsers.filter((u) => (Date.parse(u.createdAt) || 0) >= thirtyDaysAgo).length,
        activeUsersDaily: enrichedUsers.filter((u) => (Date.parse(u.lastActiveAt) || 0) >= oneDayAgo).length,
        activeUsersWeekly: enrichedUsers.filter((u) => (Date.parse(u.lastActiveAt) || 0) >= sevenDaysAgo).length,
        activeUsersMonthly: enrichedUsers.filter((u) => (Date.parse(u.lastActiveAt) || 0) >= thirtyDaysAgo).length,
        interactiveUsersCount: enrichedUsers.filter((u) => u.isInteractive).length,
        totalInteractions: enrichedUsers.reduce((sum, u) => sum + u.totalInteractions, 0),
      },
      dailyStats,
      weeklyStats,
      monthlyStats,
      regionBreakdown: [...regionMap.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
      craftBreakdown: [...craftMap.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
      recentUsers: enrichedUsers.slice(0, 5),
      users,
      generatedAt: now.toISOString(),
    };
  },
};
