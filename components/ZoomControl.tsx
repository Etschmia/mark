import React from 'react';

export const ZOOM_MIN = 50;
export const ZOOM_MAX = 200;
export const ZOOM_DEFAULT = 100;

export const clampZoom = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value)))
    : ZOOM_DEFAULT;

interface ZoomControlProps {
  label: string;
  icon: React.ReactNode;
  value: number;
  /** Fires continuously while dragging (no persistence needed) */
  onChange: (value: number) => void;
  /** Fires when dragging ends or on reset (persist here) */
  onCommit: (value: number) => void;
}

/** Stepless zoom slider (50–200 %) for the status bar; clicking the % value resets to 100 %. */
export const ZoomControl: React.FC<ZoomControlProps> = ({ label, icon, value, onChange, onCommit }) => (
  <div className="inline-flex items-center gap-1.5" title={label}>
    <span className="inline-flex opacity-80" aria-hidden="true">{icon}</span>
    <input
      type="range"
      min={ZOOM_MIN}
      max={ZOOM_MAX}
      step={1}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(clampZoom(Number(e.target.value)))}
      onPointerUp={(e) => onCommit(clampZoom(Number((e.target as HTMLInputElement).value)))}
      onKeyUp={(e) => onCommit(clampZoom(Number((e.target as HTMLInputElement).value)))}
      className="w-20 sm:w-24 h-3.5 m-0 cursor-pointer"
      style={{ accentColor: 'var(--app-accent-main)' }}
    />
    <button
      type="button"
      onClick={() => { onChange(ZOOM_DEFAULT); onCommit(ZOOM_DEFAULT); }}
      title={`${label}: click to reset to 100 %`}
      className="min-w-[3rem] px-1 rounded text-right font-mono text-[11px] hover:bg-app-border-muted"
    >
      {value} %
    </button>
  </div>
);

export const EditorZoomIcon: React.FC = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const PreviewZoomIcon: React.FC = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
  </svg>
);
