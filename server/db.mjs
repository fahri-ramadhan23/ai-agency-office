import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_PATH = path.join(DATA_DIR, 'fahri_office.db');
const SNAPSHOT_PATH = path.join(ROOT_DIR, 'public', 'live-state.json');

const AGENT_META = {
  ceo: { tag: 'CEO', color: '#b45309' },
  manager: { tag: 'MGR', color: '#4f46e5' },
  hunter: { tag: 'HNT', color: '#0284c7' },
  engineering: { tag: 'ENG', color: '#7c3aed' },
  editorial: { tag: 'EDT', color: '#059669' },
  qafinance: { tag: 'QA', color: '#d97706' },
};

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function openDatabase() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      source TEXT NOT NULL,
      value_label TEXT NOT NULL,
      division_key TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Normal',
      status TEXT NOT NULL DEFAULT 'pending_ceo',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      tag TEXT NOT NULL,
      accent_hex TEXT NOT NULL,
      packet_label TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS metrics_snapshot (
      key TEXT PRIMARY KEY,
      value INTEGER NOT NULL
    );
  `);

  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db) {
  const taskCount = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;
  if (taskCount === 0) {
    const t = nowStamp();
    const insertTask = db.prepare(`
      INSERT INTO tasks (code, title, source, value_label, division_key, priority, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedTasks = [
      ['PRJ-F5681D', 'Bid Aplikasi Web Member (Pakjo073)', 'Projects.co.id', 'Rp 600.000', 'engineering', 'Tinggi', 'pending_ceo'],
      ['PRJ-D7681D', 'Paket Audit QC Modul CPNS', 'Projects.co.id', 'Rp 1.200.000', 'qafinance', 'Tinggi', 'pending_ceo'],
      ['MED-W6', 'Follow-up Redaksi Pikiran Rakyat & Koran Jakarta', 'Gmail Media', 'Opini & Esai', 'editorial', 'Normal', 'pending_ceo'],
      ['PRJ-TW', 'Bid Technical Writer SRS & Software', 'Projects.co.id', 'Rp 4.500.000', 'editorial', 'Tinggi', 'in_progress'],
      ['PRJ-FIG', 'Bid Soal Figural & Numerik CPNS', 'Projects.co.id', 'Rp 400.000', 'qafinance', 'Normal', 'in_progress'],
      ['PRJ-PSP', 'Esai Kerja Remote PerspektifSpace', 'Email Redaksi', 'Rp 100.000', 'editorial', 'Normal', 'in_progress'],
      ['SYS-3D', 'Integrasi FAHRI AGENT OFFICE 3D + SQLite', 'Internal CEO', 'Live System', 'engineering', 'Tinggi', 'completed'],
    ];
    for (const row of seedTasks) {
      insertTask.run(...row, t, t);
    }
  }

  const eventCount = db.prepare('SELECT COUNT(*) AS count FROM activity_events').get().count;
  if (eventCount === 0) {
    const insertEv = db.prepare(`
      INSERT INTO activity_events (actor_id, target_id, tag, accent_hex, packet_label, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const seedEvents = [
      ['engineering', 'ceo', 'ENG', '#7c3aed', 'Database Aktif', 'Dimas mengaktifkan database SQLite nyata (fahri_office.db) untuk monitoring tugas.', '09:38'],
      ['qafinance', 'ceo', 'QA', '#d97706', '4 Bid Siap Pantau', 'Bima mengaudit 4 bid Projects.co.id aktif senilai total Rp 6.700.000.', '09:02'],
      ['hunter', 'manager', 'HNT', '#0284c7', 'Gelombang 6 Masuk', 'Raka melaporkan kiriman ke Pikiran Rakyat, Koran Jakarta & PerspektifSpace tanpa bounce.', '08:52'],
      ['manager', 'ceo', 'MGR', '#4f46e5', 'Menunggu ACC CEO', 'Aria menyiapkan 3 antrean pekerjaan prioritas untuk konfirmasi Boss Fahri.', '08:45'],
    ];
    for (const ev of seedEvents.reverse()) {
      insertEv.run(...ev);
    }
  }

  const metricCount = db.prepare('SELECT COUNT(*) AS count FROM metrics_snapshot').get().count;
  if (metricCount === 0) {
    const insertMetric = db.prepare('INSERT OR REPLACE INTO metrics_snapshot (key, value) VALUES (?, ?)');
    const defaults = {
      submissions: 61,
      demos: 13,
      bids: 4,
      efficiency: 98,
      div_hunter: 61,
      div_engineering: 16,
      div_editorial: 21,
      div_qafinance: 18,
      day_Sen: 11,
      day_Sel: 15,
      day_Rab: 14,
      day_Kam: 19,
      day_Jum: 23,
      day_Sab: 17,
      day_Min: 22,
    };
    for (const [k, v] of Object.entries(defaults)) {
      insertMetric.run(k, v);
    }
  }
}

function readMetricsMap(db) {
  const rows = db.prepare('SELECT key, value FROM metrics_snapshot').all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

export function getOfficeState(dbInstance) {
  const db = dbInstance || openDatabase();
  const shouldClose = !dbInstance;

  try {
    const tasks = db.prepare(`
      SELECT id, code, title, source, value_label AS valueLabel, division_key AS divisionKey,
             priority, status, created_at AS createdAt, updated_at AS updatedAt
      FROM tasks
      ORDER BY CASE status WHEN 'pending_ceo' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'completed' THEN 2 ELSE 3 END, id DESC
    `).all();

    const feed = db.prepare(`
      SELECT id, actor_id AS actorId, target_id AS targetId, tag, accent_hex AS accentHex,
             packet_label AS packetLabel, message AS text, created_at AS time
      FROM activity_events
      ORDER BY id DESC
      LIMIT 18
    `).all();

    const m = readMetricsMap(db);
    return {
      sourceMode: 'sqlite',
      updatedAt: new Date().toISOString(),
      kpis: {
        submissions: m.submissions ?? 61,
        demos: m.demos ?? 13,
        bids: m.bids ?? 4,
        efficiency: m.efficiency ?? 98,
      },
      weeklyData: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => ({
        day,
        value: m[`day_${day}`] ?? 10,
      })),
      divisionStats: [
        { key: 'hunter', label: 'Job Hunter', color: '#0284c7', count: m.div_hunter ?? 61 },
        { key: 'engineering', label: 'Engineering', color: '#7c3aed', count: m.div_engineering ?? 16 },
        { key: 'editorial', label: 'Editorial', color: '#059669', count: m.div_editorial ?? 21 },
        { key: 'qafinance', label: 'QA & Finance', color: '#d97706', count: m.div_qafinance ?? 18 },
      ],
      tasks,
      feed: feed.map((f) => ({ ...f, id: String(f.id) })),
    };
  } finally {
    if (shouldClose) db.close();
  }
}

export function exportPublicSnapshot(dbInstance) {
  const state = getOfficeState(dbInstance);
  const publicPayload = {
    ...state,
    sourceMode: 'snapshot',
  };
  fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(publicPayload, null, 2), 'utf8');
  return publicPayload;
}

function incrementMetric(db, key, delta = 1) {
  db.prepare(`
    INSERT INTO metrics_snapshot (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = value + ?
  `).run(key, delta, delta);
}

export function createTask({ title, divisionKey = 'engineering', priority = 'Tinggi', source = 'Perintah CEO', valueLabel = 'Internal Task' }) {
  const db = openDatabase();
  try {
    const t = nowStamp();
    const code = `CEO-${String(Date.now()).slice(-4)}`;
    db.prepare(`
      INSERT INTO tasks (code, title, source, value_label, division_key, priority, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'in_progress', ?, ?)
    `).run(code, title, source, valueLabel, divisionKey, priority, t, t);

    incrementMetric(db, 'demos', 1);
    incrementMetric(db, `div_${divisionKey}`, 1);
    incrementMetric(db, 'day_Min', 1);

    const shortLabel = title.length > 18 ? `${title.slice(0, 16)}..` : title;
    const evRes = db.prepare(`
      INSERT INTO activity_events (actor_id, target_id, tag, accent_hex, packet_label, message, created_at)
      VALUES ('ceo', ?, 'CEO', '#b45309', ?, ?, ?)
    `).run(divisionKey, `ACC: ${shortLabel}`, `Boss Fahri menugaskan "${title}" ke divisi ${divisionKey.toUpperCase()}.`, t);

    exportPublicSnapshot(db);
    return {
      state: getOfficeState(db),
      event: {
        id: Number(evRes.lastInsertRowid),
        actorId: 'ceo',
        targetId: divisionKey,
        packetLabel: `ACC: ${shortLabel}`,
        message: `Boss Fahri menugaskan "${title}"`,
      },
    };
  } finally {
    db.close();
  }
}

export function confirmTask(taskId, decision) {
  const db = openDatabase();
  try {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(taskId));
    if (!task) {
      throw new Error(`Task ${taskId} tidak ditemukan`);
    }

    const t = nowStamp();
    const nextStatus = decision === 'approved' ? 'in_progress' : 'deferred';
    db.prepare('UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?').run(nextStatus, t, task.id);

    const shortLabel = task.title.length > 18 ? `${task.title.slice(0, 16)}..` : task.title;
    let eventObj;

    if (decision === 'approved') {
      incrementMetric(db, `div_${task.division_key}`, 1);
      incrementMetric(db, 'day_Min', 1);
      if (task.division_key === 'engineering') {
        incrementMetric(db, 'demos', 1);
      }
      const res = db.prepare(`
        INSERT INTO activity_events (actor_id, target_id, tag, accent_hex, packet_label, message, created_at)
        VALUES ('ceo', ?, 'KONFIRMASI CEO', '#059669', ?, ?, ?)
      `).run(
        task.division_key,
        `ACC: ${shortLabel}`,
        `CEO mengonfirmasi & mengeksekusi "${task.title}" (${task.value_label}).`,
        t
      );
      eventObj = {
        id: Number(res.lastInsertRowid),
        actorId: 'ceo',
        targetId: task.division_key,
        packetLabel: `ACC: ${shortLabel}`,
        message: `CEO mengonfirmasi "${task.title}"`,
      };
    } else {
      const res = db.prepare(`
        INSERT INTO activity_events (actor_id, target_id, tag, accent_hex, packet_label, message, created_at)
        VALUES ('ceo', 'manager', 'DITUNDA CEO', '#64748b', 'Ditunda', ?, ?)
      `).run(`CEO menunda "${task.title}" untuk ditinjau nanti.`, t);
      eventObj = {
        id: Number(res.lastInsertRowid),
        actorId: 'ceo',
        targetId: 'manager',
        packetLabel: 'Ditunda',
        message: `CEO menunda "${task.title}"`,
      };
    }

    exportPublicSnapshot(db);
    return { state: getOfficeState(db), event: eventObj };
  } finally {
    db.close();
  }
}

export function recordAgentEvent({
  actorId = 'manager',
  targetId = 'ceo',
  packetLabel = 'Update Sistem',
  message = 'Pembaruan tugas agen.',
  divisionKey,
}) {
  const db = openDatabase();
  try {
    const meta = AGENT_META[actorId] || AGENT_META.manager;
    const t = nowStamp();
    if (divisionKey && ['hunter', 'engineering', 'editorial', 'qafinance'].includes(divisionKey)) {
      incrementMetric(db, `div_${divisionKey}`, 1);
      incrementMetric(db, 'day_Min', 1);
    }

    const res = db.prepare(`
      INSERT INTO activity_events (actor_id, target_id, tag, accent_hex, packet_label, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(actorId, targetId, meta.tag, meta.color, packetLabel, message, t);

    exportPublicSnapshot(db);
    return {
      state: getOfficeState(db),
      event: {
        id: Number(res.lastInsertRowid),
        actorId,
        targetId,
        packetLabel,
        message,
      },
    };
  } finally {
    db.close();
  }
}
