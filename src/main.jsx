import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Offline support in the built app. After the first visit, fetch the screens and leaf model in the background.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => setTimeout(() => {
    [() => import('./dashboard/Fields.jsx'), () => import('./dashboard/Feeder.jsx'), () => import('./dashboard/Leaf.jsx'), () => import('./dashboard/Ask.jsx'), () => import('./dashboard/Store.jsx'), () => import('./dashboard/Proof.jsx')].forEach((load) => load());
  }, 4000)).catch(() => {});
}
