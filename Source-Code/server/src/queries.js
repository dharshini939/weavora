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
              created_at as createdAt
       FROM users WHERE id = ?`
    )
    .get(userId);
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
