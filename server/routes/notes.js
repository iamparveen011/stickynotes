import express from 'express';
import { getDb } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Apply auth middleware to all note routes
router.use(authenticateToken);

// Get all notes for current user (with search and category filter)
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { category, search } = req.query;

    const db = await getDb();
    let query = 'SELECT * FROM notes WHERE user_id = ?';
    const params = [userId];

    if (category && category !== 'home') {
      if (category === 'archive') {
        query += ' AND is_archived = 1';
      } else {
        query += ' AND category = ? AND is_archived = 0';
        params.push(category);
      }
    } else {
      query += ' AND is_archived = 0';
    }

    if (search) {
      query += ' AND (title LIKE ? OR content LIKE ? OR items LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY id DESC';

    const rawNotes = await db.all(query, params);
    const notes = rawNotes.map(n => ({
      ...n,
      items: n.items ? JSON.parse(n.items) : [],
      is_archived: Boolean(n.is_archived)
    }));

    res.json({ notes });
  } catch (error) {
    console.error('Fetch notes error:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// Create new note
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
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
      due_date = ''
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Note title is required' });
    }

    const db = await getDb();
    const itemsJson = JSON.stringify(items);

    const result = await db.run(
      `INSERT INTO notes (user_id, title, type, color, pin_style, category, items, content, author, doodle, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, type, color, pin_style, category, itemsJson, content, author, doodle, due_date]
    );

    const createdNote = await db.get('SELECT * FROM notes WHERE id = ?', [result.lastID]);
    createdNote.items = JSON.parse(createdNote.items || '[]');
    createdNote.is_archived = Boolean(createdNote.is_archived);

    res.status(201).json({ note: createdNote });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// Update note
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const noteId = req.params.id;
    const {
      title,
      type,
      color,
      pin_style,
      category,
      items,
      content,
      author,
      doodle,
      due_date,
      is_archived
    } = req.body;

    const db = await getDb();
    const existing = await db.get('SELECT * FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);

    if (!existing) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const itemsJson = items !== undefined ? JSON.stringify(items) : existing.items;

    await db.run(
      `UPDATE notes SET
        title = ?,
        type = ?,
        color = ?,
        pin_style = ?,
        category = ?,
        items = ?,
        content = ?,
        author = ?,
        doodle = ?,
        due_date = ?,
        is_archived = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [
        title !== undefined ? title : existing.title,
        type !== undefined ? type : existing.type,
        color !== undefined ? color : existing.color,
        pin_style !== undefined ? pin_style : existing.pin_style,
        category !== undefined ? category : existing.category,
        itemsJson,
        content !== undefined ? content : existing.content,
        author !== undefined ? author : existing.author,
        doodle !== undefined ? doodle : existing.doodle,
        due_date !== undefined ? due_date : existing.due_date,
        is_archived !== undefined ? (is_archived ? 1 : 0) : existing.is_archived,
        noteId,
        userId
      ]
    );

    const updated = await db.get('SELECT * FROM notes WHERE id = ?', [noteId]);
    updated.items = JSON.parse(updated.items || '[]');
    updated.is_archived = Boolean(updated.is_archived);

    res.json({ note: updated });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// Toggle item completion in checklist
router.patch('/:id/toggle-item', async (req, res) => {
  try {
    const userId = req.user.id;
    const noteId = req.params.id;
    const { itemId } = req.body;

    const db = await getDb();
    const note = await db.get('SELECT * FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const items = JSON.parse(note.items || '[]');
    const updatedItems = items.map(item => {
      if (item.id === itemId || String(item.id) === String(itemId)) {
        return { ...item, completed: !item.completed };
      }
      return item;
    });

    await db.run('UPDATE notes SET items = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      JSON.stringify(updatedItems),
      noteId
    ]);

    note.items = updatedItems;
    note.is_archived = Boolean(note.is_archived);

    res.json({ note });
  } catch (error) {
    console.error('Toggle item error:', error);
    res.status(500).json({ error: 'Failed to toggle item' });
  }
});

// Delete note
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const noteId = req.params.id;

    const db = await getDb();
    const result = await db.run('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
