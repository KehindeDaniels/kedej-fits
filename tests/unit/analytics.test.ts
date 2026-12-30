import assert from "node:assert/strict";
import { test } from "node:test";
import { safeProps, withoutQuery } from "@/lib/analytics";

test("only named properties leave the site", () => {
  assert.deepEqual(
    safeProps({ tier: "royal", notes: "call me on 0803", size: "44", q: "white agbada", service: undefined }),
    { tier: "royal" },
  );
  assert.equal((safeProps({ category: "x".repeat(500) }).category as string).length, 80);
});

test("searches and fragments never reach analytics", () => {
  assert.equal(withoutQuery("https://example.test/search?q=my+name#x"), "https://example.test/search");
  assert.equal(withoutQuery("https://example.test/pricing"), "https://example.test/pricing");
});
