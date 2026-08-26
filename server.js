import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 5000;
const DB_PATH = path.join(__dirname, 'stickynotes.db');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Initialize Database
const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    type TEXT DEFAULT 'text',
    color TEXT DEFAULT 'yellow',
    pin_style TEXT DEFAULT 'pin_red',
    category TEXT DEFAULT 'home',
    items TEXT DEFAULT '[]',
    content TEXT DEFAULT '',
    author TEXT DEFAULT '',
    doodle TEXT DEFAULT '',
    due_date TEXT DEFAULT '',
    is_archived INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Password Hashing Helper
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return { hash, salt };
}

// Seed Demo User and Default Screenshot Notes
function seedDefaultData() {
  const getDemoStmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const demoUser = getDemoStmt.get('demo@stickynotes.com');
  let userId;

  if (!demoUser) {
    const { hash, salt } = hashPassword('demo123');
    const insertUserStmt = db.prepare('INSERT INTO users (name, email, password_hash, salt) VALUES (?, ?, ?, ?)');
    const info = insertUserStmt.run('Demo User', 'demo@stickynotes.com', hash, salt);
    userId = info.lastInsertRowid;
  } else {
    userId = demoUser.id;
  }

  const countStmt = db.prepare('SELECT COUNT(*) as count FROM notes WHERE user_id = ?');
  const result = countStmt.get(userId);

  if (result.count === 0) {
    const sampleNotes = [
      {
        title: 'Work To-Do',
        type: 'checklist',
        color: 'yellow',
        pin_style: 'pin_red',
        category: 'home',
        items: JSON.stringify([
          { id: '1', text: 'Finish blog draft', completed: true },
          { id: '2', text: 'SEO keyword research', completed: true },
          { id: '3', text: 'Client report', completed: false },
          { id: '4', text: 'Team meeting', completed: false }
        ]),
        content: '',
        author: '',
        doodle: '',
        due_date: '27 May, 2025'
      },
      {
        title: 'Blog Ideas',
        type: 'bullet',
        color: 'pink',
        pin_style: 'tape_translucent',
        category: 'notes',
        items: JSON.stringify([
          { id: '1', text: 'Singapore travel guide' },
          { id: '2', text: 'Hidden places in Bali' },
          { id: '3', text: 'Vietnam itinerary tips' },
          { id: '4', text: 'SEO for beginners' }
        ]),
        content: '',
        author: '',
        doodle: '',
        due_date: '27 May, 2025'
      },
      {
        title: 'Reminder',
        type: 'text',
        color: 'blue',
        pin_style: 'pin_blue',
        category: 'reminders',
        items: '[]',
        content: 'Team meeting\ntomorrow at 11:00 AM',
        author: '',
        doodle: 'star',
        due_date: '27 May, 2025'
      },
      {
        title: 'Daily Goals',
        type: 'checklist',
        color: 'green',
        pin_style: 'tape_translucent',
        category: 'home',
        items: JSON.stringify([
          { id: '1', text: 'Write 1500 words', completed: true },
          { id: '2', text: 'Publish 1 blog', completed: true },
          { id: '3', text: 'Backlink outreach', completed: false },
          { id: '4', text: '30 min exercise', completed: false }
        ]),
        content: '',
        author: '',
        doodle: '',
        due_date: '27 May, 2025'
      },
      {
        title: 'Quotes',
        type: 'quote',
        color: 'purple',
        pin_style: 'tape_translucent',
        category: 'notes',
        items: '[]',
        content: '"The expert in anything was once a beginner."',
        author: 'Helen Hayes',
        doodle: 'heart',
        due_date: '27 May, 2025'
      },
      {
        title: 'Content Plan',
        type: 'bullet',
        color: 'cyan',
        pin_style: 'pin_green',
        category: 'notes',
        items: JSON.stringify([
          { id: '1', text: 'Week 1 - Singapore' },
          { id: '2', text: 'Week 2 - Vietnam' },
          { id: '3', text: 'Week 3 - Thailand' },
          { id: '4', text: 'Week 4 - Goa' }
        ]),
        content: '',
        author: '',
        doodle: '',
        due_date: '27 May, 2025'
      },
      {
        title: 'Shopping List',
        type: 'bullet',
        color: 'peach',
        pin_style: 'tape_translucent',
        category: 'notes',
        items: JSON.stringify([
          { id: '1', text: 'Notebook' },
          { id: '2', text: 'Pen' },
          { id: '3', text: 'Headphones' },
          { id: '4', text: 'Coffee' }
        ]),
        content: '',
        author: '',
        doodle: 'cart',
        due_date: '27 May, 2025'
      },
      {
        title: "Don't Forget!",
        type: 'text',
        color: 'hotpink',
        pin_style: 'pin_pink',
        category: 'reminders',
        items: '[]',
        content: 'Call the client\nabout the project\nupdate.',
        author: '',
        doodle: 'line',
        due_date: '27 May, 2025'
      }
    ];

    const insertNoteStmt = db.prepare(`
      INSERT INTO notes (user_id, title, type, color, pin_style, category, items, content, author, doodle, due_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const n of sampleNotes) {
      insertNoteStmt.run(userId, n.title, n.type, n.color, n.pin_style, n.category, n.items, n.content, n.author, n.doodle, n.due_date);
    }
  }
}

seedDefaultData();

// Session Authenticator
function getAuthenticatedUser(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return null;

  const stmt = db.prepare(`
    SELECT users.id, users.name, users.email
    FROM sessions
    JOIN users ON sessions.user_id = users.id
    WHERE sessions.token = ?
  `);
  return stmt.get(token) || null;
}

// Request Helper
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(data));
}

// HTTP Server
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;

  // OPTIONS CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    });
    return res.end();
  }

  // --- API ROUTES ---

  // Health check
  if (pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', time: new Date().toISOString() });
  }

  // Register
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    try {
      const { name, email, password } = await parseJsonBody(req);
      if (!name || !email || !password) {
        return sendJson(res, 400, { error: 'Name, email and password required' });
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return sendJson(res, 400, { error: 'Email already registered' });
      }

      const { hash, salt } = hashPassword(password);
      const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, salt) VALUES (?, ?, ?, ?)');
      const info = insertUser.run(name, email, hash, salt);
      const userId = info.lastInsertRowid;

      const token = crypto.randomUUID();
      db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, userId);

      return sendJson(res, 201, {
        user: { id: userId, name, email },
        token,
        message: 'Registration successful!'
      });
    } catch (e) {
      return sendJson(res, 500, { error: 'Server error during registration' });
    }
  }

  // Login
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    try {
      const { email, password } = await parseJsonBody(req);
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password required' });
      }

      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user) {
        return sendJson(res, 401, { error: 'Invalid email or password' });
      }

      const { hash } = hashPassword(password, user.salt);
      if (hash !== user.password_hash) {
        return sendJson(res, 401, { error: 'Invalid email or password' });
      }

      const token = crypto.randomUUID();
      db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, user.id);

      return sendJson(res, 200, {
        user: { id: user.id, name: user.name, email: user.email },
        token,
        message: 'Login successful!'
      });
    } catch (e) {
      return sendJson(res, 500, { error: 'Server error during login' });
    }
  }

  // Demo Login
  if (pathname === '/api/auth/demo' && req.method === 'POST') {
    try {
      const demoUser = db.prepare('SELECT * FROM users WHERE email = ?').get('demo@stickynotes.com');
      if (!demoUser) {
        return sendJson(res, 500, { error: 'Demo user account unavailable' });
      }

      const token = crypto.randomUUID();
      db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, demoUser.id);

      return sendJson(res, 200, {
        user: { id: demoUser.id, name: demoUser.name, email: demoUser.email },
        token,
        message: 'Logged in as Demo User!'
      });
    } catch (e) {
      return sendJson(res, 500, { error: 'Demo auth failed' });
    }
  }

  // Get Current User
  if (pathname === '/api/auth/me' && req.method === 'GET') {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });
    return sendJson(res, 200, { user });
  }

  // --- NOTES ENDPOINTS ---

  // Get Notes
  if (pathname === '/api/notes' && req.method === 'GET') {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });

    const category = urlObj.searchParams.get('category') || 'home';
    const search = urlObj.searchParams.get('search') || '';

    let sql = 'SELECT * FROM notes WHERE user_id = ?';
    const params = [user.id];

    if (category !== 'home') {
      if (category === 'archive') {
        sql += ' AND is_archived = 1';
      } else {
        sql += ' AND category = ? AND is_archived = 0';
        params.push(category);
      }
    } else {
      sql += ' AND is_archived = 0';
    }

    if (search) {
      sql += ' AND (title LIKE ? OR content LIKE ? OR items LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ' ORDER BY id DESC';

    const rawNotes = db.prepare(sql).all(...params);
    const notes = rawNotes.map(n => ({
      ...n,
      items: JSON.parse(n.items || '[]'),
      is_archived: Boolean(n.is_archived)
    }));

    return sendJson(res, 200, { notes });
  }

  // Create Note
  if (pathname === '/api/notes' && req.method === 'POST') {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });

    try {
      const body = await parseJsonBody(req);
      const {
        title,
        type = 'text',
        color = 'yellow',
        pin_style = 'pin_red',
        category = 'home',
        items = [],
        content = '',
        author = '',
        doodle = '',
        due_date = '27 May, 2025'
      } = body;

      if (!title) return sendJson(res, 400, { error: 'Title required' });

      const itemsJson = JSON.stringify(items);
      const stmt = db.prepare(`
        INSERT INTO notes (user_id, title, type, color, pin_style, category, items, content, author, doodle, due_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const info = stmt.run(user.id, title, type, color, pin_style, category, itemsJson, content, author, doodle, due_date);

      const newNote = db.prepare('SELECT * FROM notes WHERE id = ?').get(info.lastInsertRowid);
      newNote.items = JSON.parse(newNote.items || '[]');
      newNote.is_archived = Boolean(newNote.is_archived);

      return sendJson(res, 201, { note: newNote });
    } catch (e) {
      return sendJson(res, 500, { error: 'Failed to create note' });
    }
  }

  // Toggle Checklist Item
  const toggleMatch = pathname.match(/^\/api\/notes\/(\d+)\/toggle-item$/);
  if (toggleMatch && req.method === 'PATCH') {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });

    try {
      const noteId = parseInt(toggleMatch[1]);
      const { itemId } = await parseJsonBody(req);

      const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(noteId, user.id);
      if (!note) return sendJson(res, 404, { error: 'Note not found' });

      const items = JSON.parse(note.items || '[]');
      const updatedItems = items.map(item => {
        if (String(item.id) === String(itemId)) {
          return { ...item, completed: !item.completed };
        }
        return item;
      });

      db.prepare('UPDATE notes SET items = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
        JSON.stringify(updatedItems),
        noteId
      );

      note.items = updatedItems;
      note.is_archived = Boolean(note.is_archived);
      return sendJson(res, 200, { note });
    } catch (e) {
      return sendJson(res, 500, { error: 'Failed to toggle item' });
    }
  }

  // Update Note (PUT /api/notes/:id)
  const updateMatch = pathname.match(/^\/api\/notes\/(\d+)$/);
  if (updateMatch && req.method === 'PUT') {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });

    try {
      const noteId = parseInt(updateMatch[1]);
      const body = await parseJsonBody(req);

      const existing = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(noteId, user.id);
      if (!existing) return sendJson(res, 404, { error: 'Note not found' });

      const title = body.title !== undefined ? body.title : existing.title;
      const type = body.type !== undefined ? body.type : existing.type;
      const color = body.color !== undefined ? body.color : existing.color;
      const pin_style = body.pin_style !== undefined ? body.pin_style : existing.pin_style;
      const category = body.category !== undefined ? body.category : existing.category;
      const items = body.items !== undefined ? JSON.stringify(body.items) : existing.items;
      const content = body.content !== undefined ? body.content : existing.content;
      const author = body.author !== undefined ? body.author : existing.author;
      const doodle = body.doodle !== undefined ? body.doodle : existing.doodle;
      const due_date = body.due_date !== undefined ? body.due_date : existing.due_date;
      const is_archived = body.is_archived !== undefined ? (body.is_archived ? 1 : 0) : existing.is_archived;

      db.prepare(`
        UPDATE notes SET
          title = ?, type = ?, color = ?, pin_style = ?, category = ?,
          items = ?, content = ?, author = ?, doodle = ?, due_date = ?,
          is_archived = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND user_id = ?
      `).run(title, type, color, pin_style, category, items, content, author, doodle, due_date, is_archived, noteId, user.id);

      const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(noteId);
      updated.items = JSON.parse(updated.items || '[]');
      updated.is_archived = Boolean(updated.is_archived);

      return sendJson(res, 200, { note: updated });
    } catch (e) {
      return sendJson(res, 500, { error: 'Failed to update note' });
    }
  }

  // Delete Note (DELETE /api/notes/:id)
  const deleteMatch = pathname.match(/^\/api\/notes\/(\d+)$/);
  if (deleteMatch && req.method === 'DELETE') {
    const user = getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: 'Unauthorized' });

    try {
      const noteId = parseInt(deleteMatch[1]);
      const info = db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(noteId, user.id);
      if (info.changes === 0) return sendJson(res, 404, { error: 'Note not found' });
      return sendJson(res, 200, { message: 'Note deleted' });
    } catch (e) {
      return sendJson(res, 500, { error: 'Failed to delete note' });
    }
  }

  // --- STATIC FILE SERVING ---
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

  // Prevent directory traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg'
    };

    const contentType = mimeTypes[ext] || 'application/octet-stream';
    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(404);
        res.end('Not found');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 StickyNotes Server running at http://localhost:${PORT}`);
  console.log(`📦 Database: ${DB_PATH} (SQLite native)`);
  console.log(`======================================================\n`);
});
