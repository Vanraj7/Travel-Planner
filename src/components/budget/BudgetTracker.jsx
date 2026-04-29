import { useTripStore } from '../../store/tripStore'
import { formatCurrency } from '../../utils/helpers'

export const BudgetTracker = ({ tripId }) => {
  const trip = useTripStore((s) => s.trips.find(t => t.id === tripId))
  const { updateBudget } = useTripStore()

  if (!trip) return null

  const percentage = trip.totalBudget > 0 ? (trip.expenses / trip.totalBudget) * 100 : 0
  const barColor = percentage > 90 ? 'bg-danger' : percentage > 60 ? 'bg-warning' : 'bg-success'

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
      <h3 className="text-lg font-bold text-gray-800">Budget Tracker</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm text-gray-600">Total Budget</label>
          <input
            type="number"
            value={trip.totalBudget}
            onChange={(e) => updateBudget(tripId, 'totalBudget', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-2xl font-mono focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-gray-600">Current Expenses</label>
          <input
            type="number"
            value={trip.expenses}
            onChange={(e) => updateBudget(tripId, 'expenses', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-2xl font-mono focus:ring-2 focus:ring-danger/50"
          />
        </div>
      </div>

      <div className="mt-2">
        <div className="flex justify-between text-sm mb-1">
          <span>Remaining</span>
          <span className={percentage > 100 ? 'text-danger font-semibold' : 'text-success font-semibold'}>
            {formatCurrency(Math.max(0, trip.totalBudget - trip.expenses))}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div className={`${barColor} h-3 rounded-full transition-all duration-500`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
        </div>
        <p className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}% spent</p>
      </div>
    </div>
  )
}