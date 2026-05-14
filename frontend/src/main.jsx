import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { WalletProvider } from './hooks/walletContext.jsx'
import { AppProvider } from './hooks/appContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WalletProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </WalletProvider>
  </StrictMode>,
)

