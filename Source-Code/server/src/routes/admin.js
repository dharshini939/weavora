import { Router } from 'express';
import { requireAdmin } from '../auth.js';
import { formatTextile } from '../queries.js';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createAdminRouter(db) {
  const router = Router();
  router.use(requireAdmin);

  router.get('/overview', (_req, res) => {
    const totalUsers = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
    const totalTextiles = db.prepare('SELECT COUNT(*) as c FROM textiles').get().c;
    const tamilNaduTextiles = db.prepare('SELECT COUNT(*) as c FROM textiles WHERE is_tamil_nadu = 1').get().c;
    const totalFavorites = db.prepare('SELECT COUNT(*) as c FROM favorites').get().c;
    const quizStats = db
      .prepare('SELECT COUNT(*) as attempts, COALESCE(ROUND(AVG(percentage)), 0) as avgScore FROM quiz_attempts')
      .get();
    const pendingFeedback = db.prepare("SELECT COUNT(*) as c FROM feedback WHERE status = 'Pending'").get().c;

    const users = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.city, u.state, u.preferred_region as preferredRegion,
                u.created_at as createdAt,
                (SELECT COUNT(*) FROM favorites f WHERE f.user_id = u.id) as favoritesCount,
                (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = u.id) as quizCount
         FROM users u
         ORDER BY u.created_at DESC`
      )
      .all();

    const feedbackList = db
      .prepare(
        `SELECT id, user_name as userName, user_email as userEmail, category, rating,
                textile_name as textileName, subject, message, status, admin_reply as adminReply, created_at as createdAt
         FROM feedback
         ORDER BY created_at DESC`
      )
      .all();

    const textiles = db
      .prepare('SELECT * FROM textiles ORDER BY id DESC')
      .all()
      .map((r) => formatTextile(r));

    res.json({
      metrics: {
        totalUsers,
        totalTextiles,
        tamilNaduTextiles,
        totalFavorites,
        quizAttempts: quizStats.attempts,
        avgQuizScore: quizStats.avgScore,
        pendingFeedback,
      },
      users,
      feedback: feedbackList,
      textiles,
    });
  });

  router.post('/textiles', (req, res) => {
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const originState = String(b.originState || '').trim();
    const originCity = String(b.originCity || '').trim();
    const region = String(b.region || (originState.toLowerCase() === 'tamil nadu' ? 'Tamil Nadu' : 'South India')).trim();
    const category = String(b.category || 'Cotton').trim();

    if (name.length < 3 || originState.length < 2 || originCity.length < 2) {
      return res.status(400).json({ error: 'Textile name, city, and state are required.' });
    }

    let slug = slugify(b.slug || name);
    const exists = db.prepare('SELECT id FROM textiles WHERE slug = ?').get(slug);
    if (exists) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const isTamilNadu = originState.toLowerCase() === 'tamil nadu' || Boolean(b.isTamilNadu) ? 1 : 0;
    const motifs = Array.isArray(b.motifs)
      ? b.motifs
      : String(b.motifs || 'Traditional Border')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const festivals = Array.isArray(b.festivals)
      ? b.festivals
      : String(b.festivals || 'Pongal, Deepavali')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const colors = Array.isArray(b.colors) && b.colors.length
      ? b.colors
      : [
          { name: 'Heritage Crimson', hex: '#9E1B24' },
          { name: 'Handloom Gold', hex: '#D49B27' },
        ];

    const resInsert = db
      .prepare(
        `INSERT INTO textiles (
          slug, name, origin_state, origin_city, region, is_tamil_nadu, category,
          gi_tagged, gi_year, fiber, loom_type, technique_name, dye_type,
          texture_drape, weight_gsm, price_range, motif_style, motifs_json,
          colors_json, festivals_json, care_instructions, short_description,
          history_note, map_x, map_y, featured, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        name,
        originState,
        originCity,
        region,
        isTamilNadu,
        category,
        b.giTagged ? 1 : 0,
        String(b.giYear || '').trim(),
        String(b.fiber || 'Handspun Cotton / Silk').trim(),
        String(b.loomType || 'Traditional Pit Loom').trim(),
        String(b.techniqueName || 'Handloom Interlock Weave').trim(),
        String(b.dyeType || 'Natural & Fast Vat Dyes').trim(),
        String(b.textureDrape || 'Supple handwoven drape').trim(),
        String(b.weightGsm || '400 - 550g').trim(),
        String(b.priceRange || 'INR 2,500 - 15,000').trim(),
        String(b.motifStyle || motifs.join(', ')).trim(),
        JSON.stringify(motifs),
        JSON.stringify(colors),
        JSON.stringify(festivals),
        String(b.careInstructions || 'Gentle cold wash or dry clean; dry in shade.').trim(),
        String(b.shortDescription || `${name} handwoven heritage textile from ${originCity}, ${originState}.`).trim(),
        String(b.historyNote || `Preserved by traditional weaving guilds of ${originCity}, ${originState}.`).trim(),
        Number(b.mapX) || (isTamilNadu ? 39.5 : 48.0),
        Number(b.mapY) || (isTamilNadu ? 83.5 : 50.0),
        b.featured ? 1 : 0,
        new Date().toISOString()
      );

    const created = db.prepare('SELECT * FROM textiles WHERE id = ?').get(Number(resInsert.lastInsertRowid));
    return res.status(201).json({ textile: formatTextile(created) });
  });

  router.put('/textiles/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM textiles WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Textile not found.' });

    const b = req.body || {};
    const name = String(b.name ?? existing.name).trim();
    const originState = String(b.originState ?? existing.origin_state).trim();
    const originCity = String(b.originCity ?? existing.origin_city).trim();
    const category = String(b.category ?? existing.category).trim();
    const isTamilNadu = originState.toLowerCase() === 'tamil nadu' ? 1 : 0;

    db.prepare(
      `UPDATE textiles
       SET name = ?, origin_state = ?, origin_city = ?, region = ?, is_tamil_nadu = ?,
           category = ?, gi_tagged = ?, gi_year = ?, fiber = ?, technique_name = ?,
           price_range = ?, short_description = ?, featured = ?
       WHERE id = ?`
    ).run(
      name,
      originState,
      originCity,
      String(b.region ?? (isTamilNadu ? 'Tamil Nadu' : existing.region)),
      isTamilNadu,
      category,
      typeof b.giTagged === 'boolean' ? (b.giTagged ? 1 : 0) : existing.gi_tagged,
      String(b.giYear ?? existing.gi_year),
      String(b.fiber ?? existing.fiber),
      String(b.techniqueName ?? existing.technique_name),
      String(b.priceRange ?? existing.price_range),
      String(b.shortDescription ?? existing.short_description),
      typeof b.featured === 'boolean' ? (b.featured ? 1 : 0) : existing.featured,
      id
    );

    const updated = db.prepare('SELECT * FROM textiles WHERE id = ?').get(id);
    return res.json({ textile: formatTextile(updated) });
  });

  router.delete('/textiles/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM textiles WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Textile not found.' });
    db.prepare('DELETE FROM textiles WHERE id = ?').run(id);
    return res.json({ deleted: true, id });
  });

  router.patch('/feedback/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM feedback WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Feedback entry not found.' });

    const { status = 'Reviewed', adminReply = '' } = req.body || {};
    const validStatuses = ['Pending', 'Reviewed', 'Resolved'];
    const cleanStatus = validStatuses.includes(status) ? status : 'Reviewed';

    db.prepare('UPDATE feedback SET status = ?, admin_reply = ? WHERE id = ?').run(
      cleanStatus,
      String(adminReply).trim(),
      id
    );

    const updated = db
      .prepare(
        `SELECT id, user_name as userName, user_email as userEmail, category, rating,
                textile_name as textileName, subject, message, status, admin_reply as adminReply, created_at as createdAt
         FROM feedback WHERE id = ?`
      )
      .get(id);

    return res.json({ feedback: updated });
  });

  return router;
}
