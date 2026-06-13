import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import glsl from 'vite-plugin-glsl';

// ARIA website — Vite config.
// base '/' for Vercel root deploy. GLSL imported as strings via vite-plugin-glsl.
export default defineConfig({
  base: '/',
  plugins: [react(), glsl()],
  build: {
    target: 'es2020',
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/test/**/*.test.{js,jsx}'],
  },
});
