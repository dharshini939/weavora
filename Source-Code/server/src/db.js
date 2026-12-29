import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import {
  SEED_ARTISANS,
  SEED_FESTIVALS,
  SEED_HISTORY,
  SEED_PATTERNS,
  SEED_QUIZ_QUESTIONS,
  SEED_RESOURCES,
  SEED_TECHNIQUES,
  SEED_TEXTILES,
} from './seedData.js';

export function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      bio TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL DEFAULT '',
      preferred_region TEXT NOT NULL DEFAULT 'Tamil Nadu',
      preferred_craft TEXT NOT NULL DEFAULT 'Silk',
      avatar_hue INTEGER NOT NULL DEFAULT 32,
      last_active_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS textiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      origin_state TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      region TEXT NOT NULL,
      is_tamil_nadu INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL,
      gi_tagged INTEGER NOT NULL DEFAULT 0,
      gi_year TEXT NOT NULL DEFAULT '',
      fiber TEXT NOT NULL,
      loom_type TEXT NOT NULL,
      technique_name TEXT NOT NULL,
      dye_type TEXT NOT NULL,
      texture_drape TEXT NOT NULL,
      weight_gsm TEXT NOT NULL,
      price_range TEXT NOT NULL,
      motif_style TEXT NOT NULL,
      motifs_json TEXT NOT NULL,
      colors_json TEXT NOT NULL,
      festivals_json TEXT NOT NULL,
      care_instructions TEXT NOT NULL,
      short_description TEXT NOT NULL,
      history_note TEXT NOT NULL,
      map_x REAL NOT NULL,
      map_y REAL NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patterns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      local_name TEXT NOT NULL,
      origin_region TEXT NOT NULL,
      category TEXT NOT NULL,
      svg_key TEXT NOT NULL,
      symbolism TEXT NOT NULL,
      technique TEXT NOT NULL,
      era TEXT NOT NULL,
      associated_textiles_json TEXT NOT NULL,
      palette_json TEXT NOT NULL,
      weave_notes TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS artisans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      cluster TEXT NOT NULL,
      state TEXT NOT NULL,
      is_tamil_nadu INTEGER NOT NULL DEFAULT 0,
      specialty TEXT NOT NULL,
      experience_years INTEGER NOT NULL,
      recognition TEXT NOT NULL,
      loom_type TEXT NOT NULL,
      bio TEXT NOT NULL,
      signature_work TEXT NOT NULL,
      avatar_hue INTEGER NOT NULL DEFAULT 30,
      textile_slug TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS techniques (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      region TEXT NOT NULL,
      loom_type TEXT NOT NULL,
      complexity TEXT NOT NULL,
      time_per_piece TEXT NOT NULL,
      summary TEXT NOT NULL,
      steps_json TEXT NOT NULL,
      associated_textiles_json TEXT NOT NULL,
      svg_diagram_key TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS history_eras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      period TEXT NOT NULL,
      title TEXT NOT NULL,
      region_focus TEXT NOT NULL,
      summary TEXT NOT NULL,
      key_milestones_json TEXT NOT NULL,
      linked_textiles_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS festivals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      region TEXT NOT NULL,
      season TEXT NOT NULL,
      auspicious_colors_json TEXT NOT NULL,
      cultural_significance TEXT NOT NULL,
      styling_notes TEXT NOT NULL,
      textile_slugs_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS learning_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      level TEXT NOT NULL,
      duration_mins INTEGER NOT NULL,
      region_tag TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      key_terms_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      question TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      textile_id INTEGER NOT NULL REFERENCES textiles(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, textile_id)
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      percentage INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS resource_bookmarks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      resource_id INTEGER NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, resource_id)
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      category TEXT NOT NULL,
      rating INTEGER NOT NULL,
      textile_name TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      admin_reply TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  // Safe schema migration for existing SQLite databases created before last_active_at
  const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  if (!userCols.includes('last_active_at')) {
    db.exec("ALTER TABLE users ADD COLUMN last_active_at TEXT NOT NULL DEFAULT '';");
  }
  db.exec("UPDATE users SET last_active_at = created_at WHERE last_active_at = '';");

  return db;
}

