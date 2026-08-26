import React from 'react';
import { Search, Sun, Moon, Plus, User, LogOut } from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  searchTerm,
  setSearchTerm,
  darkMode,
  setDarkMode,
  onOpenNewNoteModal,
  onOpenAuthModal,
  user,
  onLogout
}) {
  const tabs = [
    { id: 'home', label: 'Home' },
    { id: 'notes', label: 'Notes' },
    { id: 'reminders', label: 'Reminders' },
    { id: 'archive', label: 'Archive' },
    { id: 'about', label: 'About' }
  ];

  return (
    <header className="navbar">
      {/* Brand Logo */}
      <div className="nav-brand" onClick={() => setActiveTab('home')}>
        StickyNotes <span>📒</span>
      </div>

      {/* Center Tabs Navigation */}
      <div className="nav-center">
        <nav className="nav-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Actions */}
      <div className="nav-actions">
        {/* Search Bar */}
        <div className="search-box">
          <Search className="search-icon" size={16} />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Theme Toggle Button */}
        <button
          className="btn-icon"
          onClick={() => setDarkMode(!darkMode)}
          title="Toggle Light/Dark Theme"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* User Account / Auth */}
        {user ? (
          <div className="btn-user" title={`Logged in as ${user.name} (${user.email})`}>
            <div className="avatar-badge">{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</div>
            <span>{user.name.split(' ')[0]}</span>
            <button
              onClick={onLogout}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', marginLeft: '4px' }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button className="btn-user" onClick={onOpenAuthModal}>
            <User size={16} />
            <span>Login / Register</span>
          </button>
        )}

        {/* New Note Button */}
        <button className="btn-primary" onClick={onOpenNewNoteModal}>
          <Plus size={18} />
          <span>New Note</span>
        </button>
      </div>
    </header>
  );
}
