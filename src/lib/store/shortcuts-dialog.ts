import { create } from "zustand";

type State = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

/**
 * Ephemeral state for the keyboard-shortcuts cheat sheet. Opened from
 * the `?` shortcut and the title-bar menu.
 */
export const useShortcutsDialog = create<State>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export function openShortcuts(): void {
  useShortcutsDialog.setState({ open: true });
}
