import { useState } from 'react'
import { useTripStore } from '../../store/tripStore'
import { Button } from '../common/Button'
import { Input } from '../common/Input'

export const PackingList = ({ tripId }) => {
  const trip = useTripStore((s) => s.trips.find(t => t.id === tripId))
  const { addPackingItem, togglePackingItem, removePackingItem } = useTripStore()
  const [newItem, setNewItem] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    if (!newItem.trim()) return
    addPackingItem(tripId, newItem.trim())
    setNewItem('')
  }

  if (!trip) return null

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <Input label="Item" placeholder="e.g., Passport, Chargers" value={newItem} onChange={e => setNewItem(e.target.value)} className="flex-1" />
        <Button type="submit" variant="primary" className="self-end">Add</Button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {trip.packingList.map(item => (
          <div key={item.id} className={`flex items-center gap-2 p-3 rounded-lg border ${item.packed ? 'bg-gray-100' : 'bg-white'} transition`}>
            <input type="checkbox" checked={item.packed} onChange={() => togglePackingItem(tripId, item.id)} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
            <span className={`flex-1 ${item.packed ? 'line-through text-gray-500' : 'text-gray-700'}`}>{item.text}</span>
            <button onClick={() => removePackingItem(tripId, item.id)} className="text-gray-400 hover:text-danger">×</button>
          </div>
        ))}
      </div>
      {trip.packingList.length === 0 && <p className="text-center text-gray-400">Nothing packed yet.</p>}
    </div>
  )
}