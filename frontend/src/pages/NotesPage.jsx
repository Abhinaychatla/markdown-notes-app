import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../api/client';

const starterMarkdown = `# Untitled note

Start writing in **Markdown**.

- Create ideas quickly
- Preview changes instantly
- Keep notes private to your account
`;

function formatDate(value) {
  if (!value) return 'Not saved yet';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function NotesPage() {
  const textareaRef = useRef(null);
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState({ title: '', content: starterMarkdown });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const filteredNotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return notes;

    return notes.filter((note) => (
      note.title.toLowerCase().includes(term) ||
      note.content.toLowerCase().includes(term)
    ));
  }, [notes, search]);

  const selectNote = useCallback((note) => {
    setSelectedId(note.id);
    setDraft({ title: note.title, content: note.content });
    setLastSavedAt(note.updated_at);
    setDirty(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadNotes() {
      try {
        const { data } = await api.get('/notes');
        if (!active) return;

        setNotes(data);
        if (data.length > 0) {
          selectNote(data[0]);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadNotes();

    return () => {
      active = false;
    };
  }, [selectNote]);

  const updateDraft = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setDirty(true);
    setError('');
  };

  const saveNote = useCallback(async ({ silent = false } = {}) => {
    if (!selectedId) return null;

    const title = draft.title.trim() || 'Untitled note';
    const payload = { title, content: draft.content };

    if (!silent) setError('');
    setSaving(true);

    try {
      const { data } = await api.put(`/notes/${selectedId}`, payload);
      setNotes((current) => current.map((note) => (
        String(note.id) === String(data.id) ? data : note
      )));
      setDraft({ title: data.title, content: data.content });
      setLastSavedAt(data.updated_at);
      setDirty(false);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setSaving(false);
    }
  }, [draft, selectedId]);

  useEffect(() => {
    if (!dirty || !selectedId) return undefined;

    const timer = window.setTimeout(() => {
      saveNote({ silent: true });
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [dirty, draft, selectedId, saveNote]);

  const createNewNote = async () => {
    setError('');
    setSaving(true);

    try {
      const { data } = await api.post('/notes', {
        title: 'Untitled note',
        content: starterMarkdown
      });
      setNotes((current) => [data, ...current]);
      selectNote(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSelectNote = async (note) => {
    if (String(note.id) === String(selectedId)) return;

    if (dirty) {
      const saved = await saveNote({ silent: true });
      if (!saved) return;
    }

    selectNote(note);
  };

  const deleteSelectedNote = async () => {
    if (!selectedId) return;

    const confirmed = window.confirm('Delete this note permanently?');
    if (!confirmed) return;

    setError('');
    setSaving(true);

    try {
      await api.delete(`/notes/${selectedId}`);
      const remaining = notes.filter((note) => String(note.id) !== String(selectedId));
      setNotes(remaining);

      if (remaining.length > 0) {
        selectNote(remaining[0]);
      } else {
        setSelectedId(null);
        setDraft({ title: '', content: starterMarkdown });
        setDirty(false);
        setLastSavedAt(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const insertMarkdown = (before, after = before, fallback = 'text') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = draft.content.slice(start, end) || fallback;
    const nextContent =
      draft.content.slice(0, start) +
      before +
      selectedText +
      after +
      draft.content.slice(end);

    updateDraft('content', nextContent);

    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + before.length + selectedText.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const insertHeading = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const lineStart = draft.content.lastIndexOf('\n', start - 1) + 1;
    const nextContent =
      draft.content.slice(0, lineStart) +
      '## ' +
      draft.content.slice(lineStart);

    updateDraft('content', nextContent);
    window.requestAnimationFrame(() => textarea.focus());
  };

  const insertList = () => {
    insertMarkdown('- ', '', 'List item');
  };

  if (loading) {
    return (
      <main className="screen-center">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Opening your notebook...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="notes-layout">
      <aside className="notes-sidebar" aria-label="Notes list">
        <div className="sidebar-header">
          <div>
            <p className="eyebrow">Your Notes</p>
            <h1>Notebook</h1>
          </div>
          <button className="btn btn-primary" type="button" onClick={createNewNote} disabled={saving}>
            New
          </button>
        </div>

        <label className="search-label" htmlFor="note-search">Search notes</label>
        <input
          id="note-search"
          className="form-input"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Title or content"
        />

        <div className="notes-list">
          {filteredNotes.length === 0 ? (
            <p className="empty-copy">
              {notes.length === 0 ? 'Create your first note.' : 'No notes match that search.'}
            </p>
          ) : filteredNotes.map((note) => (
            <button
              key={note.id}
              className={`note-list-item${String(note.id) === String(selectedId) ? ' active' : ''}`}
              type="button"
              onClick={() => handleSelectNote(note)}
            >
              <strong>{note.title}</strong>
              <span>{note.content.replace(/[#*_`>-]/g, '').slice(0, 86) || 'Empty note'}</span>
              <small>{formatDate(note.updated_at)}</small>
            </button>
          ))}
        </div>
      </aside>

      <section className="editor-shell">
        <div className="editor-toolbar">
          <input
            className="title-input"
            value={draft.title}
            onChange={(event) => updateDraft('title', event.target.value)}
            placeholder="Note title"
            disabled={!selectedId}
          />

          <div className="toolbar-actions">
            <span className="save-status">
              {saving ? 'Saving...' : dirty ? 'Unsaved changes' : `Saved ${formatDate(lastSavedAt)}`}
            </span>
            <button className="btn btn-secondary" type="button" onClick={() => saveNote()} disabled={!selectedId || saving}>
              Save
            </button>
            <button className="btn btn-danger" type="button" onClick={deleteSelectedNote} disabled={!selectedId || saving}>
              Delete
            </button>
          </div>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <div className="markdown-toolbar" aria-label="Markdown toolbar">
          <button type="button" onClick={() => insertMarkdown('**', '**', 'bold text')}>Bold</button>
          <button type="button" onClick={() => insertMarkdown('_', '_', 'italic text')}>Italic</button>
          <button type="button" onClick={insertHeading}>Heading</button>
          <button type="button" onClick={insertList}>List</button>
          <button type="button" onClick={() => insertMarkdown('`', '`', 'code')}>Code</button>
          <button type="button" onClick={() => insertMarkdown('[', '](https://example.com)', 'link')}>Link</button>
        </div>

        <div className="split-pane">
          <section className="editor-pane" aria-label="Markdown editor">
            <div className="pane-label">Markdown Editor</div>
            <textarea
              ref={textareaRef}
              value={draft.content}
              onChange={(event) => updateDraft('content', event.target.value)}
              placeholder="Write Markdown here..."
              disabled={!selectedId}
            />
          </section>

          <section className="preview-pane" aria-label="Live Markdown preview">
            <div className="pane-label">Live Preview</div>
            <article className="markdown-preview">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {draft.content || '_Nothing to preview yet._'}
              </ReactMarkdown>
            </article>
          </section>
        </div>
      </section>
    </main>
  );
}

export default NotesPage;
