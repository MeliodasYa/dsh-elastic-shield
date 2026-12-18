function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "fields=title,body maxSize=50" } = {}) {
  const kv = parseKv(input);
  const fields = String(kv.fields || "title,body").split(",").map((s) => s.trim()).filter(Boolean);
  const maxSize = Number(kv.maxSize || 50);
  if (fields.length === 0 || !Number.isInteger(maxSize) || maxSize < 1 || maxSize > 200) {
    return { ok: false, error: "Provide valid fields and 1 <= maxSize <= 200." };
  }
  const lines = [
    `export const ES_ALLOWED_FIELDS = Object.freeze(${JSON.stringify(fields)});`,
    `export const ES_MAX_SIZE = ${maxSize};`,
    "",
    "export function buildSafeSearchQuery({ field, term, size = 20 }) {",
    "  if (!ES_ALLOWED_FIELDS.includes(field)) throw new Error(`Disallowed ES field: ${field}`);",
    "  const cleanTerm = String(term ?? \"\").replace(/[*?]/g, \"\").trim().slice(0, 128);",
    "  const safeSize = Math.max(1, Math.min(ES_MAX_SIZE, Number.parseInt(String(size), 10) || 20));",
    "  return { size: safeSize, query: { match: { [field]: cleanTerm } } };",
    "}",
  ];
  return { ok: true, fields, maxSize, code: lines.join("\n") + "\n" };
}
