import React, { useEffect, useState } from 'react'
import { toEtherscanTx } from '../utils/txHelpers'

export default function BlockchainActivity(){
  const [blocks, setBlocks] = useState([])
  const [pending, setPending] = useState([])

  useEffect(()=>{
    function onConfirmed(e){
      const detail = e && e.detail ? e.detail : {}
      const receipt = detail.receipt || {}
      const action = detail.action || 'Unknown'
      const id = detail.id ?? null

      setBlocks(prev => {
        const prior = Array.isArray(prev) ? prev : []
        const last = prior[0]
        const txEntry = { action, id, txHash: receipt.transactionHash || null }

        if (last && last.blockNumber === receipt.blockNumber) {
          const lastTxs = Array.isArray(last.txs) ? last.txs : []
          const updatedLast = { ...last, txs: [txEntry, ...lastTxs] }
          const updated = [updatedLast, ...prior.slice(1)]
          return updated
        }

        // new block (prepend)
        const newBlock = {
          blockNumber: receipt.blockNumber || null,
          timestamp: receipt.timestamp || null,
          txs: [txEntry]
        }
        return [newBlock, ...prior].slice(0,8)
      })
    }
    function onPending(e){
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
    return ()=> {
      window.removeEventListener('tx:confirmed', onConfirmed)
      window.removeEventListener('tx:pending', onPending)
    }
  }, [])

  const safeBlocks = Array.isArray(blocks) ? blocks : []
  const safePending = Array.isArray(pending) ? pending : []

  return (
    <div className="space-y-3 max-h-80 overflow-y-auto">
      {safePending.length > 0 && (
        <div className="mb-2">
          <div className="text-xs text-slate-400">Pending</div>
          {safePending.map((p, idx) => (
            <div key={`pending-${idx}`} className="flex justify-between items-center text-sm bg-slate-800 p-2 rounded mb-2">
              <div>{p.action} {p.id ? `#${p.id}` : ''}</div>
              <div className="text-xs text-slate-400">{p.txHash ? p.txHash.slice(0,8) + '...' : '—'}</div>
            </div>
          ))}
        </div>
      )}

      {safeBlocks.length===0 && safePending.length===0 && <div className="text-sm text-slate-400">No blocks yet. Perform actions to see blocks appear.</div>}
      {safeBlocks.map((b, i)=> (
        <div key={i} className="p-3 bg-slate-700 rounded card">
          <div className="flex justify-between items-center">
            <div className="font-medium">Block #{b.blockNumber ?? '—'}</div>
            <div className="text-xs text-slate-400">{b.timestamp ? new Date(b.timestamp*1000).toLocaleTimeString() : '—'}</div>
          </div>
          <div className="mt-2 space-y-1">
            {(Array.isArray(b.txs) ? b.txs : []).map((t, j)=> (
              <div key={j} className="flex justify-between items-center text-sm bg-slate-800 p-2 rounded">
                <div>{t.action} {t.id ? `#${t.id}` : ''}</div>
                {t.txHash ? (
                  <a className="text-xs text-indigo-300 underline" href={toEtherscanTx(t.txHash)} target="_blank" rel="noreferrer">{t.txHash.slice(0,8)}...</a>
                ) : (
                  <div className="text-xs text-slate-500">Transaction unavailable</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
