import { create } from 'zustand';
import type { CustomerWithSubscriptions } from '@/queries/customers';

export const useStore = create<{
  showHidden: boolean;
  setShowHidden: (show: boolean) => void;
  currentCustomers: CustomerWithSubscriptions[];
  setCurrentCustomers: (customers: CustomerWithSubscriptions[]) => void;
}>((set) => ({
  showHidden: false,
  setShowHidden: (show: boolean) => set({ showHidden: show }),
  currentCustomers: [],
  setCurrentCustomers: (customers: CustomerWithSubscriptions[]) =>
    set({ currentCustomers: customers }),
}));
