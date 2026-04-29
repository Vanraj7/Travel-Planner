import { useState } from 'react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { useTripStore } from '../../store/tripStore'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Modal } from '../common/Modal'

const categoryColors = {
  sightseeing: 'bg-blue-100 text-blue-800',
  food: 'bg-orange-100 text-orange-800',
  adventure: 'bg-red-100 text-red-800',
  culture: 'bg-purple-100 text-purple-800',
  nature: 'bg-green-100 text-green-800',
  shopping: 'bg-pink-100 text-pink-800',
}

const SortableDayCard = ({ item, onRemove, onEdit }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id })
  const style = {
    transform: `translateY(${transform?.y}px)`,
    transition,
  }

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners} 
      className="bg-white p-5 rounded-xl border-2 border-gray-100 hover:border-blue-300 cursor-move transition-all hover:shadow-md group"
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🕐</span>
            <span className="font-semibold text-gray-900">{item.time}</span>
            {item.duration && (
              <span className="text-sm text-gray-500">({item.duration})</span>
            )}
            {item.category && (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[item.category] || 'bg-gray-100'}`}>
                {item.category}
              </span>
            )}
          </div>
          <h4 className="font-bold text-gray-800 text-lg mb-1">{item.title}</h4>
          <p className="text-gray-600 text-sm mb-2">{item.description}</p>
          {item.estimatedCost && (
            <p className="text-sm font-semibold text-green-600">💰 ${item.estimatedCost}</p>
          )}
          <p className="text-xs text-primary mt-2">📅 {item.date}</p>
        </div>
        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition">
          <button onClick={() => onEdit(item)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
            ✏️
          </button>
          <button onClick={() => onRemove(item.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}

export const ItineraryList = ({ tripId }) => {
  const trip = useTripStore((s) => s.trips.find(t => t.id === tripId))
  const { addItineraryItem, reorderItinerary, removeItineraryItem, updateTrip } = useTripStore()
  const [form, setForm] = useState({ title: '', description: '', date: '', time: '', duration: '', estimatedCost: '', category: 'sightseeing' })
  const [editingItem, setEditingItem] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleAdd = (e) => {
    e.preventDefault()
    if (!form.title || !form.date) return
    addItineraryItem(tripId, form)
    setForm({ title: '', description: '', date: '', time: '', duration: '', estimatedCost: '', category: 'sightseeing' })
  }

  const handleDragEnd = ({ active, over }) => {
    if (active.id !== over?.id) {
      const oldIdx = trip.itinerary.findIndex(i => i.id === active.id)
      const newIdx = trip.itinerary.findIndex(i => i.id === over.id)
      reorderItinerary(tripId, arrayMove(trip.itinerary, oldIdx, newIdx))
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setIsEditModalOpen(true)
  }

  const handleSaveEdit = () => {
    if (!editingItem) return
    const updated = trip.itinerary.map(item => 
      item.id === editingItem.id ? editingItem : item
    )
    updateTrip(tripId, { itinerary: updated })
    setIsEditModalOpen(false)
    setEditingItem(null)
  }

  if (!trip) return <div className="text-gray-500">Select a trip to view itinerary.</div>

  return (
    <div className="space-y-6">
      {/* AI Suggestions Banner */}
      {trip.topAttractions && trip.topAttractions.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5">
          <h3 className="font-bold text-blue-900 mb-2">🌟 Top Attractions in {trip.location || trip.name}</h3>
          <div className="flex flex-wrap gap-2">
            {trip.topAttractions.map((attraction, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-white rounded-lg text-blue-800 text-sm font-medium shadow-sm">
                {attraction}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Add Activity Form */}
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl shadow-sm border-2 border-gray-100 space-y-4">
        <h3 className="font-bold text-gray-800 text-lg">➕ Add Custom Activity</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="Title" placeholder="e.g., Beach Visit" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
          <Input type="date" label="Date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
          <Input type="time" label="Time" value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
          <Input label="Duration" placeholder="e.g., 2-3 hours" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} />
          <Input type="number" label="Est. Cost ($)" placeholder="50" value={form.estimatedCost} onChange={e => setForm({...form, estimatedCost: e.target.value})} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Category</label>
            <select 
              value={form.category} 
              onChange={e => setForm({...form, category: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="sightseeing">Sightseeing</option>
              <option value="food">Food</option>
              <option value="adventure">Adventure</option>
              <option value="culture">Culture</option>
              <option value="nature">Nature</option>
              <option value="shopping">Shopping</option>
            </select>
          </div>
        </div>
        <Input label="Description (Optional)" placeholder="Details..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
        <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600">Add Activity</Button>
      </form>

      {/* Itinerary List */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={trip.itinerary.map(i => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {trip.itinerary.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                <div className="text-4xl mb-2">📝</div>
                <p className="text-gray-500">No activities yet. Add your first one above!</p>
              </div>
            )}
            {trip.itinerary.map(item => (
              <SortableDayCard 
                key={item.id} 
                item={item} 
                onRemove={(id) => removeItineraryItem(tripId, id)} 
                onEdit={handleEdit}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Activity">
        {editingItem && (
          <div className="space-y-3">
            <Input label="Title" value={editingItem.title} onChange={e => setEditingItem({...editingItem, title: e.target.value})} />
            <Input label="Description" value={editingItem.description} onChange={e => setEditingItem({...editingItem, description: e.target.value})} />
            <Input type="time" label="Time" value={editingItem.time || ''} onChange={e => setEditingItem({...editingItem, time: e.target.value})} />
            <Input label="Duration" value={editingItem.duration || ''} onChange={e => setEditingItem({...editingItem, duration: e.target.value})} />
            <Input type="number" label="Estimated Cost" value={editingItem.estimatedCost || ''} onChange={e => setEditingItem({...editingItem, estimatedCost: e.target.value})} />
            <Button onClick={handleSaveEdit} className="w-full">Save Changes</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}