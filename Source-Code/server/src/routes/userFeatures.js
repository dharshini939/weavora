import { Router } from 'express';
import { requireAuth } from '../auth.js';
import {
  formatResource,
  formatTextile,
  getPublicUserById,
  getUserFavoriteIds,
  getUsersDashboardData,
  getUserStats,
  recordUserActivity,
} from '../queries.js';

export function createUserFeaturesRouter(db) {
  const router = Router();

  // Complete real-time Users Analytics & Directory Dashboard backed by SQLite
  router.get('/users/dashboard', (req, res) => {
    const { q = '', filter = 'all' } = req.query;
    const data = getUsersDashboardData(db, {
      q: String(q || ''),
      filter: String(filter || 'all'),
    });
    res.json(data);
  });

  // Dashboard aggregation for logged-in user
  router.get('/user/dashboard', requireAuth, (req, res) => {
    const userId = req.user.id;
    const stats = getUserStats(db, userId);

    const favRows = db
      .prepare(
        `SELECT t.* FROM textiles t
         JOIN favorites f ON f.textile_id = t.id
         WHERE f.user_id = ?
         ORDER BY f.created_at DESC`
      )
      .all(userId);
    const favSet = new Set(favRows.map((r) => r.id));
    const favorites = favRows.map((r) => formatTextile(r, favSet));

    const quizHistory = db
      .prepare(
        `SELECT id, category, score, total, percentage, created_at as createdAt
         FROM quiz_attempts
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 10`
      )
      .all(userId);

    const bmRows = db
      .prepare('SELECT resource_id, completed FROM resource_bookmarks WHERE user_id = ?')
      .all(userId);
    const bmMap = new Map(bmRows.map((b) => [b.resource_id, { completed: b.completed }]));
    const savedResources = db
      .prepare(
        `SELECT r.* FROM learning_resources r
         JOIN resource_bookmarks rb ON rb.resource_id = r.id
         WHERE rb.user_id = ?
         ORDER BY rb.created_at DESC`
      )
      .all(userId)
      .map((r) => formatResource(r, bmMap));

    const myFeedback = db
      .prepare(
        `SELECT id, category, rating, textile_name as textileName, subject, message, status, admin_reply as adminReply, created_at as createdAt
         FROM feedback
         WHERE user_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId);

    const recommendations = db
      .prepare(
        `SELECT * FROM textiles
         WHERE is_tamil_nadu = 1 OR region = ? OR category = ?
         ORDER BY featured DESC, is_tamil_nadu DESC
         LIMIT 4`
      )
      .all(req.user.preferredRegion, req.user.preferredCraft)
      .map((r) => formatTextile(r, favSet));

    res.json({
      stats,
      favorites,
      quizHistory,
      savedResources,
      myFeedback,
      recommendations,
    });
  });

  // Update user profile
  router.put('/user/profile', requireAuth, (req, res) => {
    const { name, bio, city, state, preferredRegion, preferredCraft, avatarHue } = req.body || {};
    const cleanName = String(name || '').trim();
    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }

    const hueNum = Number.isFinite(Number(avatarHue))
      ? ((Math.round(Number(avatarHue)) % 360) + 360) % 360
      : req.user.avatarHue;

    db.prepare(
      `UPDATE users
       SET name = ?, bio = ?, city = ?, state = ?, preferred_region = ?, preferred_craft = ?, avatar_hue = ?
       WHERE id = ?`
    ).run(
      cleanName,
      String(bio ?? '').trim(),
      String(city ?? '').trim(),
      String(state ?? '').trim(),
      String(preferredRegion ?? 'Tamil Nadu').trim(),
      String(preferredCraft ?? 'Silk').trim(),
      hueNum,
      req.user.id
    );

    const updated = getPublicUserById(db, req.user.id);
    recordUserActivity(db, req.user.id, 'profile_update');
    return res.json({
      user: { ...updated, stats: getUserStats(db, req.user.id) },
    });
  });

  // Favorites list & toggle
  router.get('/user/favorites', requireAuth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT t.* FROM textiles t
         JOIN favorites f ON f.textile_id = t.id
         WHERE f.user_id = ?
         ORDER BY f.created_at DESC`
      )
      .all(req.user.id);
    const favSet = new Set(rows.map((r) => r.id));
    res.json({ favorites: rows.map((r) => formatTextile(r, favSet)) });
  });

  router.post('/user/favorites/:textileId', requireAuth, (req, res) => {
    const textileId = Number(req.params.textileId);
    const exists = db.prepare('SELECT id FROM textiles WHERE id = ?').get(textileId);
    if (!exists) return res.status(404).json({ error: 'Textile not found.' });

    const existingFav = db
      .prepare('SELECT 1 FROM favorites WHERE user_id = ? AND textile_id = ?')
      .get(req.user.id, textileId);

    let favorited = false;
    if (existingFav) {
      db.prepare('DELETE FROM favorites WHERE user_id = ? AND textile_id = ?').run(req.user.id, textileId);
      favorited = false;
    } else {
      db.prepare('INSERT INTO favorites (user_id, textile_id, created_at) VALUES (?, ?, ?)').run(
        req.user.id,
        textileId,
        new Date().toISOString()
      );
      favorited = true;
    }

    const favIds = [...getUserFavoriteIds(db, req.user.id)];
    recordUserActivity(db, req.user.id, 'favorite');
    return res.json({ favorited, favoriteIds: favIds, count: favIds.length });
  });

  // Bookmark / mark learning resource completed
  router.post('/user/resources/:resourceId/bookmark', requireAuth, (req, res) => {
    const resourceId = Number(req.params.resourceId);
    const exists = db.prepare('SELECT id FROM learning_resources WHERE id = ?').get(resourceId);
    if (!exists) return res.status(404).json({ error: 'Learning resource not found.' });

    const { completed } = req.body || {};
    const existing = db
      .prepare('SELECT completed FROM resource_bookmarks WHERE user_id = ? AND resource_id = ?')
      .get(req.user.id, resourceId);

    if (existing && typeof completed !== 'boolean') {
      db.prepare('DELETE FROM resource_bookmarks WHERE user_id = ? AND resource_id = ?').run(
        req.user.id,
        resourceId
      );
      return res.json({ bookmarked: false, completed: false });
    }

    const nextCompleted = typeof completed === 'boolean' ? (completed ? 1 : 0) : 1;
    if (existing) {
      db.prepare('UPDATE resource_bookmarks SET completed = ? WHERE user_id = ? AND resource_id = ?').run(
        nextCompleted,
        req.user.id,
        resourceId
      );
    } else {
      db.prepare(
        'INSERT INTO resource_bookmarks (user_id, resource_id, completed, created_at) VALUES (?, ?, ?, ?)'
      ).run(req.user.id, resourceId, nextCompleted, new Date().toISOString());
    }
    recordUserActivity(db, req.user.id, 'resource_bookmark');
    return res.json({ bookmarked: true, completed: Boolean(nextCompleted) });
  });

  // Educational Quiz
  router.get('/quiz/questions', (req, res) => {
    const { category = 'All' } = req.query;
    const cat = String(category);
    const rows =
      cat === 'All'
        ? db.prepare('SELECT * FROM quiz_questions ORDER BY id ASC').all()
        : db.prepare('SELECT * FROM quiz_questions WHERE category = ? ORDER BY id ASC').all(cat);

    const questions = rows.map((q) => ({
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      options: JSON.parse(q.options_json),
    }));

    res.json({ questions });
  });

  router.post('/quiz/submit', (req, res) => {
    const { category = 'All', answers = [] } = req.body || {};
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'Please answer at least one question before submitting.' });
    }

    const allQuestions = db.prepare('SELECT * FROM quiz_questions').all();
    const byId = new Map(allQuestions.map((q) => [q.id, q]));

    let score = 0;
    const review = [];

    for (const ans of answers) {
      const q = byId.get(Number(ans.questionId));
      if (!q) continue;
      const selected = Number(ans.selectedIndex);
      const isCorrect = selected === q.correct_index;
      if (isCorrect) score += 1;
      review.push({
        questionId: q.id,
        question: q.question,
        options: JSON.parse(q.options_json),
        selectedIndex: selected,
        correctIndex: q.correct_index,
        isCorrect,
        explanation: q.explanation,
      });
    }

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

    let attemptId = null;
    if (req.user) {
      const nowIso = new Date().toISOString();
      const ins = db
        .prepare(
          'INSERT INTO quiz_attempts (user_id, category, score, total, percentage, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .run(req.user.id, String(category), score, total, percentage, nowIso);
      attemptId = Number(ins.lastInsertRowid);
      recordUserActivity(db, req.user.id, 'quiz_submit', nowIso);
    }

    return res.json({
      attemptId,
      score,
      total,
      percentage,
      rank,
      saved: Boolean(req.user),
      review,
    });
  });

  // Feedback system
  router.post('/feedback', (req, res) => {
    const { userName, userEmail, category, rating, textileName = '', subject, message } = req.body || {};

    const finalName = req.user ? req.user.name : String(userName || '').trim();
    const finalEmail = req.user ? req.user.email : String(userEmail || '').trim();
    const cleanSubject = String(subject || '').trim();
    const cleanMessage = String(message || '').trim();
    const ratingNum = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

    if (finalName.length < 2) {
      return res.status(400).json({ error: 'Please provide your name.' });
    }
    if (!finalEmail.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (cleanSubject.length < 3 || cleanMessage.length < 8) {
      return res.status(400).json({ error: 'Subject (min 3 chars) and message (min 8 chars) are required.' });
    }

    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO feedback (user_id, user_name, user_email, category, rating, textile_name, subject, message, status, admin_reply, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '', ?)`
      )
      .run(
        req.user?.id ?? null,
        finalName,
        finalEmail,
        String(category || 'General'),
        ratingNum,
        String(textileName || '').trim(),
        cleanSubject,
        cleanMessage,
        now
      );

    const created = db
      .prepare(
        `SELECT id, user_name as userName, user_email as userEmail, category, rating,
                textile_name as textileName, subject, message, status, admin_reply as adminReply, created_at as createdAt
         FROM feedback WHERE id = ?`
      )
      .get(Number(result.lastInsertRowid));

    if (req.user) {
      recordUserActivity(db, req.user.id, 'feedback', now);
    }

    return res.status(201).json({ feedback: created });
  });

  router.get('/feedback/my', requireAuth, (req, res) => {
    const items = db
      .prepare(
        `SELECT id, category, rating, textile_name as textileName, subject, message, status, admin_reply as adminReply, created_at as createdAt
         FROM feedback WHERE user_id = ? ORDER BY created_at DESC`
      )
      .all(req.user.id);
    res.json({ feedback: items });
  });

  return router;
}
