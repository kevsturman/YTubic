import { create } from "zustand";

type State = {
  active: boolean;
  setActive: (active: boolean) => void;
};

export const useLinkHintsStore = create<State>()((set) => ({
  active: false,
  setActive: (active) => set({ active }),
}));

export function openLinkHints(): void {
  useLinkHintsStore.setState({ active: true });
}

export function closeLinkHints(): void {
  useLinkHintsStore.setState({ active: false });
}
