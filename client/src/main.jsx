import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ChatApp from './chat'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ChatApp />
  </StrictMode>,
)
