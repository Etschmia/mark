
import React from 'react';

export type FormatType =
  | 'bold'
  | 'italic'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'ul'
  | 'ol'
  | 'checklist'
  | 'quote'
  | 'code'
  | 'formula'
  | 'strikethrough'
  | 'table'
  | 'image'
  | 'link'
  | 'search'
  | 'new'
  | 'save'
  | 'saveAs'
  | 'open'
  | 'lint';

export interface FileSource {
  type: 'local';
  path?: string;
}


// Tab Management Types
export interface EditorState {
  cursorPosition: number;
  scrollPosition: number;
  selection: { start: number; end: number };
}

export interface Tab {
  id: string;
  filename: string;
  content: string;
  fileHandle: FileSystemFileHandle | null;
  fileSource: FileSource;
  originalContent: string; // Content at last open/save, for change tracking
  history: string[];
  historyIndex: number;
  editorState: EditorState;
  hasUnsavedChanges: boolean;
  createdAt: number;
  lastModified: number;
  isLoading?: boolean; // For tab operations like saving, loading, etc.
}

export interface TabManagerState {
  tabs: Tab[];
  activeTabId: string;
  nextTabId: number;
}

// Tab Component Props
export interface TabProps {
  tab: Tab;
  isActive: boolean;
  onSelect: () => void;
  onClose: () => void;
  onContextMenu: (event: React.MouseEvent<HTMLElement>) => void;
}

export interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onTabSelect: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onTabCreate: () => void;
  onTabContextMenu: (tabId: string, event: React.MouseEvent<HTMLElement>) => void;
  isCreatingTab?: boolean; // Loading state for tab creation
}

export interface TabContextMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  tabId: string;
  onClose: () => void;
  onCloseTab: (tabId: string) => void;
  onCloseOtherTabs: (tabId: string) => void;
  onCloseAllTabs: () => void;
  onDuplicateTab: (tabId: string) => void;
}

// Persistence Types
export interface PersistedTabState {
  version: string;
  tabs: {
    id: string;
    filename: string;
    content: string;
    fileSource: FileSource;
    originalContent: string;
    history: string[];
    historyIndex: number;
    editorState: EditorState;
    hasUnsavedChanges: boolean;
    createdAt: number;
    lastModified: number;
  }[];
  activeTabId: string;
}

// Build Information Types
export interface BuildInfo {
  buildDate: string;
  buildTimestamp: number;
  version: string;
}
