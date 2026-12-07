import assert from "node:assert/strict";
import test from "node:test";
import { verifyLiveSource } from "../scripts/verify-source.mjs";

const origin = "https://ldraw.example";
const source = "candidate";

test("waits for the exact currently deployed source after a stale 200", async (t) => {
  const observedSources = ["previous", source];
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.href, origin + "/build.json?source=candidate");
    assert.equal(options.cache, "no-store");
    return Response.json({ source: observedSources.shift() });
  });
  await verifyLiveSource(origin, source, { timeoutMs: 500, intervalMs: 1 });
  assert.equal(fetchMock.mock.callCount(), 2);
});

test("a wrongly deployed source cannot pass after the readback window", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ source: "previous" }),
  );
  await assert.rejects(
    verifyLiveSource(origin, source, { timeoutMs: 30, intervalMs: 2 }),
    /did not match within the readback window/,
  );
  assert.ok(fetchMock.mock.callCount() >= 1);
});

test("an access failure is reported immediately", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    new Response(null, { status: 403 }),
  );
  await assert.rejects(verifyLiveSource(origin, source), /HTTP 403/);
  assert.equal(fetchMock.mock.callCount(), 1);
});
