import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { db, getSettingsMap, addNotification, DB_PATH, UPLOADS_DIR } from './db.js';
import { putPhoto, restorePhoto } from './cloud.js';
import {
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
  extractBearer,
} from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.disable('x-powered-by');
app.set('trust proxy', 1); // real visitor IP behind the host's proxy
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  })
);
// Allow up to 8mb JSON body for admin image uploads (base64 data URLs)
app.use(express.json({ limit: '8mb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve admin-uploaded images cleanly
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));
app.use('/uploads', restorePhoto(UPLOADS_DIR));

// Rate limiter for auth & public form endpoints
const rateBuckets = new Map();
function createRateLimiter(maxRequests, windowMs) {
  return (req, res, next) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const recent = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      return res
        .status(429)
        .json({ error: 'Too many requests. Please wait a moment and try again.' });
    }
    recent.push(now);
    rateBuckets.set(key, recent);
    next();
  };
}
setInterval(() => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [k, list] of rateBuckets.entries()) {
    const kept = list.filter((ts) => ts > cutoff);
    if (kept.length === 0) rateBuckets.delete(k);
    else rateBuckets.set(k, kept);
  }
}, 5 * 60 * 1000).unref();

const authLimiter = createRateLimiter(30, 60 * 1000);
const formLimiter = createRateLimiter(25, 60 * 1000);

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    regNo: row.reg_no || '',
    department: row.department || '',
    phone: row.phone || '',
    role: row.role,
    status: row.status || 'pending',
    createdAt: row.created_at,
  };
}

function requireAuth(req, res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: 'Authentication required. Please log in.' });
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.uid);
  if (!user) return res.status(401).json({ error: 'Session expired. Please log in again.' });
  req.user = user;
  next();
}

function optionalAuth(req, _res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (payload) {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.uid);
    if (user) req.user = user;
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}
function isValidGmail(email) {
  return /^[^\s@]+@gmail\.com$/i.test(String(email || '').trim());
}
function cleanText(val, maxLen = 400) {
  return String(val ?? '').trim().slice(0, maxLen);
}

// Helper to build Gmail & WhatsApp forward links returned alongside DB saves
function buildForwardLinks(subject, messageText) {
  const settings = getSettingsMap();
  const email = settings.contact_email || 'enterpreneurshipsocietyuetm@gmail.com';
  const waNumber = (settings.whatsapp_number || '923401090266').replace(/\D/g, '') || '923401090266';
  return {
    gmailUrl: `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(messageText)}`,
    gmailComposeUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      email
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageText)}`,
    whatsappUrl: `https://wa.me/${waNumber}?text=${encodeURIComponent(messageText)}`,
    societyEmail: email,
    societyPhone: settings.contact_phone || '0340 1090266',
  };
}

// ===== Health & Public Data =====
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: 'sqlite', path: path.basename(DB_PATH) });
});

app.get('/api/public/data', (_req, res) => {
  const events = db.prepare('SELECT * FROM events ORDER BY id ASC').all();
  const news = db.prepare('SELECT * FROM news ORDER BY id DESC').all();
  const team = db
    .prepare('SELECT * FROM team_members ORDER BY sort_order ASC, id ASC')
    .all();
  const gallery = db.prepare('SELECT * FROM gallery_items ORDER BY id ASC').all();
  const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY id ASC').all();
  const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
  const settings = getSettingsMap();
  const counts = {
    approvedUsers: db
      .prepare("SELECT COUNT(*) as c FROM users WHERE role = 'member' AND status = 'approved'")
      .get().c,
    pendingUsers: db
      .prepare("SELECT COUNT(*) as c FROM users WHERE role = 'member' AND status = 'pending'")
      .get().c,
    memberships: db.prepare("SELECT COUNT(*) as c FROM memberships WHERE status = 'approved'").get()
      .c,
    events: events.length,
    registrations: db.prepare('SELECT COUNT(*) as c FROM event_registrations').get().c,
    subscribers: db.prepare('SELECT COUNT(*) as c FROM newsletter_subscribers').get().c,
  };
  res.json({ events, news, team, gallery, testimonials, faqs, settings, counts });
});

