import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import { useTripStore } from '../store/tripStore'
import { ItineraryList } from '../components/itinerary/ItineraryList'
import { PackingList } from '../components/packing/PackingList'
import { BudgetTracker } from '../components/budget/BudgetTracker'
import { MapView } from '../components/map/MapView'

export const TripDetails = () => {
  const { id } = useParams()
  const trip = useTripStore((s) => s.trips.find(t => t.id === id))
  const [activeTab, setActiveTab] = useState('itinerary')

  if (!trip) return <div className="text-center py-10 text-gray-500">Trip not found.</div>

  const tabs = [
    { id: 'itinerary', label: '📅 Itinerary' },
    { id: 'packing', label: '🎒 Packing List' },
    { id: 'budget', label: '💰 Budget' },
    { id: 'map', label: '🗺️ Map' },
  ]

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <Link to="/" className="text-primary hover:underline mb-4 inline-block">&larr; Back to Dashboard</Link>
      <div className="bg-gradient-to-r from-sky-50 to-indigo-50 p-6 rounded-2xl border mb-6">
        <h1 className="text-3xl font-bold text-gray-800">{trip.name}</h1>
        <p className="text-gray-600 mt-1">{trip.startDate} - {trip.endDate}</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b pb-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeTab === tab.id ? 'bg-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-gray-50 rounded-xl p-4 sm:p-6 border min-h-[400px]">
        {activeTab === 'itinerary' && <ItineraryList tripId={id} />}
        {activeTab === 'packing' && <PackingList tripId={id} />}
        {activeTab === 'budget' && <BudgetTracker tripId={id} />}
        {activeTab === 'map' && <MapView tripId={id} />}
      </div>
    </div>
  )
}