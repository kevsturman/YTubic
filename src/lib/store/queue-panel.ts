import { create } from "zustand";

type State = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

/**
 * Shared open state for the queue UI. The right-hand player card, the
 * bottom bar's popover and the full-screen player each render their own
 * queue surface, but only one is visible at a time — so a single flag
 * lets the `Q` shortcut reach whichever one is on screen.
 */
export const useQueuePanelStore = create<State>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  toggle: () => set((s) => ({ open: !s.open })),
}));