app.get('/api/public/search', (req, res) => {
  const q = cleanText(req.query.q, 80).toLowerCase();
  if (!q) return res.json({ events: [], news: [] });
  const pattern = `%${q}%`;
  const events = db
    .prepare(
      `SELECT * FROM events
       WHERE lower(title) LIKE ? OR lower(summary) LIKE ? OR lower(category) LIKE ? OR lower(location) LIKE ?
       ORDER BY id ASC`
    )
    .all(pattern, pattern, pattern, pattern);
  const news = db
    .prepare(
      `SELECT * FROM news
       WHERE lower(title) LIKE ? OR lower(summary) LIKE ? OR lower(category) LIKE ?
       ORDER BY id DESC`
    )
    .all(pattern, pattern, pattern);
  res.json({ events, news });
});

app.post('/api/team/:id/like', formLimiter, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid ID.' });
  db.prepare('UPDATE team_members SET likes_count = likes_count + 1 WHERE id = ?').run(id);
  const member = db.prepare('SELECT id, likes_count FROM team_members WHERE id = ?').get(id);
  if (!member) return res.status(404).json({ error: 'Member not found.' });
  res.json(member);
});

// ===== Auth Endpoints (Gmail required, starts PENDING until Admin approves!) =====
app.post('/api/auth/register', authLimiter, (req, res) => {
  const fullName = cleanText(req.body.fullName, 100);
  const username = cleanText(req.body.username, 40)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
  const email = cleanText(req.body.email, 120).toLowerCase();
  const regNo = cleanText(req.body.regNo, 40);
  const department = cleanText(req.body.department, 80);
  const phone = cleanText(req.body.phone, 30);
  const password = String(req.body.password || '');

  if (fullName.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (username.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters (letters/numbers).' });
  }
  if (!isValidGmail(email)) {
    return res.status(400).json({
      error: 'Please use a valid Gmail address ending with @gmail.com to create an account.',
    });
  }
  if (!regNo || !department) {
    return res.status(400).json({ error: 'Please provide your Registration Number and Department.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE username = ? OR email = ?')
    .get(username, email);
  if (existing) {
    return res.status(409).json({
      error: 'An account with this username or Gmail already exists.',
    });
  }

  const info = db
    .prepare(
      `INSERT INTO users (full_name, username, email, reg_no, department, phone, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'member', 'pending')`
    )
    .run(fullName, username, email, regNo, department, phone, hashPassword(password));

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const notifyBody = `New Account Registration (PENDING APPROVAL)\nName: ${fullName}\nUsername: ${username}\nGmail: ${email}\nReg No: ${regNo}\nDepartment: ${department}\nPhone: ${phone || 'N/A'}`;
  addNotification({
    type: 'ACCOUNT_PENDING',
    title: `New Account: ${fullName}`,
    body: notifyBody,
    senderEmail: email,
    senderPhone: phone,
  });

  const token = createToken({ uid: user.id, role: user.role });
  res.status(201).json({
    token,
    user: sanitizeUser(user),
    message:
      'Account created! Your registration is currently PENDING until the Admin approves it.',
    forward: buildForwardLinks(`New ES UETM Account Request - ${fullName}`, notifyBody),
  });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const identifier = cleanText(req.body.identifier, 120).toLowerCase();
  const password = String(req.body.password || '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Please enter your username or Gmail and password.' });
  }

  const user = db
    .prepare('SELECT * FROM users WHERE lower(username) = ? OR lower(email) = ?')
    .get(identifier, identifier);

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials. Please check your username/Gmail and password.' });
  }

  // Note: allow login so pending users can clearly see their "Pending Admin Approval" dashboard status,
  // while blocking approved-only actions on backend.
  const token = createToken({ uid: user.id, role: user.role });
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const myMemberships = db
    .prepare('SELECT * FROM memberships WHERE user_id = ? OR lower(email) = lower(?) ORDER BY id DESC')
    .all(req.user.id, req.user.email);
  const myEvents = db
    .prepare(
      `SELECT er.*, e.title as event_title, e.event_date, e.location
       FROM event_registrations er
       JOIN events e ON e.id = er.event_id
       WHERE er.user_id = ? OR lower(er.email) = lower(?)
       ORDER BY er.id DESC`
    )
    .all(req.user.id, req.user.email);
  res.json({ user: sanitizeUser(req.user), myMemberships, myEvents });
});

