import type { Note } from './types';

const STORAGE_KEY = 'notily-notes';
const DELAY_MS = 250;

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  async fetchNotes(): Promise<Note[]> {
    await delay(DELAY_MS);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as Note[];
    } catch {
      return [];
    }
  },

  async saveNotes(notes: Note[]): Promise<void> {
    await delay(DELAY_MS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  },
};

