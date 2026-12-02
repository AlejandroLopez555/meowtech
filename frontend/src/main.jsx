import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider.jsx'
import SetupProvider from './setup/SetupProvider.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SetupProvider>
          <App />
        </SetupProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)