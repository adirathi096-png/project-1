import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: {
      __FALLBACK_SUPABASE_URL__: JSON.stringify(env.SUPABASE_URL || ''),
      __FALLBACK_SUPABASE_ANON_KEY__: JSON.stringify(
        env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || ''
      ),
    },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-charts': ['recharts'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
  };
});
