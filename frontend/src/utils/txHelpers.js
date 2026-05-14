import { ethers } from 'ethers'

export const toEtherscanTx = (hash) => {
  if (!hash) return '#'
  return `https://sepolia.etherscan.io/tx/${hash}`
}

export async function receiptDetails(provider, receipt) {
  if (!receipt) {
    return {
      transactionHash: null,
      gasUsed: null,
      blockNumber: null,
      timestamp: null
    }
  }

  const block = await provider.getBlock(receipt.blockNumber)
  return {
    transactionHash: receipt.transactionHash || null,
    gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : null,
    blockNumber: receipt.blockNumber || null,
    timestamp: block ? block.timestamp : null
  }
}

export function shortHash(h) {
  if (!h) return ''
  return `${h.slice(0, 6)}...${h.slice(-4)}`
}

export function formatGasUsed(gasUsed) {
  if (!gasUsed) return 'N/A'
  const num = BigInt(gasUsed)
  return num.toString()
}

export function formatGasCost(gasUsed, gasPrice) {
  if (!gasUsed || !gasPrice) return 'N/A'
  try {
    const gas = BigInt(gasUsed)
    const price = BigInt(gasPrice)
    const cost = gas * price
    return ethers.formatEther(cost)
  } catch (e) {
    return 'N/A'
  }
}

export function getErrorMessage(error) {
  if (!error) return 'Unknown error'
  
  if (error.code === 'ACTION_REJECTED') {
    return 'Transaction rejected by user'
  }
  if (error.code === 'NETWORK_ERROR') {
    return 'Network error. Check your connection.'
  }
  if (error.code === 'CALL_EXCEPTION') {
    return 'Invalid operation or parameters'
  }
  
  if (error.message) {
    if (error.message.includes('Sepolia')) {
      return 'Please switch to Sepolia network'
    }
    if (error.message.includes('not connected')) {
      return 'Wallet not connected'
    }
    if (error.message.includes('Contract')) {
      return 'Contract error: ' + error.message.split('\n')[0]
    }
    return error.message
  }
  
  return String(error)
}

export function getStatusFromAction(action) {
  const statusMap = {
    addFood: 'Produced',
    shipFood: 'In Transport',
    receiveFood: 'At Retailer',
    verifyFood: 'Verified'
  }
  return statusMap[action] || 'Unknown'
}
