import { defineConfig } from "vite";
import { localFontAssetsPlugin } from "./scripts/font-assets.mjs";

export default defineConfig({
  plugins: [localFontAssetsPlugin()],
  build: { rolldownOptions: { input: ["index.html", "guide/index.html"] } },
});
