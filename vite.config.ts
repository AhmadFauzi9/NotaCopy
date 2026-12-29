import fs from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  define: { __NOTACOPY_VERSION__: JSON.stringify(JSON.parse(fs.readFileSync(new URL('./src-tauri/tauri.driveqa.conf.json',import.meta.url),'utf8')).version+' (Web QA)') },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [react(), tailwindcss()],
})
