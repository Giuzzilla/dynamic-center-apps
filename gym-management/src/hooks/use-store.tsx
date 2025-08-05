import { create } from "zustand";

export const useStore = create<{
	showHidden: boolean;
	setShowHidden: (show: boolean) => void;
}>((set) => ({
	showHidden: false,
	setShowHidden: (show: boolean) => set({ showHidden: show }),
}));
