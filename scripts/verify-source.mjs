import { setTimeout as sleep } from "node:timers/promises";

export async function verifyLiveSource(
  origin,
  expectedSource,
  { timeoutMs = 45_000, intervalMs = 1_000 } = {},
) {
  const build = new URL("/build.json", origin);
  build.searchParams.set("source", expectedSource);
  const deadline = performance.now() + timeoutMs;

  // A successful upload can precede the exact source reaching the public edge.
  for (;;) {
    const remaining = Math.ceil(deadline - performance.now());
    if (remaining <= 0)
      throw new Error("Live source identity did not match within the readback window.");

    const response = await fetch(build, {
      cache: "no-store",
      signal: AbortSignal.timeout(remaining),
    });
    if (response.ok && (await response.json()).source === expectedSource) return;
    if (!response.ok && response.status !== 404 && response.status < 500)
      throw new Error(`Live source identity returned HTTP ${response.status}.`);

    await sleep(Math.min(intervalMs, Math.max(0, deadline - performance.now())));
  }
}
