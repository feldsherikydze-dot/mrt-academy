import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' — чтобы сборка работала и локально, и на любой вложенной площадке (GitHub Pages и т.п.)
export default defineConfig({
  plugins: [react()],
  base: './',
});
