function safeParse(str, fallback = []) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function formatTextile(row, favoriteIdsSet = new Set()) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    originState: row.origin_state,
    originCity: row.origin_city,
    region: row.region,
    isTamilNadu: Boolean(row.is_tamil_nadu),
    category: row.category,
    giTagged: Boolean(row.gi_tagged),
    giYear: row.gi_year,
    fiber: row.fiber,
    loomType: row.loom_type,
    techniqueName: row.technique_name,
    dyeType: row.dye_type,
    textureDrape: row.texture_drape,
    weightGsm: row.weight_gsm,
    priceRange: row.price_range,
    motifStyle: row.motif_style,
    motifs: safeParse(row.motifs_json, []),
    colors: safeParse(row.colors_json, []),
    festivals: safeParse(row.festivals_json, []),
    careInstructions: row.care_instructions,
    shortDescription: row.short_description,
    historyNote: row.history_note,
    mapX: row.map_x,
    mapY: row.map_y,
    featured: Boolean(row.featured),
    isFavorite: favoriteIdsSet.has(row.id),
    createdAt: row.created_at,
  };
}

export function formatPattern(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    localName: row.local_name,
    originRegion: row.origin_region,
    category: row.category,
    svgKey: row.svg_key,
    symbolism: row.symbolism,
    technique: row.technique,
    era: row.era,
    associatedTextiles: safeParse(row.associated_textiles_json, []),
    palette: safeParse(row.palette_json, []),
    weaveNotes: row.weave_notes,
    description: row.description,
  };
}

export function formatArtisan(row) {
  return {
    id: row.id,
    name: row.name,
    cluster: row.cluster,
    state: row.state,
    isTamilNadu: Boolean(row.is_tamil_nadu),
    specialty: row.specialty,
    experienceYears: row.experience_years,
    recognition: row.recognition,
    loomType: row.loom_type,
    bio: row.bio,
    signatureWork: row.signature_work,
    avatarHue: row.avatar_hue,
    textileSlug: row.textile_slug,
  };
}

export function formatTechnique(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    region: row.region,
    loomType: row.loom_type,
    complexity: row.complexity,
    timePerPiece: row.time_per_piece,
    summary: row.summary,
    steps: safeParse(row.steps_json, []),
    associatedTextiles: safeParse(row.associated_textiles_json, []),
    svgDiagramKey: row.svg_diagram_key,
  };
}

export function formatHistory(row) {
  return {
    id: row.id,
    period: row.period,
    title: row.title,
    regionFocus: row.region_focus,
    summary: row.summary,
    keyMilestones: safeParse(row.key_milestones_json, []),
    linkedTextiles: safeParse(row.linked_textiles_json, []),
    sortOrder: row.sort_order,
  };
}

export function formatFestival(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    region: row.region,
    season: row.season,
    auspiciousColors: safeParse(row.auspicious_colors_json, []),
    culturalSignificance: row.cultural_significance,
    stylingNotes: row.styling_notes,
    textileSlugs: safeParse(row.textile_slugs_json, []),
  };
}

export function formatResource(row, bookmarkMap = new Map()) {
  const bm = bookmarkMap.get(row.id);
  return {
    id: row.id,
    title: row.title,
    resourceType: row.resource_type,
    level: row.level,
    durationMins: row.duration_mins,
    regionTag: row.region_tag,
    summary: row.summary,
    content: row.content,
    keyTerms: safeParse(row.key_terms_json, []),
    bookmarked: Boolean(bm),
    completed: Boolean(bm?.completed),
  };
}

export function getPublicUserById(db, userId) {
  return db
    .prepare(
      `SELECT id, name, email, role, bio, city, state,
              preferred_region as preferredRegion,
              preferred_craft as preferredCraft,
              avatar_hue as avatarHue,
              last_active_at as lastActiveAt,
              created_at as createdAt
       FROM users WHERE id = ?`
    )
    .get(userId);
}

export function recordUserActivity(db, userId, action, timestamp = new Date().toISOString()) {
  if (!userId) return;
  db.prepare('UPDATE users SET last_active_at = ? WHERE id = ?').run(timestamp, userId);
  db.prepare('INSERT INTO user_activity_logs (user_id, action, created_at) VALUES (?, ?, ?)').run(
    userId,
    String(action || 'activity'),
    timestamp
  );
}

function startOfDayUtc(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function formatDayLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function formatMonthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
}

