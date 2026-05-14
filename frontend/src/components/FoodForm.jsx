import React, { useState } from 'react'
import { useWallet } from '../hooks/walletContext.jsx'
import { useContract } from '../hooks/useContract'
import { useApp, ROLES } from '../hooks/appContext'
import { getErrorMessage } from '../utils/txHelpers'

export default function FoodForm() {
  const { address } = useWallet()
  const { addFood, isSepolia, contractAddress, getItemCount, getAllItems } = useContract()
  const { selectedRole, canPerformAction, addItem, syncItemsFromBlockchain } = useApp()
  
  const [name, setName] = useState('')
  const [origin, setOrigin] = useState('')
  const [status, setStatus] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus(null)

    if (!address) {
      return setStatus({ type: 'error', message: 'Please connect your wallet' })
    }
    if (!isSepolia) {
      return setStatus({ type: 'error', message: 'Please switch to Sepolia network' })
    }
    if (!name.trim() || !origin.trim()) {
      return setStatus({ type: 'error', message: 'Please fill in all fields' })
    }

    // Role-based access control - UI only
    if (!canPerformAction('addFood')) {
      return setStatus({
        type: 'error',
        message: `Only Producers can add food. Current role: ${selectedRole}`
      })
    }

    setIsLoading(true)
    try {
      setStatus({ type: 'pending', message: 'Creating food item...' })
      
      // Get itemCount BEFORE transaction
      const countBefore = await getItemCount()
      
      // Call addFood on blockchain
      const res = await addFood(name, origin)
      
      // The new item ID is countBefore + 1 (contract auto-increments)
      const contractId = countBefore + 1
      
      // Add item to app context
      addItem(
        contractId,
        name,
        origin,
        res.receipt.blockNumber,
        res.receipt.transactionHash,
        'Produced'
      )

      // Refresh all items from blockchain
      try {
        const allItems = await getAllItems()
        if (allItems && allItems.length > 0) {
          syncItemsFromBlockchain(allItems)
        }
        setStatus({
          type: 'success',
          message: `Food #${contractId} added successfully in block ${res.receipt.blockNumber}`
        })
      } catch (e) {
        setStatus({
          type: 'success',
          message: `Food #${contractId} added successfully in block ${res.receipt.blockNumber}`
        })
      }

      setName('')
      setOrigin('')
    } catch (err) {
      const errorMsg = getErrorMessage(err)
      setStatus({ type: 'error', message: errorMsg })
    } finally {
      setIsLoading(false)
    }
  }

  const disabled =
    !address ||
    !isSepolia ||
    !contractAddress ||
    contractAddress.includes('REPLACE') ||
    !canPerformAction('addFood') ||
    isLoading

  const statusColor = status
    ? status.type === 'error'
      ? 'text-rose-400'
      : status.type === 'success'
      ? 'text-emerald-400'
      : 'text-amber-400'
    : 'text-slate-400'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm text-slate-300 font-medium">Food Name</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g., Organic Apples"
          className="w-full mt-1 p-3 rounded bg-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="text-sm text-slate-300 font-medium">Origin</label>
        <input
          type="text"
          value={origin}
          onChange={e => setOrigin(e.target.value)}
          placeholder="e.g., California, USA"
          className="w-full mt-1 p-3 rounded bg-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          disabled={isLoading}
        />
      </div>

      <div className="flex items-center space-x-3 pt-2">
        <button
          type="submit"
          disabled={disabled}
          className={`px-6 py-2 rounded font-medium transition-all ${
            disabled
              ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {isLoading ? 'Adding...' : 'Add Food'}
        </button>
        {status && <div className={`text-sm ${statusColor}`}>{status.message}</div>}
      </div>

      {!canPerformAction('addFood') && (
        <div className="p-3 bg-rose-900/30 rounded text-sm text-rose-300 border border-rose-700">
          ⚠️ Only Producers can add food. Current role: {selectedRole}
        </div>
      )}

      {contractAddress && contractAddress.includes('REPLACE') && (
        <div className="p-3 bg-rose-900/30 rounded text-sm text-rose-300">
          Set CONTRACT_ADDRESS in src/utils/contract.js
        </div>
      )}
    </form>
  )
}

