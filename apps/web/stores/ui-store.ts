import { create } from 'zustand';

interface UIState {
  isCommandPaletteOpen: boolean;
  toggleCommandPalette: () => void;
  isShortcutsDialogOpen: boolean;
  toggleShortcutsDialog: () => void;
  isUpgradeModalOpen: boolean;
  setUpgradeModalOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isCommandPaletteOpen: false,
  toggleCommandPalette: () =>
    set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),

  isShortcutsDialogOpen: false,
  toggleShortcutsDialog: () =>
    set((state) => ({ isShortcutsDialogOpen: !state.isShortcutsDialogOpen })),

  isUpgradeModalOpen: false,
  setUpgradeModalOpen: (open) => set({ isUpgradeModalOpen: open }),
}));
