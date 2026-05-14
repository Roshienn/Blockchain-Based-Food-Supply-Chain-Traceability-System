import React from 'react'
import { useApp } from '../hooks/appContext'

const statusColors = {
  'Produced': 'bg-emerald-900 text-emerald-200',
  'In Transport': 'bg-orange-900 text-orange-200',
  'At Retailer': 'bg-cyan-900 text-cyan-200',
  'Verified': 'bg-indigo-900 text-indigo-200'
}

export default function ItemList() {
  const { items, selectedItemId, setSelectedItemId } = useApp()

  const safeItems = Array.isArray(items) ? items : []

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      <h2 className="text-lg font-medium mb-4">Food Items ({safeItems.length})</h2>
      
      {safeItems.length === 0 ? (
        <div className="text-sm text-slate-400 p-4 bg-slate-700 rounded">
          No food items yet. Create one using the Producer role.
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {safeItems.map(item => (
            <button
              key={item.id}
              onClick={() => setSelectedItemId(item.id)}
              className={`w-full p-3 rounded-lg text-left transition-all ${
                selectedItemId === item.id
                  ? 'bg-indigo-600 shadow-lg'
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="font-medium">#{item.id}</div>
                  <div className="text-sm text-slate-300 mt-1">{item.name}</div>
                  <div className="text-xs text-slate-400 mt-1">Origin: {item.origin}</div>
                </div>
                <div className={`text-xs px-2 py-1 rounded ${statusColors[item.status] || 'bg-slate-600'}`}>
                  {item.status}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
