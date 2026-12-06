import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { env } from "process";
import { defineConfig, loadEnv } from "vite";

// const proxy = {
//   "/api": {
//     target: env.VITE_API_URL,
//     changeOrigin: true,
//     secure: false,
//   },
// };
// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   server: { port: 5173, proxy },
//   preview: { port: 4173, proxy },
// });

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = env.VITE_API_URL;

  if (!apiUrl) {
    throw new Error(
      "VITE_API_URL is not set. Add it to .env file ro export it in the shell.",
    );
  }

  const proxy = {
    "/api": {
      target: apiUrl,
      changeOrigin: true,
      secure: false,
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
