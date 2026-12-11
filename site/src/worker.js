// OJTI Refresher (ATC 333) exercises site: API on Cloudflare Workers + D1.
// Static pages are served from ./public by the Workers assets binding; everything under /api/ runs here.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const bad = (msg, status = 400) => json({ error: msg }, status);
const clean = (v, max = 120) => String(v ?? '').trim().slice(0, max);
const now = () => new Date().toISOString();
const EXS = ['ex1', 'ex2', 'ex3', 'ex6', 'ex9', 'ex11'];

async function body(req) { try { return await req.json(); } catch { return {}; } }

function isAdmin(req, env) {
  const pin = req.headers.get('x-admin-pin') || '';
  return !!env.ADMIN_PIN && pin.length > 0 && pin === env.ADMIN_PIN;
}

async function traineeFromToken(env, token) {
  if (!token) return null;
  return env.DB.prepare(
    `SELECT t.id, t.name, t.staff_no, t.unit, t.course_id, c.code, c.title, c.start_date
       FROM sessions s JOIN trainees t ON t.id = s.trainee_id JOIN courses c ON c.id = t.course_id
      WHERE s.token = ?`).bind(token).first();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      return await api(req, env, url, p);
    } catch (e) {
      return bad('Server error: ' + (e && e.message ? e.message : 'unknown'), 500);
    }
  },
};

