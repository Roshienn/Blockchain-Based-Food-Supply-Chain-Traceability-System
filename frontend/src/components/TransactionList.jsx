import React, { useEffect, useState } from 'react'
import { toEtherscanTx } from '../utils/txHelpers'

const actionColors = {
  addFood: 'border-l-emerald-500 bg-emerald-950/20',
  shipFood: 'border-l-orange-500 bg-orange-950/20',
  receiveFood: 'border-l-cyan-500 bg-cyan-950/20',
  verifyFood: 'border-l-indigo-500 bg-indigo-950/20'
}

const actionLabels = {
  addFood: '🌱 Added',
  shipFood: '🚚 Shipped',
  receiveFood: '📦 Received',
  verifyFood: '✓ Verified'
}

export default function TransactionList() {
  const [txs, setTxs] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('txHistory') || '[]')
      return Array.isArray(raw) ? raw : []
    } catch (e) {
      return []
    }
  })
  const [pending, setPending] = useState([])

  useEffect(() => {
    function onConfirmed(e) {
      const detail = e && e.detail ? e.detail : {}
      const action = detail.action || 'Unknown'
      const id = detail.id ?? null
      const receipt = detail.receipt || {}
      const txHash = receipt.transactionHash || null

      const confirmedEntry = {
        action,
        id,
        transactionHash: txHash,
        blockNumber: receipt.blockNumber || null,
        gasUsed: receipt.gasUsed || null,
        timestamp: receipt.timestamp || null,
        pending: false
      }

      setTxs(prev => {
        const prior = Array.isArray(prev) ? prev : []
        let found = false
        const replaced = prior.map(item => {
          if (item.transactionHash && txHash && item.transactionHash === txHash) {
            found = true
            return confirmedEntry
          }
          return item
        })

        const next = found ? replaced : [confirmedEntry, ...prior]
        try {
          localStorage.setItem('txHistory', JSON.stringify(next))
        } catch (e) {}
        return next
      })

      setPending(prev =>
        Array.isArray(prev) ? prev.filter(p => !(p.txHash && txHash && p.txHash === txHash)) : []
      )
    }

    function onPending(e) {
      const detail = e && e.detail ? e.detail : {}
      const action = detail.action || 'Unknown'
      const id = detail.id ?? null
      const txHash = detail.txHash || null
      if (!txHash) return
      const entry = { action, id, txHash, createdAt: Date.now() }
      setPending(prev => {
        const prior = Array.isArray(prev) ? prev : []
        if (prior.some(p => p.txHash === txHash)) return prior
        return [entry, ...prior]
      })
    }

    window.addEventListener('tx:confirmed', onConfirmed)
    window.addEventListener('tx:pending', onPending)
    return () => {
      window.removeEventListener('tx:confirmed', onConfirmed)
      window.removeEventListener('tx:pending', onPending)
    }
  }, [])

  const safeTxs = Array.isArray(txs) ? txs : []
  const safePending = Array.isArray(pending) ? pending : []

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {safePending.length > 0 && (
        <div>
          <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Pending</div>
          {safePending.map((p, idx) => (
            <div key={`p-${idx}`} className="p-4 bg-slate-700 rounded border-l-4 border-amber-500 mb-2">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="font-medium text-slate-100">
                    {actionLabels[p.action] || p.action} {p.id ? `#${p.id}` : ''}
                  </div>
                  <div className="text-xs text-amber-400 mt-1">Status: Pending</div>
                </div>
                <div className="text-xs text-right">
                  {p.txHash && (
                    <a
                      href={toEtherscanTx(p.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline block"
                    >
                      {p.txHash.slice(0, 10)}...
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {safeTxs.length === 0 && safePending.length === 0 && (
        <div className="text-sm text-slate-400 p-4 bg-slate-700 rounded">
          No transactions yet. Perform actions to see them appear here.
        </div>
      )}

      {safeTxs.map((tx, idx) => (
        <div key={`tx-${idx}`} className={`p-4 rounded border-l-4 ${actionColors[tx.action] || 'border-l-slate-500'}`}>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="font-medium text-slate-100">
                {actionLabels[tx.action] || tx.action} {tx.id ? `#${tx.id}` : ''}
              </div>
              <div className="text-xs text-slate-400 mt-2 space-y-1">
                <div>
                  <span className="text-slate-500">Block:</span> {tx.blockNumber || '—'}
                </div>
                {tx.gasUsed && (
                  <div>
                    <span className="text-slate-500">Gas:</span> {tx.gasUsed}
                  </div>
                )}
                {tx.timestamp && (
                  <div>
                    <span className="text-slate-500">Time:</span> {new Date(tx.timestamp * 1000).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
            <div className="text-xs text-right">
              {tx.transactionHash ? (
                <a
                  href={toEtherscanTx(tx.transactionHash)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline block break-all text-right"
                >
                  {tx.transactionHash.slice(0, 10)}...
                </a>
              ) : (
                <span className="text-slate-500">—</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
