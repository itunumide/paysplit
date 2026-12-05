import { create } from "zustand";

export type ModalName = "account" | "signout" | "onboarding";

interface UiState {
  modal: ModalName | null;
  open: (modal: ModalName) => void;
  close: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  modal: null,
  open: (modal) => set({ modal }),
  close: () => set({ modal: null }),
}));
