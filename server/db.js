import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'stickynotes.db');

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await dbInstance.run('PRAGMA foreign_keys = ON');

  // Create Users table
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create Notes table
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      type TEXT DEFAULT 'text', -- 'checklist', 'bullet', 'text', 'quote'
      color TEXT DEFAULT 'yellow', -- 'yellow', 'pink', 'blue', 'green', 'purple', 'cyan', 'peach', 'hotpink'
      pin_style TEXT DEFAULT 'pin_red', -- 'pin_red', 'pin_blue', 'pin_green', 'pin_pink', 'tape_translucent', 'none'
      category TEXT DEFAULT 'home', -- 'home', 'notes', 'reminders', 'archive'
      items TEXT DEFAULT '[]', -- JSON array of list items
      content TEXT DEFAULT '',
      author TEXT DEFAULT '',
      doodle TEXT DEFAULT '', -- 'star', 'heart', 'cart', 'line', ''
      due_date TEXT DEFAULT '',
      is_archived INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Seed default Demo User and Sample Notes if not exists
  await seedDefaultData(dbInstance);

  return dbInstance;
}

async function seedDefaultData(db) {
  const existingDemoUser = await db.get('SELECT * FROM users WHERE email = ?', ['demo@stickynotes.com']);
  let userId;

  if (!existingDemoUser) {
    const hashedPassword = await bcrypt.hash('demo123', 10);
    const result = await db.run(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      ['Demo User', 'demo@stickynotes.com', hashedPassword]
    );
    userId = result.lastID;
  } else {
    userId = existingDemoUser.id;
  }

  const noteCount = await db.get('SELECT COUNT(*) as count FROM notes WHERE user_id = ?', [userId]);

  if (noteCount.count === 0) {
    const sampleNotes = [
      {
        user_id: userId,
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
        user_id: userId,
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
        user_id: userId,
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
        user_id: userId,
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
        user_id: userId,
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
        user_id: userId,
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
        user_id: userId,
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
        user_id: userId,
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

    for (const note of sampleNotes) {
      await db.run(
        `INSERT INTO notes (user_id, title, type, color, pin_style, category, items, content, author, doodle, due_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          note.user_id,
          note.title,
          note.type,
          note.color,
          note.pin_style,
          note.category,
          note.items,
          note.content,
          note.author,
          note.doodle,
          note.due_date
        ]
      );
    }
  }
}
