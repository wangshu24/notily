import { useRef, useState, useCallback } from 'react';
import type { Note } from '../types';
import { NOTE_COLORS } from '../types';
import './StickyNote.css';

type ResizeDir = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
const RESIZE_DIRS: ResizeDir[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
const MIN_W = 150;
const MIN_H = 100;

interface Props {
  note: Note;
  trashRef: React.RefObject<HTMLDivElement | null>;
  onUpdate: (id: string, changes: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  onTrashHover: (hovering: boolean) => void;
}

export function StickyNote({ note, trashRef, onUpdate, onDelete, onBringToFront, onTrashHover }: Props) {
  const [dragging, setDragging] = useState(false);
  const dragRef  = useRef({ mx: 0, my: 0, nx: 0, ny: 0 });
  const resizeRef = useRef({ mx: 0, my: 0, nx: 0, ny: 0, nw: 0, nh: 0 });

  const overTrash = useCallback((cx: number, cy: number): boolean => {
    if (!trashRef.current) return false;
    const r = trashRef.current.getBoundingClientRect();
    return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  }, [trashRef]);

  const startDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragRef.current = { mx: e.clientX, my: e.clientY, nx: note.x, ny: note.y };
    setDragging(true);

    const onMove = (ev: MouseEvent) => {
      onUpdate(note.id, {
        x: Math.max(0, dragRef.current.nx + ev.clientX - dragRef.current.mx),
        y: Math.max(0, dragRef.current.ny + ev.clientY - dragRef.current.my),
      });
      onTrashHover(overTrash(ev.clientX, ev.clientY));
    };
    const onUp = (ev: MouseEvent) => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      setDragging(false);
      onTrashHover(false);
      if (overTrash(ev.clientX, ev.clientY)) onDelete(note.id);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [note.id, note.x, note.y, onUpdate, onDelete, onTrashHover, overTrash]);

  const startResize = useCallback((e: React.MouseEvent, dir: ResizeDir) => {
    e.preventDefault();
    e.stopPropagation();
    onBringToFront(note.id);
    resizeRef.current = { mx: e.clientX, my: e.clientY, nx: note.x, ny: note.y, nw: note.width, nh: note.height };

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - resizeRef.current.mx;
      const dy = ev.clientY - resizeRef.current.my;
      const { nx, ny, nw, nh } = resizeRef.current;
      let x = nx, y = ny, w = nw, h = nh;
      if (dir.includes('e')) w = Math.max(MIN_W, nw + dx);
      if (dir.includes('s')) h = Math.max(MIN_H, nh + dy);
      if (dir.includes('w')) { w = Math.max(MIN_W, nw - dx); x = nx + nw - w; }
      if (dir.includes('n')) { h = Math.max(MIN_H, nh - dy); y = ny + nh - h; }
      onUpdate(note.id, { x, y, width: w, height: h });
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [note.id, note.x, note.y, note.width, note.height, onBringToFront, onUpdate]);

  return (
    <div
      className={`sticky-note${dragging ? ' sticky-note--dragging' : ''}`}
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: note.height,
        backgroundColor: note.color,
        zIndex: note.zIndex,
      }}
      onMouseDown={() => onBringToFront(note.id)}
    >
      <div className="note-header" onMouseDown={startDrag}>
        <div className="note-colors">
          {NOTE_COLORS.map(c => (
            <button
              key={c.id}
              className={`color-swatch${note.color === c.value ? ' color-swatch--active' : ''}`}
              style={{ backgroundColor: c.value }}
              onMouseDown={e => e.stopPropagation()}
              onClick={() => onUpdate(note.id, { color: c.value })}
              title={c.label}
            />
          ))}
        </div>
        <div className="note-drag-hint" />
      </div>

      <textarea
        className="note-content"
        value={note.content}
        onChange={e => onUpdate(note.id, { content: e.target.value })}
        placeholder="Type your note…"
        onMouseDown={e => { e.stopPropagation(); onBringToFront(note.id); }}
      />

      {RESIZE_DIRS.map(dir => (
        <div
          key={dir}
          className={`resize-handle resize-${dir}`}
          onMouseDown={e => startResize(e, dir)}
        />
      ))}
    </div>
  );
}

