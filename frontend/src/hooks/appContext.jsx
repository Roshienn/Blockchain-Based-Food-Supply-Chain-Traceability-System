import React, { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export const ROLES = {
  PRODUCER: 'Producer',
  TRANSPORTER: 'Transporter',
  RETAILER: 'Retailer',
  CUSTOMER: 'Customer'
}

export function AppProvider({ children }) {
  // UI-based role selection (pure frontend, no blockchain interaction)
  const [selectedRole, setSelectedRole] = useState(ROLES.PRODUCER)
  
  const [items, setItems] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('foodItems') || '[]')
      return Array.isArray(raw) ? raw : []
    } catch (e) {
      return []
    }
  })
  const [selectedItemId, setSelectedItemId] = useState(null)
  const [itemDetails, setItemDetails] = useState(null)

  // Add a new food item
  const addItem = useCallback((contractId, name, origin, blockNumber, txHash, status = 'Produced') => {
    const newItem = {
      id: contractId,
      name,
      origin,
      status,
      createdAt: Date.now(),
      blockNumber,
      txHash,
      history: [
        {
          action: 'addFood',
          status: 'Produced',
          blockNumber,
          txHash,
          timestamp: Date.now()
        }
      ]
    }
    setItems(prev => {
      const exists = prev.some(item => item.id === contractId)
      if (exists) {
        return prev
      }
      const next = [newItem, ...prev]
      try {
        localStorage.setItem('foodItems', JSON.stringify(next))
      } catch (e) {}
      return next
    })
    setSelectedItemId(contractId)
    return newItem
  }, [])

  // Update item status and history
  const updateItemStatus = useCallback((contractId, status, blockNumber, txHash, action) => {
    setItems(prev => {
      const next = prev.map(item => {
        if (item.id === contractId) {
          return {
            ...item,
            status,
            history: [
              ...item.history,
              {
                action,
                status,
                blockNumber,
                txHash,
                timestamp: Date.now()
              }
            ]
          }
        }
        return item
      })
      try {
        localStorage.setItem('foodItems', JSON.stringify(next))
      } catch (e) {}
      return next
    })
  }, [])

  // Update item details
  const updateItemDetails = useCallback((contractId, details) => {
    setItemDetails(prev => ({
      ...prev,
      ...details
    }))
    setItems(prev => {
      const next = prev.map(item => {
        if (item.id === contractId) {
          return {
            ...item,
            name: details.name || item.name,
            origin: details.origin || item.origin,
            status: details.status || item.status
          }
        }
        return item
      })
      try {
        localStorage.setItem('foodItems', JSON.stringify(next))
      } catch (e) {}
      return next
    })
  }, [])

  const getItemById = useCallback((id) => {
    return items.find(item => item.id === id)
  }, [items])

  const getSelectedItem = useCallback(() => {
    if (selectedItemId === null) return null
    return getItemById(selectedItemId)
  }, [selectedItemId, getItemById])

  // Check if user can perform action based on SELECTED ROLE ONLY
  const canPerformAction = useCallback((action) => {
    const actionMap = {
      addFood: ROLES.PRODUCER,
      shipFood: ROLES.TRANSPORTER,
      receiveFood: ROLES.RETAILER,
      verifyFood: ROLES.CUSTOMER
    }
    return selectedRole === actionMap[action]
  }, [selectedRole])

  // Sync items from blockchain
  const syncItemsFromBlockchain = useCallback((blockchainItems) => {
    setItems(prev => {
      const next = blockchainItems.map(blockchainItem => {
        const existingItem = prev.find(item => item.id === blockchainItem.id)
        if (existingItem) {
          // Preserve all existing data including history
          // Only update blockchain-sourced fields
          const updated = {
            ...existingItem,
            name: blockchainItem.name,
            origin: blockchainItem.origin,
            owner: blockchainItem.owner
          }
          
          // Update status and history only if status changed
          if (blockchainItem.status !== existingItem.status) {
            // Check if this status is already in history (in case of re-sync)
            const hasStatusInHistory = (existingItem.history || []).some(h => h.status === blockchainItem.status)
            if (!hasStatusInHistory) {
              // Add blockchain status to history if not already there
              updated.history = [
                ...(existingItem.history || []),
                {
                  status: blockchainItem.status,
                  timestamp: Date.now()
                }
              ]
            }
            updated.status = blockchainItem.status
          } else {
            // Preserve existing history even if status hasn't changed
            updated.history = existingItem.history || []
          }
          
          return updated
        }
        // Create new item (shouldn't happen in normal flow after initial sync)
        return {
          id: blockchainItem.id,
          name: blockchainItem.name,
          origin: blockchainItem.origin,
          status: blockchainItem.status,
          owner: blockchainItem.owner,
          createdAt: Date.now(),
          history: [
            {
              status: blockchainItem.status,
              timestamp: Date.now()
            }
          ]
        }
      })
      try {
        localStorage.setItem('foodItems', JSON.stringify(next))
      } catch (e) {}
      return next
    })
  }, [])

  const value = {
    selectedRole,
    setSelectedRole,
    items,
    addItem,
    updateItemStatus,
    updateItemDetails,
    syncItemsFromBlockchain,
    selectedItemId,
    setSelectedItemId,
    itemDetails,
    getItemById,
    getSelectedItem,
    canPerformAction,
    ROLES
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
