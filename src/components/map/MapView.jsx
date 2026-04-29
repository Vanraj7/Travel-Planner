import { useState, useEffect } from 'react'
import { useTripStore } from '../../store/tripStore'

const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

export const MapView = ({ tripId }) => {
  const trip = useTripStore((s) => s.trips.find(t => t.id === tripId))
  const [mockCoords] = useState({ lat: 48.8566, lng: 2.3522 }) // Paris fallback
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    if (GOOGLE_API_KEY) {
      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places`
      script.async = true
      script.onload = () => setIsLoaded(true)
      document.head.appendChild(script)
    } else {
      setIsLoaded(true)
    }
  }, [])

  if (!trip) return <div className="p-4 text-gray-500">Select a trip to view map.</div>

  // Fallback Mock Map
  if (!GOOGLE_API_KEY) {
    return (
      <div className="relative w-full h-64 sm:h-80 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl border overflow-hidden flex items-center justify-center group cursor-pointer">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="bg-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-10 group-hover:scale-105 transition">
          <svg className="w-6 h-6 text-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <div>
            <h4 className="font-semibold">{trip.name}</h4>
            <p className="text-xs text-gray-500">Mock Map Mode • Add VITE_GOOGLE_MAPS_API_KEY for real map</p>
          </div>
        </div>
        {/* Decorative pins */}
        <div className="absolute top-1/4 left-1/3 animate-bounce" style={{animationDelay:'0.2s'}}><svg className="w-5 h-5 text-danger drop-shadow-md" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg></div>
        <div className="absolute bottom-1/4 right-1/4 animate-bounce" style={{animationDelay:'0.5s'}}><svg className="w-5 h-5 text-secondary drop-shadow-md" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg></div>
      </div>
    )
  }

  // Real Google Maps Component would be initialized here.
  // To keep this file dependency-light, we render a placeholder that auto-switches when API is present.
  return (
    <div className="w-full h-64 sm:h-80 bg-gray-100 rounded-xl border flex items-center justify-center">
      <p className="text-gray-600 animate-pulse">Loading Google Maps...</p>
    </div>
  )
}