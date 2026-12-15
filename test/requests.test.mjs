import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { Readable } from "node:stream";

let handler;
let calls = 0;
let failures = 0;
let persisted = JSON.stringify({sessions:0,totalPrompts:0,totalEstimatedWh:0,recentPrompts:[{prompt:"legacy private prompt"}]});
process.env.NVIDIA_API_KEY = "offline-test-placeholder";
process.env.NVIDIA_API_URL = "https://example.invalid";
http.createServer = (fn) => { handler = fn; return {listen(){}}; };
fs.mkdir = async () => {};
fs.readFile = async () => persisted;
const temporaries = new Map();
let failRename = false;
fs.writeFile = async (file, data) => { temporaries.set(file, data); };
fs.rename = async (file) => {
  if (failRename) { failRename = false; throw new Error("Mock disk rename failure"); }
  persisted = temporaries.get(file);
  temporaries.delete(file);
};
fs.unlink = async (file) => { temporaries.delete(file); };
syncBuiltinESMExports();
globalThis.fetch = async (_, options) => {
  calls++;
  const rewrite = JSON.parse(options.body).messages[0].content.startsWith("You rewrite");
  if (rewrite && failures > 0) { failures--; throw new Error("Mock failed optimizer"); }
  const content = rewrite ? "Explain classification for a beginner in 3 bullets under 100 words." : "Mock response";
  return {ok:true,json:async()=>({choices:[{message:{content}}]})};
};
await import("../server.mjs");

async function request(prompt, approved = false) {
  return requestBody(JSON.stringify({prompt, approved}));
}

async function requestBody(body) {
  const req = Readable.from([Buffer.from(body)]);
  Object.assign(req, {method:"POST", url:"/api/chat"});
  const response = {};
  calls = 0;
  await handler(req, {writeHead(status){response.status = status;}, end(payload){response.body = JSON.parse(payload);}});
  return response;
}
function receipt(response, optimizer, answer) {
  assert.equal(response.status, 200);
  assert.equal(calls, optimizer + answer);
  assert.equal(response.body.receipt.modelCalls, calls);
  assert.deepEqual(response.body.receipt.modelCallAttempts, {optimizer, answer});
  assert.equal(response.body.memory.recentPrompts, undefined);
  assert.equal(JSON.parse(persisted).recentPrompts, undefined);
}
const broad = "Explain all of machine learning to me in detail.";
assert.equal((await request("")).status, 400);
assert.equal(calls, 0);
const preflight = await request(broad);
receipt(preflight, 1, 0);
assert.equal(preflight.body.answerGenerated, false);
const approved = await request(preflight.body.optimizedPrompt, true);
receipt(approved, 1, 1);
assert.equal(approved.body.answer, "Mock response");
receipt(await request("Explain overfitting in 3 bullets for a beginner."), 1, 1);
failures = 1;
const retry = await request(broad);
receipt(retry, 2, 0);
assert.equal(retry.body.optimizedSource, "nemotron_optimizer");
failures = 2;
const fallback = await request(broad);
receipt(fallback, 2, 0);
assert.match(fallback.body.optimizedSource, /rule_based/);
assert.equal(fallback.body.answerGenerated, false);
assert.ok(!persisted.includes(broad));
failures = 2;
receipt(await request(broad, true), 2, 1);

for (const [body, status] of [
  ["{", 400],
  ["null", 400],
  [JSON.stringify({prompt: 42}), 400],
  [JSON.stringify({prompt: broad, approved: "false"}), 400],
  [JSON.stringify({prompt: "x".repeat(8001)}), 413],
  [JSON.stringify({prompt: "x".repeat(32769)}), 413],
]) {
  const result = await requestBody(body);
  assert.equal(result.status, status);
  assert.equal(calls, 0);
}


const before = JSON.parse(persisted);
failRename = true;
assert.equal((await request(broad)).status, 500);
assert.deepEqual(JSON.parse(persisted), before);
assert.equal(temporaries.size, 0);
const overlapping = await Promise.all(Array.from({ length: 24 }, () => request(broad)));
overlapping.forEach(({ status }) => assert.equal(status, 200));
assert.equal(JSON.parse(persisted).totalPrompts, before.totalPrompts + 24);
assert.equal(JSON.parse(persisted).sessions, before.sessions + 24);
assert.equal(temporaries.size, 0);
