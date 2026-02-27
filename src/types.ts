export interface Note {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  color: string;
  zIndex: number;
}

export const NOTE_COLORS = [
  { id: 'yellow',   value: '#fef08a', label: 'Yellow'   },
  { id: 'pink',     value: '#fda4af', label: 'Pink'     },
  { id: 'green',    value: '#86efac', label: 'Green'    },
  { id: 'blue',     value: '#93c5fd', label: 'Blue'     },
  { id: 'lavender', value: '#d8b4fe', label: 'Lavender' },
  { id: 'orange',   value: '#fdba74', label: 'Orange'   },
] as const;

export const DEFAULT_NOTE_COLOR  = NOTE_COLORS[0].value;
export const NOTE_DEFAULT_WIDTH  = 220;
export const NOTE_DEFAULT_HEIGHT = 180;

