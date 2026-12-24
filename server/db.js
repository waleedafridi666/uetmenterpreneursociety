import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import { autosave } from './cloud.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
export const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const DB_PATH = path.join(DATA_DIR, 'uetm_es.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    reg_no TEXT DEFAULT '',
    department TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS memberships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    reg_no TEXT NOT NULL,
    department TEXT NOT NULL,
    semester TEXT DEFAULT '',
    interest_track TEXT DEFAULT 'Innovate',
    phone TEXT DEFAULT '',
    motivation TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'SEMINAR',
    event_date TEXT NOT NULL,
    event_time TEXT DEFAULT '',
    location TEXT NOT NULL,
    seats_label TEXT DEFAULT 'Open Registration',
    summary TEXT NOT NULL,
    image_url TEXT DEFAULT '/images/pillar-build.jpg',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS event_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    user_id INTEGER,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    reg_no TEXT NOT NULL,
    department TEXT NOT NULL,
    phone TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL DEFAULT 'ANNOUNCEMENT',
    publish_date TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT DEFAULT 'UET Mardan',
    division TEXT DEFAULT 'Executive',
    handle TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    initials TEXT DEFAULT 'ES',
    accent_color TEXT DEFAULT '#38BDF8',
    avatar_url TEXT DEFAULT '',
    instagram_url TEXT DEFAULT '',
    linkedin_url TEXT DEFAULT '',
    tiktok_url TEXT DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    likes_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS gallery_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'EVENT',
    caption TEXT NOT NULL,
    image_url TEXT DEFAULT '/images/hero-bg.jpg',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote TEXT NOT NULL,
    author_name TEXT NOT NULL,
    department TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    reg_no TEXT DEFAULT '',
    department TEXT DEFAULT '',
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    sender_email TEXT DEFAULT '',
    sender_phone TEXT DEFAULT '',
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Safe migrations if DB already existed from earlier step
function ensureColumn(table, column, def) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def};`);
  }
}

ensureColumn('users', 'status', "TEXT NOT NULL DEFAULT 'pending'");
ensureColumn('users', 'phone', "TEXT DEFAULT ''");
ensureColumn('event_registrations', 'phone', "TEXT DEFAULT ''");
ensureColumn('contact_messages', 'phone', "TEXT DEFAULT ''");
ensureColumn('team_members', 'tiktok_url', "TEXT DEFAULT ''");

export function addNotification({ type, title, body, senderEmail = '', senderPhone = '' }) {
  db.prepare(
    `INSERT INTO notifications (type, title, body, sender_email, sender_phone)
     VALUES (?, ?, ?, ?, ?)`
  ).run(type, title, body, senderEmail, senderPhone);
}

export function seedDatabase() {
  // 1. Admin account (always approved)
  const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'UETMBARYAL123';
  const existingAdmin = db
    .prepare('SELECT id FROM users WHERE username = ?')
    .get(adminUsername);

  if (!existingAdmin) {
    db.prepare(
      `INSERT INTO users (full_name, username, email, reg_no, department, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, ?, 'admin', 'approved')`
    ).run(
      'Society Administrator',
      adminUsername,
      'enterpreneurshipsocietyuetm@gmail.com',
      'ADMIN-001',
      'Entrepreneurship Society',
      hashPassword(adminPassword)
    );
  } else {
    if (process.env.ADMIN_PASSWORD) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        hashPassword(adminPassword),
        existingAdmin.id
      );
    }
    db.prepare("UPDATE users SET status = 'approved', role = 'admin' WHERE id = ?").run(
      existingAdmin.id
    );
  }

  // 2. Exact 6 Team Members requested by user
  const teamCount = db.prepare('SELECT COUNT(*) as c FROM team_members').get().c;
  if (teamCount === 0) {
    const insertTeam = db.prepare(
      `INSERT INTO team_members
       (name, role, department, division, handle, bio, initials, accent_color, sort_order, likes_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const seedTeam = [
      [
        'Attaullah Baryal',
        'President',
        'UET Mardan',
        'Executive',
        '@attaullah.baryal',
        'Leading the Entrepreneurship Society vision at UET Mardan — building a campus culture where students innovate, build, and launch real ventures.',
        'AB',
        '#38BDF8',
        1,
        142,
      ],
      [
        'Sudais Shah',
        'Vice President',
        'UET Mardan',
        'Executive',
        '@sudais.shah',
        'Driving society strategy, cross-department collaboration, and mentorship partnerships to help every member move from idea to execution.',
        'SS',
        '#60A5FA',
        2,
        118,
      ],
      [
        'Mustafa Amin',
        'General Secretary',
        'UET Mardan',
        'Executive',
        '@mustafa.amin',
        'Managing society governance, records, member communications, and seamless execution across workshops, seminars, and competitions.',
        'MA',
        '#22D3EE',
        3,
        104,
      ],
      [
        'Waleed Afridi',
        'Head of Coordinators',
        'UET Mardan',
        'Operations',
        '@waleed.afridi',
        'Coordinating event logistics, volunteer teams, and on-ground operations to deliver energetic, high-impact experiences for UETM students.',
        'WA',
        '#F2A900',
        4,
        129,
      ],
      [
        'Syeda Ezma',
        'Designer and Host',
        'UET Mardan',
        'Creative & Media',
        '@syeda.ezma',
        'Crafting the visual identity of ES UETM and hosting flagship seminars, pitch competitions, and inspiring conversations on stage.',
        'SE',
        '#818CF8',
        5,
        136,
      ],
      [
        'Maha Bilal',
        'Media Head',
        'UET Mardan',
        'Creative & Media',
        '@maha.bilal',
        'Directing digital storytelling, photography, coverage, and social media outreach to spotlight student founders and society milestones.',
        'MB',
        '#38BDF8',
        6,
        121,
      ],
    ];
    for (const m of seedTeam) insertTeam.run(...m);
  }

  // 3. Seed Events & Seminars
  const eventCount = db.prepare('SELECT COUNT(*) as c FROM events').get().c;
  if (eventCount === 0) {
    const insertEvent = db.prepare(
      `INSERT INTO events (title, category, event_date, event_time, location, seats_label, summary, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertEvent.run(
      'Membership Orientation & Idea Jam',
      'ORIENTATION',
      'Update in Admin',
      '10:00 AM – 2:00 PM',
      'Main Auditorium, UET Mardan',
      'Open Registration',
      'Welcoming new members from all departments to explore entrepreneurship, pitch quick ideas, and form startup teams.',
      '/images/pillar-innovate.jpg'
    );
    insertEvent.run(
      'From Idea to Business Model Seminar',
      'SEMINAR',
      'Update in Admin',
      '2:00 PM – 5:00 PM',
      'UET Mardan Seminar Hall',
      '60 Seats Open',
      'A practical beginner-friendly workshop & seminar covering business models, marketing, freelancing, and finance basics.',
      '/images/pillar-build.jpg'
    );
    insertEvent.run(
      'UETM Startup Pitch Competition',
      'COMPETITION',
      'Update in Admin',
      '9:30 AM – 5:30 PM',
      'UET Mardan Central Expo Ground',
      'Team Registration Open',
      'Bring your team and your idea to present live before mentors, alumni founders, and industry professionals.',
      '/images/pillar-grow.jpg'
    );
  }

  // 4. Seed Blog & News
  const newsCount = db.prepare('SELECT COUNT(*) as c FROM news').get().c;
  if (newsCount === 0) {
    const insertNews = db.prepare(
      `INSERT INTO news (category, publish_date, title, summary) VALUES (?, ?, ?, ?)`
    );
    insertNews.run(
      'MEMBERSHIP DRIVE',
      'Open Now',
      'Membership drive: Registrations are open for new members.',
      'Join the Entrepreneurship Society of UET Mardan across all departments — no prior business idea or experience required.'
    );
    insertNews.run(
      'WORKSHOP',
      'Date TBD',
      'Upcoming workshop: From idea to business model.',
      'Learn how to validate real problems, structure a simple business model, and plan your first student-led project.'
    );
    insertNews.run(
      'COMPETITION',
      'Date TBD',
      'Pitch competition: Bring your team and your idea.',
      'Form a cross-department team and prepare to pitch your concept live for mentor feedback and campus spotlight.'
    );
  }

  // 5. Seed Gallery
  const galleryCount = db.prepare('SELECT COUNT(*) as c FROM gallery_items').get().c;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(
      `INSERT INTO gallery_items (title, category, caption, image_url) VALUES (?, ?, ?, ?)`
    );
    insertGallery.run(
      'Orientation Session',
      'ORIENTATION',
      'Welcoming new members from every department at UET Mardan.',
      '/images/hero-bg.jpg'
    );
    insertGallery.run(
      'Hands-On Workshop',
      'WORKSHOP',
      'Learning by doing — business models, marketing, freelancing, and finance basics.',
      '/images/pillar-build.jpg'
    );
    insertGallery.run(
      'Pitch Event',
      'COMPETITION',
      'Ideas on stage — student founders presenting concepts to mentors and peers.',
      '/images/pillar-grow.jpg'
    );
    insertGallery.run(
      'Student Project Spotlight',
      'PORTFOLIO',
      'Upload a real student project photo and one-line description from the Admin Panel.',
      '/images/pillar-innovate.jpg'
    );
  }

  // 6. Seed Testimonials
  const testimonialCount = db.prepare('SELECT COUNT(*) as c FROM testimonials').get().c;
  if (testimonialCount === 0) {
    const insertTestimonial = db.prepare(
      `INSERT INTO testimonials (quote, author_name, department) VALUES (?, ?, ?)`
    );
    insertTestimonial.run(
      'Replace with a real member quote (with their permission) inside the Admin Panel.',
      'Member Name',
      'Department, UET Mardan'
    );
    insertTestimonial.run(
      'Replace with a second real student founder quote inside the Admin Panel.',
      'Member Name',
      'Department, UET Mardan'
    );
  }

  // 7. Seed FAQs
  const faqCount = db.prepare('SELECT COUNT(*) as c FROM faqs').get().c;
  if (faqCount === 0) {
    const insertFaq = db.prepare(
      `INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)`
    );
    insertFaq.run(
      'Who can join?',
      'All UET Mardan students across every engineering, computing, and sciences department are welcome to apply.',
      1
    );
    insertFaq.run(
      'Do I need a business idea?',
      'No. You can join to learn, attend workshops, and find a team around an idea.',
      2
    );
    insertFaq.run(
      'Do I need business knowledge?',
      'No. Workshops start from the basics — covering business models, marketing, freelancing, and finance.',
      3
    );
    insertFaq.run(
      'How do I join?',
      'Create a student account with your Gmail, fill in the registration form, and wait for admin approval — or contact the team directly on WhatsApp.',
      4
    );
  }

  // 8. Seed editable Frontend Site Settings with EXACT real Gmail, WhatsApp, and Socials
  const defaultSettings = {
    site_title: 'Entrepreneurship Society | UET Mardan',
    hero_line1: 'Turn Your',
    hero_line2: 'Ideas Into',
    hero_line3: 'Ventures.',
    hero_subtitle:
      'A student community at UET Mardan where students learn to build, pitch and launch.',
    hero_image_url: '/images/hero-centerpiece.jpg',
    about_text:
      'The Entrepreneurship Society of UET Mardan helps students turn ideas into real projects and businesses. We bring together students from all departments to learn business skills, solve problems and work as teams.',
    mission_text:
      'To build an entrepreneurial mindset among students through training, mentoring and practice.',
    vision_text: 'A campus where students create jobs, not only look for them.',
    cta_title: 'Have an idea? Start here.',
    cta_subtitle: 'Join the society and build it with a team.',
    members_count: 'Edit in Admin',
    events_count: 'Edit in Admin',
    ideas_count: 'Edit in Admin',
    mentors_count: 'Edit in Admin',
    partners: 'Add real partner names in Admin',
    contact_address:
      'University of Engineering & Technology, Mardan, Khyber Pakhtunkhwa, Pakistan',
    contact_email: 'enterpreneurshipsocietyuetm@gmail.com',
    contact_phone: '0340 1090266',
    whatsapp_number: '923401090266',
    membership_fee: 'Free for UETM Students',
    membership_note: 'Includes workshops, events, seminars, and team networking.',
    tiktok_url: 'https://www.tiktok.com',
    instagram_url: 'https://www.instagram.com',
    linkedin_url: 'https://www.linkedin.com',
    popup_enabled: 'true',
    popup_text: 'Membership is open. Register today.',
  };

  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)`
  );
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  // Ensure exact email & WhatsApp are updated if they still hold old placeholder strings
  db.prepare(
    `UPDATE site_settings SET value = 'enterpreneurshipsocietyuetm@gmail.com'
     WHERE key = 'contact_email' AND value = 'society-email@uetmardan.edu.pk'`
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = '0340 1090266'
     WHERE key = 'contact_phone' AND value = '+92 XXX XXXXXXX'`
  ).run();
}

export function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const map = {};
  for (const row of rows) map[row.key] = row.value;
  return map;
}

seedDatabase();

autosave(db); // must stay after the database is set up