async function api(req, env, url, p) {
  const m = req.method;

  // ---------- public: trainee login ----------
  if (p === '/api/courses' && m === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT id, code, title, start_date, end_date FROM courses WHERE active = 1 ORDER BY start_date DESC, id DESC').all();
    return json(results);
  }
  let r;
  if ((r = p.match(/^\/api\/courses\/(\d+)\/trainees$/)) && m === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT t.id, t.name FROM trainees t JOIN courses c ON c.id = t.course_id WHERE t.course_id = ? AND c.active = 1 ORDER BY t.name').bind(+r[1]).all();
    return json(results);
  }
  if (p === '/api/login' && m === 'POST') {
    const b = await body(req);
    const t = await env.DB.prepare('SELECT id, staff_no FROM trainees WHERE id = ? AND course_id = ?').bind(+b.trainee_id, +b.course_id).first();
    if (!t) return bad('Name not found in this course.', 404);
    if (clean(t.staff_no).toLowerCase() !== clean(b.staff_no).toLowerCase()) return bad('The ID does not match the registered ID.', 403);
    const token = crypto.randomUUID();
    await env.DB.prepare('INSERT INTO sessions (token, trainee_id, created_at) VALUES (?, ?, ?)').bind(token, t.id, now()).run();
    return json({ token });
  }
  if (p === '/api/me' && m === 'GET') {
    const me = await traineeFromToken(env, url.searchParams.get('token'));
    if (!me) return bad('Please sign in again.', 401);
    const { results } = await env.DB.prepare('SELECT ex, item, answer, correct, attempts FROM answers WHERE trainee_id = ?').bind(me.id).all();
    return json({ me, answers: results });
  }
  if (p === '/api/answer' && m === 'POST') {
    const b = await body(req);
    const me = await traineeFromToken(env, b.token);
    if (!me) return bad('Please sign in again.', 401);
    const ex = clean(b.ex, 8), item = +b.item, answer = clean(b.answer, 40), correct = b.correct ? 1 : 0;
    if (!EXS.includes(ex) || !(item >= 0 && item < 20)) return bad('Unknown exercise item.');
    await env.DB.prepare(
      `INSERT INTO answers (trainee_id, ex, item, first_answer, first_correct, answer, correct, attempts, first_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?4, ?5, 1, ?6, ?6)
       ON CONFLICT (trainee_id, ex, item) DO UPDATE SET answer = ?4, correct = ?5, attempts = attempts + 1, updated_at = ?6`)
      .bind(me.id, ex, item, answer, correct, now()).run();
    return json({ ok: true });
  }

  // ---------- instructor (PIN) ----------
  if (!p.startsWith('/api/admin/')) return bad('Not found', 404);
  if (!isAdmin(req, env)) return bad('Wrong instructor PIN.', 401);

  if (p === '/api/admin/courses' && m === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM trainees t WHERE t.course_id = c.id) AS trainees
         FROM courses c ORDER BY c.start_date DESC, c.id DESC`).all();
    return json(results);
  }
  if (p === '/api/admin/courses' && m === 'POST') {
    const b = await body(req);
    const code = clean(b.code, 40), start = clean(b.start_date, 10);
    if (!code || !/^\d{4}-\d{2}-\d{2}$/.test(start)) return bad('Course number and start date are required.');
    const res = await env.DB.prepare('INSERT INTO courses (code, title, start_date, end_date, active, created_at) VALUES (?, ?, ?, ?, 1, ?)')
      .bind(code, clean(b.title, 120) || 'OJTI Refresher Course', start, clean(b.end_date, 10), now()).run();
    return json({ id: res.meta.last_row_id });
  }
  if ((r = p.match(/^\/api\/admin\/courses\/(\d+)$/)) && m === 'PATCH') {
    const b = await body(req);
    await env.DB.prepare('UPDATE courses SET active = ? WHERE id = ?').bind(b.active ? 1 : 0, +r[1]).run();
    return json({ ok: true });
  }
  if ((r = p.match(/^\/api\/admin\/courses\/(\d+)\/trainees$/)) && m === 'POST') {
    const b = await body(req);
    const list = Array.isArray(b.trainees) ? b.trainees : [b];
    let added = 0; const skipped = [];
    for (const t of list.slice(0, 60)) {
      const name = clean(t.name, 80), staff = clean(t.staff_no, 30);
      if (!name || !staff) { skipped.push(name || staff || '(blank)'); continue; }
      try {
        await env.DB.prepare('INSERT INTO trainees (course_id, name, staff_no, unit, created_at) VALUES (?, ?, ?, ?, ?)')
          .bind(+r[1], name, staff, clean(t.unit, 60), now()).run();
        added++;
      } catch { skipped.push(name + ' (ID already registered)'); }
    }
    return json({ added, skipped });
  }
  if ((r = p.match(/^\/api\/admin\/trainees\/(\d+)$/)) && m === 'DELETE') {
    const id = +r[1];
    await env.DB.batch([
      env.DB.prepare('DELETE FROM answers WHERE trainee_id = ?').bind(id),
      env.DB.prepare('DELETE FROM sessions WHERE trainee_id = ?').bind(id),
      env.DB.prepare('DELETE FROM trainees WHERE id = ?').bind(id),
    ]);
    return json({ ok: true });
  }
  if ((r = p.match(/^\/api\/admin\/report\/(\d+)$/)) && m === 'GET') {
    const id = +r[1];
    const course = await env.DB.prepare('SELECT * FROM courses WHERE id = ?').bind(id).first();
    if (!course) return bad('Course not found', 404);
    const t = await env.DB.prepare('SELECT id, name, staff_no, unit FROM trainees WHERE course_id = ? ORDER BY name').bind(id).all();
    const a = await env.DB.prepare(
      `SELECT a.trainee_id, a.ex, a.item, a.first_answer, a.first_correct, a.answer, a.correct, a.attempts, a.updated_at
         FROM answers a JOIN trainees t ON t.id = a.trainee_id WHERE t.course_id = ?`).bind(id).all();
    return json({ course, trainees: t.results, answers: a.results });
  }
  if ((r = p.match(/^\/api\/admin\/trainee\/(\d+)$/)) && m === 'GET') {
    const id = +r[1];
    const tr = await env.DB.prepare(
      'SELECT t.*, c.code, c.title, c.start_date, c.end_date FROM trainees t JOIN courses c ON c.id = t.course_id WHERE t.id = ?').bind(id).first();
    if (!tr) return bad('Trainee not found', 404);
    const a = await env.DB.prepare('SELECT * FROM answers WHERE trainee_id = ? ORDER BY ex, item').bind(id).all();
    return json({ trainee: tr, answers: a.results });
  }
  return bad('Not found', 404);
}
