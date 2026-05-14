import React from 'react'
import { useApp } from '../hooks/appContext'
import { toEtherscanTx } from '../utils/txHelpers'

const timelineStages = [
  { status: 'Produced', icon: '🌱', label: 'Produced', color: 'from-emerald-400' },
  { status: 'In Transport', icon: '🚚', label: 'In Transport', color: 'from-orange-400' },
  { status: 'At Retailer', icon: '📦', label: 'At Retailer', color: 'from-cyan-400' }
]

export default function Timeline() {
  const { getSelectedItem } = useApp()
  const item = getSelectedItem()

  if (!item) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
        <h2 className="text-lg font-medium mb-4">Timeline</h2>
        <div className="text-sm text-slate-400 p-4 bg-slate-700 rounded">
          Select a food item to view its timeline.
        </div>
      </div>
    )
  }

  // Find the current stage index
  const currentStageIndex = timelineStages.findIndex(s => s.status === item.status)
  const history = item.history || []

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      <h2 className="text-lg font-medium mb-6">Supply Chain Timeline (ID: #{item.id})</h2>

      <div className="space-y-6">
        {timelineStages.map((stage, index) => {
          const isCompleted = index <= currentStageIndex
          const isCurrent = index === currentStageIndex
          const historyEntry = history.find(h => h.status === stage.status)

          return (
            <div key={stage.status} className="relative">
              {/* Timeline Connector */}
              {index < timelineStages.length - 1 && (
                <div
                  className={`absolute left-4 top-12 w-1 h-8 ${
                    isCompleted ? 'bg-gradient-to-b ' + stage.color + ' to-slate-600' : 'bg-slate-600'
                  }`}
                />
              )}

              {/* Timeline Node */}
              <div className="flex items-start gap-4">
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold relative z-10 ${
                    isCompleted ? 'bg-gradient-to-br ' + stage.color + ' to-slate-600 text-white' : 'bg-slate-600 text-slate-400'
                  }`}
                >
                  {stage.icon}
                </div>

                {/* Stage Info */}
                <div className="flex-1 pt-1">
                  <div className="flex items-center gap-2">
                    <div className={`font-medium ${isCompleted ? 'text-slate-100' : 'text-slate-400'}`}>
                      {stage.label}
                    </div>
                    {isCurrent && (
                      <div className="px-2 py-0.5 bg-emerald-900 text-emerald-200 text-xs rounded-full">
                        Current
                      </div>
                    )}
                  </div>

                  {historyEntry ? (
                    <div className="mt-2 p-3 bg-slate-700 rounded space-y-1 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Block:</span>
                        <span className="font-mono text-slate-200">{historyEntry.blockNumber || '—'}</span>
                      </div>
                      {historyEntry.txHash && (
                        <div>
                          <a
                            href={toEtherscanTx(historyEntry.txHash)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-400 hover:text-indigo-300 underline text-xs"
                          >
                            View Transaction →
                          </a>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-xs text-slate-400">
                        <span>Timestamp:</span>
                        <span>{new Date(historyEntry.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-sm text-slate-500 italic">Pending...</div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
