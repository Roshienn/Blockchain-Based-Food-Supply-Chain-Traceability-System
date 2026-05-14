import React from 'react'
import { useApp } from '../hooks/appContext'
import { toEtherscanTx } from '../utils/txHelpers'

const statusIndicators = {
  'Produced': { icon: '🌱', color: 'text-emerald-400' },
  'In Transit': { icon: '🚚', color: 'text-orange-400' },
  'Received': { icon: '📦', color: 'text-cyan-400' },
  'Verified': { icon: '✓', color: 'text-indigo-400' }
}

export default function ItemDetails() {
  const { selectedItemId, getSelectedItem, itemDetails } = useApp()

  const item = getSelectedItem()

  if (!item && !selectedItemId) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
        <h2 className="text-lg font-medium mb-4">Item Details</h2>
        <div className="text-sm text-slate-400 p-4 bg-slate-700 rounded">
          Select a food item from the list to view details.
        </div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
        <h2 className="text-lg font-medium mb-4">Item Details</h2>
        <div className="text-sm text-slate-400 p-4 bg-slate-700 rounded">
          Item not found.
        </div>
      </div>
    )
  }

  const indicator = statusIndicators[item.status] || { icon: '?', color: 'text-slate-400' }

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      <h2 className="text-lg font-medium mb-4">Item Details</h2>
      
      <div className="space-y-4">
        {/* Header with Status */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">#{item.id}</div>
            <div className="text-sm text-slate-400">Food ID</div>
          </div>
          <div className={`text-4xl ${indicator.color}`}>{indicator.icon}</div>
        </div>

        {/* Basic Info */}
        <div className="bg-slate-700 rounded-lg p-4 space-y-3">
          <div>
            <div className="text-xs text-slate-400">Name</div>
            <div className="font-medium text-slate-100">{item.name}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Origin</div>
            <div className="font-medium text-slate-100">{item.origin}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Current Status</div>
            <div className="font-medium text-emerald-400">{item.status}</div>
          </div>
        </div>

        {/* Blockchain Info */}
        <div className="border-t border-slate-700 pt-4">
          <div className="text-sm font-medium mb-3 text-slate-300">Blockchain Info</div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-start">
              <span className="text-slate-400">Block Number:</span>
              <span className="font-mono text-slate-200">{item.blockNumber || '—'}</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-slate-400">Transaction:</span>
              {item.txHash ? (
                <a
                  href={toEtherscanTx(item.txHash)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-indigo-400 hover:text-indigo-300 underline text-right break-all"
                >
                  {item.txHash.slice(0, 12)}...
                </a>
              ) : (
                <span className="text-slate-500">—</span>
              )}
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Created:</span>
              <span className="text-xs text-slate-400">
                {item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Verification Data */}
        {itemDetails && (
          <div className="border-t border-slate-700 pt-4">
            <div className="text-sm font-medium mb-3 text-slate-300">Verified Data</div>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-slate-400">Name</span>
                <div className="font-mono text-slate-200">{itemDetails.name || item.name}</div>
              </div>
              <div>
                <span className="text-slate-400">Status</span>
                <div className="font-mono text-slate-200">{itemDetails.status || item.status}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
