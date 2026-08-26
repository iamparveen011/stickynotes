import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StickyCard from './components/StickyCard';
import NoteModal from './components/NoteModal';
import AuthModal from './components/AuthModal';
import { LocalStore } from './services/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('stickynotes_user_info');
      return stored ? JSON.parse(stored) : { name: 'Demo User', email: 'demo@stickynotes.com' };
    } catch {
      return { name: 'Demo User', email: 'demo@stickynotes.com' };
    }
  });
  const [token, setToken] = useState(localStorage.getItem('stickynotes_token') || 'demo_token');
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  // Modals state
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('stickynotes_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('stickynotes_theme', 'light');
    }
  }, [darkMode]);

  // Initial Auth Check
  useEffect(() => {
    const savedTheme = localStorage.getItem('stickynotes_theme');
    if (savedTheme === 'dark') setDarkMode(true);

    if (token) {
      fetchCurrentUser(token);
    } else {
      handleDemoLogin();
    }
  }, []);

  // Fetch Notes whenever token, activeTab, or searchTerm changes
  useEffect(() => {
    fetchNotes();
  }, [token, activeTab, searchTerm]);

  const fetchCurrentUser = async (authToken) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        localStorage.setItem('stickynotes_user_info', JSON.stringify(data.user));
      }
    } catch (err) {
      // Offline / Static fallback: User is already initialized
    }
  };

  const handleDemoLogin = async () => {
    const demoUser = { name: 'Demo User', email: 'demo@stickynotes.com' };
    const demoTok = 'demo_token_' + Date.now();
    localStorage.setItem('stickynotes_token', demoTok);
    localStorage.setItem('stickynotes_user_info', JSON.stringify(demoUser));
    setToken(demoTok);
    setUser(demoUser);

    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('stickynotes_token', data.token);
        localStorage.setItem('stickynotes_user_info', JSON.stringify(data.user));
      }
    } catch (err) {}
  };

  const handleLogin = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('stickynotes_token', data.token);
        localStorage.setItem('stickynotes_user_info', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return;
      }
    } catch (e) {}

    // Local fallback login
    const localUser = { name: email.split('@')[0], email };
    const localTok = 'token_' + Date.now();
    localStorage.setItem('stickynotes_token', localTok);
    localStorage.setItem('stickynotes_user_info', JSON.stringify(localUser));
    setToken(localTok);
    setUser(localUser);
  };

  const handleRegister = async (name, email, password) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('stickynotes_token', data.token);
        localStorage.setItem('stickynotes_user_info', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return;
      }
    } catch (e) {}

    // Local fallback register
    const localUser = { name: name || 'User', email };
    const localTok = 'token_' + Date.now();
    localStorage.setItem('stickynotes_token', localTok);
    localStorage.setItem('stickynotes_user_info', JSON.stringify(localUser));
    setToken(localTok);
    setUser(localUser);
  };

  const handleLogout = () => {
    setIsAuthModalOpen(true);
  };

  const fetchNotes = async () => {
    setLoadingNotes(true);
    let loadedFromApi = false;

    try {
      let url = `/api/notes?category=${activeTab}`;
      if (searchTerm) {
        url += `&search=${encodeURIComponent(searchTerm)}`;
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes || []);
        loadedFromApi = true;
      }
    } catch (err) {
      // Backend not running / GitHub Pages static mode
    }

    if (!loadedFromApi) {
      // LocalStorage Fallback
      let allNotes = LocalStore.getNotes();
      let filtered = allNotes.filter(note => {
        const isArchived = Boolean(note.is_archived);
        if (activeTab === 'archive') return isArchived;
        if (isArchived) return false;
        if (activeTab === 'home') return true;
        if (activeTab === 'notes') return note.category === 'notes' || note.type === 'bullet' || note.type === 'quote' || note.type === 'text';
        if (activeTab === 'reminders') return note.category === 'reminders' || note.type === 'checklist';
        return true;
      });

      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        filtered = filtered.filter(n => {
          const titleMatch = (n.title || '').toLowerCase().includes(q);
          const contentMatch = (n.content || '').toLowerCase().includes(q);
          const authorMatch = (n.author || '').toLowerCase().includes(q);
          const itemsMatch = Array.isArray(n.items) && n.items.some(it => (it.text || '').toLowerCase().includes(q));
          return titleMatch || contentMatch || authorMatch || itemsMatch;
        });
      }

      setNotes(filtered);
    }

    setLoadingNotes(false);
  };

  const handleToggleChecklist = async (noteId, itemId) => {
    // Local update
    const allNotes = LocalStore.getNotes();
    const note = allNotes.find(n => String(n.id) === String(noteId));
    if (note && Array.isArray(note.items)) {
      const item = note.items.find(i => String(i.id) === String(itemId));
      if (item) item.completed = !item.completed;
      LocalStore.saveNotes(allNotes);
    }

    // UI state update
    setNotes(prev => prev.map(n => {
      if (String(n.id) === String(noteId) && Array.isArray(n.items)) {
        const updatedItems = n.items.map(item =>
          String(item.id) === String(itemId) ? { ...item, completed: !item.completed } : item
        );
        return { ...n, items: updatedItems };
      }
      return n;
    }));

    try {
      await fetch(`/api/notes/${noteId}/toggle-item`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ itemId })
      });
    } catch (err) {}
  };

  const handleSaveNote = async (noteData) => {
    const allNotes = LocalStore.getNotes();
    if (noteData.id) {
      const idx = allNotes.findIndex(n => String(n.id) === String(noteData.id));
      if (idx !== -1) allNotes[idx] = { ...allNotes[idx], ...noteData };
    } else {
      allNotes.unshift({ id: Date.now(), is_archived: 0, ...noteData });
    }
    LocalStore.saveNotes(allNotes);

    try {
      if (noteData.id) {
        await fetch(`/api/notes/${noteData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(noteData)
        });
      } else {
        await fetch('/api/notes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(noteData)
        });
      }
    } catch (err) {}

    fetchNotes();
  };

  const handleArchive = async (noteId, archiveStatus) => {
    const allNotes = LocalStore.getNotes();
    const note = allNotes.find(n => String(n.id) === String(noteId));
    if (note) {
      note.is_archived = archiveStatus;
      LocalStore.saveNotes(allNotes);
    }

    try {
      await fetch(`/api/notes/${noteId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_archived: archiveStatus })
      });
    } catch (err) {}

    fetchNotes();
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this sticky note?')) return;
    
    let allNotes = LocalStore.getNotes();
    allNotes = allNotes.filter(n => String(n.id) !== String(noteId));
    LocalStore.saveNotes(allNotes);
    setNotes(prev => prev.filter(n => String(n.id) !== String(noteId)));

    try {
      await fetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {}
  };

  const handleOpenEdit = (note) => {
    setEditingNote(note);
    setIsNoteModalOpen(true);
  };

  const handleOpenNew = () => {
    setEditingNote(null);
    setIsNoteModalOpen(true);
  };

  return (
    <div className="app-container">
      {/* Top Header Navbar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenNewNoteModal={handleOpenNew}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        user={user}
        onLogout={handleLogout}
      />

      {/* Hero Banner Section */}
      <section className="page-banner">
        <h1 className="banner-title">
          {activeTab === 'archive'
            ? 'Archived Notes'
            : activeTab === 'reminders'
            ? 'Reminders & Tasks'
            : activeTab === 'notes'
            ? 'All Notes'
            : activeTab === 'about'
            ? 'About StickyNotes'
            : 'My Sticky Notes'}
        </h1>
        <p className="banner-subtitle">
          Capture ideas, organize thoughts, and never forget what matters.
        </p>
      </section>

      {/* Main Content Area */}
      <main className="main-content">
        {activeTab === 'about' ? (
          <div style={{ maxWidth: '700px', margin: '2rem auto', background: 'var(--bg-secondary)', padding: '2.5rem', borderRadius: '16px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-card)' }}>
            <h2 style={{ fontFamily: 'var(--font-hand)', fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent-purple)' }}>About StickyNotes 📒</h2>
            <p style={{ lineHeight: 1.7, marginBottom: '1rem', color: 'var(--text-muted)' }}>
              StickyNotes is your personal digital notice board designed to bring back the joyful tactile feel of colorful paper sticky notes with pins, tape, and handwritten typography.
            </p>
            <h3 style={{ fontSize: '1.2rem', margin: '1.5rem 0 0.5rem', color: 'var(--text-main)' }}>Key Features:</h3>
            <ul style={{ paddingLeft: '1.25rem', lineHeight: 1.8, color: 'var(--text-muted)' }}>
              <li><strong>Universal Hosting Support:</strong> Runs smoothly anywhere — GitHub Pages, Vercel, Netlify, offline, or with Node.js backend.</li>
              <li><strong>Custom Format Support:</strong> Create interactive checklists, bullet lists, quotes, and freeform text notes.</li>
              <li><strong>Visual Aesthetics:</strong> 3D Pushpins, translucent washi tape, pastel paper colors, and realistic handwriting fonts.</li>
              <li><strong>Dark & Light Modes:</strong> Fluid theme switching with subtle dot grid textures.</li>
            </ul>
          </div>
        ) : loadingNotes ? (
          <div className="empty-state">
            <div className="empty-icon">⏳</div>
            <div className="empty-title">Loading your sticky notes...</div>
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📌</div>
            <div className="empty-title">No sticky notes found</div>
            <p style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}>
              {searchTerm
                ? `No notes matching "${searchTerm}"`
                : 'Click "+ New Note" above to pin your first sticky note!'}
            </p>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note, index) => (
              <StickyCard
                key={note.id}
                note={note}
                index={index}
                onToggleChecklist={handleToggleChecklist}
                onDelete={handleDelete}
                onEdit={handleOpenEdit}
                onArchive={handleArchive}
              />
            ))}
          </div>
        )}
      </main>

      {/* Note Creation / Edit Modal */}
      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        onSave={handleSaveNote}
        editingNote={editingNote}
      />

      {/* User Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoLogin={handleDemoLogin}
      />

      {/* Footer matching screenshot */}
      <footer className="app-footer">
        <div>© 2025 StickyNotes. All rights reserved.</div>
        <div className="footer-slogan">Note it. Stick it. Forget nothing. ♡</div>
      </footer>
    </div>
  );
}
