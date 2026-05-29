import { useState } from 'react';
import { FiFileText, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal/Modal';
import './Notes.css';

const Notes = () => {
  const { notes, addNote, updateNote, deleteNote } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    color: '#f9f3a5'
  });

  const colors = ['#f9f3a5', '#b5ead7', '#b5d5f5', '#f5c6e8', '#e0e0e0'];

  const handleAddClick = () => {
    setEditingNote(null);
    setFormData({ title: '', content: '', color: '#f9f3a5' });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (formData.title.trim() || formData.content.trim()) {
      if (editingNote) {
        updateNote(editingNote.id, formData);
      } else {
        addNote(formData);
      }
      setIsModalOpen(false);
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setFormData(note);
    setIsModalOpen(true);
  };

  return (
    <div className="notes-content">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiFileText size={28} /> Notes</h1>
      </div>

      <div className="notes-header">
        <div className="notes-count">{notes.length} note(s)</div>
        <button className="btn-add" onClick={handleAddClick}>+ New Note</button>
      </div>

      <div className="notes-grid">
        {notes.map(note => (
          <div
            key={note.id}
            className="note-card"
            style={{ backgroundColor: note.color }}
            onClick={() => handleEdit(note)}
          >
            <div className="note-title">{note.title}</div>
            <div className="note-content">{note.content}</div>
            <div className="note-actions" onClick={(e) => e.stopPropagation()}>
              <button className="note-action-btn" onClick={() => handleEdit(note)}><FiEdit2 size={18} /></button>
              <button className="note-action-btn" onClick={() => {
                if (window.confirm('Delete this note?')) {
                  deleteNote(note.id);
                }
              }}><FiTrash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} title={editingNote ? 'Edit Note' : 'Add Note'} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="form-group">
            <label>TITLE</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Note title"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>CONTENT</label>
            <textarea
              className="form-textarea"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Note content"
            />
          </div>

          <div className="form-group">
            <label>COLOR</label>
            <div className="color-picker">
              {colors.map(color => (
                <div
                  key={color}
                  className={`color-option ${formData.color === color ? 'selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData({ ...formData, color })}
                />
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Save Note</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Notes;
