import React from 'react';

interface StatusBarProps {
  items: React.ReactNode[];
  /** Optional content aligned to the right (e.g. zoom slider) */
  right?: React.ReactNode;
}

export const StatusBar: React.FC<StatusBarProps> = ({ items, right }) => {
  return (
    <div className="flex items-center justify-between gap-4 px-2 py-1 text-xs border-t rounded-b-lg bg-app-panel text-app-muted border-app-border-main">
      <div className="flex items-center gap-4">
        {items.map((item, index) => (
          <React.Fragment key={index}>{item}</React.Fragment>
        ))}
      </div>
      {right && <div className="flex items-center gap-4">{right}</div>}
    </div>
  );
};
