import {defineConfig,mergeConfig} from 'vitest/config'
import viteConfig from './vite.config.ts'

// Snapshot source pada folder penyerahan/build bukan suite aktif aplikasi.
export default mergeConfig(viteConfig,defineConfig({test:{include:['src/**/*.test.{ts,tsx}']}}))
