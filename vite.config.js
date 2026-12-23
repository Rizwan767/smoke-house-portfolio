import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// No unauthenticated development endpoint may rewrite catalogue source files.
export default defineConfig({
  plugins: [react()],
  base: './',
})
