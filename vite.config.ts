/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// No GitHub Pages o site fica em /scanner-vegano/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/scanner-vegano/" : "/",
  plugins: [react()],
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    testTimeout: 60_000,
  },
});
