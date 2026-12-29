import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';

let server;
let baseUrl;
let dbInstance;

async function apiFetch(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('Weavora Heritage API integration', () => {
  before(async () => {
    const { app, db } = createApp({ dbPath: ':memory:' });
    dbInstance = db;
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    dbInstance.close();
  });

  it('serves health check, summary, Tamil Nadu collection, search, and category filters', async () => {
    const health = await apiFetch('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);

    const summary = await apiFetch('/api/catalog/summary');
    assert.equal(summary.status, 200);
    assert.ok(summary.data.totalTextiles >= 20);
    assert.ok(summary.data.tamilNaduTextiles >= 10);

    const tnOnly = await apiFetch('/api/catalog/textiles?tamilNadu=true');
    assert.equal(tnOnly.status, 200);
    assert.equal(tnOnly.data.textiles.length, 10);
    assert.ok(tnOnly.data.textiles.every((t) => t.isTamilNadu));

    const searchRes = await apiFetch('/api/catalog/textiles?q=Korvai&category=Silk');
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.textiles.some((t) => t.slug === 'kanchipuram-silk'));
  });

  it('serves patterns, artisans, techniques, history eras, festivals, and learning resources', async () => {
    const [patterns, artisans, techniques, history, festivals, resources] = await Promise.all([
      apiFetch('/api/catalog/patterns'),
      apiFetch('/api/catalog/artisans?tamilNadu=true'),
      apiFetch('/api/catalog/techniques'),
      apiFetch('/api/catalog/history'),
      apiFetch('/api/catalog/festivals'),
      apiFetch('/api/catalog/resources'),
    ]);

    assert.equal(patterns.status, 200);
    assert.ok(patterns.data.patterns.length >= 8);

    assert.equal(artisans.status, 200);
    assert.ok(artisans.data.artisans.length >= 5);
    assert.ok(artisans.data.artisans.every((a) => a.isTamilNadu));

    assert.equal(techniques.status, 200);
    assert.ok(techniques.data.techniques.length >= 4);

    assert.equal(history.status, 200);
    assert.ok(history.data.eras.length >= 6);

    assert.equal(festivals.status, 200);
    assert.ok(festivals.data.festivals.some((f) => f.slug === 'pongal'));

    assert.equal(resources.status, 200);
    assert.ok(resources.data.resources.length >= 5);
  });

  it('registers a user, logs in, updates profile, toggles favorites, submits quiz & feedback', async () => {
    const reg = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Meera Krishnan',
        email: 'meera@weavora.in',
        password: 'password123',
        city: 'Madurai',
        state: 'Tamil Nadu',
        preferredRegion: 'Tamil Nadu',
        preferredCraft: 'Cotton',
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    const token = reg.data.token;

    // Login check
    const login = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: { email: 'meera@weavora.in', password: 'password123' },
    });
    assert.equal(login.status, 200);
    assert.equal(login.data.user.email, 'meera@weavora.in');

    // Profile update
    const prof = await apiFetch('/api/user/profile', {
      method: 'PUT',
      token,
      body: {
        name: 'Meera K.',
        bio: 'Documenting Sungudi and Kandangi weaves.',
        city: 'Madurai',
        state: 'Tamil Nadu',
        preferredRegion: 'Tamil Nadu',
        preferredCraft: 'Resist-Dyed',
        avatarHue: 148,
      },
    });
    assert.equal(prof.status, 200);
    assert.equal(prof.data.user.name, 'Meera K.');
    assert.equal(prof.data.user.preferredCraft, 'Resist-Dyed');

    // Favorite toggle
    const allTextiles = await apiFetch('/api/catalog/textiles');
    const sungudi = allTextiles.data.textiles.find((t) => t.slug === 'madurai-sungudi');
    const favToggle = await apiFetch(`/api/user/favorites/${sungudi.id}`, {
      method: 'POST',
      token,
    });
    assert.equal(favToggle.status, 200);
    assert.equal(favToggle.data.favorited, true);
    assert.equal(favToggle.data.count, 1);

    // Bookmark resource
    const bm = await apiFetch('/api/user/resources/1/bookmark', {
      method: 'POST',
      token,
      body: { completed: true },
    });
    assert.equal(bm.status, 200);
    assert.equal(bm.data.completed, true);

    // Quiz fetch and submission
    const quizQ = await apiFetch('/api/quiz/questions?category=Tamil%20Nadu%20Heritage');
    assert.equal(quizQ.status, 200);
    assert.ok(quizQ.data.questions.length >= 4);

    const quizSubmit = await apiFetch('/api/quiz/submit', {
      method: 'POST',
      token,
      body: {
        category: 'Tamil Nadu Heritage',
        answers: quizQ.data.questions.map((q) => ({ questionId: q.id, selectedIndex: 1 })),
      },
    });
    assert.equal(quizSubmit.status, 200);
    assert.equal(quizSubmit.data.saved, true);
    assert.ok(quizSubmit.data.score >= 3);

    // Feedback submission
    const fb = await apiFetch('/api/feedback', {
      method: 'POST',
      token,
      body: {
        category: 'Tamil Nadu Collection',
        rating: 5,
        textileName: 'Madurai Sungudi',
        subject: 'Great natural dye coverage',
        message: 'Very helpful explanation of Sourashtra knot resist craft.',
      },
    });
    assert.equal(fb.status, 201);
    assert.equal(fb.data.feedback.status, 'Pending');

    // Dashboard summary reflects all actions
    const dash = await apiFetch('/api/user/dashboard', { token });
    assert.equal(dash.status, 200);
    assert.equal(dash.data.stats.favoritesCount, 1);
    assert.equal(dash.data.stats.quizzesTaken, 1);
    assert.equal(dash.data.stats.savedResources, 1);
    assert.equal(dash.data.stats.feedbackCount, 1);
  });

  it('enforces admin role and allows admin textile CRUD and feedback moderation', async () => {
    const userLogin = await apiFetch('/api/auth/demo-login', {
      method: 'POST',
      body: { email: 'ananya@weavora.in' },
    });
    assert.equal(userLogin.status, 200);

    const forbidden = await apiFetch('/api/admin/overview', { token: userLogin.data.token });
    assert.equal(forbidden.status, 403);

    const adminLogin = await apiFetch('/api/auth/demo-login', {
      method: 'POST',
      body: { email: 'admin@weavora.in' },
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    const overview = await apiFetch('/api/admin/overview', { token: adminToken });
    assert.equal(overview.status, 200);
    assert.ok(overview.data.metrics.totalTextiles >= 20);
    assert.ok(overview.data.feedback.length >= 2);

    // Create textile
    const created = await apiFetch('/api/admin/textiles', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Woraiyur Cotton Saree',
        originCity: 'Tiruchirappalli',
        originState: 'Tamil Nadu',
        category: 'Cotton',
        giTagged: false,
        shortDescription: 'Fine traditional cotton weave from Woraiyur in Tiruchirappalli.',
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.textile.isTamilNadu, true);

    // Update feedback
    const targetFbId = overview.data.feedback[0].id;
    const mod = await apiFetch(`/api/admin/feedback/${targetFbId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Resolved', adminReply: 'Added to upcoming archive milestone.' },
    });
    assert.equal(mod.status, 200);
    assert.equal(mod.data.feedback.status, 'Resolved');

    // Delete created textile
    const del = await apiFetch(`/api/admin/textiles/${created.data.textile.id}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(del.status, 200);
    assert.equal(del.data.deleted, true);
  });

  it('returns real users dashboard statistics and auto-updates on registration and search', async () => {
    const beforeDash = await apiFetch('/api/users/dashboard');
    assert.equal(beforeDash.status, 200);
    const initialTotal = beforeDash.data.summary.totalUsers;
    assert.ok(initialTotal >= 2);
    assert.equal(beforeDash.data.dailyStats.length, 7);
    assert.equal(beforeDash.data.weeklyStats.length, 4);
    assert.equal(beforeDash.data.monthlyStats.length, 6);

    // Register a brand new user
    const reg = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Kavya Subramanian',
        email: 'kavya@weavora.in',
        password: 'password123',
        city: 'Kumbakonam',
        state: 'Tamil Nadu',
        preferredRegion: 'Tamil Nadu',
        preferredCraft: 'Silk',
        bio: 'Collector of Thirubuvanam and Kanchipuram weaves.',
      },
    });
    assert.equal(reg.status, 201);
    const kavyaToken = reg.data.token;

    // Dashboard automatically reflects the new registration
    const afterReg = await apiFetch('/api/users/dashboard');
    assert.equal(afterReg.status, 200);
    assert.equal(afterReg.data.summary.totalUsers, initialTotal + 1);
    assert.ok(afterReg.data.summary.newUsersToday >= 1);
    assert.ok(afterReg.data.summary.activeUsersDaily >= 1);
    assert.equal(afterReg.data.recentUsers[0].email, 'kavya@weavora.in');
    assert.ok(afterReg.data.recentUsers[0].createdAt);

    // Perform an interactive action (save a favorite)
    const fav = await apiFetch('/api/user/favorites/1', { method: 'POST', token: kavyaToken });
    assert.equal(fav.status, 200);

    // Search and interactive filter reflect Kavya's real record
    const searched = await apiFetch('/api/users/dashboard?q=kavya&filter=interactive');
    assert.equal(searched.status, 200);
    assert.equal(searched.data.users.length, 1);
    assert.equal(searched.data.users[0].name, 'Kavya Subramanian');
    assert.equal(searched.data.users[0].city, 'Kumbakonam');
    assert.equal(searched.data.users[0].favoritesCount, 1);
    assert.equal(searched.data.users[0].isInteractive, true);
  });
});