// ===== Public Submissions (DB + Admin Notification + Gmail/WhatsApp Forward Links) =====
app.post('/api/memberships', formLimiter, optionalAuth, (req, res) => {
  const fullName = cleanText(req.body.fullName, 100);
  const email = cleanText(req.body.email, 120).toLowerCase();
  const regNo = cleanText(req.body.regNo, 40);
  const department = cleanText(req.body.department, 80);
  const semester = cleanText(req.body.semester, 20);
  const interestTrack = cleanText(req.body.interestTrack || 'Innovate', 40);
  const phone = cleanText(req.body.phone, 30);
  const motivation = cleanText(req.body.motivation, 600);

  if (!fullName || !isValidGmail(email) || !regNo || !department) {
    return res.status(400).json({
      error: 'Please enter Name, Registration No., Department, and a valid Gmail (@gmail.com).',
    });
  }

  const info = db
    .prepare(
      `INSERT INTO memberships
       (user_id, full_name, email, reg_no, department, semester, interest_track, phone, motivation, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
    )
    .run(
      req.user?.id || null,
      fullName,
      email,
      regNo,
      department,
      semester,
      interestTrack,
      phone,
      motivation
    );

  const msgText = `New Membership Registration (PENDING)\nName: ${fullName}\nGmail: ${email}\nReg No: ${regNo}\nDepartment: ${department}\nSemester: ${semester || 'N/A'}\nPhone/WhatsApp: ${phone || 'N/A'}\nTrack: ${interestTrack}\nGoal: ${motivation || 'N/A'}`;
  addNotification({
    type: 'MEMBERSHIP',
    title: `Membership Application: ${fullName}`,
    body: msgText,
    senderEmail: email,
    senderPhone: phone,
  });

  res.status(201).json({
    id: info.lastInsertRowid,
    message:
      'Application submitted with status PENDING! It is saved for Admin review. You can also send a copy directly to our Gmail or WhatsApp below.',
    forward: buildForwardLinks(`ES UETM Membership Application - ${fullName}`, msgText),
  });
});

app.post('/api/events/:id/register', formLimiter, optionalAuth, (req, res) => {
  const eventId = Number(req.params.id);
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  const fullName = cleanText(req.body.fullName, 100);
  const email = cleanText(req.body.email, 120).toLowerCase();
  const regNo = cleanText(req.body.regNo, 40);
  const department = cleanText(req.body.department, 80);
  const phone = cleanText(req.body.phone, 30);

  if (!fullName || !isValidEmail(email) || !regNo || !department) {
    return res.status(400).json({
      error: 'Please complete Name, Registration No., Department, and Email.',
    });
  }

  const dup = db
    .prepare('SELECT id FROM event_registrations WHERE event_id = ? AND lower(email) = ?')
    .get(eventId, email);
  if (dup) return res.status(409).json({ error: 'You are already registered for this event.' });

  const info = db
    .prepare(
      `INSERT INTO event_registrations (event_id, user_id, full_name, email, reg_no, department, phone)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(eventId, req.user?.id || null, fullName, email, regNo, department, phone);

  const msgText = `Event RSVP: ${event.title}\nName: ${fullName}\nEmail: ${email}\nReg No: ${regNo}\nDepartment: ${department}\nPhone: ${phone || 'N/A'}`;
  addNotification({
    type: 'EVENT_RSVP',
    title: `RSVP for ${event.title}: ${fullName}`,
    body: msgText,
    senderEmail: email,
    senderPhone: phone,
  });

  res.status(201).json({
    id: info.lastInsertRowid,
    message: `Seat reserved for ${event.title}!`,
    forward: buildForwardLinks(`ES UETM Event RSVP - ${event.title}`, msgText),
  });
});

app.post('/api/contact', formLimiter, (req, res) => {
  const fullName = cleanText(req.body.fullName, 100);
  const regNo = cleanText(req.body.regNo, 40);
  const department = cleanText(req.body.department, 80);
  const email = cleanText(req.body.email, 120).toLowerCase();
  const phone = cleanText(req.body.phone, 30);
  const message = cleanText(req.body.message, 1500);

  if (!fullName || !isValidEmail(email) || message.length < 5) {
    return res
      .status(400)
      .json({ error: 'Please provide your Name, valid Email, and Message.' });
  }

  const info = db
    .prepare(
      `INSERT INTO contact_messages (full_name, reg_no, department, email, phone, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(fullName, regNo, department, email, phone, message);

  const msgText = `Contact Message (ES UETM Website)\nName: ${fullName}\nReg No: ${regNo || 'N/A'}\nDepartment: ${department || 'N/A'}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nMessage:\n${message}`;
  addNotification({
    type: 'CONTACT',
    title: `Message from ${fullName}`,
    body: msgText,
    senderEmail: email,
    senderPhone: phone,
  });

  res.status(201).json({
    id: info.lastInsertRowid,
    message:
      'Message saved in our database and Admin inbox! Click below to also send it directly via Gmail or WhatsApp.',
    forward: buildForwardLinks(`ES UETM Contact - ${fullName}`, msgText),
  });
});

app.post('/api/newsletter', formLimiter, (req, res) => {
  const email = cleanText(req.body.email, 120).toLowerCase();
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
  const existing = db
    .prepare('SELECT id FROM newsletter_subscribers WHERE lower(email) = ?')
    .get(email);
  if (existing) return res.json({ message: 'You are already subscribed to ES UETM updates!' });
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  addNotification({
    type: 'NEWSLETTER',
    title: `New Subscriber: ${email}`,
    body: `Email ${email} subscribed to Entrepreneurship Society updates.`,
    senderEmail: email,
  });
  res.status(201).json({ message: 'Subscribed! You will receive event & competition updates.' });
});

// ===== Admin Image Upload Endpoint (Real file upload -> /uploads/...) =====
const ALLOWED_MIME = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

app.post('/api/admin/upload', requireAuth, requireAdmin, async (req, res) => {
  const dataUrl = String(req.body.dataUrl || '');
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Invalid image format. Upload JPG, PNG, WebP, or GIF.' });
  }
  const mime = match[1].toLowerCase();
  const ext = ALLOWED_MIME[mime];
  if (!ext) {
    return res.status(400).json({ error: 'Only JPG, PNG, WebP, and GIF images are allowed.' });
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
  }
  const filename = `es_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  await putPhoto(filename, buffer, mime);
  res.status(201).json({ url: `/uploads/${filename}`, filename });
});

// ===== Admin Overview & Management APIs =====
app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
  const users = db
    .prepare(
      'SELECT id, full_name, username, email, reg_no, department, phone, role, status, created_at FROM users ORDER BY id DESC'
    )
    .all()
    .map(sanitizeUser);
  const memberships = db.prepare('SELECT * FROM memberships ORDER BY id DESC').all();
  const eventRegistrations = db
    .prepare(
      `SELECT er.*, e.title as event_title
       FROM event_registrations er
       LEFT JOIN events e ON e.id = er.event_id
       ORDER BY er.id DESC`
    )
    .all();
  const contacts = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all();
  const newsletter = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC').all();
  const notifications = db.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 100').all();
  const events = db.prepare('SELECT * FROM events ORDER BY id ASC').all();
  const news = db.prepare('SELECT * FROM news ORDER BY id DESC').all();
  const team = db.prepare('SELECT * FROM team_members ORDER BY sort_order ASC, id ASC').all();
  const gallery = db.prepare('SELECT * FROM gallery_items ORDER BY id ASC').all();
  const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY id ASC').all();
  const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
  const settings = getSettingsMap();

  res.json({
    users,
    memberships,
    eventRegistrations,
    contacts,
    newsletter,
    notifications,
    events,
    news,
    team,
    gallery,
    testimonials,
    faqs,
    settings,
  });
});