export function getUsersDashboardData(db, { q = '', filter = 'all' } = {}) {
  const now = new Date();
  const nowMs = now.getTime();
  const dayMs = 86_400_000;
  const oneDayAgo = nowMs - dayMs;
  const sevenDaysAgo = nowMs - 7 * dayMs;
  const thirtyDaysAgo = nowMs - 30 * dayMs;

  const rawUsers = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.bio, u.city, u.state,
              u.preferred_region as preferredRegion,
              u.preferred_craft as preferredCraft,
              u.avatar_hue as avatarHue,
              u.last_active_at as lastActiveAt,
              u.created_at as createdAt,
              (SELECT COUNT(*) FROM favorites f WHERE f.user_id = u.id) as favoritesCount,
              (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = u.id) as quizCount,
              (SELECT COUNT(*) FROM resource_bookmarks rb WHERE rb.user_id = u.id) as resourcesCount,
              (SELECT COUNT(*) FROM feedback fb WHERE fb.user_id = u.id) as feedbackCount
       FROM users u
       ORDER BY u.created_at DESC`
    )
    .all();

  const activityLogs = db
    .prepare('SELECT user_id as userId, action, created_at as createdAt FROM user_activity_logs ORDER BY created_at DESC')
    .all();

  const enrichedUsers = rawUsers.map((u) => {
    const createdMs = Date.parse(u.createdAt) || 0;
    const lastActiveMs = Date.parse(u.lastActiveAt || u.createdAt) || createdMs;
    const totalInteractions =
      Number(u.favoritesCount) + Number(u.quizCount) + Number(u.resourcesCount) + Number(u.feedbackCount);

    return {
      ...u,
      lastActiveAt: u.lastActiveAt || u.createdAt,
      favoritesCount: Number(u.favoritesCount),
      quizCount: Number(u.quizCount),
      resourcesCount: Number(u.resourcesCount),
      feedbackCount: Number(u.feedbackCount),
      totalInteractions,
      isNew: createdMs >= sevenDaysAgo,
      isActive: lastActiveMs >= sevenDaysAgo,
      isActiveToday: lastActiveMs >= oneDayAgo,
      isInteractive: totalInteractions > 0,
    };
  });

  const totalUsers = enrichedUsers.length;
  const newUsersToday = enrichedUsers.filter((u) => (Date.parse(u.createdAt) || 0) >= oneDayAgo).length;
  const newUsersWeekly = enrichedUsers.filter((u) => (Date.parse(u.createdAt) || 0) >= sevenDaysAgo).length;
  const newUsersMonthly = enrichedUsers.filter((u) => (Date.parse(u.createdAt) || 0) >= thirtyDaysAgo).length;

  const activeUsersDaily = enrichedUsers.filter((u) => (Date.parse(u.lastActiveAt) || 0) >= oneDayAgo).length;
  const activeUsersWeekly = enrichedUsers.filter((u) => (Date.parse(u.lastActiveAt) || 0) >= sevenDaysAgo).length;
  const activeUsersMonthly = enrichedUsers.filter((u) => (Date.parse(u.lastActiveAt) || 0) >= thirtyDaysAgo).length;

  const interactiveUsersCount = enrichedUsers.filter((u) => u.isInteractive).length;
  const totalInteractions = enrichedUsers.reduce((sum, u) => sum + u.totalInteractions, 0);

  // Daily series: last 7 days
  const todayStart = startOfDayUtc(now);
  const dailyStats = [];
  for (let i = 6; i >= 0; i--) {
    const start = new Date(todayStart.getTime() - i * dayMs);
    const end = new Date(start.getTime() + dayMs);
    const startMs = start.getTime();
    const endMs = end.getTime();
    const regs = enrichedUsers.filter((u) => {
      const t = Date.parse(u.createdAt) || 0;
      return t >= startMs && t < endMs;
    }).length;
    const dayLogs = activityLogs.filter((l) => {
      const t = Date.parse(l.createdAt) || 0;
      return t >= startMs && t < endMs;
    });
    const activeSet = new Set(dayLogs.map((l) => l.userId));
    enrichedUsers.forEach((u) => {
      const la = Date.parse(u.lastActiveAt) || 0;
      if (la >= startMs && la < endMs) activeSet.add(u.id);
    });
    const interactions = dayLogs.filter((l) => l.action !== 'register' && l.action !== 'login').length;
    dailyStats.push({
      label: formatDayLabel(start),
      registrations: regs,
      activeUsers: activeSet.size,
      interactions,
    });
  }

  // Weekly series: last 4 weeks
  const weeklyStats = [];
  for (let w = 3; w >= 0; w--) {
    const endMs = todayStart.getTime() + dayMs - w * 7 * dayMs;
    const startMs = endMs - 7 * dayMs;
    const regs = enrichedUsers.filter((u) => {
      const t = Date.parse(u.createdAt) || 0;
      return t >= startMs && t < endMs;
    }).length;
    const logsInWeek = activityLogs.filter((l) => {
      const t = Date.parse(l.createdAt) || 0;
      return t >= startMs && t < endMs;
    });
    const activeSet = new Set(logsInWeek.map((l) => l.userId));
    enrichedUsers.forEach((u) => {
      const la = Date.parse(u.lastActiveAt) || 0;
      if (la >= startMs && la < endMs) activeSet.add(u.id);
    });
    const interactions = logsInWeek.filter((l) => l.action !== 'register' && l.action !== 'login').length;
    weeklyStats.push({
      label: w === 0 ? 'This Week' : `${w}w Ago`,
      registrations: regs,
      activeUsers: activeSet.size,
      interactions,
    });
  }

  // Monthly series: last 6 calendar months
  const monthlyStats = [];
  for (let m = 5; m >= 0; m--) {
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m, 1));
    const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m + 1, 1));
    const startMs = monthStart.getTime();
    const endMs = monthEnd.getTime();
    const regs = enrichedUsers.filter((u) => {
      const t = Date.parse(u.createdAt) || 0;
      return t >= startMs && t < endMs;
    }).length;
    const logsInMonth = activityLogs.filter((l) => {
      const t = Date.parse(l.createdAt) || 0;
      return t >= startMs && t < endMs;
    });
    const activeSet = new Set(logsInMonth.map((l) => l.userId));
    enrichedUsers.forEach((u) => {
      const la = Date.parse(u.lastActiveAt) || 0;
      if (la >= startMs && la < endMs) activeSet.add(u.id);
    });
    const interactions = logsInMonth.filter((l) => l.action !== 'register' && l.action !== 'login').length;
    monthlyStats.push({
      label: formatMonthLabel(monthStart),
      registrations: regs,
      activeUsers: activeSet.size,
      interactions,
    });
  }

  const regionCounts = new Map();
  const craftCounts = new Map();
  for (const u of enrichedUsers) {
    const reg = u.preferredRegion || 'Unspecified';
    const craft = u.preferredCraft || 'Unspecified';
    regionCounts.set(reg, (regionCounts.get(reg) || 0) + 1);
    craftCounts.set(craft, (craftCounts.get(craft) || 0) + 1);
  }
  const regionBreakdown = [...regionCounts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
  const craftBreakdown = [...craftCounts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const search = String(q || '').trim().toLowerCase();
  const filterKey = String(filter || 'all').toLowerCase();
  const filteredUsers = enrichedUsers.filter((u) => {
    if (filterKey === 'new' && !u.isNew) return false;
    if (filterKey === 'active' && !u.isActive) return false;
    if (filterKey === 'interactive' && !u.isInteractive) return false;
    if (filterKey === 'admin' && u.role !== 'admin') return false;
    if (search) {
      const hay = [u.name, u.email, u.city, u.state, u.preferredRegion, u.preferredCraft, u.role, u.bio]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  return {
    summary: {
      totalUsers,
      newUsersToday,
      newUsersWeekly,
      newUsersMonthly,
      activeUsersDaily,
      activeUsersWeekly,
      activeUsersMonthly,
      interactiveUsersCount,
      totalInteractions,
    },
    dailyStats,
    weeklyStats,
    monthlyStats,
    regionBreakdown,
    craftBreakdown,
    recentUsers: enrichedUsers.slice(0, 5),
    users: filteredUsers,
    generatedAt: now.toISOString(),
  };
}

export function getUserFavoriteIds(db, userId) {
  if (!userId) return new Set();
  const rows = db.prepare('SELECT textile_id FROM favorites WHERE user_id = ?').all(userId);
  return new Set(rows.map((r) => r.textile_id));
}

export function getUserStats(db, userId) {
  const favoritesCount = db.prepare('SELECT COUNT(*) as c FROM favorites WHERE user_id = ?').get(userId).c;
  const quizAttempts = db.prepare('SELECT COUNT(*) as c, COALESCE(MAX(percentage), 0) as best FROM quiz_attempts WHERE user_id = ?').get(userId);
  const savedResources = db.prepare('SELECT COUNT(*) as c FROM resource_bookmarks WHERE user_id = ?').get(userId).c;
  const feedbackCount = db.prepare('SELECT COUNT(*) as c FROM feedback WHERE user_id = ?').get(userId).c;
  return {
    favoritesCount,
    quizzesTaken: quizAttempts.c,
    bestQuizScore: quizAttempts.best,
    savedResources,
    feedbackCount,
  };
}
