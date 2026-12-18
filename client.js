/**
 * dsh-elastic-shield — Browser UI (Apple HIG Elastic Shield Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-elastic-shield",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-elastic-shield-panel";
    const SIDE_ID = "dsh-elastic-shield-side";
    const API_BASE = "/dsh-elastic-shield/api";
    const STYLE_ID = "dsh-elastic-shield-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Elastic Shield",
        "subtitle": "Raw DSL Body · Painless Script Concat · size>=10000 · *wildcard* · HTTP Node",
        "auditTab": "Search Risks",
        "guardTab": "Safe DSL Gen",
        "hits": "Search Risks",
        "scanBtn": "Audit ES/OpenSearch",
        "genBtn": "Generate Safe DSL",
        "noScan": "Click Audit ES/OpenSearch to prevent Painless injection, deep-page OOMs, and wildcard DoS.",
        "cleanMsg": "Search DSL queries cap page size, allowlist fields, and parameterize Painless scripts."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Elastic Shield 搜索安全盾",
        "subtitle": "裸传 DSL 注入 · Painless 脚本拼接 · 深分页 OOM · 前导通配扫库 · 明文节点",
        "auditTab": "搜索隐患",
        "guardTab": "安全 DSL 生成",
        "hits": "搜索风险",
        "scanBtn": "审计 ES/OpenSearch",
        "genBtn": "生成安全 DSL 构造器",
        "noScan": "点击「审计 ES/OpenSearch」，抓出 Painless 注入、万条分页和 *foo* 全索引扫描。",
        "cleanMsg": "搜索查询已锁定字段白名单、分页上限与 HTTPS 认证传输！"
      }
    };

    const CSS = `
.el-root { --el-bg:#f5f5f7; --el-surface:#ffffff; --el-glass:rgba(255,255,255,0.78); --el-fill:rgba(118,118,128,0.12); --el-border:rgba(60,60,67,0.12); --el-text:#1d1d1f; --el-text-2:rgba(29,29,31,0.68); --el-blue:#0071e3; --el-green:#248a3d; --el-red:#d70015; --el-red-tint:rgba(255,59,48,0.14); --el-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --el-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--el-font); color:var(--el-text); background:var(--el-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .el-root,[data-theme="dark"] .el-root,[data-color-mode="dark"] .el-root { --el-bg:#000000; --el-surface:#1c1c1e; --el-glass:rgba(28,28,30,0.78); --el-fill:rgba(118,118,128,0.24); --el-border:rgba(255,255,255,0.12); --el-text:#f5f5f7; --el-text-2:rgba(245,245,247,0.70); --el-blue:#0a84ff; --el-green:#30d158; --el-red:#ff453a; --el-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .el-root { --el-bg:#000000; --el-surface:#1c1c1e; --el-glass:rgba(28,28,30,0.78); --el-fill:rgba(118,118,128,0.24); --el-border:rgba(255,255,255,0.12); --el-text:#f5f5f7; --el-text-2:rgba(245,245,247,0.70); --el-blue:#0a84ff; --el-green:#30d158; --el-red:#ff453a; --el-red-tint:rgba(255,69,58,0.18); } }
.el-num { font-variant-numeric:tabular-nums; }
.el-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--el-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--el-border); flex-wrap:wrap; }
.el-seg { display:inline-flex; padding:2px; gap:2px; background:var(--el-fill); border-radius:10px; }
.el-seg button { border:0; background:transparent; color:var(--el-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.el-seg button[aria-selected="true"] { background:var(--el-surface); color:var(--el-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.el-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--el-fill); color:var(--el-text); }
.el-btn-primary { background:var(--el-blue); color:#fff; }
.el-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.el-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.el-card { background:var(--el-surface); border:1px solid var(--el-border); border-radius:14px; padding:13px 15px; }
.el-kpi-label { font-size:11px; color:var(--el-text-2); font-weight:500; }
.el-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.el-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--el-border); background:var(--el-fill); cursor:pointer; }
.el-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.el-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--el-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--el-text); font-family:var(--el-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M11 4L16 6L18 11L16 16L11 18L6 16L4 11L6 6L11 4M16 16L21 21" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "el-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("fields=title,body maxSize=50");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "el-root" },
        h("div", { className: "el-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--el-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "el-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "el-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "el-btn el-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "el-body" },
          h("div", { className: "el-bento el-num" },
            h("div", { className: "el-card" }, h("div", { className: "el-kpi-label" }, t.filesScanned), h("div", { className: "el-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "el-card" }, h("div", { className: "el-kpi-label" }, t.hits), h("div", { className: "el-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--el-red)" : "var(--el-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "el-card" }, h("div", { className: "el-kpi-label" }, t.critical), h("div", { className: "el-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--el-red)" : "var(--el-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "el-card" }, h("div", { className: "el-kpi-label" }, t.liveAlerts), h("div", { className: "el-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "el-card", style: { color: "var(--el-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "el-card", style: { color: "var(--el-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "el-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--el-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "el-badge", style: { background: "var(--el-red-tint)", color: "var(--el-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--el-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--el-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "el-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "el-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "el-btn el-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--el-mono)", fontSize: 11.5, background: "var(--el-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "el-pill el-num", onClick, title: "Open Elastic Shield" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `ES · ${c} risks` : "ES · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 130, label: () => "Elastic Shield" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Elastic Shield",
          guide: [{ id: "elguide", order: 120, title: () => "Elastic Shield", description: () => "Elasticsearch & OpenSearch Query Auditor" }],
        }), "dsh-elastic-shield: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-elastic-shield-hdr", order: 102 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
