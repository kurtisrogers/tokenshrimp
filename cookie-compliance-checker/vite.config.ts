import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const repoBase = process.env.GITHUB_PAGES === 'true' ? '/tokenshrimp/' : '/'

// https://vite.dev/config/
export default defineConfig({
  base: repoBase,
  plugins: [react()],
  test: {
    globals: false,
  },
})
