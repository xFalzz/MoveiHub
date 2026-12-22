import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { loadLocalCatalog, signPathToken } from "./bin/moveihub.mjs";
import { formatMinutes, parseArgs, renderTable, truncate } from "./lib/formatter.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_DATA_DIR = path.resolve(__dirname, "..", "..", "data");

test("formatter parses CLI flags and renders aligned ASCII tables", () => {
  const parsed = parseArgs(["catalog", "--category", "scifi", "--zero-ad", "--base-url=https://moveihub.vercel.app"]);
  assert.deepEqual(parsed.positional, ["catalog"]);
  assert.equal(parsed.flags.category, "scifi");
  assert.equal(parsed.flags["zero-ad"], true);
  assert.equal(parsed.flags["base-url"], "https://moveihub.vercel.app");

  const table = renderTable(["SLUG", "YEAR"], [["sintel-2010", "2010"]]);
  assert.match(table, /SLUG\s+YEAR/);
  assert.match(table, /sintel-2010\s+2010/);
  assert.equal(formatMinutes(95), "1h 35m");
  assert.equal(truncate("MoveiHub Cinema", 8), "MoveiHu…");
});

test("loadLocalCatalog loads all 65 canonical Screening Room films", () => {
  const films = loadLocalCatalog(REPO_DATA_DIR);
  assert.ok(films.length >= 65, `Expected >= 65 films, got ${films.length}`);
  assert.ok(films.some((f) => f.slug === "sintel-2010"));
});

test("signPathToken mints valid Bunny Stream Path Token V2 URLs and rejects traversal", () => {
  const signed = signPathToken({
    cdnHost: "vz-cli-test.b-cdn.net",
    pathPrefix: "guid-abc-123",
    secret: "secret-key",
    ttlSeconds: 1800,
  });
  assert.equal(signed.normalizedPrefix, "/guid-abc-123/");
  assert.ok(signed.signedManifestUrl.startsWith("https://vz-cli-test.b-cdn.net/bcdn_token="));

  assert.throws(
    () => signPathToken({ cdnHost: "vz.b-cdn.net", pathPrefix: "/../etc/", secret: "secret" }),
    /\.\./
  );
});
