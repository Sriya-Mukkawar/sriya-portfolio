import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

export default defineConfig({
  plugins: [react()],
  assetsInclude: ["**/*.vrm"],
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    proxy: {
      "/api": "http://127.0.0.1:5001",
    },
  },
});
