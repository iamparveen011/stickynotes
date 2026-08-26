import React from 'react';
import { Trash2, Edit3, Calendar, ShoppingCart, Heart, Star, Archive } from 'lucide-react';

export default function StickyCard({ note, index, onToggleChecklist, onDelete, onEdit, onArchive }) {
  // Deterministic tilt angle for realistic sticky note look
  const angles = [-1.8, 1.2, -0.8, 1.5, -1.2, 0.9, -2, 1.8];
  const rotateAngle = angles[index % angles.length];

  const renderPinOrTape = () => {
    switch (note.pin_style) {
      case 'pin_red':
        return <div className="card-pin"><div className="pushpin red" /></div>;
      case 'pin_blue':
        return <div className="card-pin"><div className="pushpin blue" /></div>;
      case 'pin_green':
        return <div className="card-pin"><div className="pushpin green" /></div>;
      case 'pin_pink':
        return <div className="card-pin"><div className="pushpin pink" /></div>;
      case 'tape_translucent':
      case 'tape_washi':
        return <div className="washi-tape" />;
      default:
        return <div className="card-pin"><div className="pushpin red" /></div>;
    }
  };

  const renderDoodle = () => {
    switch (note.doodle) {
      case 'cart':
        return <div className="card-doodle"><ShoppingCart size={28} /></div>;
      case 'heart':
        return <div className="card-doodle"><Heart size={26} /></div>;
      case 'star':
        return <div className="card-doodle"><Star size={26} /></div>;
      case 'line':
        return <div className="card-doodle" style={{ fontSize: '1.5rem' }}>〰️</div>;
      default:
        return null;
    }
  };

  return (
    <div
      className={`sticky-card color-${note.color || 'yellow'}`}
      style={{ transform: `rotate(${rotateAngle}deg)` }}
    >
      {renderPinOrTape()}

      {/* Note Title */}
      <div className="card-header">
        <h3 className="card-title">{note.title}</h3>
      </div>

      {/* Note Body Content */}
      <div className="card-body">
        {note.type === 'checklist' && (
          <ul className="checklist-list">
            {(note.items || []).map((item) => (
              <li
                key={item.id}
                className="checklist-item"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleChecklist(note.id, item.id);
                }}
              >
                <div className={`custom-checkbox ${item.completed ? 'checked' : ''}`} />
                <span className={`checklist-text ${item.completed ? 'completed' : ''}`}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        )}

        {note.type === 'bullet' && (
          <ul className="bullet-list">
            {(note.items || []).map((item) => (
              <li key={item.id} className="bullet-item">
                {item.text}
              </li>
            ))}
          </ul>
        )}

        {note.type === 'quote' && (
          <div className="quote-box">
            <p className="quote-text">{note.content}</p>
            {note.author && <p className="quote-author">– {note.author}</p>}
          </div>
        )}

        {note.type === 'text' && (
          <div className="text-content">
            {note.content}
          </div>
        )}
      </div>

      {/* Doodle Icon */}
      {renderDoodle()}

      {/* Footer */}
      <div className="card-footer">
        <div className="date-badge">
          <Calendar size={13} />
          <span>{note.due_date || '27 May, 2025'}</span>
        </div>

        <div className="card-actions">
          <button
            className="card-btn"
            title="Edit Note"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(note);
            }}
          >
            <Edit3 size={15} />
          </button>
          <button
            className="card-btn"
            title={note.is_archived ? "Unarchive" : "Archive Note"}
            onClick={(e) => {
              e.stopPropagation();
              onArchive(note.id, !note.is_archived);
            }}
          >
            <Archive size={15} />
          </button>
          <button
            className="card-btn"
            title="Delete Note"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
