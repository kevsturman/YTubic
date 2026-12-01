import { create } from "zustand";

type State = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

/**
 * Ephemeral state for the keyboard-driven volume modal (Cmd/Ctrl+L).
 * A reliable place to change the volume no matter what currently owns
 * the arrow keys (a song list, slider, etc.).
 */
export const useVolumeDialog = create<State>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export function openVolumeDialog(): void {
  useVolumeDialog.setState({ open: true });
}
