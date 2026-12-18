import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".html", ".svg", ".xslt", ".xsl"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js")) return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  if (ext !== ".py") src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (ext === ".py" ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'`\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "src/search.ts") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/\.search\s*\(\s*\{[^}]*\b(?:body|query)\s*:\s*(?:req|request)\./.test(code)) {
      push("ES_RAW_REQUEST_DSL_INJECTION", "CRITICAL", i, 0,
        "Passing raw req.body/req.query directly into ES DSL exposes arbitrary search/script abuse.",
        "Build allowlisted DSL queries via buildSafeSearchQuery().");
    }
    if (/script\s*:\s*\{[^}]*source\s*:[^}]*(?:\+|\$\{)/.test(code)) {
      push("ES_PAINLESS_SCRIPT_CONCAT", "CRITICAL", i, 0,
        "String-concatenating user input into Painless script.source causes injection.",
        "Keep script source constant and pass values solely via params.");
    }
    const szM = /\bsize\s*:\s*(\d+)/.exec(code);
    if (szM && Number(szM[1]) >= 10000) {
      push("ES_OVERSIZED_PAGE_WINDOW", "HIGH", i, 0,
        "Requesting size >= 10000 exhausts Elasticsearch heap.",
        "Cap page size <= 100 and use search_after for deep paging.");
    }
    if (/wildcard[^\n]*["']\*[^"']+\*["']/.test(code)) {
      push("ES_LEADING_WILDCARD_QUERY_DOS", "HIGH", i, 0,
        "Leading wildcard *term* queries trigger full inverted-index scans.",
        "Use ngrams or prefix queries instead of leading wildcards.");
    }
    if (/new\s+Client\s*\(\s*\{\s*node\s*:\s*["']http:\/\/(?!localhost|127\.0\.0\.1)/.test(code)) {
      push("ES_CLEARTEXT_HTTP_CLUSTER_URL", "HIGH", i, 0,
        "Elasticsearch client connects over plaintext http:// to a non-local node.",
        "Use HTTPS with TLS verification and API key auth.");
    }
  }
  return findings;
}
