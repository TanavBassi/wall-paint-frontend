import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  const { VITE_API_URL } = loadEnv(mode, process.cwd());
  if (command === 'build' && !VITE_API_URL)
    console.warn(
      `\nWARNING: VITE_API_URL is empty in .env.${mode}. This build cannot reach the server.\n`,
    );
  return {
    plugins: [react(), tailwindcss()],
    // The server only accepts this address (CLIENT_ORIGIN), so another port would not work.
    server: { port: 5173, strictPort: true },
  };
});
