import { useState, useMemo } from "react";

const CATEGORIES = [
  { id: "🛒 Supermarket", label: "Supermarket", icon: "🛒" },
  { id: "🏠 Rent", label: "Rent", icon: "🏠" },
  { id: "🚗 Transport", label: "Transport", icon: "🚗" },
  { id: "🍽️ Dining", label: "Dining", icon: "🍽️" },
  { id: "💊 Health", label: "Health", icon: "💊" },
  { id: "🎬 Entertainment", label: "Entertainment", icon: "🎬" },
  { id: "👗 Clothing", label: "Clothing", icon: "👗" },
  { id: "📱 Subscriptions", label: "Subscriptions", icon: "📱" },
  { id: "✈️ Travel", label: "Travel", icon: "✈️" },
  { id: "📦 Other", label: "Other", icon: "📦" },
];

const CAT_IDS = CATEGORIES.map(c => c.id);
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function sampleData() {
  const now = new Date(); const entries = []; let id = 1;
  const spends = [
    { category: "🛒 Supermarket", amounts: [52, 74, 38, 91] },
    { category: "🏠 Rent", amounts: [850] },
    { category: "🚗 Transport", amounts: [28, 19, 45] },
    { category: "🍽️ Dining", amounts: [35, 58, 27, 18] },
    { category: "💊 Health", amounts: [14, 88] },
    { category: "🎬 Entertainment", amounts: [9.99, 14.99] },
    { category: "📱 Subscriptions", amounts: [9.99, 12.99] },
  ];
  for (let m = 2; m >= 0; m--) {
    spends.forEach(({ category, amounts }) => {
      amounts.forEach((amount, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - m, Math.min(28, 2 + i * 7));
        entries.push({ id: id++, date: d.toISOString().split("T")[0], amount, category, note: "" });
      });
    });
  }
  return entries.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function sampleBudgets() {
  return { "🛒 Supermarket": 280, "🏠 Rent": 900, "🚗 Transport": 100, "🍽️ Dining": 160, "💊 Health": 100, "🎬 Entertainment": 50, "👗 Clothing": 80, "📱 Subscriptions": 40, "✈️ Travel": 200, "📦 Other": 80 };
}

