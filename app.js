(function() {
  'use strict';

  // --- DEFAULT SEED DATA ---
  const INITIAL_SEED_NOTES = [
    {
      id: 1,
      title: 'Work To-Do',
      type: 'checklist',
      color: 'yellow',
      pin_style: 'pin_red',
      category: 'home',
      items: [
        { id: '1', text: 'Finish blog draft', completed: true },
        { id: '2', text: 'SEO keyword research', completed: true },
        { id: '3', text: 'Client report', completed: false },
        { id: '4', text: 'Team meeting', completed: false }
      ],
      content: '',
      author: '',
      doodle: '',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 2,
      title: 'Blog Ideas',
      type: 'bullet',
      color: 'pink',
      pin_style: 'tape_translucent',
      category: 'notes',
      items: [
        { id: '1', text: 'Singapore travel guide' },
        { id: '2', text: 'Hidden places in Bali' },
        { id: '3', text: 'Vietnam itinerary tips' },
        { id: '4', text: 'SEO for beginners' }
      ],
      content: '',
      author: '',
      doodle: '',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 3,
      title: 'Reminder',
      type: 'text',
      color: 'blue',
      pin_style: 'pin_blue',
      category: 'reminders',
      items: [],
      content: 'Team meeting\ntomorrow at 11:00 AM',
      author: '',
      doodle: 'star',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 4,
      title: 'Daily Goals',
      type: 'checklist',
      color: 'green',
      pin_style: 'tape_translucent',
      category: 'home',
      items: [
        { id: '1', text: 'Write 1500 words', completed: true },
        { id: '2', text: 'Publish 1 blog', completed: true },
        { id: '3', text: 'Backlink outreach', completed: false },
        { id: '4', text: '30 min exercise', completed: false }
      ],
      content: '',
      author: '',
      doodle: '',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 5,
      title: 'Quotes',
      type: 'quote',
      color: 'purple',
      pin_style: 'tape_translucent',
      category: 'notes',
      items: [],
      content: '"The expert in anything was once a beginner."',
      author: 'Helen Hayes',
      doodle: 'heart',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 6,
      title: 'Content Plan',
      type: 'bullet',
      color: 'cyan',
      pin_style: 'pin_green',
      category: 'notes',
      items: [
        { id: '1', text: 'Week 1 - Singapore' },
        { id: '2', text: 'Week 2 - Vietnam' },
        { id: '3', text: 'Week 3 - Thailand' },
        { id: '4', text: 'Week 4 - Goa' }
      ],
      content: '',
      author: '',
      doodle: '',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 7,
      title: 'Shopping List',
      type: 'bullet',
      color: 'peach',
      pin_style: 'tape_translucent',
      category: 'notes',
      items: [
        { id: '1', text: 'Notebook' },
        { id: '2', text: 'Pen' },
        { id: '3', text: 'Headphones' },
        { id: '4', text: 'Coffee' }
      ],
      content: '',
      author: '',
      doodle: 'cart',
      due_date: '27 May, 2025',
      is_archived: 0
    },
    {
      id: 8,
      title: "Don't Forget!",
      type: 'text',
      color: 'hotpink',
      pin_style: 'pin_pink',
      category: 'reminders',
      items: [],
      content: 'Call the client\nabout the project\nupdate.',
      author: '',
      doodle: 'line',
      due_date: '27 May, 2025',
      is_archived: 0
    }
  ];

  // --- LOCAL STORAGE DATA SERVICE ---
  const LocalDataStore = {
    getUsers() {
      try {
        const data = localStorage.getItem('stickynotes_users');
        return data ? JSON.parse(data) : [];
      } catch (e) {
        return [];
      }
    },
    saveUsers(users) {
      localStorage.setItem('stickynotes_users', JSON.stringify(users));
    },
    getNotes() {
      try {
        const data = localStorage.getItem('stickynotes_local_notes');
        if (!data) {
          this.saveNotes(INITIAL_SEED_NOTES);
          return INITIAL_SEED_NOTES;
        }
        return JSON.parse(data);
      } catch (e) {
        return INITIAL_SEED_NOTES;
      }
    },
    saveNotes(notes) {
      localStorage.setItem('stickynotes_local_notes', JSON.stringify(notes));
    },
    getUserNotes(userId) {
      const allNotes = this.getNotes();
      return allNotes;
    }
  };

  // --- STATE ---
  let isApiOnline = false;
  let activeTab = 'home';
  let searchTerm = '';
  let token = localStorage.getItem('stickynotes_token') || 'demo_token';
  let user = null;
  let notes = [];
  let currentEditingNote = null;
  let tempItems = [];

  // DOM Elements
  const themeBtn = document.getElementById('themeBtn');
  const themeIcon = document.getElementById('themeIcon');
  const navTabs = document.getElementById('navTabs');
  const searchInput = document.getElementById('searchInput');
  const pageTitle = document.getElementById('pageTitle');
  const notesGrid = document.getElementById('notesGrid');
  const userSection = document.getElementById('userSection');
  const brandBtn = document.getElementById('brandBtn');

  // Modals & Forms
  const noteModal = document.getElementById('noteModal');
  const newNoteBtn = document.getElementById('newNoteBtn');
  const closeNoteModal = document.getElementById('closeNoteModal');
  const cancelNoteBtn = document.getElementById('cancelNoteBtn');
  const noteForm = document.getElementById('noteForm');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const editNoteId = document.getElementById('editNoteId');
  const noteTitle = document.getElementById('noteTitle');
  const typeSelector = document.getElementById('typeSelector');
  const colorOptions = document.getElementById('colorOptions');
  const pinStyle = document.getElementById('pinStyle');
  const noteCategory = document.getElementById('noteCategory');
  const listSection = document.getElementById('listSection');
  const newItemInput = document.getElementById('newItemInput');
  const addItemBtn = document.getElementById('addItemBtn');
  const itemsListContainer = document.getElementById('itemsListContainer');
  const textContentSection = document.getElementById('textContentSection');
  const noteContent = document.getElementById('noteContent');
  const quoteAuthorSection = document.getElementById('quoteAuthorSection');
  const quoteAuthor = document.getElementById('quoteAuthor');
  const noteDoodle = document.getElementById('noteDoodle');
  const dueDate = document.getElementById('dueDate');

  // Auth Modal Elements
  const authModal = document.getElementById('authModal');
  const authModalBtn = document.getElementById('authModalBtn');
  const closeAuthModal = document.getElementById('closeAuthModal');
  const authForm = document.getElementById('authForm');
  const authError = document.getElementById('authError');
  const demoLoginBtn = document.getElementById('demoLoginBtn');
  const demoAuthView = document.getElementById('demoAuthView');
  const nameGroup = document.getElementById('nameGroup');
  const authName = document.getElementById('authName');
  const authEmail = document.getElementById('authEmail');
  const authPassword = document.getElementById('authPassword');
  const authSubmitBtn = document.getElementById('authSubmitBtn');

  let currentNoteType = 'checklist';
  let currentNoteColor = 'yellow';
  let currentAuthTab = 'demo';

  // --- INITIALIZATION ---
  init();

  async function init() {
    setupEventListeners();

    // Check saved theme
    if (localStorage.getItem('stickynotes_theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (themeIcon) themeIcon.textContent = '☀️';
    }

    // Attempt to connect to API backend
    await checkBackendStatus();
    
    // Authenticate or restore user session
    await restoreSession();
  }

  async function checkBackendStatus() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` },
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.status === 200 || res.status === 401) {
        isApiOnline = true;
      } else {
        isApiOnline = false;
      }
    } catch (e) {
      isApiOnline = false;
    }
  }

  async function restoreSession() {
    const storedUser = localStorage.getItem('stickynotes_user_info');
    if (storedUser) {
      try {
        user = JSON.parse(storedUser);
      } catch (e) {
        user = { name: 'Demo User', email: 'demo@stickynotes.com' };
      }
    } else {
      user = { name: 'Demo User', email: 'demo@stickynotes.com' };
      localStorage.setItem('stickynotes_user_info', JSON.stringify(user));
    }

    if (isApiOnline && token) {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          user = data.user;
          localStorage.setItem('stickynotes_user_info', JSON.stringify(user));
        }
      } catch (e) {
        // Fallback to local session
      }
    }

    renderUserBadge();
    fetchNotes();
  }

  function setupEventListeners() {
    if (brandBtn) brandBtn.addEventListener('click', () => switchTab('home'));

    // Theme Toggle
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('stickynotes_theme', 'light');
          if (themeIcon) themeIcon.textContent = '🌙';
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem('stickynotes_theme', 'dark');
          if (themeIcon) themeIcon.textContent = '☀️';
        }
      });
    }

    // Navigation Tabs
    if (navTabs) {
      navTabs.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.nav-tab');
        if (tabBtn) {
          const tab = tabBtn.getAttribute('data-tab');
          switchTab(tab);
        }
      });
    }

    // Search Input
    let searchTimeout;
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTerm = e.target.value;
        searchTimeout = setTimeout(() => {
          if (activeTab !== 'about') fetchNotes();
        }, 200);
      });
    }

    // Modal Triggers
    if (newNoteBtn) newNoteBtn.addEventListener('click', () => openNoteModal(null));
    if (closeNoteModal) closeNoteModal.addEventListener('click', () => noteModal.classList.add('hidden'));
    if (cancelNoteBtn) cancelNoteBtn.addEventListener('click', () => noteModal.classList.add('hidden'));

    if (authModalBtn) authModalBtn.addEventListener('click', () => openAuthModal());
    if (closeAuthModal) closeAuthModal.addEventListener('click', () => authModal.classList.add('hidden'));

    // Type Selector Buttons inside Note Modal
    if (typeSelector) {
      typeSelector.addEventListener('click', (e) => {
        const btn = e.target.closest('.type-btn');
        if (btn) {
          typeSelector.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentNoteType = btn.getAttribute('data-type');
          updateModalTypeFields();
        }
      });
    }

    // Color Selector
    if (colorOptions) {
      colorOptions.addEventListener('click', (e) => {
        const btn = e.target.closest('.color-picker-btn');
        if (btn) {
          colorOptions.querySelectorAll('.color-picker-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentNoteColor = btn.getAttribute('data-color');
        }
      });
    }

    // Add List Item in Modal
    if (addItemBtn) addItemBtn.addEventListener('click', addModalItem);
    if (newItemInput) {
      newItemInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addModalItem();
        }
      });
    }

    // Submit Note Form
    if (noteForm) noteForm.addEventListener('submit', handleNoteFormSubmit);

    // Auth Tabs
    document.querySelectorAll('.auth-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentAuthTab = btn.getAttribute('data-authtab');
        updateAuthModalView();
      });
    });

    // Demo Login Button
    if (demoLoginBtn) demoLoginBtn.addEventListener('click', handleDemoLogin);

    // Auth Form Submit
    if (authForm) authForm.addEventListener('submit', handleAuthSubmit);
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.nav-tab').forEach(b => {
      if (b.getAttribute('data-tab') === tab) b.classList.add('active');
      else b.classList.remove('active');
    });

    const titles = {
      home: 'My Sticky Notes',
      notes: 'All Notes',
      reminders: 'Reminders & Tasks',
      archive: 'Archived Notes',
      about: 'About StickyNotes'
    };
    if (pageTitle) pageTitle.textContent = titles[tab] || 'My Sticky Notes';

    if (tab === 'about') {
      renderAboutPage();
    } else {
      fetchNotes();
    }
  }

  // --- DATA FETCHING (HYBRID: API OR LOCALSTORAGE) ---

  async function fetchNotes() {
    if (isApiOnline && token) {
      try {
        let url = `/api/notes?category=${activeTab}`;
        if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;

        const res = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          notes = data.notes || [];
          renderNotesGrid();
          return;
        }
      } catch (e) {
        // Fall back to local
      }
    }

    // Local fallback
    let allNotes = LocalDataStore.getNotes();
    
    // Filter by tab
    let filtered = allNotes.filter(note => {
      const isArchived = Boolean(note.is_archived);
      if (activeTab === 'archive') {
        return isArchived;
      }
      if (isArchived) return false;

      if (activeTab === 'home') return true;
      if (activeTab === 'notes') return note.category === 'notes' || note.type === 'bullet' || note.type === 'quote' || note.type === 'text';
      if (activeTab === 'reminders') return note.category === 'reminders' || note.type === 'checklist';
      return true;
    });

    // Search filter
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

    notes = filtered;
    renderNotesGrid();
  }

  // --- RENDERING ---

  function renderUserBadge() {
    if (!userSection) return;

    if (!user) {
      userSection.innerHTML = `
        <button class="btn-user" id="authModalBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          <span>Login / Demo</span>
        </button>
      `;
      const btn = document.getElementById('authModalBtn');
      if (btn) btn.addEventListener('click', () => openAuthModal());
      return;
    }

    const firstLetter = user.name ? user.name.charAt(0).toUpperCase() : 'U';
    const firstName = user.name.split(' ')[0];

    userSection.innerHTML = `
      <div class="btn-user" title="Logged in as ${escapeHtml(user.name)} (${escapeHtml(user.email)})">
        <div class="avatar-badge">${firstLetter}</div>
        <span>${escapeHtml(firstName)}</span>
        <button id="logoutBtn" style="background:none;border:none;cursor:pointer;color:#EF4444;margin-left:6px;display:flex;align-items:center;" title="Switch Account / Logout">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
        </button>
      </div>
    `;

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        openAuthModal();
      });
    }
  }

  function renderNotesGrid() {
    if (!notesGrid) return;

    if (notes.length === 0) {
      notesGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📌</div>
          <div class="empty-title">No sticky notes found</div>
          <p style="margin-top:0.5rem; font-size:0.95rem;">
            ${searchTerm ? `No notes matching "${escapeHtml(searchTerm)}"` : 'Click "+ New Note" above to pin your first sticky note!'}
          </p>
        </div>
      `;
      return;
    }

    const angles = [-1.8, 1.2, -0.8, 1.5, -1.2, 0.9, -2, 1.8];
    notesGrid.innerHTML = '';

    notes.forEach((note, index) => {
      const rotateAngle = angles[index % angles.length];
      const card = document.createElement('div');
      card.className = `sticky-card color-${note.color || 'yellow'}`;
      card.style.transform = `rotate(${rotateAngle}deg)`;

      // Pin / Tape HTML
      let pinHtml = '<div class="card-pin"><div class="pushpin red"></div></div>';
      if (note.pin_style === 'pin_blue') pinHtml = '<div class="card-pin"><div class="pushpin blue"></div></div>';
      else if (note.pin_style === 'pin_green') pinHtml = '<div class="card-pin"><div class="pushpin green"></div></div>';
      else if (note.pin_style === 'pin_pink') pinHtml = '<div class="card-pin"><div class="pushpin pink"></div></div>';
      else if (note.pin_style === 'tape_translucent' || note.pin_style === 'tape_washi') pinHtml = '<div class="washi-tape"></div>';

      // Doodle HTML
      let doodleHtml = '';
      if (note.doodle === 'cart') doodleHtml = `<div class="card-doodle">🛒</div>`;
      else if (note.doodle === 'heart') doodleHtml = `<div class="card-doodle">♡</div>`;
      else if (note.doodle === 'star') doodleHtml = `<div class="card-doodle">⭐</div>`;
      else if (note.doodle === 'line') doodleHtml = `<div class="card-doodle">〰️</div>`;

      // Body HTML based on format
      let bodyHtml = '';
      const items = Array.isArray(note.items) ? note.items : (typeof note.items === 'string' ? JSON.parse(note.items || '[]') : []);

      if (note.type === 'checklist') {
        bodyHtml = `<ul class="checklist-list">
          ${items.map(item => `
            <li class="checklist-item" data-noteid="${note.id}" data-itemid="${item.id}">
              <div class="custom-checkbox ${item.completed ? 'checked' : ''}"></div>
              <span class="checklist-text ${item.completed ? 'completed' : ''}">${escapeHtml(item.text)}</span>
            </li>
          `).join('')}
        </ul>`;
      } else if (note.type === 'bullet') {
        bodyHtml = `<ul class="bullet-list">
          ${items.map(item => `<li class="bullet-item">${escapeHtml(item.text)}</li>`).join('')}
        </ul>`;
      } else if (note.type === 'quote') {
        bodyHtml = `<div class="quote-box">
          <p class="quote-text">${escapeHtml(note.content)}</p>
          ${note.author ? `<p class="quote-author">– ${escapeHtml(note.author)}</p>` : ''}
        </div>`;
      } else {
        bodyHtml = `<div class="text-content">${escapeHtml(note.content).replace(/\n/g, '<br>')}</div>`;
      }

      card.innerHTML = `
        ${pinHtml}
        <div class="card-header">
          <h3 class="card-title">${escapeHtml(note.title)}</h3>
        </div>
        <div class="card-body">
          ${bodyHtml}
        </div>
        ${doodleHtml}
        <div class="card-footer">
          <div class="date-badge">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>${escapeHtml(note.due_date || '27 May, 2025')}</span>
          </div>
          <div class="card-actions">
            <button class="card-btn edit-btn" data-id="${note.id}" title="Edit Note">✏️</button>
            <button class="card-btn archive-btn" data-id="${note.id}" data-status="${note.is_archived ? 0 : 1}" title="${note.is_archived ? 'Unarchive' : 'Archive'}">📥</button>
            <button class="card-btn delete-btn" data-id="${note.id}" title="Delete Note">🗑️</button>
          </div>
        </div>
      `;

      // Item click event for checklist toggle
      card.querySelectorAll('.checklist-item').forEach(li => {
        li.addEventListener('click', async (e) => {
          e.stopPropagation();
          const nId = li.getAttribute('data-noteid');
          const iId = li.getAttribute('data-itemid');
          await toggleChecklistItem(nId, iId);
        });
      });

      // Actions
      card.querySelector('.edit-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openNoteModal(note);
      });

      card.querySelector('.archive-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        const status = parseInt(e.currentTarget.getAttribute('data-status'), 10);
        await updateNoteArchiveStatus(note.id, status);
      });

      card.querySelector('.delete-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this sticky note?')) {
          await deleteNote(note.id);
        }
      });

      notesGrid.appendChild(card);
    });
  }

  function renderAboutPage() {
    if (!notesGrid) return;
    notesGrid.innerHTML = `
      <div style="max-width:700px; margin:2rem auto; background:var(--bg-secondary); padding:2.5rem; border-radius:16px; border:1px solid var(--border-color); box-shadow:var(--shadow-card);">
        <h2 style="font-family:var(--font-hand); font-size:2.5rem; margin-bottom:1rem; color:var(--accent-purple);">About StickyNotes 📒</h2>
        <p style="line-height:1.7; margin-bottom:1rem; color:var(--text-muted);">
          StickyNotes brings back the joyful tactile feel of colorful paper sticky notes with pins, washi tape, and handwritten typography.
        </p>
        <h3 style="font-size:1.2rem; margin:1.5rem 0 0.5rem; color:var(--text-main);">Key Features:</h3>
        <ul style="padding-left:1.25rem; line-height:1.8; color:var(--text-muted);">
          <li><strong>Universal Hosting Support:</strong> Runs smoothly anywhere — GitHub Pages, Vercel, Netlify, offline, or with Node.js backend.</li>
          <li><strong>Checklists & Custom Formats:</strong> Interactive checkboxes, bullet lists, quote cards with authors, and text notes.</li>
          <li><strong>Realistic Aesthetics:</strong> 3D Pushpins, translucent washi tape, pastel paper colors, and handwriting fonts.</li>
          <li><strong>Dark & Light Modes:</strong> Fluid theme switching with subtle dot grid textures.</li>
        </ul>
      </div>
    `;
  }

  // --- ACTIONS ---

  async function toggleChecklistItem(noteId, itemId) {
    // Optimistic UI update in local state
    const allNotes = LocalDataStore.getNotes();
    const note = allNotes.find(n => String(n.id) === String(noteId));
    if (note && Array.isArray(note.items)) {
      const item = note.items.find(i => String(i.id) === String(itemId));
      if (item) item.completed = !item.completed;
      LocalDataStore.saveNotes(allNotes);
    }

    if (isApiOnline) {
      try {
        await fetch(`/api/notes/${noteId}/toggle-item`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ itemId })
        });
      } catch (e) {
        // Fallback already saved locally
      }
    }
    fetchNotes();
  }

  async function updateNoteArchiveStatus(noteId, status) {
    const allNotes = LocalDataStore.getNotes();
    const note = allNotes.find(n => String(n.id) === String(noteId));
    if (note) {
      note.is_archived = status;
      LocalDataStore.saveNotes(allNotes);
    }

    if (isApiOnline) {
      try {
        await fetch(`/api/notes/${noteId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ is_archived: status })
        });
      } catch (e) {
        // Fallback saved locally
      }
    }
    fetchNotes();
  }

  async function deleteNote(noteId) {
    let allNotes = LocalDataStore.getNotes();
    allNotes = allNotes.filter(n => String(n.id) !== String(noteId));
    LocalDataStore.saveNotes(allNotes);

    if (isApiOnline) {
      try {
        await fetch(`/api/notes/${noteId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (e) {
        // Fallback handled locally
      }
    }
    fetchNotes();
  }

  // --- MODAL FUNCTIONS ---

  function openNoteModal(note) {
    currentEditingNote = note;
    tempItems = note && Array.isArray(note.items) 
      ? JSON.parse(JSON.stringify(note.items))
      : [{ id: Date.now().toString(), text: 'New item...', completed: false }];

    if (note) {
      modalHeaderTitle.textContent = 'Edit Sticky Note ✏️';
      editNoteId.value = note.id;
      noteTitle.value = note.title || '';
      currentNoteType = note.type || 'checklist';
      currentNoteColor = note.color || 'yellow';
      pinStyle.value = note.pin_style || 'pin_red';
      noteCategory.value = note.category || 'home';
      noteContent.value = note.content || '';
      quoteAuthor.value = note.author || '';
      noteDoodle.value = note.doodle || '';
      dueDate.value = note.due_date || '27 May, 2025';
    } else {
      modalHeaderTitle.textContent = 'Create New Sticky Note 📝';
      editNoteId.value = '';
      noteTitle.value = '';
      currentNoteType = 'checklist';
      currentNoteColor = 'yellow';
      pinStyle.value = 'pin_red';
      noteCategory.value = 'home';
      noteContent.value = '';
      quoteAuthor.value = '';
      noteDoodle.value = '';
      dueDate.value = '27 May, 2025';
    }

    // Set Active Type Button
    typeSelector.querySelectorAll('.type-btn').forEach(b => {
      if (b.getAttribute('data-type') === currentNoteType) b.classList.add('active');
      else b.classList.remove('active');
    });

    // Set Active Color
    colorOptions.querySelectorAll('.color-picker-btn').forEach(b => {
      if (b.getAttribute('data-color') === currentNoteColor) b.classList.add('active');
      else b.classList.remove('active');
    });

    updateModalTypeFields();
    renderTempItems();
    noteModal.classList.remove('hidden');
  }

  function updateModalTypeFields() {
    if (currentNoteType === 'checklist' || currentNoteType === 'bullet') {
      listSection.classList.remove('hidden');
      textContentSection.classList.add('hidden');
      quoteAuthorSection.classList.add('hidden');
    } else if (currentNoteType === 'quote') {
      listSection.classList.add('hidden');
      textContentSection.classList.remove('hidden');
      quoteAuthorSection.classList.remove('hidden');
      document.getElementById('contentLabel').textContent = 'Quote Text';
    } else {
      listSection.classList.add('hidden');
      textContentSection.classList.remove('hidden');
      quoteAuthorSection.classList.add('hidden');
      document.getElementById('contentLabel').textContent = 'Note Content';
    }
  }

  function addModalItem() {
    const text = newItemInput.value.trim();
    if (!text) return;
    tempItems.push({ id: Date.now().toString(), text, completed: false });
    newItemInput.value = '';
    renderTempItems();
  }

  function renderTempItems() {
    itemsListContainer.innerHTML = '';
    tempItems.forEach(item => {
      const chip = document.createElement('div');
      chip.className = 'item-chip';
      chip.innerHTML = `
        <span>${escapeHtml(item.text)}</span>
        <button type="button" class="item-delete-btn" data-id="${item.id}">&times;</button>
      `;
      chip.querySelector('.item-delete-btn').addEventListener('click', () => {
        tempItems = tempItems.filter(i => String(i.id) !== String(item.id));
        renderTempItems();
      });
      itemsListContainer.appendChild(chip);
    });
  }

  async function handleNoteFormSubmit(e) {
    e.preventDefault();
    const title = noteTitle.value.trim();
    if (!title) return;

    const id = editNoteId.value;
    const notePayload = {
      title,
      type: currentNoteType,
      color: currentNoteColor,
      pin_style: pinStyle.value,
      category: noteCategory.value,
      doodle: noteDoodle.value,
      due_date: dueDate.value || '27 May, 2025',
      content: (currentNoteType === 'text' || currentNoteType === 'quote') ? noteContent.value : '',
      author: currentNoteType === 'quote' ? quoteAuthor.value : '',
      items: (currentNoteType === 'checklist' || currentNoteType === 'bullet') ? tempItems : [],
      is_archived: 0
    };

    // Save to LocalDataStore
    const allNotes = LocalDataStore.getNotes();
    if (id) {
      const index = allNotes.findIndex(n => String(n.id) === String(id));
      if (index !== -1) {
        allNotes[index] = { ...allNotes[index], ...notePayload };
      }
    } else {
      const newId = Date.now();
      allNotes.unshift({ id: newId, ...notePayload });
    }
    LocalDataStore.saveNotes(allNotes);

    if (isApiOnline) {
      try {
        if (id) {
          await fetch(`/api/notes/${id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(notePayload)
          });
        } else {
          await fetch('/api/notes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(notePayload)
          });
        }
      } catch (e) {
        // Fallback saved locally
      }
    }

    noteModal.classList.add('hidden');
    fetchNotes();
  }

  // --- AUTH MODAL FUNCTIONS ---

  function openAuthModal() {
    currentAuthTab = 'demo';
    document.querySelectorAll('.auth-tab-btn').forEach(b => {
      if (b.getAttribute('data-authtab') === 'demo') b.classList.add('active');
      else b.classList.remove('active');
    });
    if (authError) authError.classList.add('hidden');
    updateAuthModalView();
    authModal.classList.remove('hidden');
  }

  function updateAuthModalView() {
    if (authError) authError.classList.add('hidden');
    if (currentAuthTab === 'demo') {
      demoAuthView.classList.remove('hidden');
      authForm.classList.add('hidden');
    } else if (currentAuthTab === 'login') {
      demoAuthView.classList.add('hidden');
      authForm.classList.remove('hidden');
      nameGroup.classList.add('hidden');
      authSubmitBtn.textContent = 'Sign In';
    } else {
      demoAuthView.classList.add('hidden');
      authForm.classList.remove('hidden');
      nameGroup.classList.remove('hidden');
      authSubmitBtn.textContent = 'Create Account';
    }
  }

  async function handleDemoLogin() {
    user = { name: 'Demo User', email: 'demo@stickynotes.com' };
    token = 'demo_token_' + Date.now();
    localStorage.setItem('stickynotes_token', token);
    localStorage.setItem('stickynotes_user_info', JSON.stringify(user));

    if (isApiOnline) {
      try {
        const res = await fetch('/api/auth/demo', { method: 'POST' });
        if (res.ok) {
          const data = await res.json();
          token = data.token;
          user = data.user;
          localStorage.setItem('stickynotes_token', token);
          localStorage.setItem('stickynotes_user_info', JSON.stringify(user));
        }
      } catch (e) {}
    }

    authModal.classList.add('hidden');
    renderUserBadge();
    fetchNotes();
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (authError) authError.classList.add('hidden');

    const email = authEmail.value.trim();
    const password = authPassword.value;
    const name = authName.value.trim();

    if (!email || !password) {
      showAuthError('Please fill in all fields.');
      return;
    }

    if (isApiOnline) {
      try {
        let endpoint = currentAuthTab === 'login' ? '/api/auth/login' : '/api/auth/register';
        let body = currentAuthTab === 'login' ? { email, password } : { name, email, password };

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await res.json();

        if (res.ok) {
          token = data.token;
          user = data.user;
          localStorage.setItem('stickynotes_token', token);
          localStorage.setItem('stickynotes_user_info', JSON.stringify(user));
          authModal.classList.add('hidden');
          renderUserBadge();
          fetchNotes();
          return;
        } else {
          showAuthError(data.error || 'Authentication failed');
          return;
        }
      } catch (e) {
        // Fallback to local auth
      }
    }

    // Local Auth Fallback
    const users = LocalDataStore.getUsers();
    if (currentAuthTab === 'login') {
      const found = users.find(u => u.email === email && u.password === password);
      if (found) {
        user = { name: found.name, email: found.email };
      } else {
        user = { name: email.split('@')[0], email: email };
      }
    } else {
      const newUser = { name: name || 'User', email, password };
      users.push(newUser);
      LocalDataStore.saveUsers(users);
      user = { name: newUser.name, email: newUser.email };
    }

    token = 'local_token_' + Date.now();
    localStorage.setItem('stickynotes_token', token);
    localStorage.setItem('stickynotes_user_info', JSON.stringify(user));
    authModal.classList.add('hidden');
    renderUserBadge();
    fetchNotes();
  }

  function showAuthError(msg) {
    if (!authError) return;
    authError.textContent = msg;
    authError.classList.remove('hidden');
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
})();
