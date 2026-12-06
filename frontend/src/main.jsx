import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import { ClerkProvider } from '@clerk/react'

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!clerkPublishableKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY. Add it to frontend/.env.local.')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider 
      publishableKey={clerkPublishableKey} 
      signInUrl="/sign-in" 
      signUpUrl="/sign-up" 
      appearance={{
        variables: {
          colorPrimary: '#4CAF50',
          colorText: '#333',
          fontFamily: 'Nunito, sans-serif',
        },
        elements: {
          card: 'rounded-lg shadow-md p-6',
          button: 'bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded',
          input: 'border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring focus:border-blue-500',
          label: 'block mb-2 font-medium text-gray-700',
        },
      }}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ClerkProvider>
  </StrictMode>,
)
