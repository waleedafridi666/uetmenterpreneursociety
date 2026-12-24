// Keeps the SQLite file and uploaded photos safe in a private Supabase Storage bucket.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(dir, 'data', 'uetm_es.db');
const base = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const key = (process.env.SUPABASE_KEY || '').trim();
const bucket = process.env.SUPABASE_BUCKET || 'site-data';
export const cloudOn = Boolean(base && key);

async function call(route, { method = 'GET', body, type } = {}) {
  const headers = { apikey: key };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`; // old-style keys
  if (type) headers['Content-Type'] = type;
  if (method === 'POST') headers['x-upsert'] = 'true';
  const res = await fetch(`${base}/storage/v1/${route}`, { method, headers, body });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res;
}
const put = (name, bytes, type) =>
  call(`object/${bucket}/${name}`, { method: 'POST', body: bytes, type });
const get = async (name) =>
  Buffer.from(await (await call(`object/${bucket}/${name}`)).arrayBuffer());

export const putPhoto = async (name, bytes, type) => {
  if (cloudOn) await put(`uploads/${name}`, bytes, type);
};

// Brings a photo back after the host has erased its disk
export const restorePhoto = (uploadsDir) => async (req, res, next) => {
  const name = path.basename(req.path);
  if (!cloudOn || !/^es_\d+_[0-9a-f]+\.(jpg|png|webp|gif)$/.test(name)) return next();
  try {
    const file = path.join(uploadsDir, name);
    fs.writeFileSync(file, await get(`uploads/${name}`));
    res.sendFile(file);
  } catch {
    next();
  }
};

export function autosave(db) {
  if (!cloudOn) return;
  const count = () => db.prepare('SELECT total_changes() AS n').get().n;
  let saved = -1;
  let queue = Promise.resolve();
  const save = () =>
    (queue = queue
      .then(async () => {
        const n = count();
        if (n === saved) return;
        db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
        await put('uetm_es.db', fs.readFileSync(dbFile), 'application/octet-stream');
        saved = n;
      })
      .catch((e) => console.error('Cloud save failed:', e.message)));
  save();
  setInterval(save, 3000);
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => save().finally(() => process.exit(0)));
  }
}

// Runs before the database is opened. If Supabase cannot be reached, the server
// stops here, so an empty database never replaces the saved one.
if (cloudOn) {
  if (!process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_PASSWORD before going online.');
  const res = await call(`object/list/${bucket}`, {
    method: 'POST',
    type: 'application/json',
    body: JSON.stringify({ prefix: '', search: 'uetm_es.db' }),
  });
  if ((await res.json()).some((f) => f.name === 'uetm_es.db')) {
    const bytes = await get('uetm_es.db');
    fs.mkdirSync(path.dirname(dbFile), { recursive: true });
    for (const extra of ['-wal', '-shm']) fs.rmSync(dbFile + extra, { force: true });
    fs.writeFileSync(dbFile, bytes);
  }
}
