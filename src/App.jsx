import { useState, useEffect, useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";

const INV = {
  crypto: { label: "Crypto", color: "#F7931A", sym: "₿" },
  etfs: { label: "ETFs", color: "#5B8FF9", sym: "↗" },
  acciones: { label: "Acciones", color: "#5AD8A6", sym: "◈" },
  oro: { label: "Oro", color: "#D4A853", sym: "✦" },
  liquidez: { label: "Liquidez", color: "#8B9AB5", sym: "◎" },
};
const BNK = {
  bbva: { label: "BBVA", color: "#1565C0", short: "BB" },
  abanca: { label: "ABanca", color: "#00838F", short: "AB" },
  abanca_liam: { label: "ABanca Liam", color: "#26C6DA", short: "AL" },
};
const ALL = { ...INV, ...BNK };
const KEY = "finfam_v1";
const SUB_COLORS = ["#E8A045", "#6B9FE8", "#52C4A0", "#C47FD4", "#E8726B", "#7EC8E3", "#B8D96B", "#E8B86D", "#8B7BE8", "#5EC4B8"];

const load = async () => {
  try {
    const r = localStorage.getItem(KEY);
    return r ? JSON.parse(r) : { movements: [] };
  } catch { return { movements: [] }; }
};
const save = async d => {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { }
};

const _css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,600&family=Outfit:wght@300;400;500;600&family=JetBrains+Mono:wght@400;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
.app{font-family:'Outfit',sans-serif;background:#080B10;min-height:100vh;color:#E8E8F2}
.nav{display:flex;align-items:center;padding:0 32px;height:62px;border-bottom:1px solid rgba(255,255,255,0.06);position:sticky;top:0;background:rgba(8,11,16,0.95);backdrop-filter:blur(16px);z-index:100;gap:4px}
.nav-logo{font-family:'Fraunces',serif;font-size:18px;font-weight:600;color:#C9943C;letter-spacing:-.02em;margin-right:28px;white-space:nowrap}
.nav-links{display:flex;gap:2px;flex:1}
.nb{padding:6px 14px;border-radius:6px;border:none;background:transparent;color:#6B7384;cursor:pointer;font-family:'Outfit',sans-serif;font-size:14px;font-weight:500;transition:all .15s}
.nb:hover{color:#E8E8F2;background:rgba(255,255,255,0.05)}
.nb.on{color:#E8E8F2;background:rgba(201,148,60,0.1)}
.add-btn{margin-left:auto;padding:8px 16px;background:#C9943C;color:#080B10;border:none;border-radius:8px;font-family:'Outfit',sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s;white-space:nowrap;flex-shrink:0}
.add-btn:hover{background:#D4A850;transform:translateY(-1px)}
.exp-btn{padding:8px 14px;background:transparent;border:1px solid rgba(255,255,255,0.1);color:#8890A4;border-radius:8px;font-family:'Outfit',sans-serif;font-size:13px;cursor:pointer;transition:all .15s;margin-left:8px}
.exp-btn:hover{border-color:rgba(201,148,60,0.4);color:#C9943C}
.main{max-width:1100px;margin:0 auto;padding:40px 32px 80px}
.hero{background:linear-gradient(135deg,#0F1318,#131820);border:1px solid rgba(201,148,60,0.15);border-radius:16px;padding:32px 36px;margin-bottom:36px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:24px}
.hero-lbl{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.12em;color:#6B7384;margin-bottom:10px}
.hero-val{font-family:'Fraunces',serif;font-size:44px;font-weight:600;color:#F0F0F8;letter-spacing:-.03em;line-height:1}
.hero-stats{display:flex;gap:36px;margin-top:18px;flex-wrap:wrap}
.hs-l{font-size:11px;color:#6B7384;margin-bottom:3px;font-weight:500}
.hs-v{font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:600;color:#E8E8F2}
.hero-pyg{text-align:right;flex-shrink:0}
.pyg-l{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;color:#6B7384;margin-bottom:6px}
.pyg-v{font-family:'JetBrains Mono',monospace;font-size:28px;font-weight:600;letter-spacing:-.02em}
.pyg-p{font-family:'JetBrains Mono',monospace;font-size:14px;color:#6B7384;margin-top:4px}
.sh{font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#6B7384;margin-bottom:14px;margin-top:36px}
.inv-row{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
.ic{background:#0F1318;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:18px;transition:all .2s;border-top:2px solid;cursor:pointer;position:relative;user-select:none}
.ic:hover{transform:translateY(-3px);box-shadow:0 8px 24px rgba(0,0,0,.4)}
.ic-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.ic-name{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#8890A4}
.ic-curr{font-family:'JetBrains Mono',monospace;font-size:17px;font-weight:600;color:#F0F0F8;margin-bottom:3px}
.ic-wt{font-family:'JetBrains Mono',monospace;font-size:11px;color:#6B7384;margin-bottom:7px}
.ic-foot{display:flex;justify-content:space-between;align-items:center}
.ic-inv{font-family:'JetBrains Mono',monospace;font-size:11px;color:#6B7384}
.ic-tip{position:absolute;bottom:9px;right:11px;font-size:9px;color:#2e3340;opacity:0;transition:opacity .15s;font-weight:600;letter-spacing:.06em}
.ic:hover .ic-tip{opacity:1}
.badge{display:inline-flex;padding:2px 7px;border-radius:4px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:600}
.bg{background:rgba(62,207,142,.1);color:#3ECF8E}
.br{background:rgba(239,91,91,.1);color:#EF5B5B}
.drill{border-radius:16px;padding:28px 32px;margin-top:20px;border:1px solid rgba(255,255,255,.07);animation:sd .2s ease}
@keyframes sd{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
.drill-back{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#6B7384;cursor:pointer;border:none;background:none;font-family:'Outfit',sans-serif;margin-bottom:20px;padding:0;transition:color .15s}
.drill-back:hover{color:#C9943C}
.drill-hero{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:24px;margin-bottom:28px;padding-bottom:24px;border-bottom:1px solid rgba(255,255,255,.06)}
.drill-stats{display:flex;gap:28px;flex-wrap:wrap;margin-top:14px}
.sub-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin-top:4px}
.sub-ic{background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.05);border-radius:10px;padding:16px;border-left:3px solid}
.sub-name{font-size:12px;font-weight:600;color:#B0B8C8;margin-bottom:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub-val{font-family:'JetBrains Mono',monospace;font-size:16px;font-weight:600;color:#F0F0F8;margin-bottom:5px}
.sub-foot{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
.sub-meta{font-family:'JetBrains Mono',monospace;font-size:11px;color:#6B7384}
.mid-grid{display:grid;grid-template-columns:1.1fr 0.9fr;gap:24px;align-items:start;margin-top:32px}
.card{background:#0F1318;border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:24px}
.card-t{font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#6B7384;margin-bottom:18px}
.leg{margin-top:10px}
.leg-i{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.04)}
.leg-i:last-child{border-bottom:none}
.leg-d{width:8px;height:8px;border-radius:2px;flex-shrink:0}
.leg-n{font-size:12px;color:#B0B8C8;flex:1}
.leg-v{font-family:'JetBrains Mono',monospace;font-size:12px;color:#E8E8F2}
.leg-p{font-family:'JetBrains Mono',monospace;font-size:11px;color:#6B7384;min-width:36px;text-align:right}
.bk-c{background:#0F1318;border:1px solid rgba(255,255,255,.06);border-radius:10px;padding:16px 20px;display:flex;align-items:center;gap:14px;margin-bottom:10px}
.bk-ico{width:38px;height:38px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;flex-shrink:0}
.bk-nm{font-size:12px;color:#6B7384;margin-bottom:3px}
.bk-bl{font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:600;color:#F0F0F8}
.bk-tot{margin-top:4px;padding:12px 16px;background:rgba(255,255,255,.025);border-radius:8px;display:flex;justify-content:space-between;align-items:center}
.evo{background:#0F1318;border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:24px;margin-top:32px}
.pg-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px}
.pg-title{font-family:'Fraunces',serif;font-size:30px;font-weight:300;color:#F0F0F8;letter-spacing:-.03em}
.pg-sub{font-size:13px;color:#6B7384;margin-top:4px}
.toolbar{display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;align-items:center}
.fsel{background:#0F1318;border:1px solid rgba(255,255,255,.1);border-radius:8px;color:#E8E8F2;padding:8px 12px;font-family:'Outfit',sans-serif;font-size:13px;cursor:pointer}
.fsel:focus{outline:none;border-color:#C9943C}
.fsel option{background:#1a1e26}
.mv-tots{display:flex;gap:20px;margin-left:auto;flex-wrap:wrap}
.mv-t{display:flex;flex-direction:column;align-items:flex-end}
.mv-tl{font-size:10px;color:#6B7384;text-transform:uppercase;letter-spacing:.08em;margin-bottom:2px}
.mv-tv{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:600}
.tbl{background:#0F1318;border:1px solid rgba(255,255,255,.06);border-radius:12px;overflow:hidden}
.tbl-h{display:grid;grid-template-columns:96px 1fr 110px 115px 120px 36px;padding:11px 18px;background:rgba(255,255,255,.025);border-bottom:1px solid rgba(255,255,255,.06)}
.th{font-size:11px;font-weight:600;color:#6B7384;text-transform:uppercase;letter-spacing:.08em}
.tr{display:grid;grid-template-columns:96px 1fr 110px 115px 120px 36px;padding:13px 18px;border-bottom:1px solid rgba(255,255,255,.04);align-items:center;transition:background .1s}
.tr:last-child{border-bottom:none}
.tr:hover{background:rgba(255,255,255,.02)}
.td{font-size:13px;color:#B0B8C8}
.td-dt{font-family:'JetBrains Mono',monospace;font-size:12px;color:#6B7384}
.td-de{color:#E8E8F2;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:12px}
.td-n{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:600;text-align:right}
.del{background:none;border:none;color:#6B7384;cursor:pointer;font-size:18px;border-radius:4px;transition:all .15s;width:28px;height:28px;display:flex;align-items:center;justify-content:center}
.del:hover{color:#EF5B5B;background:rgba(239,91,91,.1)}
.tt{display:inline-flex;padding:3px 8px;border-radius:4px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em}
.tt-compra{background:rgba(62,207,142,.1);color:#3ECF8E}
.tt-venta{background:rgba(239,91,91,.1);color:#EF5B5B}
.tt-valoracion{background:rgba(201,148,60,.1);color:#C9943C}
.tt-ingreso{background:rgba(91,143,249,.1);color:#5B8FF9}
.tt-retiro{background:rgba(239,91,91,.1);color:#EF5B5B}
.chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#8890A4}
.chip-d{width:7px;height:7px;border-radius:2px;flex-shrink:0}
.empty{text-align:center;padding:56px 20px;color:#6B7384}
.empty h3{font-size:15px;color:#8890A4;margin-bottom:6px}
.empty p{font-size:13px}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(6px);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px}
.fp{background:#0F1318;border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:32px;width:100%;max-width:460px;max-height:90vh;overflow-y:auto}
.fp-t{font-family:'Fraunces',serif;font-size:22px;font-weight:600;color:#F0F0F8;margin-bottom:24px;letter-spacing:-.02em}
.field{margin-bottom:16px}
.field label{display:block;font-size:11px;font-weight:600;color:#8890A4;text-transform:uppercase;letter-spacing:.08em;margin-bottom:7px}
.field input,.field select{width:100%;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:8px;color:#E8E8F2;padding:10px 13px;font-family:'Outfit',sans-serif;font-size:14px;transition:border-color .15s}
.field input:focus,.field select:focus{outline:none;border-color:#C9943C}
.field select option{background:#1a1e26}
.frow{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.hint{font-size:12px;color:#6B7384;margin-top:7px;padding:8px 10px;background:rgba(255,255,255,.025);border-radius:6px;line-height:1.4}
.warn{font-size:12px;color:#F7931A;margin-top:7px;padding:8px 10px;background:rgba(247,147,26,.08);border-radius:6px;border:1px solid rgba(247,147,26,.2);line-height:1.4}
.btn-p{flex:2;padding:12px;background:#C9943C;color:#080B10;border:none;border-radius:8px;font-family:'Outfit',sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:all .15s}
.btn-p:hover{background:#D4A850}
.btn-g{flex:1;padding:10px;background:transparent;border:1px solid rgba(255,255,255,.1);border-radius:8px;color:#6B7384;font-family:'Outfit',sans-serif;font-size:14px;cursor:pointer;transition:all .15s}
.btn-g:hover{border-color:rgba(255,255,255,.2);color:#E8E8F2}
.f-btns{display:flex;gap:12px;margin-top:10px}
.pos{color:#3ECF8E!important}
.neg{color:#EF5B5B!important}
@media(max-width:900px){.inv-row{grid-template-columns:repeat(3,1fr)}.mid-grid{grid-template-columns:1fr}.main{padding:24px 16px 60px}.hero-val{font-size:34px}}
@media(max-width:580px){.inv-row{grid-template-columns:repeat(2,1fr)}.nav{padding:0 16px}.add-btn{font-size:12px;padding:7px 12px}.mv-tots{display:none}.sub-row{grid-template-columns:1fr 1fr}}
`;
if (!document.head.querySelector("#ff-css")) {
  const s = document.createElement("style"); s.id = "ff-css"; s.textContent = _css; document.head.appendChild(s);
} function compute(mvs) {
  const inv = Object.fromEntries(Object.keys(INV).map(k => [k, { invested: 0, current: 0 }]));
  const bnk = Object.fromEntries(Object.keys(BNK).map(k => [k, 0]));
  const warnings = [];
  [...mvs].sort((a, b) => a.date < b.date ? -1 : 1).forEach(({ category: c, type: t, amount: a, description: d, id }) => {
    const v = Math.abs(parseFloat(a) || 0);
    if (inv[c] !== undefined) {
      if (t === "compra") { inv[c].invested += v; inv[c].current += v; }
      else if (t === "venta") {
        if (v > inv[c].current + 0.01) warnings.push({ id, desc: d || c, excess: v - inv[c].current });
        const r = inv[c].current > 0 ? Math.min(v / inv[c].current, 1) : 0;
        inv[c].invested = Math.max(0, inv[c].invested * (1 - r));
        inv[c].current = Math.max(0, inv[c].current - v);
      } else if (t === "valoracion") { inv[c].current = v; }
    } else if (bnk[c] !== undefined) {
      if (t === "ingreso") bnk[c] += v;
      else if (t === "retiro") {
        if (v > bnk[c] + 0.01) warnings.push({ id, desc: d || c, excess: v - bnk[c] });
        bnk[c] = Math.max(0, bnk[c] - v);
      }
    }
  });
  return { inv, bnk, warnings };
}

function computeSub(mvs, category) {
  const assets = {};
  [...mvs].filter(m => m.category === category).sort((a, b) => a.date < b.date ? -1 : 1)
    .forEach(({ type: t, amount: a, description: d }) => {
      const key = (d || "").trim() || "(sin nombre)";
      const v = Math.abs(parseFloat(a) || 0);
      if (!assets[key]) assets[key] = { invested: 0, current: 0 };
      if (t === "compra") { assets[key].invested += v; assets[key].current += v; }
      else if (t === "venta") {
        const r = assets[key].current > 0 ? Math.min(v / assets[key].current, 1) : 0;
        assets[key].invested = Math.max(0, assets[key].invested * (1 - r));
        assets[key].current = Math.max(0, assets[key].current - v);
      } else if (t === "valoracion") { assets[key].current = v; }
    });
  return Object.entries(assets)
    .map(([name, data], i) => ({ name, ...data, color: SUB_COLORS[i % SUB_COLORS.length] }))
    .filter(a => a.invested > 0 || a.current > 0)
    .sort((a, b) => b.current - a.current);
}

function buildHistory(mvs) {
  if (!mvs.length) return [];
  const byDate = {};
  [...mvs].sort((a, b) => a.date < b.date ? -1 : 1).forEach(m => { if (!byDate[m.date]) byDate[m.date] = []; byDate[m.date].push(m); });
  let st = Object.fromEntries(Object.keys(INV).map(k => [k, { current: 0 }]));
  let bk = Object.fromEntries(Object.keys(BNK).map(k => [k, 0]));
  return Object.entries(byDate).map(([date, dayMvs]) => {
    dayMvs.forEach(({ category: c, type: t, amount: a }) => {
      const v = Math.abs(parseFloat(a) || 0);
      if (st[c]) { if (t === "compra") st[c].current += v; else if (t === "venta") st[c].current = Math.max(0, st[c].current - v); else if (t === "valoracion") st[c].current = v; }
      else if (bk[c] !== undefined) { if (t === "ingreso") bk[c] += v; else if (t === "retiro") bk[c] = Math.max(0, bk[c] - v); }
    });
    return { date, patrimonio: Math.round(Object.values(st).reduce((s, v) => s + v.current, 0) + Object.values(bk).reduce((s, v) => s + v, 0)) };
  });
}

const eur = n => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n || 0);
const pct = n => (n > 0 ? "+" : "") + n.toFixed(1) + "%";
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const MIN_DATE = "2000-01-01";
const MAX_DATE = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const HINTS = {
  compra: "Suma al coste de inversión y al valor actual.",
  venta: "Reduce el valor actual (y el coste proporcionalmente).",
  valoracion: "Actualiza el valor de mercado de toda la categoría.",
  ingreso: "Suma al saldo de la cuenta bancaria.",
  retiro: "Resta del saldo de la cuenta bancaria.",
};

function exportJSON(mvs) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ exported: new Date().toISOString(), movements: mvs }, null, 2)], { type: "application/json" })); a.download = "finfamily.json"; a.click(); }
function exportCSV(mvs) {
  const rows = [["id", "date", "category", "type", "amount", "description", "notes"]];
  mvs.forEach(m => rows.push([m.id, m.date, m.category, m.type, m.amount, m.description || "", m.notes || ""]));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
  a.download = "finfamily.csv"; a.click();
}

function Loading() {
  return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#080B10", color: "#C9943C", fontSize: 14, gap: 8 }}>
    <span style={{ animation: "spin 1.2s linear infinite", display: "inline-block" }}>◎</span> Cargando...
    <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
  </div>;
}

function Nav({ view, setView, onAdd, onExport }) {
  const [open, setOpen] = useState(false);
  return (
    <nav className="nav">
      <div className="nav-logo">FinFamily</div>
      <div className="nav-links">
        {[["dashboard", "Dashboard"], ["movimientos", "Movimientos"]].map(([v, l]) => (
          <button key={v} className={"nb" + (view === v ? " on" : "")} onClick={() => setView(v)}>{l}</button>
        ))}
      </div>
      <div style={{ position: "relative", marginLeft: "auto" }}>
        <button className="exp-btn" onClick={() => setOpen(o => !o)}>↓ Exportar</button>
        {open && (
          <div style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", background: "#0F1318", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, overflow: "hidden", zIndex: 300, minWidth: 140 }}>
            {[["json", "JSON (backup)"], ["csv", "CSV (Excel)"]].map(([fmt, lbl], i) => (
              <button key={fmt} onClick={() => { onExport(fmt); setOpen(false); }}
                style={{ display: "block", width: "100%", padding: "11px 16px", background: "none", border: "none", color: "#E8E8F2", textAlign: "left", fontFamily: "Outfit,sans-serif", fontSize: 13, cursor: "pointer", borderTop: i ? "1px solid rgba(255,255,255,0.06)" : "none" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
              >{lbl}</button>
            ))}
          </div>
        )}
      </div>
      <button className="add-btn" onClick={onAdd} style={{ marginLeft: 8 }}>+ Añadir</button>
    </nav>
  );
}

function DrillPanel({ catKey, state, movements, onClose }) {
  const cat = INV[catKey];
  const { inv } = state;
  const { invested, current } = inv[catKey];
  const pyg = current - invested;
  const pygPct = invested > 0 ? (pyg / invested) * 100 : 0;
  const totalInv = Object.values(inv).reduce((s, v) => s + v.current, 0);
  const weightPct = totalInv > 0 ? (current / totalInv) * 100 : 0;
  const subs = useMemo(() => computeSub(movements, catKey), [movements, catKey]);
  const pieData = subs.filter(a => a.current > 0).map(a => ({ name: a.name, value: a.current, color: a.color }));
  return (
    <div className="drill" style={{ background: `linear-gradient(135deg,#0F1318,${cat.color}0A)`, borderColor: `${cat.color}25` }}>
      <button className="drill-back" onClick={onClose}>← Volver</button>
      <div className="drill-hero">
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".1em", color: cat.color, marginBottom: 8 }}>{cat.sym} {cat.label}</div>
          <div style={{ fontFamily: "'Fraunces',serif", fontSize: 34, fontWeight: 600, color: "#F0F0F8", letterSpacing: "-.03em" }}>{eur(current)}</div>
          <div className="drill-stats">
            <div><div className="hs-l">Invertido</div><div className="hs-v">{eur(invested)}</div></div>
            <div><div className="hs-l">P&G</div><div className={"hs-v " + (pyg >= 0 ? "pos" : "neg")}>{eur(pyg)} <span style={{ fontSize: 11, fontWeight: 400 }}>{pct(pygPct)}</span></div></div>
            <div><div className="hs-l">Peso en inversiones</div><div className="hs-v">{weightPct.toFixed(1)}%</div></div>
          </div>
        </div>
        {pieData.length > 1 && (
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
            <ResponsiveContainer width={110} height={110}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={28} outerRadius={50} paddingAngle={2} dataKey="value" stroke="none">
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#1A1E26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11 }} formatter={v => [eur(v)]} labelStyle={{ color: "#E8E8F2" }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {pieData.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ width: 6, height: 6, borderRadius: 1, background: d.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: "#B0B8C8", maxWidth: 90, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</span>
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: "#6B7384", marginLeft: 4 }}>{current > 0 ? ((d.value / current) * 100).toFixed(0) : 0}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#6B7384", marginBottom: 14 }}>Activos individuales</div>
      {subs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "28px 0", color: "#6B7384", fontSize: 13 }}>
          Usa el campo <strong style={{ color: "#C9943C" }}>Descripción</strong> al añadir movimientos para ver el desglose.
        </div>
      ) : (
        <div className="sub-row">
          {subs.map((a, i) => {
            const ap = a.current - a.invested; const app = a.invested > 0 ? (ap / a.invested) * 100 : 0; const wt = current > 0 ? (a.current / current) * 100 : 0;
            return (
              <div key={i} className="sub-ic" style={{ borderLeftColor: a.color }}>
                <div className="sub-name" title={a.name}>{a.name}</div>
                <div className="sub-val">{eur(a.current)}</div>
                <div className="sub-foot">
                  <span className="sub-meta">{eur(a.invested)}</span>
                  <span className="sub-meta">{wt.toFixed(0)}%</span>
                  {a.invested > 0 && <span className={"badge " + (ap >= 0 ? "bg" : "br")} style={{ fontSize: 10, padding: "1px 5px" }}>{pct(app)}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DashboardView({ state, movements }) {
  const { inv, bnk, warnings } = state;
  const [drill, setDrill] = useState(null);
  const totalInv = Object.values(inv).reduce((s, v) => s + v.invested, 0);
  const totalCur = Object.values(inv).reduce((s, v) => s + v.current, 0);
  const totalBnk = Object.values(bnk).reduce((s, v) => s + v, 0);
  const pyg = totalCur - totalInv;
  const pygPct = totalInv > 0 ? (pyg / totalInv) * 100 : 0;
  const grand = totalCur + totalBnk;
  const pieData = [...Object.entries(INV).map(([k, c]) => ({ name: c.label, value: Math.max(0, inv[k].current), color: c.color })), ...Object.entries(BNK).map(([k, c]) => ({ name: c.label, value: Math.max(0, bnk[k]), color: c.color }))].filter(d => d.value > 0);
  const history = useMemo(() => buildHistory(movements), [movements]);
  return (
    <>
      {warnings.length > 0 && (
        <div style={{ background: "rgba(247,147,26,0.07)", border: "1px solid rgba(247,147,26,0.25)", borderRadius: 10, padding: "14px 18px", marginBottom: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#F7931A", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".08em" }}>⚠ Movimientos con importe superior al saldo</div>
          {warnings.map((w, i) => <div key={i} style={{ fontSize: 12, color: "#C9943C", marginTop: 4 }}>{w.desc} — exceso de {eur(w.excess)}.</div>)}
        </div>
      )}
      <div className="hero">
        <div>
          <div className="hero-lbl">Patrimonio Total</div>
          <div className="hero-val">{eur(grand)}</div>
          <div className="hero-stats">
            <div><div className="hs-l">Total invertido</div><div className="hs-v">{eur(totalInv)}</div></div>
            <div><div className="hs-l">Valor actual</div><div className="hs-v">{eur(totalCur)}</div></div>
            <div><div className="hs-l">Ahorro bancos</div><div className="hs-v">{eur(totalBnk)}</div></div>
          </div>
        </div>
        <div className="hero-pyg">
          <div className="pyg-l">P&G Total</div>
          <div className={"pyg-v " + (pyg >= 0 ? "pos" : "neg")}>{eur(pyg)}</div>
          <div className="pyg-p">{pct(pygPct)}</div>
        </div>
      </div>
      <div className="sh">Inversiones <span style={{ color: "#252a33", fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 10 }}>PULSA PARA VER DESGLOSE</span></div>
      <div className="inv-row">
        {Object.entries(INV).map(([k, c]) => {
          const { invested, current } = inv[k]; const p = current - invested; const pp = invested > 0 ? (p / invested) * 100 : 0;
          const wt = totalCur > 0 ? (current / totalCur) * 100 : 0; const active = drill === k;
          return (
            <div key={k} className="ic" style={{ borderTopColor: c.color, outline: active ? `2px solid ${c.color}55` : "none", outlineOffset: 3 }} onClick={() => setDrill(active ? null : k)}>
              <div className="ic-head"><span className="ic-name">{c.label}</span><span style={{ fontSize: 17, color: c.color }}>{c.sym}</span></div>
              <div className="ic-curr">{eur(current)}</div>
              <div className="ic-wt">{totalCur > 0 ? wt.toFixed(1) + "% de inversiones" : "—"}</div>
              <div className="ic-foot">
                <span className="ic-inv">{eur(invested)}</span>
                {invested > 0 && <span className={"badge " + (p >= 0 ? "bg" : "br")}>{pct(pp)}</span>}
              </div>
              <span className="ic-tip">VER DESGLOSE</span>
            </div>
          );
        })}
      </div>
      {drill && <DrillPanel catKey={drill} state={state} movements={movements} onClose={() => setDrill(null)} />}
      <div className="mid-grid">
        <div className="card">
          <div className="card-t">Distribución del patrimonio</div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={54} outerRadius={88} paddingAngle={2} dataKey="value" stroke="none">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1A1E26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12, fontFamily: "Outfit" }} formatter={v => [eur(v)]} labelStyle={{ color: "#E8E8F2" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="leg">
                {pieData.map((d, i) => (
                  <div key={i} className="leg-i">
                    <div className="leg-d" style={{ background: d.color }} /><span className="leg-n">{d.name}</span>
                    <span className="leg-v">{eur(d.value)}</span><span className="leg-p">{grand > 0 ? ((d.value / grand) * 100).toFixed(0) : 0}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#6B7384", fontSize: 13 }}>Sin datos aún.</div>
          )}
        </div>
        <div>
          <div className="sh" style={{ marginTop: 0 }}>Ahorro Bancario</div>
          {Object.entries(BNK).map(([k, c]) => (
            <div key={k} className="bk-c">
              <div className="bk-ico" style={{ background: c.color + "22", color: c.color }}>{c.short}</div>
              <div><div className="bk-nm">{c.label}</div><div className="bk-bl">{eur(bnk[k])}</div></div>
            </div>
          ))}
          <div className="bk-tot">
            <span style={{ fontSize: 12, color: "#6B7384" }}>Total bancos</span>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 600, color: "#E8E8F2" }}>{eur(totalBnk)}</span>
          </div>
        </div>
      </div>
      {history.length >= 2 && (
        <div className="evo">
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", color: "#6B7384", marginBottom: 20 }}>Evolución del patrimonio</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={history} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: "#6B7384", fontSize: 11, fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: "#6B7384", fontSize: 11, fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} tickFormatter={v => eur(v)} width={80} />
              <Tooltip contentStyle={{ background: "#1A1E26", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12, fontFamily: "Outfit" }} formatter={v => [eur(v), "Patrimonio"]} labelStyle={{ color: "#6B7384", marginBottom: 4 }} />
              <Line type="monotone" dataKey="patrimonio" stroke="#C9943C" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#C9943C" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  );
}

function MovimientosView({ movements, onAdd, onDelete, showForm, setShowForm }) {
  const [catF, setCatF] = useState("all"); const [typeF, setTypeF] = useState("all"); const [confirm, setConfirm] = useState(null);
  const filtered = useMemo(() => [...movements].filter(m => (catF === "all" || m.category === catF) && (typeF === "all" || m.type === typeF)).sort((a, b) => b.date.localeCompare(a.date)), [movements, catF, typeF]);
  const totals = useMemo(() => { let e = 0, s = 0; filtered.forEach(m => { const v = parseFloat(m.amount) || 0; if (m.type === "venta" || m.type === "retiro") s += v; else e += v; }); return { e, s, n: e - s }; }, [filtered]);
  return (
    <>
      <div className="pg-head">
        <div><div className="pg-title">Movimientos</div><div className="pg-sub">{movements.length} registros · {filtered.length} mostrados</div></div>
        <button className="add-btn" onClick={() => setShowForm(true)}>+ Añadir</button>
      </div>
      <div className="toolbar">
        <select className="fsel" value={catF} onChange={e => setCatF(e.target.value)}>
          <option value="all">Todos los activos</option>
          <optgroup label="Inversiones">{Object.entries(INV).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</optgroup>
          <optgroup label="Bancos">{Object.entries(BNK).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</optgroup>
        </select>
        <select className="fsel" value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="all">Todos los tipos</option>
          {["compra", "venta", "valoracion", "ingreso", "retiro"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        {filtered.length > 0 && (
          <div className="mv-tots">
            <div className="mv-t"><span className="mv-tl">Entradas</span><span className="mv-tv pos">{eur(totals.e)}</span></div>
            <div className="mv-t"><span className="mv-tl">Salidas</span><span className="mv-tv neg">{eur(totals.s)}</span></div>
            <div className="mv-t"><span className="mv-tl">Neto</span><span className={"mv-tv " + (totals.n >= 0 ? "pos" : "neg")}>{eur(totals.n)}</span></div>
          </div>
        )}
      </div>
      {filtered.length === 0 ? (
        <div className="empty"><h3>{movements.length === 0 ? "Sin movimientos aún" : "Sin resultados"}</h3><p>{movements.length === 0 ? "Añade tu primer movimiento para empezar." : "Prueba a cambiar los filtros."}</p></div>
      ) : (
        <div className="tbl">
          <div className="tbl-h"><span className="th">Fecha</span><span className="th">Descripción</span><span className="th">Tipo</span><span className="th">Activo</span><span className="th" style={{ textAlign: "right" }}>Importe</span><span className="th" /></div>
          {filtered.map(m => {
            const cat = ALL[m.category]; const isOut = m.type === "venta" || m.type === "retiro";
            return (
              <div key={m.id} className="tr">
                <span className="td td-dt">{m.date}</span><span className="td td-de">{m.description || "—"}</span>
                <span className="td"><span className={"tt tt-" + m.type}>{m.type}</span></span>
                <span className="td"><span className="chip"><span className="chip-d" style={{ background: cat?.color }} />{cat?.label}</span></span>
                <span className={"td td-n " + (isOut ? "neg" : "pos")}>{isOut ? "−" : "+"}{eur(m.amount)}</span>
                <button className="del" onClick={() => setConfirm(m.id)}>×</button>
              </div>
            );
          })}
        </div>
      )}
      {showForm && <AddForm onAdd={onAdd} onClose={() => setShowForm(false)} />}
      {confirm && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setConfirm(null)}>
          <div className="fp" style={{ maxWidth: 340 }}>
            <div className="fp-t" style={{ fontSize: 18 }}>¿Eliminar movimiento?</div>
            <p style={{ fontSize: 13, color: "#8890A4", marginBottom: 24 }}>Esta acción no se puede deshacer.</p>
            <div className="f-btns">
              <button className="btn-g" onClick={() => setConfirm(null)}>Cancelar</button>
              <button className="btn-p" style={{ background: "#EF5B5B", flex: 1 }} onClick={() => { onDelete(confirm); setConfirm(null); }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AddForm({ onAdd, onClose, currentState }) {
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ date: today, category: "crypto", type: "compra", description: "", amount: "", notes: "" });
  const isBank = !!BNK[f.category];
  const types = isBank ? [{ v: "ingreso", l: "Ingreso" }, { v: "retiro", l: "Retiro" }] : [{ v: "compra", l: "Compra" }, { v: "venta", l: "Venta" }, { v: "valoracion", l: "Valoración" }];
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));
  const setCat = cat => { const ib = !!BNK[cat]; setF(p => ({ ...p, category: cat, type: ib ? "ingreso" : "compra" })); };
  const saleWarn = useMemo(() => {
    if (!currentState) return null; const amt = parseFloat(f.amount); if (!amt || amt <= 0) return null;
    if (f.type === "venta" && currentState.inv[f.category]) { const av = currentState.inv[f.category].current; if (amt > av + 0.01) return `Supera el valor actual de ${ALL[f.category]?.label} (${eur(av)}).`; }
    if (f.type === "retiro" && currentState.bnk[f.category] !== undefined) { const av = currentState.bnk[f.category]; if (amt > av + 0.01) return `Supera el saldo de ${ALL[f.category]?.label} (${eur(av)}).`; }
    return null;
  }, [f.amount, f.type, f.category, currentState]);
  const dateErr = useMemo(() => { if (!f.date) return "Fecha obligatoria."; if (f.date < MIN_DATE) return `No puede ser anterior a ${MIN_DATE}.`; if (f.date > MAX_DATE) return "No puede ser futura."; return null; }, [f.date]);
  function submit() { if (dateErr) return; const amt = parseFloat(f.amount); if (!amt || amt <= 0) return; onAdd({ ...f, amount: amt }); }
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="fp">
        <div className="fp-t">Nuevo movimiento</div>
        <div className="frow">
          <div className="field"><label>Fecha</label><input type="date" value={f.date} min={MIN_DATE} max={MAX_DATE} onChange={set("date")} />{dateErr && <div className="warn">{dateErr}</div>}</div>
          <div className="field"><label>Importe (€)</label><input type="number" step="0.01" min="0.01" value={f.amount} onChange={set("amount")} placeholder="0,00" />{saleWarn && <div className="warn">{saleWarn}</div>}</div>
        </div>
        <div className="frow">
          <div className="field"><label>Activo</label>
            <select value={f.category} onChange={e => setCat(e.target.value)}>
              <optgroup label="Inversiones">{Object.entries(INV).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</optgroup>
              <optgroup label="Bancos">{Object.entries(BNK).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</optgroup>
            </select>
          </div>
          <div className="field"><label>Tipo</label>
            <select value={f.type} onChange={set("type")}>{types.map(t => <option key={t.v} value={t.v}>{t.l}</option>)}</select>
            <div className="hint">{HINTS[f.type]}</div>
          </div>
        </div>
        <div className="field">
          <label>Descripción <span style={{ textTransform: "none", fontWeight: 400, color: "#C9943C" }}>(define el sub-activo)</span></label>
          <input type="text" value={f.description} onChange={set("description")} placeholder="ej. Bitcoin, iShares MSCI World..." />
        </div>
        <div className="field"><label>Notas</label><input type="text" value={f.notes} onChange={set("notes")} placeholder="Cualquier detalle adicional" /></div>
        <div className="f-btns">
          <button type="button" className="btn-g" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn-p" onClick={submit} disabled={!!dateErr}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState({ movements: [] });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("dashboard");
  const [showForm, setShowForm] = useState(false);
  useEffect(() => { load().then(d => { setData(d); setLoading(false); }); }, []);
  const state = useMemo(() => compute(data.movements), [data.movements]);
  function addMovement(m) { const u = { ...data, movements: [{ ...m, id: uid() }, ...data.movements] }; setData(u); save(u); setShowForm(false); }
  function deleteMovement(id) { const u = { ...data, movements: data.movements.filter(m => m.id !== id) }; setData(u); save(u); }
  if (loading) return <Loading />;
  return (
    <div className="app">
      <Nav view={view} setView={setView} onAdd={() => { setView("movimientos"); setShowForm(true); }} onExport={fmt => fmt === "json" ? exportJSON(data.movements) : exportCSV(data.movements)} />
      <div className="main">
        {view === "dashboard"
          ? <DashboardView state={state} movements={data.movements} />
          : <MovimientosView movements={data.movements} onAdd={addMovement} onDelete={deleteMovement} showForm={showForm} setShowForm={setShowForm} />
        }
        {showForm && view === "dashboard" && <AddForm onAdd={addMovement} onClose={() => setShowForm(false)} currentState={state} />}
      </div>
    </div>
  );
}