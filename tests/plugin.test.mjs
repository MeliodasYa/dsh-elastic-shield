import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("Catches raw DSL, Painless concat, size>=10000, leading wildcard & plaintext HTTP ES node", () => {
  const dirty = `
const client = new Client({ node: "http://es.internal.example.com:9200" });
client.search({ body: req.body });
const s = { size: 10000, script: { source: "doc['x'].value + " + req.query.n } };
const w = { wildcard: { title: "*admin*" } };
`;
  const rules = new Set(scanText(dirty, "src/search.ts").map((f) => f.ruleId));
  for (const r of [
    "ES_CLEARTEXT_HTTP_CLUSTER_URL",
    "ES_RAW_REQUEST_DSL_INJECTION",
    "ES_OVERSIZED_PAGE_WINDOW",
    "ES_PAINLESS_SCRIPT_CONCAT",
    "ES_LEADING_WILDCARD_QUERY_DOS",
  ]) {
    assert.ok(rules.has(r), r);
  }
});

test("Safe ES DSL builder clamps size, strips wildcards & enforces field allowlist", async () => {
  assert.equal(generate({ input: "maxSize=9999" }).ok, false);
  const res = generate({ input: "fields=title,body maxSize=50" });
  assert.equal(res.ok, true);
  assert.equal(scanText(res.code, "es-dsl.mjs").length, 0);

  const mod = await import("data:text/javascript," + encodeURIComponent(res.code));
  const q = mod.buildSafeSearchQuery({ field: "title", term: "*hello*", size: 500 });
  assert.equal(q.size, 50);
  assert.equal(q.query.match.title, "hello");
  assert.throws(() => mod.buildSafeSearchQuery({ field: "hiddenField", term: "x" }));
});

test("Cordis plugin registration enforces ownerAdmission 403/200", async () => {
  const routes = []; const tools = [];
  applyPlugin({
    inject(deps, fn) {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.push(t) } });
      if (deps.includes("webServer")) fn({ connection: { admit: () => ({ peer: { principal: { kind: "owner" } } }) }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  assert.equal(tools.length, 2);
  let status = 0;
  const res = { headersSent: false, writeHead(s) { status = s; }, end() {} };
  await routes[0].handler({ url: "/dsh-elastic-shield/api/state", method: "GET" }, res, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ url: "/dsh-elastic-shield/api/state", method: "GET" }, res, { principal: { kind: "owner" } });
  assert.equal(status, 200);
});
