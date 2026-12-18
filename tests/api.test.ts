import { test } from "vitest";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Point storage at an empty temp dir so tests never touch real data/.
const tmp = mkdtempSync(path.join(tmpdir(), "skv-"));
process.chdir(tmp);
process.env.AUTH_SECRET = "test-secret-test-secret";
delete process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_TOKEN;

const { rateLimited, resetRateLimits } = await import("../lib/ratelimit");
const { setJson, getJson, StorageUnavailableError } = await import("../lib/storage");
const { POST } = await import("../app/api/inquiries/route");

function req(body: unknown, ip = "1.1.1.1") {
  return new Request("http://x/api/inquiries", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}
const good = { name: "Rahim", phone: "01712345678", visaType: "tourist", source: "contact-form" };

test("rate limiter blocks after max and expires", () => {
  resetRateLimits();
  assert.equal(rateLimited("k", 2, 1000, 0), false);
  assert.equal(rateLimited("k", 2, 1000, 1), false);
  assert.equal(rateLimited("k", 2, 1000, 2), true);
  assert.equal(rateLimited("k", 2, 1000, 5000), false);
});

test("inquiry is stored and returned 201 when storage works", async () => {
  resetRateLimits();
  const res = await POST(req({ ...good, message: "x".repeat(50000) }));
  assert.equal(res.status, 201);
  const items = await getJson<{ message?: string }[]>("inquiries", []);
  assert.equal(items.length, 1);
  assert.equal(items[0].message!.length, 3000);
});

test("inquiry returns 503 (not 201) when storage is unavailable", async () => {
  resetRateLimits();
  // A file where the data dir should be makes every write fail.
  const fs = await import("node:fs");
  fs.rmSync(path.join(tmp, "data"), { recursive: true, force: true });
  fs.writeFileSync(path.join(tmp, "data"), "not a dir");
  const res = await POST(req(good));
  assert.notEqual(res.status, 201);
  assert.ok(res.status >= 500);
  fs.rmSync(path.join(tmp, "data"), { force: true });
});

test("read-only filesystem error is surfaced, not swallowed", async () => {
  const fs = await import("node:fs");
  const orig = fs.promises.writeFile;
  (fs.promises as any).writeFile = async () => {
    const e: NodeJS.ErrnoException = new Error("ro");
    e.code = "EROFS";
    throw e;
  };
  try {
    await assert.rejects(() => setJson("x", { a: 1 }), StorageUnavailableError);
  } finally {
    (fs.promises as any).writeFile = orig;
  }
});

test("validation and rate limit on inquiries", async () => {
  resetRateLimits();
  assert.equal((await POST(req({ ...good, name: "" }))).status, 400);
  assert.equal((await POST(req({ ...good, visaType: "nope" }))).status, 400);
  resetRateLimits();
  const codes: number[] = [];
  for (let i = 0; i < 8; i++) codes.push((await POST(req({ ...good }, "7.7.7.7"))).status);
  assert.ok(codes.includes(429));
});

test("password change needs the env security code (no hardcoded default)", async () => {
  const { changePassword } = await import("../lib/auth");
  delete process.env.PASSWORD_CHANGE_SECURITY_CODE;
  const off = await changePassword("old", "newpass1", "REMOVED-CODE");
  assert.equal(off.ok, false);
  assert.match(off.error!, /disabled/);
  process.env.PASSWORD_CHANGE_SECURITY_CODE = "s3cret-code";
  const bad = await changePassword("old", "newpass1", "REMOVED-CODE");
  assert.equal(bad.error, "Invalid security code");
});
