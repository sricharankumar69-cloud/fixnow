import { create } from 'zustand';

interface BookingFormState {
  currentStep: number;
  categoryId: string | null;
  serviceId: string | null;
  issueDescription: string;
  images: File[];
  addressId: string | null;
  useCurrentLocation: boolean;
  preferredDate: string | null;
  preferredTimeSlot: string | null;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setCategory: (id: string) => void;
  setService: (id: string) => void;
  setIssueDescription: (desc: string) => void;
  setImages: (images: File[]) => void;
  setAddress: (id: string) => void;
  setUseCurrentLocation: (use: boolean) => void;
  setPreferredDate: (date: string) => void;
  setPreferredTimeSlot: (slot: string) => void;
  reset: () => void;
}

const initialState = {
  currentStep: 0,
  categoryId: null,
  serviceId: null,
  issueDescription: '',
  images: [] as File[],
  addressId: null,
  useCurrentLocation: false,
  preferredDate: null,
  preferredTimeSlot: null,
};

export const useBookingStore = create<BookingFormState>((set) => ({
  ...initialState,
  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 6) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 0) })),
  setCategory: (id) => set({ categoryId: id, serviceId: null }),
  setService: (id) => set({ serviceId: id }),
  setIssueDescription: (desc) => set({ issueDescription: desc }),
  setImages: (images) => set({ images }),
  setAddress: (id) => set({ addressId: id, useCurrentLocation: false }),
  setUseCurrentLocation: (use) => set({ useCurrentLocation: use, addressId: null }),
  setPreferredDate: (date) => set({ preferredDate: date }),
  setPreferredTimeSlot: (slot) => set({ preferredTimeSlot: slot }),
  reset: () => set(initialState),
}));
