import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setSfxEnabled } from '../audio/sfx';
import { STORAGE_KEY } from '../constants';

const SETTINGS_KEY = 'adventureGames.settings.v1';

function readMazeSfx(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { settings?: { sfx?: boolean } };
    if (typeof parsed?.settings?.sfx === 'boolean') return parsed.settings.sfx;
  } catch {
    /* ignore */
  }
  return true;
}

interface SettingsState {
  sfx: boolean;
  toggleSfx: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      sfx: readMazeSfx(),
      toggleSfx: () => {
        const next = !get().sfx;
        setSfxEnabled(next);
        set({ sfx: next });
      },
    }),
    {
      name: SETTINGS_KEY,
      partialize: (state) => ({ sfx: state.sfx }),
      onRehydrateStorage: () => (state) => {
        if (state) setSfxEnabled(state.sfx);
      },
    },
  ),
);
