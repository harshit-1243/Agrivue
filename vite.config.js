import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // works on Vercel, Netlify, GitHub Pages or any sub-folder
  plugins: [react(), tailwindcss()],
})
