import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "1003dc1d93af0ebea56b2f1252f89627",
  worker: {
    name: "composer-ldraw",
    compatibilityDate: "2026-10-24",
    domains: ["ldraw.loftwah.com"],
    workersDev: true,
    previewUrls: false,
    assets: {
      notFoundHandling: "404-page",
    },
  },
});
