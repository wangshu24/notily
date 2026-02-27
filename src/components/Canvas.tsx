import { useRef, useState, useCallback } from 'react';
import { useNotes } from '../hooks/useNotes';
import { StickyNote } from './StickyNote';
import { TrashZone } from './TrashZone';
import { NOTE_DEFAULT_WIDTH, NOTE_DEFAULT_HEIGHT } from '../types';
import './Canvas.css';

export function Canvas() {
  const { notes, isLoading, createNote, updateNote, deleteNote, bringToFront } = useNotes();
  const trashRef = useRef<HTMLDivElement>(null);
  const [trashHighlighted, setTrashHighlighted] = useState(false);

  const handleDoubleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    createNote(
      Math.max(0, e.clientX - NOTE_DEFAULT_WIDTH  / 2),
      Math.max(0, e.clientY - NOTE_DEFAULT_HEIGHT / 2),
    );
  }, [createNote]);

  if (isLoading) {
    return (
      <div className="canvas canvas--loading">
        <div className="loading-spinner" />
        <p>Loading notes…</p>
      </div>
    );
  }

  return (
    <div className="canvas" onDoubleClick={handleDoubleClick}>
      {notes.map(note => (
        <StickyNote
          key={note.id}
          note={note}
          trashRef={trashRef}
          onUpdate={updateNote}
          onDelete={deleteNote}
          onBringToFront={bringToFront}
          onTrashHover={setTrashHighlighted}
        />
      ))}

      <TrashZone ref={trashRef} isHighlighted={trashHighlighted} />

      {notes.length === 0 && (
        <div className="canvas-hint">
          Double-click anywhere to create a note
        </div>
      )}
    </div>
  );
}

