import React, { useState } from 'react'
import { useWallet } from '../hooks/walletContext.jsx'
import { useContract } from '../hooks/useContract'
import { useApp, ROLES } from '../hooks/appContext'
import { getErrorMessage, getStatusFromAction } from '../utils/txHelpers'

export default function FoodActions() {
  const { address } = useWallet()
  const { shipFood, receiveFood, verifyFood, isSepolia, contractAddress, getAllItems } = useContract()
  const { selectedRole, canPerformAction, items, setSelectedItemId, syncItemsFromBlockchain, updateItemStatus } = useApp()

  const [selectedForAction, setSelectedForAction] = useState(null)
  const [selectedForVerify, setSelectedForVerify] = useState(null)
  const [verifyRes, setVerifyRes] = useState(null)
  const [status, setStatus] = useState(null)
  const [loadingAction, setLoadingAction] = useState(null)

  async function callAction(fn, id, action) {
    setStatus(null)

    if (!address) {
      return setStatus({ type: 'error', message: 'Please connect wallet' })
    }
    if (!isSepolia) {
      return setStatus({ type: 'error', message: 'Switch to Sepolia network' })
    }
    if (!id) {
      return setStatus({ type: 'error', message: 'Please select a food item' })
    }

    // Check user's selected role for UI
    if (!canPerformAction(action)) {
      const roleMap = {
        shipFood: 'Transporter',
        receiveFood: 'Retailer'
      }
      return setStatus({
        type: 'error',
        message: `Only ${roleMap[action]}s can perform this action. Selected role: ${selectedRole}`
      })
    }

    setLoadingAction(action)
    try {
      setStatus({ type: 'pending', message: `${action === 'shipFood' ? 'Shipping' : 'Receiving'} food #${id}...` })
      const res = await fn(id)

      // Update local item status with transaction details
      const newStatus = action === 'shipFood' ? 'In Transport' : 'At Retailer'
      updateItemStatus(id, newStatus, res.receipt.blockNumber, res.receipt.transactionHash, action)

      // Auto-refresh: fetch all items from blockchain
      try {
        const allItems = await getAllItems()
        if (allItems && allItems.length > 0) {
          syncItemsFromBlockchain(allItems)
        }
        setStatus({
          type: 'success',
          message: `Food #${id} ${action === 'shipFood' ? 'shipped' : 'received'} successfully in block ${res.receipt.blockNumber}`
        })
      } catch (e) {
        setStatus({
          type: 'success',
          message: `Food #${id} ${action === 'shipFood' ? 'shipped' : 'received'} successfully in block ${res.receipt.blockNumber}`
        })
      }

      // Set the item as selected
      setSelectedItemId(id)

      // Clear selection
      if (action === 'shipFood') setSelectedForAction(null)
      else if (action === 'receiveFood') setSelectedForAction(null)
    } catch (err) {
      const errorMsg = getErrorMessage(err)
      setStatus({ type: 'error', message: errorMsg })
    } finally {
      setLoadingAction(null)
    }
  }

  async function handleVerify(selectedId) {
    setStatus(null)

    if (!selectedId) {
      return setStatus({ type: 'error', message: 'Please select a food item' })
    }

    setLoadingAction('verifyFood')
    try {
      setStatus({ type: 'pending', message: `Verifying food #${selectedId}...` })
      const res = await verifyFood(selectedId)
      setVerifyRes(res)
      setStatus({
        type: 'success',
        message: `Food #${selectedId} verified successfully`
      })
      setSelectedItemId(selectedId)
    } catch (err) {
      const errorMsg = getErrorMessage(err)
      setStatus({ type: 'error', message: errorMsg })
    } finally {
      setLoadingAction(null)
    }
  }

  const disabled = !address || !isSepolia || !contractAddress || contractAddress.includes('REPLACE')

  const statusColor = status
    ? status.type === 'error'
      ? 'text-rose-400'
      : status.type === 'success'
      ? 'text-emerald-400'
      : 'text-amber-400'
    : 'text-slate-400'

  const safeItems = Array.isArray(items) ? items : []

  return (
    <div className="space-y-6">
      {/* Ship Food */}
      <div>
        <div className="mb-3">
          <label className="text-sm text-slate-300 font-medium">Ship Food</label>
          <p className="text-xs text-slate-500 mt-1">
            {canPerformAction('shipFood')
              ? `✓ Transporters only`
              : `✗ Only Transporters can ship (current: ${selectedRole})`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedForAction || ''}
            onChange={e => setSelectedForAction(e.target.value ? Number(e.target.value) : null)}
            disabled={disabled || loadingAction === 'shipFood'}
            className="flex-1 p-3 rounded bg-slate-700 text-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Select a food item...</option>
            {safeItems.map(item => (
              <option key={item.id} value={item.id}>
                #{item.id} - {item.name} ({item.status})
              </option>
            ))}
          </select>
          <button
            disabled={disabled || !canPerformAction('shipFood') || !selectedForAction || loadingAction === 'shipFood'}
            onClick={() => callAction(shipFood, selectedForAction, 'shipFood')}
            className={`px-4 py-3 rounded font-medium transition-all ${
              disabled || !canPerformAction('shipFood') || !selectedForAction || loadingAction === 'shipFood'
                ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                : 'bg-orange-600 hover:bg-orange-700 text-white'
            }`}
          >
            {loadingAction === 'shipFood' ? 'Shipping...' : 'Ship'}
          </button>
        </div>
      </div>

      {/* Receive Food */}
      <div>
        <div className="mb-3">
          <label className="text-sm text-slate-300 font-medium">Receive Food</label>
          <p className="text-xs text-slate-500 mt-1">
            {canPerformAction('receiveFood')
              ? `✓ Retailers only`
              : `✗ Only Retailers can receive (current: ${selectedRole})`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedForAction || ''}
            onChange={e => setSelectedForAction(e.target.value ? Number(e.target.value) : null)}
            disabled={disabled || loadingAction === 'receiveFood'}
            className="flex-1 p-3 rounded bg-slate-700 text-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="">Select a food item...</option>
            {safeItems.map(item => (
              <option key={item.id} value={item.id}>
                #{item.id} - {item.name} ({item.status})
              </option>
            ))}
          </select>
          <button
            disabled={disabled || !canPerformAction('receiveFood') || !selectedForAction || loadingAction === 'receiveFood'}
            onClick={() => callAction(receiveFood, selectedForAction, 'receiveFood')}
            className={`px-4 py-3 rounded font-medium transition-all ${
              disabled || !canPerformAction('receiveFood') || !selectedForAction || loadingAction === 'receiveFood'
                ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                : 'bg-cyan-600 hover:bg-cyan-700 text-white'
            }`}
          >
            {loadingAction === 'receiveFood' ? 'Receiving...' : 'Receive'}
          </button>
        </div>
      </div>

      {/* Verify Food */}
      <div>
        <div className="mb-3">
          <label className="text-sm text-slate-300 font-medium">Verify Food</label>
          <p className="text-xs text-slate-500 mt-1">✓ Available to all roles</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <select
              value={selectedForVerify || ''}
              onChange={e => setSelectedForVerify(e.target.value ? Number(e.target.value) : null)}
              disabled={disabled || loadingAction === 'verifyFood'}
              className="flex-1 p-3 rounded bg-slate-700 text-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select a food item...</option>
              {safeItems.map(item => (
                <option key={item.id} value={item.id}>
                  #{item.id} - {item.name} ({item.status})
                </option>
              ))}
            </select>
            <button
              disabled={disabled || !selectedForVerify || loadingAction === 'verifyFood'}
              onClick={() => handleVerify(selectedForVerify)}
              className={`px-4 py-3 rounded font-medium transition-all ${
                disabled || !selectedForVerify || loadingAction === 'verifyFood'
                  ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {loadingAction === 'verifyFood' ? 'Verifying...' : 'Verify'}
            </button>
          </div>

          {verifyRes && (
            <div className="p-4 bg-slate-700 rounded space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Name:</span>
                <span className="font-medium text-slate-100">{verifyRes[0]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Origin:</span>
                <span className="font-medium text-slate-100">{verifyRes[1]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="font-medium text-emerald-400">{verifyRes[2]}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {status && (
        <div className={`p-3 rounded text-sm ${statusColor}`}>
          {status.message}
        </div>
      )}

      {contractAddress && contractAddress.includes('REPLACE') && (
        <div className="p-3 bg-rose-900/30 rounded text-sm text-rose-300">
          Set CONTRACT_ADDRESS in src/utils/contract.js
        </div>
      )}
    </div>
  )
}

