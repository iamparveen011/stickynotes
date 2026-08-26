import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

export default function NoteModal({ isOpen, onClose, onSave, editingNote }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('text'); // 'checklist', 'bullet', 'text', 'quote'
  const [color, setColor] = useState('yellow');
  const [pinStyle, setPinStyle] = useState('pin_red');
  const [category, setCategory] = useState('home');
  const [doodle, setDoodle] = useState('');
  const [dueDate, setDueDate] = useState('27 May, 2025');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [items, setItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title || '');
      setType(editingNote.type || 'text');
      setColor(editingNote.color || 'yellow');
      setPinStyle(editingNote.pin_style || 'pin_red');
      setCategory(editingNote.category || 'home');
      setDoodle(editingNote.doodle || '');
      setDueDate(editingNote.due_date || '27 May, 2025');
      setContent(editingNote.content || '');
      setAuthor(editingNote.author || '');
      setItems(editingNote.items || []);
    } else {
      setTitle('');
      setType('checklist');
      setColor('yellow');
      setPinStyle('pin_red');
      setCategory('home');
      setDoodle('');
      setDueDate('27 May, 2025');
      setContent('');
      setAuthor('');
      setItems([
        { id: Date.now().toString(), text: 'Sample list item', completed: false }
      ]);
    }
  }, [editingNote, isOpen]);

  if (!isOpen) return null;

  const colors = [
    { id: 'yellow', name: 'Yellow', bg: '#FFF9A6' },
    { id: 'pink', name: 'Pink', bg: '#FFD1E8' },
    { id: 'blue', name: 'Blue', bg: '#C4EBFD' },
    { id: 'green', name: 'Green', bg: '#D2F9D5' },
    { id: 'purple', name: 'Purple', bg: '#E4D4FF' },
    { id: 'cyan', name: 'Cyan', bg: '#BFF5FA' },
    { id: 'peach', name: 'Peach', bg: '#FFE5C4' },
    { id: 'hotpink', name: 'Hot Pink', bg: '#FFC0D9' }
  ];

  const pinOptions = [
    { id: 'pin_red', label: '🔴 Red Pin' },
    { id: 'pin_blue', label: '🔵 Blue Pin' },
    { id: 'pin_green', label: '🟢 Green Pin' },
    { id: 'pin_pink', label: '💗 Pink Pin' },
    { id: 'tape_translucent', label: '🩹 Washi Tape' }
  ];

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    setItems([...items, { id: Date.now().toString(), text: newItemText.trim(), completed: false }]);
    setNewItemText('');
  };

  const handleRemoveItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: editingNote ? editingNote.id : undefined,
      title: title.trim(),
      type,
      color,
      pin_style: pinStyle,
      category,
      doodle,
      due_date: dueDate,
      content: type === 'quote' || type === 'text' ? content : '',
      author: type === 'quote' ? author : '',
      items: type === 'checklist' || type === 'bullet' ? items : []
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{editingNote ? 'Edit Sticky Note' : 'Create New Sticky Note 📝'}</h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Note Title */}
            <div className="form-group">
              <label className="form-label">Note Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Work To-Do, Blog Ideas..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Note Type Selector */}
            <div className="form-group">
              <label className="form-label">Format / Type</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[
                  { id: 'checklist', label: '☑️ Checklist' },
                  { id: 'bullet', label: '• Bullet List' },
                  { id: 'text', label: '📄 Text Note' },
                  { id: 'quote', label: '💬 Quote' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`btn-secondary ${type === t.id ? 'active' : ''}`}
                    style={{
                      flex: 1,
                      padding: '0.4rem 0.6rem',
                      fontSize: '0.85rem',
                      borderColor: type === t.id ? 'var(--accent-purple)' : 'var(--border-color)',
                      background: type === t.id ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                      color: type === t.id ? 'var(--accent-purple)' : 'var(--text-main)'
                    }}
                    onClick={() => setType(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div className="form-group">
              <label className="form-label">Sticky Color</label>
              <div className="color-options">
                {colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-picker-btn ${color === c.id ? 'active' : ''}`}
                    style={{ backgroundColor: c.bg }}
                    title={c.name}
                    onClick={() => setColor(c.id)}
                  />
                ))}
              </div>
            </div>

            {/* Pin Style & Category */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Pin Style</label>
                <select
                  className="form-select"
                  value={pinStyle}
                  onChange={(e) => setPinStyle(e.target.value)}
                >
                  {pinOptions.map((pin) => (
                    <option key={pin.id} value={pin.id}>
                      {pin.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Category Tab</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="home">Home</option>
                  <option value="notes">Notes</option>
                  <option value="reminders">Reminders</option>
                  <option value="archive">Archive</option>
                </select>
              </div>
            </div>

            {/* Checklist / Bullet Items Form */}
            {(type === 'checklist' || type === 'bullet') && (
              <div className="form-group">
                <label className="form-label">List Items</label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Add new list item..."
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddItem(e);
                      }
                    }}
                  />
                  <button type="button" className="btn-primary" onClick={handleAddItem}>
                    <Plus size={16} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '150px', overflowY: 'auto' }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justify-content: 'space-between',
                        background: 'var(--bg-primary)',
                        padding: '0.4rem 0.75rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      <span style={{ fontSize: '0.9rem' }}>{item.text}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Text or Quote Content */}
            {(type === 'text' || type === 'quote') && (
              <div className="form-group">
                <label className="form-label">{type === 'quote' ? 'Quote Text' : 'Note Content'}</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder={type === 'quote' ? '"The expert in anything was once a beginner."' : 'Type your note details...'}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                />
              </div>
            )}

            {/* Quote Author */}
            {type === 'quote' && (
              <div className="form-group">
                <label className="form-label">Quote Author</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Helen Hayes"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />
              </div>
            )}

            {/* Doodle Icon & Date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Doodle Icon</label>
                <select className="form-select" value={doodle} onChange={(e) => setDoodle(e.target.value)}>
                  <option value="">None</option>
                  <option value="star">⭐ Star Doodle</option>
                  <option value="heart">♡ Heart Doodle</option>
                  <option value="cart">🛒 Shopping Cart</option>
                  <option value="line">〰️ Underline Sketch</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Date Display</label>
                <input
                  type="text"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingNote ? 'Update Note' : 'Stick Note 📌'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
