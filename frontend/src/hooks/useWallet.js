import { useEffect, useState, useCallback } from 'react'
import { ethers } from 'ethers'

export function useWallet() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [address, setAddress] = useState(null)
  const [balance, setBalance] = useState(null)
  const [network, setNetwork] = useState(null)
  const [isConnected, setIsConnected] = useState(false)

  const connect = useCallback(async () => {
    try {
      if (!window.ethereum) throw new Error('MetaMask not installed')
      const p = new ethers.BrowserProvider(window.ethereum)
      await window.ethereum.request({ method: 'eth_requestAccounts' })
      const s = await p.getSigner()
      const addr = await s.getAddress()
      const bal = await p.getBalance(addr)
      const net = await p.getNetwork()
      setProvider(p)
      setSigner(s)
      setAddress(addr)
      setBalance(ethers.formatEther(bal))
      setNetwork(net)
      setIsConnected(true)
    } catch (err) {
      console.error('Failed to connect wallet:', err)
      setIsConnected(false)
    }
  }, [])

  // Check if already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (!window.ethereum) return
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts.length > 0) {
          await connect()
        }
      } catch (e) {
        console.error('Failed to check existing connection:', e)
      }
    }
    checkConnection()
  }, [connect])

  // Listen to wallet events
  useEffect(() => {
    if (!window.ethereum) return
    
    const handleAccounts = (accounts) => {
      if (accounts.length) {
        setAddress(accounts[0])
        setIsConnected(true)
      } else {
        setIsConnected(false)
        setAddress(null)
        setProvider(null)
        setSigner(null)
      }
    }
    
    const handleChain = () => {
      connect().catch(() => {})
    }
    
    window.ethereum.on('accountsChanged', handleAccounts)
    window.ethereum.on('chainChanged', handleChain)
    
    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccounts)
      window.ethereum.removeListener('chainChanged', handleChain)
    }
  }, [connect])

  return { provider, signer, address, balance, network, connect, setBalance, isConnected }
}
