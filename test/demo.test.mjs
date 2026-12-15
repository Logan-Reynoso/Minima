import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { test } from "node:test";

test("keyless demo serves the original UI and completes review without provider calls", { timeout: 10000 }, async (t) => {
  const cwd = new URL("../", import.meta.url);
  const proc = spawn(process.execPath, ["server.mjs", "--demo"], {
    cwd, env: { PATH: process.env.PATH, PORT: "0", NVIDIA_API_KEY: "" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  t.after(() => proc.kill());
  const lines = createInterface({ input: proc.stdout });
  const [line] = await Promise.race([
    once(lines, "line"), once(proc, "exit").then(() => { throw new Error("Demo did not start"); }),
  ]);
  lines.close();
  const base = line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base, line);
  assert.match(await (await fetch(base)).text(), /<body data-demo>/);
  assert.equal((await fetch(base + "/app.js")).status, 200);

  async function chat(prompt, approved) {
    const res = await fetch(base + "/api/chat", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt, approved }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.demo, true);
    assert.equal(data.usedNemotron, false);
    assert.deepEqual(data.receipt.modelCallAttempts, { optimizer: 0, answer: 0 });
    return data;
  }
  const preview = await chat("Explain all of machine learning to me in detail.", false);
  assert.equal(preview.mode, "preflight");
  assert.equal(preview.answerGenerated, false);
  assert.ok(!preview.toolCallLog.some((entry) => entry.status === "live"));
  assert.match(preview.toolCallLog.find((entry) => entry.name === "save_memory").output, /nothing written/);
  const reviewed = await chat(preview.optimizedPrompt, true);
  assert.ok(!reviewed.toolCallLog.some((entry) => entry.status === "live"));
  assert.match(reviewed.answer, /Sample answer \(not AI-generated\)/);
});
