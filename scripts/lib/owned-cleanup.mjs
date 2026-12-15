// One signal may reach several concurrent browser runs in the local MCP host.
// Let every registered run drain before exiting, including on repeat signals.
const EXIT_CODES = { SIGINT: 130, SIGTERM: 143, SIGHUP: 129 };
const active = new Set();
const listeners = new Map();
let stopping = false;

function stop(signal) {
  if (stopping) return;
  stopping = true;
  const code = EXIT_CODES[signal];
  // Playwright launch has its own 20s deadline. Leave room for close and rm.
  const bail = setTimeout(() => {
    console.error("Owned browser cleanup timed out.");
    process.exit(code);
  }, 30_000);
  void Promise.allSettled(Array.from(active, (clean) => clean())).then(
    (results) => {
      clearTimeout(bail);
      if (results.some((result) => result.status === "rejected"))
        console.error("Owned browser cleanup failed.");
      process.exit(code);
    },
  );
}

export function createOwnedCleanup(teardown) {
  let pending;
  const clean = () => (pending ??= Promise.resolve().then(teardown));
  const uninstall = () => {
    active.delete(clean);
    if (active.size || stopping) return;
    for (const [name, listener] of listeners)
      process.removeListener(name, listener);
    listeners.clear();
  };
  const install = () => {
    if (stopping) throw new Error("Browser runner is shutting down.");
    active.add(clean);
    for (const signal of Object.keys(EXIT_CODES)) {
      if (listeners.has(signal)) continue;
      const listener = () => stop(signal);
      listeners.set(signal, listener);
      process.on(signal, listener);
    }
    return uninstall;
  };
  return { clean, install, uninstall };
}
