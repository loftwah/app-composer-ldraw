import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import config from "../cloudflare/cloudflare.config.ts";
import bundler from "../cloudflare/wrangler.config.ts";

export const accountId = "1003dc1d93af0ebea56b2f1252f89627";
const worker = {
  name: "composer-ldraw",
  compatibilityDate: "2026-10-24",
  workersDev: true,
  previewUrls: false,
  domains: ["ldraw.loftwah.com"],
  assets: { notFoundHandling: "404-page" },
};
export function validateReleaseConfig(candidate) {
  assert.deepEqual(
    candidate,
    { accountId, worker },
    "Unexpected LDraw release target. LDraw cannot deploy extra bindings.",
  );
  return candidate;
}
export function readReleaseConfig() {
  assert.deepEqual(bundler, { assetsDirectory: "../dist" });
  return validateReleaseConfig(config);
}

// Verify the exact tree handed to cf deploy --prebuilt after qualification.
export function verifyUpload(sha) {
  const root = "cloudflare/.cloudflare/output/v1";
  const packaged = root + "/workers/default";
  const json = (path) => JSON.parse(readFileSync(path, "utf8"));
  assert.deepEqual(readdirSync(root + "/workers"), ["default"]);
  assert.deepEqual(readdirSync(packaged).sort(), [
    "assets",
    "worker.config.json",
  ]);
  assert.deepEqual(json(root + "/config.json"), {
    producer: { name: "wrangler", version: "4.164.0" },
    settings: { accountId },
    buildContext: { isPreview: false, mode: "production" },
  });
  assert.deepEqual(json(packaged + "/worker.config.json"), worker);
  assert.equal(json(packaged + "/assets/build.json").source, sha);
  function compare(src, out) {
    const entries = readdirSync(src, { withFileTypes: true });
    assert.deepEqual(
      entries.map((d) => d.name).sort(),
      readdirSync(out).sort(),
    );
    for (const d of entries) {
      const from = src + "/" + d.name,
        to = out + "/" + d.name;
      if (d.isDirectory()) compare(from, to);
      else
        assert.ok(
          d.isFile() && readFileSync(from).equals(readFileSync(to)),
          "Asset mismatch: " + from,
        );
    }
  }
  compare("dist", packaged + "/assets");
}
export function verifyQualification(qualification, sha) {
  if (qualification?.source !== sha || qualification?.status !== "passed")
    throw new Error(
      "Fresh qualification did not pass for the exact release source.",
    );
  return qualification;
}
