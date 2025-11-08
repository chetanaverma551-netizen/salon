import { create } from 'zustand';

const useDataStore = create((set) => ({
  salons: [],
  services: [],
  bookings: [],
  
  setSalons: (salons) => set({ salons }),
  setServices: (services) => set({ services }),
  setBookings: (bookings) => set({ bookings }),
  
  addSalon: (salon) => set((state) => ({ 
    salons: [...state.salons, salon] 
  })),
  
  updateSalon: (salonId, updates) => set((state) => ({
    salons: state.salons.map(s => s.id === salonId ? { ...s, ...updates } : s)
  })),
  
  addService: (service) => set((state) => ({ 
    services: [...state.services, service] 
  })),
  
  updateService: (serviceId, updates) => set((state) => ({
    services: state.services.map(s => s.id === serviceId ? { ...s, ...updates } : s)
  })),
  
  addBooking: (booking) => set((state) => ({ 
    bookings: [...state.bookings, booking] 
  })),
  
  updateBooking: (bookingId, updates) => set((state) => ({
    bookings: state.bookings.map(b => b.id === bookingId ? { ...b, ...updates } : b)
  })),
}));

export default useDataStore;
