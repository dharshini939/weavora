import { Router } from 'express';
import { hashPassword, requireAuth, signToken, verifyPassword } from '../auth.js';
import { getPublicUserById, getUserStats, recordUserActivity } from '../queries.js';

export function createAuthRouter(db) {
  const router = Router();

  router.post('/register', (req, res) => {
    const {
      name,
      email,
      password,
      city = '',
      state = 'Tamil Nadu',
      preferredRegion = 'Tamil Nadu',
      preferredCraft = 'Silk',
      bio = '',
    } = req.body || {};

    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (rawPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const hue = (cleanName.length * 37) % 360;
    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, bio, city, state, preferred_region, preferred_craft, avatar_hue, last_active_at, created_at)
         VALUES (?, ?, ?, 'user', ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        cleanName,
        cleanEmail,
        hashPassword(rawPassword),
        String(bio).trim(),
        String(city).trim(),
        String(state).trim(),
        String(preferredRegion).trim() || 'Tamil Nadu',
        String(preferredCraft).trim() || 'Silk',
        hue,
        now,
        now
      );

    const userId = Number(result.lastInsertRowid);
    recordUserActivity(db, userId, 'register', now);
    const token = signToken({ sub: userId, role: 'user' });
    const profile = getPublicUserById(db, userId);

    return res.status(201).json({
      token,
      user: { ...profile, stats: getUserStats(db, userId) },
    });
  });

  router.post('/login', (req, res) => {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.prepare('SELECT id, role, password_hash FROM users WHERE email = ?').get(cleanEmail);
    if (!user || !verifyPassword(rawPassword, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    recordUserActivity(db, user.id, 'login');
    const token = signToken({ sub: user.id, role: user.role });
    const profile = getPublicUserById(db, user.id);
    return res.json({
      token,
      user: { ...profile, stats: getUserStats(db, user.id) },
    });
  });

  router.post('/demo-login', (req, res) => {
    const { email } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = db.prepare('SELECT id, role FROM users WHERE email = ?').get(cleanEmail);
    if (!user) {
      return res.status(404).json({ error: 'Demo account not found.' });
    }
    recordUserActivity(db, user.id, 'login');
    const token = signToken({ sub: user.id, role: user.role });
    const profile = getPublicUserById(db, user.id);
    return res.json({
      token,
      user: { ...profile, stats: getUserStats(db, user.id) },
    });
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({
      user: {
        ...req.user,
        stats: getUserStats(db, req.user.id),
      },
    });
  });

  return router;
}
