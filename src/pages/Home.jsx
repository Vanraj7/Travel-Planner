import { Link } from 'react-router-dom'
import { useTripStore } from '../store/tripStore'
import { useModal } from '../hooks/useModal'
import { Modal } from '../components/common/Modal'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import { useState } from 'react'
import { generateItinerary } from '../services/aiService'

export const Home = () => {
  const { trips, addTrip, deleteTrip } = useTripStore()
  const { isOpen, open, close } = useModal()
  const [loading, setLoading] = useState(false)
  const [newTrip, setNewTrip] = useState({
    name: '',
    location: '',
    startDate: '',
    endDate: '',
    interests: []
  })
  const [interestOptions] = useState([
    'Sightseeing', 'Food', 'Adventure', 'Culture', 'Nature', 'Shopping', 'Nightlife'
  ])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const days = Math.ceil((new Date(newTrip.endDate) - new Date(newTrip.startDate)) / (1000 * 60 * 60 * 24)) + 1
      
      // Generate AI itinerary
      const itineraryData = await generateItinerary(
        newTrip.location || newTrip.name,
        Math.min(days, 7), // Max 7 days for free tier
        newTrip.startDate,
        newTrip.interests
      )

      // Convert AI itinerary to app format
      const itineraryItems = itineraryData.days.flatMap(day =>
        day.activities.map(act => ({
          title: act.title,
          description: act.description,
          date: new Date(newTrip.startDate).toISOString().split('T')[0],
          time: act.time,
          duration: act.duration,
          estimatedCost: act.estimatedCost,
          category: act.category
        }))
      )

      addTrip({
        ...newTrip,
        totalBudget: itineraryData.totalEstimatedBudget,
        itinerary: itineraryItems,
        notes: itineraryData.tips?.join('\n') || '',
        topAttractions: itineraryData.topAttractions || []
      })
      
      close()
      setNewTrip({ name: '', location: '', startDate: '', endDate: '', interests: [] })
    } catch (error) {
      alert('Error generating itinerary. Please try again.')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const toggleInterest = (interest) => {
    setNewTrip(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-6 sm:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              🌍 My Trips
            </h1>
            <p className="text-gray-600 mt-1">Plan your adventures with AI assistance</p>
          </div>
          <Button onClick={open} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30">
            + New Trip
          </Button>
        </div>

        {/* Stats */}
        {trips.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-blue-600">{trips.length}</div>
              <div className="text-gray-600 text-sm">Total Trips</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-indigo-600">
                {trips.reduce((acc, trip) => acc + (trip.itinerary?.length || 0), 0)}
              </div>
              <div className="text-gray-600 text-sm">Planned Activities</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="text-3xl font-bold text-purple-600">
                ${trips.reduce((acc, trip) => acc + (trip.totalBudget || 0), 0)}
              </div>
              <div className="text-gray-600 text-sm">Total Budget</div>
            </div>
          </div>
        )}

        {/* Trips Grid */}
        {trips.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <div className="text-6xl mb-4">️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No trips planned yet</h3>
            <p className="text-gray-500 mb-6">Let AI help you plan your perfect getaway!</p>
            <Button onClick={open} variant="primary">Create Your First Trip</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip, idx) => (
              <Link 
                to={`/trip/${trip.id}`} 
                key={trip.id} 
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden hover:-translate-y-1"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="h-32 bg-gradient-to-br from-blue-400 to-indigo-500 relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/10 group-hover:bg-white/20 transition" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <h2 className="text-2xl font-bold">{trip.name}</h2>
                    {trip.location && (
                      <p className="text-white/90 text-sm">📍 {trip.location}</p>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center text-gray-600 text-sm mb-3">
                    <span>📅 {trip.startDate}</span>
                    <span className="mx-2">→</span>
                    <span>{trip.endDate}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {trip.itinerary?.length || 0} activities
                    </span>
                    <span className="text-blue-600 font-semibold">
                      ${trip.totalBudget || 0}
                    </span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-400 group-hover:text-blue-600 transition">
                      Click to view details →
                    </p>
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteTrip(trip.id) }} 
                  className="absolute top-4 right-4 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-white transition shadow-lg opacity-0 group-hover:opacity-100"
                >
                  ×
                </button>
              </Link>
            ))}
          </div>
        )}

        {/* Create Trip Modal */}
        <Modal isOpen={isOpen} onClose={close} title="✨ Create New Trip">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="Trip Name" 
              placeholder="e.g., Summer Vacation" 
              value={newTrip.name} 
              onChange={e => setNewTrip({...newTrip, name: e.target.value})} 
              required 
            />
            <Input 
              label="Location" 
              placeholder="e.g., Goa, Paris, Tokyo" 
              value={newTrip.location} 
              onChange={e => setNewTrip({...newTrip, location: e.target.value})} 
              required 
            />
            <div className="grid grid-cols-2 gap-3">
              <Input 
                type="date" 
                label="Start Date" 
                value={newTrip.startDate} 
                onChange={e => setNewTrip({...newTrip, startDate: e.target.value})} 
                required 
              />
              <Input 
                type="date" 
                label="End Date" 
                value={newTrip.endDate} 
                onChange={e => setNewTrip({...newTrip, endDate: e.target.value})} 
                required 
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Interests (Select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {interestOptions.map(interest => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                      newTrip.interests.includes(interest)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
              🤖 AI will automatically generate a personalized itinerary based on your preferences!
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              disabled={loading}
            >
              {loading ? '🤖 Generating Itinerary...' : 'Create Trip'}
            </Button>
          </form>
        </Modal>
      </div>
    </div>
  )
}