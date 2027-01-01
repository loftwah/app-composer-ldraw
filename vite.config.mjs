import { defineConfig } from "vite";
import { nudgeHistoryPlugin } from "./scripts/nudge-history.mjs";
import { localFontAssetsPlugin } from "./scripts/font-assets.mjs";

export default defineConfig({
  plugins: [localFontAssetsPlugin(), nudgeHistoryPlugin()],
  optimizeDeps: { rolldownOptions: { plugins: [nudgeHistoryPlugin()] } },
  build: { rolldownOptions: { input: ["index.html", "guide/index.html"] } },
});
