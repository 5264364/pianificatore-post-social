import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Carica le variabili d'ambiente in base al mode (development/production)
  // Il terzo parametro '' significa che carica tutte le variabili, non solo quelle con prefisso VITE_
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react()],
    define: {
      // Questo è cruciale: sostituisce 'process.env.API_KEY' nel codice
      // con il valore reale della variabile d'ambiente durante la build.
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    },
  };
});