import { create } from 'zustand';

export const useStore = create<{
  showHidden: boolean;
  setShowHidden: (show: boolean) => void;
  currentCustomerIds: number[];
  setCurrentCustomerIds: (ids: number[]) => void;
}>((set) => ({
  showHidden: false,
  setShowHidden: (show: boolean) => set({ showHidden: show }),
  currentCustomerIds: [],
  setCurrentCustomerIds: (ids: number[]) =>
    set((state) =>
      ids.join() === state.currentCustomerIds.join()
        ? state
        : { currentCustomerIds: ids },
    ),
}));
