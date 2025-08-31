import { create } from 'zustand';
import type { CustomerWithSubscriptionsDTO } from '@/bindings';

export const useStore = create<{
  showHidden: boolean;
  setShowHidden: (show: boolean) => void;
  currentCustomers: CustomerWithSubscriptionsDTO[];
  setCurrentCustomers: (customers: CustomerWithSubscriptionsDTO[]) => void;
}>((set) => ({
  showHidden: false,
  setShowHidden: (show: boolean) => set({ showHidden: show }),
  currentCustomers: [],
  setCurrentCustomers: (customers: CustomerWithSubscriptionsDTO[]) =>
    set({ currentCustomers: customers }),
}));