app.patch('/api/admin/notifications/read-all', requireAuth, requireAdmin, (_req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1').run();
  res.json({ ok: true });
});

app.delete('/api/admin/notifications/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM notifications WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// User approval & deletion
app.patch('/api/admin/users/:id/status', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = cleanText(req.body.status, 20).toLowerCase();
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  const target = db.prepare('SELECT role FROM users WHERE id = ?').get(id);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.role === 'admin') {
    return res.status(400).json({ error: 'Admin status cannot be changed.' });
  }
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true, id, status });
});

app.delete('/api/admin/users/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const target = db.prepare('SELECT role FROM users WHERE id = ?').get(id);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.role === 'admin') return res.status(400).json({ error: 'Cannot delete admin.' });
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Memberships approval & deletion
app.patch('/api/admin/memberships/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = cleanText(req.body.status, 20).toLowerCase();
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  db.prepare('UPDATE memberships SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true, id, status });
});
app.delete('/api/admin/memberships/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM memberships WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Contacts / RSVPs / Newsletter
app.delete('/api/admin/contacts/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});
app.delete('/api/admin/registrations/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM event_registrations WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});
app.delete('/api/admin/newsletter/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM newsletter_subscribers WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Events & Seminars CRUD
app.post('/api/admin/events', requireAuth, requireAdmin, (req, res) => {
  const title = cleanText(req.body.title, 120);
  const category = cleanText(req.body.category || 'SEMINAR', 40).toUpperCase();
  const eventDate = cleanText(req.body.event_date, 60);
  const eventTime = cleanText(req.body.event_time, 60);
  const location = cleanText(req.body.location || 'UET Mardan', 120);
  const seatsLabel = cleanText(req.body.seats_label || 'Open Registration', 60);
  const summary = cleanText(req.body.summary, 600);
  const imageUrl = cleanText(req.body.image_url || '/images/pillar-build.jpg', 300);
  if (!title || !eventDate || !summary) {
    return res.status(400).json({ error: 'Title, date, and summary are required.' });
  }
  const info = db
    .prepare(
      `INSERT INTO events (title, category, event_date, event_time, location, seats_label, summary, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(title, category, eventDate, eventTime, location, seatsLabel, summary, imageUrl);
  res.status(201).json(db.prepare('SELECT * FROM events WHERE id = ?').get(info.lastInsertRowid));
});
app.delete('/api/admin/events/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM events WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// News CRUD
app.post('/api/admin/news', requireAuth, requireAdmin, (req, res) => {
  const category = cleanText(req.body.category || 'ANNOUNCEMENT', 40).toUpperCase();
  const publishDate = cleanText(req.body.publish_date || 'Today', 60);
  const title = cleanText(req.body.title, 160);
  const summary = cleanText(req.body.summary, 600);
  if (!title || !summary) return res.status(400).json({ error: 'Title and summary are required.' });
  const info = db
    .prepare('INSERT INTO news (category, publish_date, title, summary) VALUES (?, ?, ?, ?)')
    .run(category, publishDate, title, summary);
  res.status(201).json(db.prepare('SELECT * FROM news WHERE id = ?').get(info.lastInsertRowid));
});
app.delete('/api/admin/news/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM news WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Team CRUD (with photo upload support!)
app.put('/api/admin/team/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Team member not found.' });
  db.prepare(
    `UPDATE team_members
     SET name = ?, role = ?, department = ?, division = ?, handle = ?, bio = ?,
         avatar_url = ?, instagram_url = ?, linkedin_url = ?, tiktok_url = ?
     WHERE id = ?`
  ).run(
    cleanText(req.body.name ?? existing.name, 80),
    cleanText(req.body.role ?? existing.role, 80),
    cleanText(req.body.department ?? existing.department, 80),
    cleanText(req.body.division ?? existing.division, 50),
    cleanText(req.body.handle ?? existing.handle, 60),
    cleanText(req.body.bio ?? existing.bio, 500),
    cleanText(req.body.avatar_url ?? existing.avatar_url, 300),
    cleanText(req.body.instagram_url ?? existing.instagram_url, 300),
    cleanText(req.body.linkedin_url ?? existing.linkedin_url, 300),
    cleanText(req.body.tiktok_url ?? existing.tiktok_url, 300),
    id
  );
  res.json(db.prepare('SELECT * FROM team_members WHERE id = ?').get(id));
});

app.post('/api/admin/team', requireAuth, requireAdmin, (req, res) => {
  const name = cleanText(req.body.name, 80);
  const role = cleanText(req.body.role, 80);
  const department = cleanText(req.body.department || 'UET Mardan', 80);
  const division = cleanText(req.body.division || 'Executive', 50);
  const handle = cleanText(req.body.handle || `@${name.toLowerCase().replace(/\s+/g, '.')}`, 60);
  const bio = cleanText(req.body.bio, 500);
  const avatarUrl = cleanText(req.body.avatar_url || '', 300);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
  if (!name || !role) return res.status(400).json({ error: 'Name and role are required.' });
  const info = db
    .prepare(
      `INSERT INTO team_members (name, role, department, division, handle, bio, avatar_url, initials, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 99)`
    )
    .run(name, role, department, division, handle, bio, avatarUrl, initials || 'ES');
  res.status(201).json(db.prepare('SELECT * FROM team_members WHERE id = ?').get(info.lastInsertRowid));
});

app.delete('/api/admin/team/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM team_members WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Gallery CRUD
app.post('/api/admin/gallery', requireAuth, requireAdmin, (req, res) => {
  const title = cleanText(req.body.title, 100);
  const category = cleanText(req.body.category || 'EVENT', 40).toUpperCase();
  const caption = cleanText(req.body.caption, 400);
  const imageUrl = cleanText(req.body.image_url || '/images/hero-bg.jpg', 300);
  if (!title || !caption) return res.status(400).json({ error: 'Title and caption are required.' });
  const info = db
    .prepare('INSERT INTO gallery_items (title, category, caption, image_url) VALUES (?, ?, ?, ?)')
    .run(title, category, caption, imageUrl);
  res.status(201).json(db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(info.lastInsertRowid));
});
app.delete('/api/admin/gallery/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Testimonials CRUD
app.post('/api/admin/testimonials', requireAuth, requireAdmin, (req, res) => {
  const quote = cleanText(req.body.quote, 500);
  const authorName = cleanText(req.body.author_name, 80);
  const department = cleanText(req.body.department || 'UET Mardan', 80);
  if (!quote || !authorName) return res.status(400).json({ error: 'Quote and name are required.' });
  const info = db
    .prepare('INSERT INTO testimonials (quote, author_name, department) VALUES (?, ?, ?)')
    .run(quote, authorName, department);
  res.status(201).json(db.prepare('SELECT * FROM testimonials WHERE id = ?').get(info.lastInsertRowid));
});
app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// FAQs CRUD
app.post('/api/admin/faqs', requireAuth, requireAdmin, (req, res) => {
  const question = cleanText(req.body.question, 200);
  const answer = cleanText(req.body.answer, 600);
  if (!question || !answer) return res.status(400).json({ error: 'Question and answer required.' });
  const info = db
    .prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, 99)')
    .run(question, answer);
  res.status(201).json(db.prepare('SELECT * FROM faqs WHERE id = ?').get(info.lastInsertRowid));
});
app.delete('/api/admin/faqs/:id', requireAuth, requireAdmin, (req, res) => {
  db.prepare('DELETE FROM faqs WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Live Frontend Settings & Links Editor
app.put('/api/admin/settings', requireAuth, requireAdmin, (req, res) => {
  const allowedKeys = [
    'site_title',
    'hero_line1',
    'hero_line2',
    'hero_line3',
    'hero_subtitle',
    'hero_image_url',
    'about_text',
    'mission_text',
    'vision_text',
    'cta_title',
    'cta_subtitle',
    'members_count',
    'events_count',
    'ideas_count',
    'mentors_count',
    'partners',
    'contact_address',
    'contact_email',
    'contact_phone',
    'whatsapp_number',
    'membership_fee',
    'membership_note',
    'tiktok_url',
    'instagram_url',
    'linkedin_url',
    'popup_enabled',
    'popup_text',
  ];
  const upsert = db.prepare(
    `INSERT INTO site_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  );
  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) {
      upsert.run(key, cleanText(req.body[key], 500));
    }
  }
  res.json(getSettingsMap());
});

// Serve production frontend
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^\/(?!api|uploads).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(PORT, () => {
  console.log(`✅ Entrepreneurship Society | UET Mardan API running on http://localhost:${PORT}`);
  console.log(`🗄️  SQLite Database: ${DB_PATH}`);
  console.log(`📁 Uploads Directory: ${UPLOADS_DIR}`);
});
