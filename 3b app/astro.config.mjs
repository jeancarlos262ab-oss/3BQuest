import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [react(), tailwind()],

  server: {
    headers: {
      'Permissions-Policy': 'camera=*, geolocation=*',
    },
  },

  vite: {
    server: {
      headers: {
        'Permissions-Policy': 'camera=*, geolocation=*',
      },
    },
  },
});
