import { Router } from 'express';
import {
  formatArtisan,
  formatFestival,
  formatHistory,
  formatPattern,
  formatResource,
  formatTechnique,
  formatTextile,
  getUserFavoriteIds,
} from '../queries.js';

export function createCatalogRouter(db) {
  const router = Router();

  router.get('/summary', (_req, res) => {
    const totalTextiles = db.prepare('SELECT COUNT(*) as c FROM textiles').get().c;
    const tamilNaduTextiles = db.prepare('SELECT COUNT(*) as c FROM textiles WHERE is_tamil_nadu = 1').get().c;
    const giTaggedCount = db.prepare('SELECT COUNT(*) as c FROM textiles WHERE gi_tagged = 1').get().c;
    const totalPatterns = db.prepare('SELECT COUNT(*) as c FROM patterns').get().c;
    const totalArtisans = db.prepare('SELECT COUNT(*) as c FROM artisans').get().c;
    const statesCount = db.prepare('SELECT COUNT(DISTINCT origin_state) as c FROM textiles').get().c;

    res.json({
      totalTextiles,
      tamilNaduTextiles,
      giTaggedCount,
      totalPatterns,
      totalArtisans,
      statesCount,
    });
  });

  router.get('/textiles', (req, res) => {
    const { q = '', category = 'All', region = 'All', tamilNadu = 'false', giOnly = 'false', festival = '' } = req.query;
    const favSet = getUserFavoriteIds(db, req.user?.id);
    const rows = db.prepare('SELECT * FROM textiles ORDER BY is_tamil_nadu DESC, featured DESC, id ASC').all();

    const search = String(q).trim().toLowerCase();
    const cat = String(category);
    const reg = String(region);
    const tnOnly = tamilNadu === 'true' || tamilNadu === '1';
    const gi = giOnly === 'true' || giOnly === '1';
    const fest = String(festival).trim().toLowerCase();

    const formatted = rows
      .map((r) => formatTextile(r, favSet))
      .filter((t) => {
        if (tnOnly && !t.isTamilNadu) return false;
        if (gi && !t.giTagged) return false;
        if (cat !== 'All' && t.category !== cat) return false;
        if (reg !== 'All' && t.region !== reg) return false;
        if (fest && !t.festivals.some((f) => f.toLowerCase().includes(fest))) return false;
        if (search) {
          const hay = [
            t.name,
            t.originState,
            t.originCity,
            t.region,
            t.category,
            t.fiber,
            t.techniqueName,
            t.motifStyle,
            t.shortDescription,
            ...t.motifs,
            ...t.festivals,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    res.json({ textiles: formatted });
  });

  router.get('/textiles/:slug', (req, res) => {
    const row = db.prepare('SELECT * FROM textiles WHERE slug = ?').get(req.params.slug);
    if (!row) return res.status(404).json({ error: 'Textile not found.' });
    const favSet = getUserFavoriteIds(db, req.user?.id);
    return res.json({ textile: formatTextile(row, favSet) });
  });

  router.get('/patterns', (req, res) => {
    const { q = '', category = 'All' } = req.query;
    const search = String(q).trim().toLowerCase();
    const cat = String(category);

    const rows = db.prepare('SELECT * FROM patterns ORDER BY id ASC').all();
    const patterns = rows
      .map(formatPattern)
      .filter((p) => {
        if (cat !== 'All' && p.category !== cat) return false;
        if (search) {
          const hay = [
            p.name,
            p.localName,
            p.originRegion,
            p.category,
            p.symbolism,
            p.technique,
            p.description,
            ...p.associatedTextiles,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    res.json({ patterns });
  });

  router.get('/artisans', (req, res) => {
    const { q = '', tamilNadu = 'false' } = req.query;
    const search = String(q).trim().toLowerCase();
    const tnOnly = tamilNadu === 'true' || tamilNadu === '1';

    const rows = db.prepare('SELECT * FROM artisans ORDER BY is_tamil_nadu DESC, experience_years DESC').all();
    const artisans = rows
      .map(formatArtisan)
      .filter((a) => {
        if (tnOnly && !a.isTamilNadu) return false;
        if (search) {
          const hay = [a.name, a.cluster, a.state, a.specialty, a.recognition, a.bio].join(' ').toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    res.json({ artisans });
  });

  router.get('/techniques', (_req, res) => {
    const rows = db.prepare('SELECT * FROM techniques ORDER BY id ASC').all();
    res.json({ techniques: rows.map(formatTechnique) });
  });

  router.get('/history', (_req, res) => {
    const rows = db.prepare('SELECT * FROM history_eras ORDER BY sort_order ASC').all();
    res.json({ eras: rows.map(formatHistory) });
  });

  router.get('/festivals', (_req, res) => {
    const rows = db.prepare('SELECT * FROM festivals ORDER BY id ASC').all();
    res.json({ festivals: rows.map(formatFestival) });
  });

  router.get('/resources', (req, res) => {
    const rows = db.prepare('SELECT * FROM learning_resources ORDER BY id ASC').all();
    const bookmarkMap = new Map();
    if (req.user) {
      const bms = db
        .prepare('SELECT resource_id, completed FROM resource_bookmarks WHERE user_id = ?')
        .all(req.user.id);
      for (const b of bms) {
        bookmarkMap.set(b.resource_id, { completed: b.completed });
      }
    }
    res.json({ resources: rows.map((r) => formatResource(r, bookmarkMap)) });
  });

  return router;
}
