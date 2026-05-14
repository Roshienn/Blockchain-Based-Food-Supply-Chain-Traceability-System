import React from 'react'
import { useWallet } from '../hooks/walletContext.jsx'
import { shortHash } from '../utils/txHelpers'

export default function Wallet() {
  const { address, balance, network, connect } = useWallet()

  const isSepolia = network && network.name && network.name.toLowerCase().includes('sepolia')

  return (
    <div className="flex items-center space-x-4">
      {!address ? (
        <button onClick={connect} className="px-4 py-2 bg-indigo-600 rounded-md">Connect</button>
      ) : (
        <div className="flex items-center space-x-3">
          <div className="text-sm">
            <div className="text-xs text-slate-400">{isSepolia ? 'Sepolia' : network?.name || 'Unknown'}</div>
            <div className="font-mono">{shortHash(address)}</div>
            <div className="text-xs text-slate-400">{balance ? parseFloat(balance).toFixed(4) : '—'} ETH</div>
          </div>
        </div>
      )}
    </div>
  )
}
