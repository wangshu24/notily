import { forwardRef } from 'react';
import './TrashZone.css';

interface TrashZoneProps {
  isHighlighted: boolean;
}

export const TrashZone = forwardRef<HTMLDivElement, TrashZoneProps>(
  ({ isHighlighted }, ref) => (
    <div
      ref={ref}
      className={`trash-zone${isHighlighted ? ' trash-zone--highlighted' : ''}`}
      aria-label="Drop note here to delete"
    >
      <svg className="trash-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
        <path d="M10 11v6M14 11v6" />
      </svg>
      <span>Drop to delete</span>
    </div>
  )
);

TrashZone.displayName = 'TrashZone';

