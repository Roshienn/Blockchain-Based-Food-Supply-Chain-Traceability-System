import React, { useEffect } from 'react'
import Wallet from './components/Wallet'
import RoleSelector from './components/RoleSelector'
import ItemList from './components/ItemList'
import ItemDetails from './components/ItemDetails'
import FoodForm from './components/FoodForm'
import FoodActions from './components/FoodActions'
import Timeline from './components/Timeline'
import TransactionList from './components/TransactionList'
import BlockchainActivity from './components/BlockchainActivity'
import { useContract } from './hooks/useContract'
import { useApp } from './hooks/appContext'

function App() {
  const { getAllItems } = useContract()
  const { syncItemsFromBlockchain } = useApp()

  // Sync items from blockchain on mount
  useEffect(() => {
    const initializeItems = async () => {
      try {
        const blockchainItems = await getAllItems()
        if (blockchainItems && blockchainItems.length > 0) {
          syncItemsFromBlockchain(blockchainItems)
        }
      } catch (e) {
        console.error('Failed to initialize items from blockchain:', e)
      }
    }
    initializeItems()
  }, [getAllItems, syncItemsFromBlockchain])
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Food Supply Chain — Web3 Demo</h1>
            <p className="text-slate-400 text-sm mt-1">Track products from producer to customer using blockchain</p>
          </div>
          <Wallet />
        </header>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column: Role & Actions */}
          <div className="col-span-3 space-y-6">
            <RoleSelector />
            <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
              <h2 className="text-lg font-medium mb-4">Add Food</h2>
              <FoodForm />
            </div>
          </div>

          {/* Center Column: Items & Timeline */}
          <div className="col-span-5 space-y-6">
            <ItemList />
            <Timeline />
          </div>

          {/* Right Column: Details & History */}
          <div className="col-span-4 space-y-6">
            <ItemDetails />
            <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
              <h2 className="text-lg font-medium mb-4">Other Actions</h2>
              <FoodActions />
            </div>
          </div>
        </div>

        {/* Bottom Row: Transaction History & Activity */}
        <div className="grid grid-cols-12 gap-6 mt-8">
          <div className="col-span-7">
            <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
              <h2 className="text-lg font-medium mb-4">Transaction History</h2>
              <TransactionList />
            </div>
          </div>

          <div className="col-span-5">
            <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
              <h2 className="text-lg font-medium mb-4">Blockchain Activity</h2>
              <BlockchainActivity />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App



