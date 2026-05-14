import React from 'react'
import { useApp, ROLES } from '../hooks/appContext'

export default function RoleSelector() {
  const { selectedRole, setSelectedRole } = useApp()

  const roleOptions = [
    {
      value: ROLES.PRODUCER,
      label: 'Producer',
      description: 'Can add food to supply chain',
      color: 'bg-emerald-600'
    },
    {
      value: ROLES.TRANSPORTER,
      label: 'Transporter',
      description: 'Can ship food',
      color: 'bg-orange-600'
    },
    {
      value: ROLES.RETAILER,
      label: 'Retailer',
      description: 'Can receive food',
      color: 'bg-cyan-600'
    },
    {
      value: ROLES.CUSTOMER,
      label: 'Customer',
      description: 'Can verify food',
      color: 'bg-indigo-600'
    }
  ]

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
      <h2 className="text-lg font-medium mb-4">Your Role</h2>
      <div className="grid grid-cols-2 gap-3">
        {roleOptions.map(option => (
          <button
            key={option.value}
            onClick={() => setSelectedRole(option.value)}
            className={`p-3 rounded-lg text-left transition-all ${
              selectedRole === option.value
                ? `${option.color} text-white shadow-lg`
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <div className="font-medium text-sm">{option.label}</div>
            <div className="text-xs text-slate-400 mt-1">{option.description}</div>
          </button>
        ))}
      </div>
      <div className="mt-4 p-3 bg-slate-700 rounded text-sm text-slate-300">
        <div className="font-medium">Current Role: <span className="text-emerald-400">{selectedRole}</span></div>
      </div>
    </div>
  )
}