function monthKey(date) { return date.slice(0, 7); }
function monthLabel(key) { const [y, m] = key.split("-"); return `${MONTHS[+m - 1]} ${y}`; }
function prevKey(key) { const [y, m] = key.split("-").map(Number); const d = new Date(y, m - 2, 1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; }

export default function App() {
  const [tab, setTab] = useState("overview");
  const [entries, setEntries] = useState(sampleData());
  const [budgets, setBudgets] = useState(sampleBudgets());
  const [addOpen, setAddOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], amount: "", category: "🛒 Supermarket", note: "" });
  const [budgetEdit, setBudgetEdit] = useState({ category: "", value: "" });
  const [monthFilter, setMonthFilter] = useState(null);
  const [catFilter, setCatFilter] = useState(null);

  const now = new Date();
  const curKey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;

  function spending(key) {
    const r = {};
    entries.filter(e => monthKey(e.date) === key).forEach(e => { r[e.category] = (r[e.category]||0) + e.amount; });
    return r;
  }

  const curSpend = useMemo(() => spending(curKey), [entries, curKey]);
  const prevSpend = useMemo(() => spending(prevKey(curKey)), [entries, curKey]);
  const allMonths = useMemo(() => [...new Set(entries.map(e => monthKey(e.date)))].sort(), [entries]);

  const totalSpent = Object.values(curSpend).reduce((a,b)=>a+b,0);
  const totalBudget = Object.values(budgets).reduce((a,b)=>a+b,0);
  const remaining = totalBudget - totalSpent;
  const pct = Math.min(100, (totalSpent / totalBudget) * 100);

  function addEntry() {
    if (!form.amount || isNaN(+form.amount)) return;
    setEntries(p => [...p, { ...form, id: Date.now(), amount: +form.amount }].sort((a,b) => new Date(a.date)-new Date(b.date)));
    setForm({ date: new Date().toISOString().split("T")[0], amount: "", category: "🛒 Supermarket", note: "" });
    setAddOpen(false);
  }

  function saveBudget() {
    if (!budgetEdit.value || isNaN(+budgetEdit.value)) return;
    setBudgets(p => ({ ...p, [budgetEdit.category]: +budgetEdit.value }));
    setBudgetOpen(false);
  }

  const filtered = useMemo(() =>
    [...entries].reverse().filter(e =>
      (!monthFilter || monthKey(e.date) === monthFilter) &&
      (!catFilter || e.category === catFilter)
    ), [entries, monthFilter, catFilter]);

  const Cat = ({ id }) => CATEGORIES.find(c => c.id === id);

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif", background: "#F7F5F0", minHeight: "100vh", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #F7F5F0;
          --surface: #FFFFFF;
          --surface2: #F2F0EB;
          --border: #E8E4DC;
          --accent: #8B5E3C;
          --accent-light: #F5EDE5;
          --accent-mid: #BC8A6A;
          --danger: #C0604A;
          --danger-light: #FDF0EE;
          --text: #1C1C1C;
          --text-2: #5A5550;
          --text-3: #9C9690;
          --gold: #B8935A;
          --gold-light: #FBF5EC;
        }

        body { background: var(--bg); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

        .tab-btn {
          background: none; border: none; cursor: pointer;
          font-family: 'Outfit', sans-serif; font-size: 14px; font-weight: 400;
          color: var(--text-3); padding: 8px 16px; border-radius: 8px;
          transition: all 0.2s ease; letter-spacing: 0.01em;
        }
        .tab-btn:hover { color: var(--text); background: var(--surface2); }
        .tab-btn.active { color: var(--accent); background: var(--accent-light); font-weight: 500; }

        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          transition: box-shadow 0.2s ease, transform 0.2s ease;
        }
        .card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.06); }

        .card-clickable { cursor: pointer; }
        .card-clickable:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(0,0,0,0.08); }

        .btn {
          font-family: 'Outfit', sans-serif; border: none; cursor: pointer;
          border-radius: 10px; font-size: 14px; font-weight: 500;
          transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 6px;
        }
        .btn-accent { background: var(--accent); color: #fff; padding: 10px 20px; }
        .btn-accent:hover { background: #7A5233; box-shadow: 0 4px 14px rgba(139,94,60,0.35); transform: translateY(-1px); }
        .btn-outline { background: transparent; border: 1.5px solid var(--border); color: var(--text-2); padding: 9px 20px; }
        .btn-outline:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-light); }

        .field-label {
          font-size: 12px; font-weight: 500; color: var(--text-3);
          text-transform: uppercase; letter-spacing: 0.07em; display: block; margin-bottom: 6px;
        }
        .field {
          width: 100%; padding: 11px 14px; border-radius: 10px;
          border: 1.5px solid var(--border); background: var(--bg);
          font-family: 'Outfit', sans-serif; font-size: 14px; color: var(--text);
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
          appearance: none;
        }
        .field:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(139,94,60,0.1); }
        .field::placeholder { color: var(--text-3); }

        .bar-track { height: 5px; background: var(--border); border-radius: 100px; overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 100px; transition: width 0.7s cubic-bezier(.4,0,.2,1); }

        .chip {
          display: inline-block; padding: 5px 13px; border-radius: 100px;
          font-size: 12px; font-weight: 400; border: 1.5px solid var(--border);
          background: var(--surface); color: var(--text-3); cursor: pointer;
          transition: all 0.18s; white-space: nowrap; font-family: 'Outfit', sans-serif;
        }
        .chip:hover, .chip.on { border-color: var(--accent); color: var(--accent); background: var(--accent-light); }

        .modal-bg {
          position: fixed; inset: 0; z-index: 200;
          background: rgba(28,24,20,0.45);
          backdrop-filter: blur(8px);
          display: flex; align-items: center; justify-content: center; padding: 20px;
          animation: fadeBg 0.2s ease;
        }
        .modal-box {
          background: var(--surface); border-radius: 20px;
          padding: 32px; width: 100%; max-width: 400px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.15);
          animation: slideUp 0.25s cubic-bezier(.4,0,.2,1);
        }

        .row {
          display: flex; align-items: center; gap: 12px;
          padding: 13px 0; border-bottom: 1px solid var(--surface2);
          transition: background 0.15s;
        }
        .row:last-child { border-bottom: none; }
        .row:hover { background: var(--bg); margin: 0 -16px; padding: 13px 16px; border-radius: 10px; border-bottom-color: transparent; }
        .del-btn { background: none; border: none; cursor: pointer; color: var(--text-3); font-size: 14px; padding: 4px 6px; border-radius: 6px; opacity: 0; transition: all 0.15s; }
        .row:hover .del-btn { opacity: 1; }
        .del-btn:hover { color: var(--danger); background: var(--danger-light); }

        @keyframes fadeBg { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pageIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .page { animation: pageIn 0.3s ease; }

        @keyframes countUp { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
        .hero-num { animation: countUp 0.5s cubic-bezier(.4,0,.2,1); }
      `}</style>

      {/* ── NAV ── */}
      <nav style={{ background: "rgba(247,245,240,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 100, padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="9" fill="#8B5E3C"/>
            <path d="M8 20 Q12 10 16 16 Q20 22 24 12" stroke="#F5EDE5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <circle cx="24" cy="12" r="2.2" fill="#F5EDE5"/>
          </svg>
          <span style={{ fontFamily: "'Lora', serif", fontSize: 19, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.02em" }}>fluxo</span>
        </div>

        <div style={{ display: "flex", gap: 4, background: "var(--surface2)", padding: 4, borderRadius: 12 }}>
          {[["overview","Overview"],["entries","Entries"],["budgets","Budgets"]].map(([id, label]) => (
            <button key={id} className={`tab-btn ${tab===id?"active":""}`} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>

        <button className="btn btn-accent" style={{ fontSize: 13 }} onClick={() => setAddOpen(true)}>
          <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> Add
        </button>
      </nav>

      <main style={{ maxWidth: 840, margin: "0 auto", padding: "36px 24px" }}>

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div className="page">

            {/* Big hero */}
            <div style={{ marginBottom: 32 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
                {monthLabel(curKey)}
              </p>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
                <h1 className="hero-num" style={{ fontFamily: "'Lora', serif", fontSize: 60, fontWeight: 600, lineHeight: 1, color: "var(--text)", letterSpacing: "-0.03em" }}>
                  €{totalSpent.toFixed(2)}
                </h1>
                <div style={{ paddingBottom: 8 }}>
                  <p style={{ fontSize: 14, color: "var(--text-2)" }}>of <strong style={{ color: "var(--text)" }}>€{totalBudget}</strong> budget</p>
                  <p style={{ fontSize: 13, color: remaining >= 0 ? "var(--accent)" : "var(--danger)", fontWeight: 500, marginTop: 2 }}>
                    {remaining >= 0 ? `€${remaining.toFixed(2)} left` : `€${Math.abs(remaining).toFixed(2)} over`}
                  </p>
                </div>
              </div>
              <div style={{ maxWidth: 460 }}>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%`, background: pct > 100 ? "var(--danger)" : "var(--accent)" }} />
                </div>
              </div>
            </div>

            {/* 3 stat tiles */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 32 }}>
              {[
                { label: "Spent", value: `€${totalSpent.toFixed(0)}`, detail: `${Math.round(pct)}% of budget`, color: "var(--text)" },
                { label: "Remaining", value: `€${Math.max(0,remaining).toFixed(0)}`, detail: remaining < 0 ? "Over budget" : "available", color: remaining < 0 ? "var(--danger)" : "var(--accent)" },
                {
                  label: "vs Last month",
                  value: (() => { const p = Object.values(prevSpend).reduce((a,b)=>a+b,0); const d = totalSpent - p; return `${d>=0?"+":""}€${Math.abs(d).toFixed(0)}`; })(),
                  detail: (() => { const p = Object.values(prevSpend).reduce((a,b)=>a+b,0); if (!p) return "no prior data"; const pct2 = Math.abs(((totalSpent-p)/p)*100).toFixed(0); return `${totalSpent<=p?"▾ less":"▴ more"} than ${monthLabel(prevKey(curKey))}`; })(),
                  color: (() => { const p = Object.values(prevSpend).reduce((a,b)=>a+b,0); return totalSpent<=p?"var(--accent)":"var(--danger)"; })()
                }
              ].map((s,i) => (
                <div key={i} className="card" style={{ padding: "18px 20px" }}>
                  <p style={{ fontSize: 11, fontWeight: 500, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{s.label}</p>
                  <p style={{ fontFamily: "'Lora', serif", fontSize: 26, fontWeight: 600, color: s.color, lineHeight: 1, marginBottom: 5 }}>{s.value}</p>
                  <p style={{ fontSize: 12, color: "var(--text-3)" }}>{s.detail}</p>
                </div>
              ))}
            </div>

            {/* Category list */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.07em" }}>Categories</p>
              <p style={{ fontSize: 12, color: "var(--text-3)" }}>{monthLabel(curKey)}</p>
            </div>

            <div className="card" style={{ padding: "8px 20px" }}>
              {CATEGORIES.filter(c => curSpend[c.id] || budgets[c.id]).map((cat, i) => {
                const spent = curSpend[cat.id] || 0;
                const budget = budgets[cat.id] || 0;
                const over = budget > 0 && spent > budget;
                const pctCat = budget > 0 ? Math.min(100,(spent/budget)*100) : 0;
                const diff = spent - (prevSpend[cat.id]||0);
                return (
                  <div key={cat.id} style={{ padding: "14px 0", borderBottom: i < CATEGORIES.filter(c => curSpend[c.id]||budgets[c.id]).length-1 ? "1px solid var(--surface2)" : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: budget ? 10 : 0 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--surface2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                        {cat.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>{cat.label}</span>
                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            {prevSpend[cat.id] > 0 && (
                              <span style={{ fontSize: 12, color: diff <= 0 ? "var(--accent)" : "var(--danger)", fontWeight: 500 }}>
                                {diff <= 0 ? "▾" : "▴"} €{Math.abs(diff).toFixed(0)}
                              </span>
                            )}
                            <span style={{ fontFamily: "'Lora', serif", fontSize: 18, fontWeight: 600, color: over ? "var(--danger)" : "var(--text)" }}>
                              €{spent.toFixed(2)}
                            </span>
                            {budget > 0 && <span style={{ fontSize: 12, color: "var(--text-3)", minWidth: 50, textAlign: "right" }}>/ €{budget}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                    {budget > 0 && (
                      <div style={{ paddingLeft: 48 }}>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${pctCat}%`, background: over ? "var(--danger)" : "var(--accent-mid)" }} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* History row */}
            {allMonths.length > 1 && (
              <div style={{ marginTop: 32 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 14 }}>History</p>
                <div style={{ display: "flex", gap: 10 }}>
                  {allMonths.map(mk => {
                    const t = Object.values(spending(mk)).reduce((a,b)=>a+b,0);
                    const isCur = mk === curKey;
                    return (
                      <div key={mk} className="card" style={{ flex: 1, padding: "16px", textAlign: "center", borderColor: isCur ? "var(--accent)" : "var(--border)", background: isCur ? "var(--accent-light)" : "var(--surface)" }}>
                        <p style={{ fontSize: 11, color: isCur ? "var(--accent)" : "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8, fontWeight: 500 }}>{monthLabel(mk)}</p>
                        <p style={{ fontFamily: "'Lora', serif", fontSize: 22, fontWeight: 600, color: isCur ? "var(--accent)" : "var(--text)" }}>€{t.toFixed(0)}</p>
                        <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 5 }}>{Math.round((t/totalBudget)*100)}%</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ENTRIES ── */}
        {tab === "entries" && (
          <div className="page">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Transactions</p>
                <h1 style={{ fontFamily: "'Lora', serif", fontSize: 38, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.02em" }}>
                  All entries
                </h1>
              </div>
              <button className="btn btn-accent" onClick={() => setAddOpen(true)}>+ Add</button>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              <button className={`chip ${!monthFilter?"on":""}`} onClick={() => setMonthFilter(null)}>All months</button>
              {allMonths.map(mk => <button key={mk} className={`chip ${monthFilter===mk?"on":""}`} onClick={() => setMonthFilter(mk===monthFilter?null:mk)}>{monthLabel(mk)}</button>)}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 24 }}>
              <button className={`chip ${!catFilter?"on":""}`} onClick={() => setCatFilter(null)}>All categories</button>
              {CATEGORIES.map(c => <button key={c.id} className={`chip ${catFilter===c.id?"on":""}`} onClick={() => setCatFilter(c.id===catFilter?null:c.id)}>{c.icon} {c.label}</button>)}
            </div>

            <div className="card" style={{ padding: "4px 16px" }}>
              {filtered.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--text-3)", padding: "48px 0", fontSize: 15 }}>No entries found</p>
              ) : filtered.map(e => {
                const cat = CATEGORIES.find(c => c.id === e.category);
                return (
                  <div key={e.id} className="row">
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--surface2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                      {cat?.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>{cat?.label}</p>
                      <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>
                        {new Date(e.date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        {e.note && <span> · {e.note}</span>}
                      </p>
                    </div>
                    <span style={{ fontFamily: "'Lora', serif", fontSize: 17, fontWeight: 600, color: "var(--text)" }}>€{e.amount.toFixed(2)}</span>
                    <button className="del-btn" onClick={() => setEntries(p => p.filter(x => x.id !== e.id))}>✕</button>
                  </div>
                );
              })}
            </div>

            <p style={{ textAlign: "right", fontSize: 12, color: "var(--text-3)", marginTop: 12 }}>{filtered.length} transactions</p>
          </div>
        )}

        {/* ── BUDGETS ── */}
        {tab === "budgets" && (
          <div className="page">
            <div style={{ marginBottom: 28 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Monthly targets</p>
              <h1 style={{ fontFamily: "'Lora', serif", fontSize: 38, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.02em" }}>Budgets</h1>
              <p style={{ fontSize: 14, color: "var(--text-2)", marginTop: 6 }}>Total: <strong>€{totalBudget.toFixed(0)}</strong> / month — tap to edit</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
              {CATEGORIES.map(cat => {
                const spent = curSpend[cat.id] || 0;
                const budget = budgets[cat.id] || 0;
                const over = budget > 0 && spent > budget;
                const p2 = budget > 0 ? Math.min(100,(spent/budget)*100) : 0;
                return (
                  <div key={cat.id} className="card card-clickable" style={{ padding: "18px 20px" }}
                    onClick={() => { setBudgetEdit({ category: cat.id, value: String(budget||"") }); setBudgetOpen(true); }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 9, background: "var(--surface2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>
                          {cat.icon}
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>{cat.label}</span>
                      </div>
                      <span style={{ fontSize: 12, color: "var(--text-3)" }}>Edit</span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: budget ? 10 : 4 }}>
                      <span style={{ fontFamily: "'Lora', serif", fontSize: 22, fontWeight: 600, color: over ? "var(--danger)" : "var(--text)" }}>
                        €{spent.toFixed(0)}
                      </span>
                      <span style={{ fontSize: 13, color: budget ? "var(--text-3)" : "var(--text-3)", fontStyle: budget ? "normal" : "italic" }}>
                        {budget ? `of €${budget}` : "no budget set"}
                      </span>
                    </div>

                    {budget > 0 && (
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${p2}%`, background: over ? "var(--danger)" : "var(--accent)" }} />
                      </div>
                    )}
                    {over && <p style={{ fontSize: 11, color: "var(--danger)", marginTop: 6, fontWeight: 500 }}>€{(spent-budget).toFixed(2)} over</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ── ADD ENTRY MODAL ── */}
      {addOpen && (
        <div className="modal-bg" onClick={e => e.target===e.currentTarget && setAddOpen(false)}>
          <div className="modal-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Lora', serif", fontSize: 26, fontWeight: 600 }}>New entry</h2>
              <button style={{ background: "none", border: "none", fontSize: 18, color: "var(--text-3)", cursor: "pointer", padding: 4 }} onClick={() => setAddOpen(false)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="field-label">Amount (€)</label>
                <input className="field" type="number" placeholder="0.00" value={form.amount} onChange={e => setForm(p=>({...p,amount:e.target.value}))} autoFocus />
              </div>
              <div>
                <label className="field-label">Category</label>
                <select className="field" value={form.category} onChange={e => setForm(p=>({...p,category:e.target.value}))}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Date</label>
                <input className="field" type="date" value={form.date} onChange={e => setForm(p=>({...p,date:e.target.value}))} />
              </div>
              <div>
                <label className="field-label">Note (optional)</label>
                <input className="field" placeholder="e.g. Lidl weekly shop" value={form.note} onChange={e => setForm(p=>({...p,note:e.target.value}))} />
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setAddOpen(false)}>Cancel</button>
                <button className="btn btn-accent" style={{ flex: 2, justifyContent: "center" }} onClick={addEntry}>Add entry</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT BUDGET MODAL ── */}
      {budgetOpen && (
        <div className="modal-bg" onClick={e => e.target===e.currentTarget && setBudgetOpen(false)}>
          <div className="modal-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Lora', serif", fontSize: 26, fontWeight: 600 }}>
                {CATEGORIES.find(c=>c.id===budgetEdit.category)?.icon} {CATEGORIES.find(c=>c.id===budgetEdit.category)?.label}
              </h2>
              <button style={{ background: "none", border: "none", fontSize: 18, color: "var(--text-3)", cursor: "pointer", padding: 4 }} onClick={() => setBudgetOpen(false)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="field-label">Monthly budget (€)</label>
                <input className="field" type="number" placeholder="e.g. 200" value={budgetEdit.value} onChange={e => setBudgetEdit(p=>({...p,value:e.target.value}))} autoFocus />
              </div>
              <div style={{ background: "var(--surface2)", borderRadius: 10, padding: "12px 14px", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>Spent this month</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>€{(curSpend[budgetEdit.category]||0).toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setBudgetOpen(false)}>Cancel</button>
                <button className="btn btn-accent" style={{ flex: 2, justifyContent: "center" }} onClick={saveBudget}>Save budget</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}