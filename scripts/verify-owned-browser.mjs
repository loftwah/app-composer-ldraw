// Optional integration replay after pnpm build. Uses only fresh owned resources.
import { fork, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { lstat } from "node:fs/promises";
import assert from "node:assert/strict";
import { withBrowser } from "./browser.mjs";

const mode = process.argv[2];
if (mode && process.send) {
  try {
    const exercise = async ({ origin, temporaryRoot, context }) => {
      const cdp = await context.browser().newBrowserCDPSession();
      const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
      const pid = processInfo.find((p) => p.type === "browser").id;
      const command = execFileSync(
        "ps",
        ["-ww", "-p", String(pid), "-o", "command="],
        { encoding: "utf8" },
      );
      assert(command.includes("--mute-audio"));
      assert(command.includes(temporaryRoot));
      process.send({ origin, temporaryRoot, pid });
      if (mode === "return") return;
      if (mode === "throw") throw new Error("injected");
      await new Promise(() => {});
    };
    const setup = mode === "setup-timeout";
    await withBrowser(
      setup ? () => assert.fail("Action ran after stalled setup") : exercise,
      {
        beforeNavigate: setup ? exercise : undefined,
        actionTimeoutMs: mode.endsWith("timeout") ? 500 : 15000,
      },
    );
  } catch (error) {
    if (mode === "throw" && error.message === "injected") process.exitCode = 7;
    else if (
      mode.endsWith("timeout") &&
      error.message === "Owned browser action timed out."
    )
      process.exitCode = 8;
    else throw error;
  }
} else {
  const control = createServer((_req, res) => res.end("alive"));
  control.listen(0, "127.0.0.1");
  await once(control, "listening");
  const sentinel = "http://127.0.0.1:" + control.address().port;
  try {
    for (const [name, code] of Object.entries({
      return: 0,
      throw: 7,
      timeout: 8,
      "setup-timeout": 8,
      SIGINT: 130,
      SIGTERM: 143,
      SIGHUP: 129,
    })) {
      const child = fork(new URL(import.meta.url), [name], {
        stdio: ["ignore", "ignore", "inherit", "ipc"],
      });
      const exited = once(child, "exit");
      const deadline = setTimeout(() => child.kill("SIGTERM"), 35000);
      try {
        const [{ origin, temporaryRoot, pid }] = await Promise.race([
          once(child, "message"),
          exited.then(() => {
            throw new Error("Browser did not start");
          }),
        ]);
        if (name.startsWith("SIG")) child.kill(name);
        assert.deepEqual(await exited, [code, null]);
        await assert.rejects(lstat(temporaryRoot), { code: "ENOENT" });
        await assert.rejects(
          fetch(origin, { signal: AbortSignal.timeout(1500) }),
          (error) => error.cause?.code === "ECONNREFUSED",
        );
        assert.throws(() => process.kill(pid, 0), { code: "ESRCH" });
        assert.equal(await (await fetch(sentinel)).text(), "alive");
        console.log(
          name,
          code,
          "browser exited, listener closed, profile absent, control alive",
        );
      } finally {
        clearTimeout(deadline);
        if (child.exitCode === null && child.signalCode === null)
          child.kill("SIGTERM");
      }
    }
  } finally {
    control.close();
    control.closeAllConnections();
  }
}
