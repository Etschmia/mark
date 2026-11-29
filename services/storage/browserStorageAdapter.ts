import { PersistedTabState } from '../../types';
import { EditorSettings } from '../../components/SettingsModal';
import { StorageService, WorkspaceStateData, WorkspacesMap } from './storageService';

const TABS_KEY = 'markdown-editor-tabs';
const SETTINGS_KEY = 'markdown-editor-settings';
// Leftovers of the removed GitHub integration; deleted once on startup
const LEGACY_GITHUB_KEYS = ['github_token', 'github_oauth_state'];
const UPDATE_PENDING_KEY = 'app-update-pending';

/**
 * Browser storage adapter — wraps localStorage.
 * This preserves the exact same behavior the app had before the abstraction.
 */
export class BrowserStorageAdapter implements StorageService {
  constructor() {
    // Remove stored GitHub tokens from the former GitHub integration
    try {
      LEGACY_GITHUB_KEYS.forEach(key => localStorage.removeItem(key));
    } catch {
      // localStorage unavailable (e.g. privacy mode) - nothing to clean up
    }
  }

  // --- Tabs ---
  saveTabs(state: PersistedTabState): void {
    try {
      localStorage.setItem(TABS_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Failed to persist tab state to localStorage:', error);
    }
  }

  loadTabs(): PersistedTabState | null {
    try {
      const stored = localStorage.getItem(TABS_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.warn('Failed to load tab state from localStorage:', error);
      return null;
    }
  }

  clearTabs(): void {
    try {
      localStorage.removeItem(TABS_KEY);
    } catch (error) {
      console.warn('Failed to clear tab state:', error);
    }
  }

  // --- Settings ---
  saveSettings(settings: EditorSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('Failed to persist settings to localStorage:', error);
    }
  }

  loadSettings(): EditorSettings | null {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.warn('Failed to load settings from localStorage:', error);
      return null;
    }
  }

  // --- Update Flag ---
  saveUpdatePending(pending: boolean): void {
    try {
      if (pending) {
        localStorage.setItem(UPDATE_PENDING_KEY, 'true');
      } else {
        localStorage.removeItem(UPDATE_PENDING_KEY);
      }
    } catch (error) {
      console.warn('Failed to persist update flag:', error);
    }
  }

  loadUpdatePending(): boolean {
    try {
      return localStorage.getItem(UPDATE_PENDING_KEY) === 'true';
    } catch (error) {
      console.warn('Failed to load update flag:', error);
      return false;
    }
  }

  clearUpdatePending(): void {
    try {
      localStorage.removeItem(UPDATE_PENDING_KEY);
    } catch (error) {
      console.warn('Failed to clear update flag:', error);
    }
  }

  // --- Workspace State (no-op in browser) ---
  saveWorkspaceState(_rootPath: string, _state: WorkspaceStateData): void {}
  loadWorkspaceState(_rootPath: string): WorkspaceStateData | null { return null; }
  loadAllWorkspaces(): WorkspacesMap { return {}; }
  clearWorkspaceState(_rootPath: string): void {}
}
