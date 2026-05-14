import { useCallback } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../utils/contract'
import { receiptDetails } from '../utils/txHelpers'
import { useWallet } from './walletContext.jsx'

function ensureAddress() {
  if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS.includes('REPLACE')) {
    throw new Error('Contract address not configured. Set CONTRACT_ADDRESS in src/utils/contract.js')
  }
}

export function useContract() {
  const { provider, signer, network, address } = useWallet()

  const isSepolia = network && ((network.name && network.name.toLowerCase().includes('sepolia')) || network.chainId === 11155111)

  const callWrite = useCallback(async (method, args = []) => {
    ensureAddress()
    if (!signer) throw new Error('Wallet not connected')
    if (!isSepolia) throw new Error('Please switch to the Sepolia network')
    
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
      const tx = await contract[method](...args)
      // emit pending
      window.dispatchEvent(new CustomEvent('tx:pending', { detail: { action: method, txHash: tx.hash, id: args[0] } }))
      const receipt = await tx.wait()
      const info = await receiptDetails(provider, receipt)
      window.dispatchEvent(new CustomEvent('tx:confirmed', { detail: { action: method, id: args[0], receipt: info } }))
      return { tx, receipt: info }
    } catch (err) {
      console.error(`Contract write failed for ${method}:`, err)
      throw err
    }
  }, [signer, provider, isSepolia])

  const callRead = useCallback(async (method, args = []) => {
    ensureAddress()
    if (!provider) throw new Error('Provider not available. Please connect wallet.')
    
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)
      const res = await contract[method](...args)
      return res
    } catch (err) {
      console.error(`Contract read failed for ${method}:`, err)
      throw err
    }
  }, [provider])

  const getItemCount = useCallback(async () => {
    try {
      const count = await callRead('itemCount', [])
      return Number(count)
    } catch (e) {
      console.error('Failed to get itemCount:', e)
      return 0
    }
  }, [callRead])

  const getItem = useCallback(async (id) => {
    try {
      const item = await callRead('items', [BigInt(id)])
      return {
        id: Number(item.id),
        name: item.name,
        origin: item.origin,
        status: item.status,
        owner: item.owner
      }
    } catch (e) {
      console.error(`Failed to get item ${id}:`, e)
      return null
    }
  }, [callRead])

  const getAllItems = useCallback(async () => {
    try {
      const items = await callRead('getAllItems', [])
      return items.map(item => ({
        id: Number(item.id),
        name: item.name,
        origin: item.origin,
        status: item.status,
        owner: item.owner
      }))
    } catch (e) {
      console.error('Failed to get all items:', e)
      return []
    }
  }, [callRead])

  return {
    addFood: async (name, origin) => callWrite('addFood', [name, origin]),
    shipFood: async (id) => callWrite('shipFood', [BigInt(id)]),
    receiveFood: async (id) => callWrite('receiveFood', [BigInt(id)]),
    verifyFood: async (id) => callRead('verifyFood', [BigInt(id)]),
    getItemCount,
    getItem,
    getAllItems,
    isSepolia,
    contractAddress: CONTRACT_ADDRESS,
    account: address
  }
}