export function seedDatabase(db) {
  const existingTextiles = db.prepare('SELECT COUNT(*) as c FROM textiles').get().c;
  if (existingTextiles > 0) return;

  const now = new Date().toISOString();
  const daysAgo = (d) => new Date(Date.now() - d * 86_400_000).toISOString();

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, bio, city, state, preferred_region, preferred_craft, avatar_hue, last_active_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const demoUserRes = insertUser.run(
    'Ananya Sundaram',
    'ananya@weavora.in',
    hashPassword('weavora123'),
    'user',
    'Textile researcher & handloom enthusiast documenting Kanchipuram Korvai borders and Madurai Sungudi natural dyes.',
    'Chennai',
    'Tamil Nadu',
    'Tamil Nadu',
    'Silk',
    28,
    daysAgo(2),
    daysAgo(21)
  );
  const ananyaId = Number(demoUserRes.lastInsertRowid);

  const adminRes = insertUser.run(
    'Dr. Kavitha Ramanathan',
    'admin@weavora.in',
    hashPassword('admin123'),
    'admin',
    'Chief Archivist & Handloom Heritage Curator at Weavora India.',
    'Kanchipuram',
    'Tamil Nadu',
    'Tamil Nadu',
    'Brocade & Zari',
    218,
    daysAgo(45),
    daysAgo(45)
  );
  const adminId = Number(adminRes.lastInsertRowid);

  const insertActivity = db.prepare(
    'INSERT INTO user_activity_logs (user_id, action, created_at) VALUES (?, ?, ?)'
  );
  insertActivity.run(ananyaId, 'register', daysAgo(21));
  insertActivity.run(ananyaId, 'resource_bookmark', daysAgo(4));
  insertActivity.run(ananyaId, 'favorite', daysAgo(3));
  insertActivity.run(ananyaId, 'quiz_submit', daysAgo(2));
  insertActivity.run(ananyaId, 'feedback', daysAgo(2));
  insertActivity.run(adminId, 'register', daysAgo(45));

  const insertTextile = db.prepare(`
    INSERT INTO textiles (
      slug, name, origin_state, origin_city, region, is_tamil_nadu, category,
      gi_tagged, gi_year, fiber, loom_type, technique_name, dye_type,
      texture_drape, weight_gsm, price_range, motif_style, motifs_json,
      colors_json, festivals_json, care_instructions, short_description,
      history_note, map_x, map_y, featured, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const textileIdBySlug = {};
  for (const t of SEED_TEXTILES) {
    const res = insertTextile.run(
      t.slug,
      t.name,
      t.origin_state,
      t.origin_city,
      t.region,
      t.is_tamil_nadu,
      t.category,
      t.gi_tagged,
      t.gi_year,
      t.fiber,
      t.loom_type,
      t.technique_name,
      t.dye_type,
      t.texture_drape,
      t.weight_gsm,
      t.price_range,
      t.motif_style,
      JSON.stringify(t.motifs),
      JSON.stringify(t.colors),
      JSON.stringify(t.festivals),
      t.care_instructions,
      t.short_description,
      t.history_note,
      t.map_x,
      t.map_y,
      t.featured,
      now
    );
    textileIdBySlug[t.slug] = Number(res.lastInsertRowid);
  }

  const insertPattern = db.prepare(`
    INSERT INTO patterns (
      slug, name, local_name, origin_region, category, svg_key, symbolism,
      technique, era, associated_textiles_json, palette_json, weave_notes, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of SEED_PATTERNS) {
    insertPattern.run(
      p.slug,
      p.name,
      p.local_name,
      p.origin_region,
      p.category,
      p.svg_key,
      p.symbolism,
      p.technique,
      p.era,
      JSON.stringify(p.associated_textiles),
      JSON.stringify(p.palette),
      p.weave_notes,
      p.description
    );
  }

  const insertArtisan = db.prepare(`
    INSERT INTO artisans (
      name, cluster, state, is_tamil_nadu, specialty, experience_years,
      recognition, loom_type, bio, signature_work, avatar_hue, textile_slug
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of SEED_ARTISANS) {
    insertArtisan.run(
      a.name,
      a.cluster,
      a.state,
      a.is_tamil_nadu,
      a.specialty,
      a.experience_years,
      a.recognition,
      a.loom_type,
      a.bio,
      a.signature_work,
      a.avatar_hue,
      a.textile_slug
    );
  }

  const insertTechnique = db.prepare(`
    INSERT INTO techniques (
      slug, name, region, loom_type, complexity, time_per_piece,
      summary, steps_json, associated_textiles_json, svg_diagram_key
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const tech of SEED_TECHNIQUES) {
    insertTechnique.run(
      tech.slug,
      tech.name,
      tech.region,
      tech.loom_type,
      tech.complexity,
      tech.time_per_piece,
      tech.summary,
      JSON.stringify(tech.steps),
      JSON.stringify(tech.associated_textiles),
      tech.svg_diagram_key
    );
  }

  const insertHistory = db.prepare(`
    INSERT INTO history_eras (period, title, region_focus, summary, key_milestones_json, linked_textiles_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const h of SEED_HISTORY) {
    insertHistory.run(
      h.period,
      h.title,
      h.region_focus,
      h.summary,
      JSON.stringify(h.key_milestones),
      JSON.stringify(h.linked_textiles),
      h.sort_order
    );
  }

  const insertFestival = db.prepare(`
    INSERT INTO festivals (slug, name, region, season, auspicious_colors_json, cultural_significance, styling_notes, textile_slugs_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const f of SEED_FESTIVALS) {
    insertFestival.run(
      f.slug,
      f.name,
      f.region,
      f.season,
      JSON.stringify(f.auspicious_colors),
      f.cultural_significance,
      f.styling_notes,
      JSON.stringify(f.textile_slugs)
    );
  }

  const insertResource = db.prepare(`
    INSERT INTO learning_resources (title, resource_type, level, duration_mins, region_tag, summary, content, key_terms_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of SEED_RESOURCES) {
    insertResource.run(
      r.title,
      r.resource_type,
      r.level,
      r.duration_mins,
      r.region_tag,
      r.summary,
      r.content,
      JSON.stringify(r.key_terms)
    );
  }

  const insertQuiz = db.prepare(`
    INSERT INTO quiz_questions (category, difficulty, question, options_json, correct_index, explanation)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const q of SEED_QUIZ_QUESTIONS) {
    insertQuiz.run(q.category, q.difficulty, q.question, JSON.stringify(q.options), q.correct_index, q.explanation);
  }

  const insertFav = db.prepare('INSERT INTO favorites (user_id, textile_id, created_at) VALUES (?, ?, ?)');
  for (const slug of ['kanchipuram-silk', 'chettinad-kandangi', 'madurai-sungudi', 'patan-patola']) {
    if (textileIdBySlug[slug]) {
      insertFav.run(ananyaId, textileIdBySlug[slug], daysAgo(3));
    }
  }

  db.prepare(
    'INSERT INTO quiz_attempts (user_id, category, score, total, percentage, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(ananyaId, 'Tamil Nadu Heritage', 4, 5, 80, daysAgo(2));

  db.prepare('INSERT INTO resource_bookmarks (user_id, resource_id, completed, created_at) VALUES (?, ?, ?, ?)').run(
    ananyaId,
    1,
    1,
    daysAgo(4)
  );

  const insertFeedback = db.prepare(`
    INSERT INTO feedback (user_id, user_name, user_email, category, rating, textile_name, subject, message, status, admin_reply, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertFeedback.run(
    ananyaId,
    'Ananya Sundaram',
    'ananya@weavora.in',
    'Tamil Nadu Collection',
    5,
    'Kanchipuram Silk (Kanjeevaram)',
    'Love the Korvai diagram & Tamil Nadu GI details',
    'The interactive explanation of Korvai vs Petni is super clear for textile design students. Would love to also see Paramakudi cotton weaves in a future update!',
    'Reviewed',
    'Thank you Ananya! Paramakudi cotton and Woraiyur sarees are queued for our next Tamil Nadu archive expansion.',
    daysAgo(2)
  );
  insertFeedback.run(
    null,
    'Karthik Balaji',
    'karthik@craftmail.in',
    'Feature Request',
    4,
    'Chettinad Cotton (Kandangi)',
    'Add care video link for starched Kandangi sarees',
    'Really helpful comparison table between Kandangi and Negamam cotton. Adding a quick rice-starch preparation note would make it even better.',
    'Pending',
    '',
    daysAgo(1)
  );
}
