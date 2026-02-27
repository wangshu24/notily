import { useReducer, useEffect, useCallback, useRef } from 'react';
import type { Note } from '../types';
import { DEFAULT_NOTE_COLOR, NOTE_DEFAULT_WIDTH, NOTE_DEFAULT_HEIGHT } from '../types';
import { mockApi } from '../mockApi';

interface State {
  notes: Note[];
  maxZIndex: number;
  isLoading: boolean;
}

type Action =
  | { type: 'LOAD_NOTES'; notes: Note[] }
  | { type: 'CREATE_NOTE'; x: number; y: number }
  | { type: 'UPDATE_NOTE'; id: string; changes: Partial<Note> }
  | { type: 'DELETE_NOTE'; id: string }
  | { type: 'BRING_TO_FRONT'; id: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'LOAD_NOTES': {
      const maxZ = action.notes.reduce((m, n) => Math.max(m, n.zIndex), 0);
      return { notes: action.notes, maxZIndex: maxZ, isLoading: false };
    }
    case 'CREATE_NOTE': {
      const z = state.maxZIndex + 1;
      const note: Note = {
        id: crypto.randomUUID(),
        x: action.x,
        y: action.y,
        width: NOTE_DEFAULT_WIDTH,
        height: NOTE_DEFAULT_HEIGHT,
        content: '',
        color: DEFAULT_NOTE_COLOR,
        zIndex: z,
      };
      return { ...state, notes: [...state.notes, note], maxZIndex: z };
    }
    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map(n =>
          n.id === action.id ? { ...n, ...action.changes } : n
        ),
      };
    case 'DELETE_NOTE':
      return { ...state, notes: state.notes.filter(n => n.id !== action.id) };
    case 'BRING_TO_FRONT': {
      const z = state.maxZIndex + 1;
      return {
        ...state,
        notes: state.notes.map(n =>
          n.id === action.id ? { ...n, zIndex: z } : n
        ),
        maxZIndex: z,
      };
    }
    default:
      return state;
  }
}

const initialState: State = { notes: [], maxZIndex: 0, isLoading: true };

export function useNotes() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mockApi.fetchNotes().then(notes => dispatch({ type: 'LOAD_NOTES', notes }));
  }, []);

  useEffect(() => {
    if (state.isLoading) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      mockApi.saveNotes(state.notes);
    }, 500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state.notes, state.isLoading]);

  const createNote = useCallback((x: number, y: number) => {
    dispatch({ type: 'CREATE_NOTE', x, y });
  }, []);

  const updateNote = useCallback((id: string, changes: Partial<Note>) => {
    dispatch({ type: 'UPDATE_NOTE', id, changes });
  }, []);

  const deleteNote = useCallback((id: string) => {
    dispatch({ type: 'DELETE_NOTE', id });
  }, []);

  const bringToFront = useCallback((id: string) => {
    dispatch({ type: 'BRING_TO_FRONT', id });
  }, []);

  return {
    notes: state.notes,
    isLoading: state.isLoading,
    createNote,
    updateNote,
    deleteNote,
    bringToFront,
  };
}

