import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const generateId = () => Math.random().toString(36).substr(2, 9)

// Initial state for a new trip
const initialTrip = {
  id: '',
  name: 'New Trip',
  startDate: '',
  endDate: '',
  totalBudget: 0,
  expenses: 0,
  notes: '',
  itinerary: [],
  packingList: [],
}

export const useTripStore = create(
  persist(
    (set, get) => ({
      trips: [],
      currentTripId: null,

      // Actions
      addTrip: (data) =>
        set((state) => {
          const newTrip = { ...initialTrip, ...data, id: generateId() }
          return { trips: [...state.trips, newTrip], currentTripId: newTrip.id }
        }),

      updateTrip: (id, data) =>
        set((state) => ({
          trips: state.trips.map((trip) =>
            trip.id === id ? { ...trip, ...data } : trip
          ),
        })),

      deleteTrip: (id) =>
        set((state) => ({
          trips: state.trips.filter((trip) => trip.id !== id),
          currentTripId: state.currentTripId === id ? null : state.currentTripId,
        })),

      setCurrentTrip: (id) => set({ currentTripId: id }),

      // Itinerary
      addItineraryItem: (tripId, item) =>
        set((state) => {
          const trip = state.trips.find((t) => t.id === tripId)
          const updatedItem = { ...item, id: generateId() }
          return {
            trips: state.trips.map((t) =>
              t.id === tripId ? { ...t, itinerary: [...t.itinerary, updatedItem] } : t
            ),
          }
        }),

      reorderItinerary: (tripId, items) =>
        set((state) => ({
          trips: state.trips.map((t) => (t.id === tripId ? { ...t, itinerary: items } : t)),
        })),

      removeItineraryItem: (tripId, itemId) =>
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === tripId
              ? { ...t, itinerary: t.itinerary.filter((i) => i.id !== itemId) }
              : t
          ),
        })),

      // Packing
      addPackingItem: (tripId, text) =>
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === tripId
              ? { ...t, packingList: [...t.packingList, { id: generateId(), text, packed: false }] }
              : t
          ),
        })),

      togglePackingItem: (tripId, itemId) =>
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === tripId
              ? {
                  ...t,
                  packingList: t.packingList.map((i) =>
                    i.id === itemId ? { ...i, packed: !i.packed } : i
                  ),
                }
              : t
          ),
        })),

      removePackingItem: (tripId, itemId) =>
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === tripId
              ? { ...t, packingList: t.packingList.filter((i) => i.id !== itemId) }
              : t
          ),
        })),

      // Budget
      updateBudget: (tripId, budgetType, amount) =>
        set((state) => {
          const trip = state.trips.find((t) => t.id === tripId)
          const val = Math.max(0, parseFloat(amount))
          if (isNaN(val)) return state

          return {
            trips: state.trips.map((t) =>
              t.id === tripId
                ? { ...t, [budgetType]: val }
                : t
            ),
          }
        }),
    }),
    {
      name: 'travel-planner-storage',
    }
  )
)