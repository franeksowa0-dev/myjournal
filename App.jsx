import { useState, useEffect } from 'react'
import { LayoutDashboard, Sun, BookOpen, MessageSquare, GraduationCap, Target, Settings, PanelLeftClose, PanelLeftOpen, X, ChevronDown, ChevronRight, ChevronLeft, Plus, Pencil, Trash2 } from 'lucide-react'

const DEF = { accounts: [{ id: 'a1', name: 'Main account' }], sel: 'all', trades: [], plans: [], refl: [], study: [], goals: [], models: ['Reversal', 'Continuation'], rc: ['Risk within plan', 'Stop placed before entry'], tc: ['Clear DOL', 'Readable orderflow'] }
const norm = x => { const d = { ...DEF, ...x }; if (!x.accounts) d.accounts = [{ id: 'a1', name: x.account || 'Main account' }]; d.trades = d.trades.map(t => t.acc ? t : { ...t, acc: d.accounts[0].id }); return d }
const load = () => { try { return norm(JSON.parse(localStorage.getItem('tj') || '{}')) } catch { return norm({}) } }
const uid = () => Math.random().toString(36).slice(2, 9)
const money = n => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 })
const cls = n => (n > 0 ? 'pos' : n < 0 ? 'neg' : '')
const net = t => (+t.pnl || 0) - (+t.comm || 0)
const sum = a => a.reduce((s, x) => s + x, 0)
const today = () => new Date().toISOString().slice(0, 10)
const PER = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annual']
const SES = ['Daily', 'Weekly', 'Monthly', 'Asia', 'London', 'NYAM', 'NY Lunch', 'NYPM']
const TABS = [['dash', 'Dashboard', LayoutDashboard], ['plans', 'Pre-Market Plan', Sun], ['trades', 'Trading Journal', BookOpen], ['refl', 'Reflections', MessageSquare], ['study', 'Study', GraduationCap], ['goals', 'Goals', Target], ['sys', 'System', Settings]]

const cfg = d => ({
  plans: { title: 'Pre-Market Plan', w: 520, fields: [
    { k: 'date', l: 'Date', t: 'date' }, { k: 'bias', l: 'Bias', t: 'sel', o: ['Bullish', 'Bearish', 'Neutral'] },
    { k: 'events', l: 'Calendar events', t: 'area', full: 1 }, { k: 'targets', l: 'Targets', t: 'area', full: 1 },
    { k: 'game', l: 'Game plan', t: 'area', full: 1 }, { k: 'notes', l: 'Additional notes', t: 'area', full: 1 },
    { k: 's1', l: 'Daily chart screenshot', t: 'img', full: 1 }, { k: 's2', l: 'Intraday chart screenshot', t: 'img', full: 1 }],
    head: i => <><b>{i.date}</b><span className="tag">{i.bias || 'No bias'}</span></> },
  trades: { title: 'Trading Journal', w: 1000, fields: [
    { k: 'acc', l: 'Account', t: 'sel', o: d.accounts.map(a => ({ v: a.id, l: a.name })) }, { k: 'date', l: 'Date', t: 'date' }, { k: 'entry', l: 'Entry time', t: 'time' }, { k: 'exit', l: 'Exit time', t: 'time' },
    { k: 'inst', l: 'Instrument', t: 'sel', o: ['MNQ', 'MES', 'MYM', 'MGC', 'NQ', 'ES', 'YM', 'GC'] },
    { k: 'model', l: 'Model', t: 'sel', o: d.models }, { k: 'protocol', l: 'Protocol', t: 'sel', o: ['LRLRC', 'HRLRC'] },
    { k: 'qty', l: 'Contracts', t: 'number' },
    { k: 'pnl', l: 'Gross P&L ($)', t: 'number' }, { k: 'comm', l: 'Commission ($)', t: 'number' },
    { k: 'result', l: 'Result', t: 'sel', o: ['Win', 'Loss', 'BE'] }, { k: 'link', l: 'Chart link' },
    { k: 'rating', l: 'Performance rating (1-10)', t: 'number' },
    { k: 'rcx', l: 'Risk management checklist', t: 'chk', o: d.rc, full: 1 }, { k: 'tcx', l: 'Trade checklist', t: 'chk', o: d.tc, full: 1 },
    { k: 'conf', l: 'Confluences', t: 'area', full: 1 }, { k: 'mgmt', l: 'Trade management', t: 'area', full: 1 },
    { k: 'notes', l: 'Notes', t: 'area', full: 1 }, { k: 'exec', l: 'Execution screenshot', t: 'img', full: 1 }],
    head: i => <><b>{i.date}</b><span className="tag">{(d.accounts.find(a => a.id === i.acc) || {}).name}</span><span>{i.inst}</span><span>{i.model}</span><span>{i.protocol}</span><b className={cls(net(i))}>{money(net(i))}</b><span className={'tag ' + i.result}>{i.result}</span></> },
  refl: { title: 'Reflections', w: 520, fk: 'period', fo: PER, fields: [
    { k: 'period', l: 'Period', t: 'sel', o: PER }, { k: 'date', l: 'Date', t: 'date' }, { k: 'rating', l: 'Rating (1-10)', t: 'number' },
    { k: 'text', l: 'Reflection', t: 'area', full: 1 }, { k: 'well', l: 'What went well', t: 'area', full: 1 },
    { k: 'lessons', l: 'Lessons learned', t: 'area', full: 1 }, { k: 'improve', l: 'Areas for improvement', t: 'area', full: 1 }],
    head: i => <><b>{i.date}</b><span className="tag">{i.period}</span><span className="mu">{i.rating ? i.rating + '/10' : ''}</span></> },
  study: { title: 'Study', w: 1000, fk: 'session', fo: SES, fields: [
    { k: 'date', l: 'Date', t: 'date' }, { k: 'session', l: 'Session / type', t: 'sel', o: SES }, { k: 'title', l: 'Title', full: 1 },
    { k: 'desc', l: 'Description', t: 'area', rows: 8, full: 1 }, { k: 'shot', l: 'Chart screenshot', t: 'img', full: 1 }],
    head: i => <><b>{i.date}</b><span className="tag">{i.session}</span><span>{i.title}</span></> },
  goals: { title: 'Goals', w: 520, fk: 'period', fo: PER, fields: [
    { k: 'title', l: 'Title', full: 1 }, { k: 'period', l: 'Period', t: 'sel', o: PER }, { k: 'status', l: 'Status', t: 'sel', o: ['Active', 'Completed'] },
    { k: 'target', l: 'Target date', t: 'date' }, { k: 'progress', l: 'Progress (%)', t: 'number' },
    { k: 'desc', l: 'Description', t: 'area', full: 1 }, { k: 'criteria', l: 'Success metrics', t: 'area', full: 1 },
    { k: 'subs', l: 'Sub-goals (one per line)', t: 'area', full: 1 }],
    head: i => <><b>{i.title}</b><span className="tag">{i.period}</span><span className="tag">{i.status || 'Active'}</span><span className="bar"><i style={{ width: (i.progress || 0) + '%' }} /></span></> },
})

function Img({ s }) {
  const [o, setO] = useState(false)
  return s ? <><img className="thumb" src={s} onClick={() => setO(true)} />{o && <div className="lb" onClick={() => setO(false)}><img src={s} /></div>}</> : null
}

function Form({ fields, init, onSave }) {
  const [v, setV] = useState(init)
  const set = (k, x) => setV(p => ({ ...p, [k]: x }))
  const file = (k, f) => { if (!f) return; const r = new FileReader(); r.onload = () => set(k, r.result); r.readAsDataURL(f) }
  const tog = (k, o) => { const a = v[k] || []; set(k, a.includes(o) ? a.filter(x => x !== o) : [...a, o]) }
  return <div className="form">
    {fields.map(f => <div key={f.k} className={'fld' + (f.full ? ' full' : '')}><span>{f.l}</span>
      {f.t === 'area' ? <textarea rows={f.rows || 3} value={v[f.k] || ''} onChange={e => set(f.k, e.target.value)} />
        : f.t === 'sel' ? <select value={v[f.k] || ''} onChange={e => set(f.k, e.target.value)}><option value="">Select…</option>{f.o.map(o => typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>)}</select>
        : f.t === 'chk' ? <div className="chips">{f.o.length ? f.o.map(o => <button type="button" key={o} className={(v[f.k] || []).includes(o) ? 'on' : ''} onClick={() => tog(f.k, o)}>{o}</button>) : <em className="mu">Add criteria in System</em>}</div>
        : f.t === 'img' ? <><input type="file" accept="image/*" onChange={e => file(f.k, e.target.files[0])} /><Img s={v[f.k]} /></>
        : <input type={f.t || 'text'} value={v[f.k] ?? ''} onChange={e => set(f.k, e.target.value)} />}
    </div>)}
    <div className="full"><button className="primary" onClick={() => onSave(v)}>Save</button></div>
  </div>
}

function Section({ c, cf, items, setEd, del, upd, defAcc }) {
  const [flt, setFlt] = useState('')
  const [open, setOpen] = useState({})
  const list = cf.fk && flt ? items.filter(i => i[cf.fk] === flt) : items
  const sorted = [...list].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  return <>
    <div className="hd"><h1>{cf.title}</h1><button className="primary" onClick={() => setEd({ c, item: { date: today(), ...(c === 'trades' ? { acc: defAcc } : {}) } })}><Plus size={14} /> Add</button></div>
    {c === 'refl' && <div className="grid5">{PER.map(p => { const r = items.filter(i => i.period === p), a = r.filter(i => i.rating); return <div className="card" key={p}><small>{p}</small><b>{r.length}</b><small>{a.length ? 'avg ' + (sum(a.map(i => +i.rating)) / a.length).toFixed(1) : '—'}</small></div> })}</div>}
    {cf.fk && <div className="chips">{['', ...cf.fo].map(o => <button key={o} className={flt === o ? 'on' : ''} onClick={() => setFlt(o)}>{o || 'All'}</button>)}</div>}
    {!sorted.length && <p className="mu">Nothing here yet. Use Add to create the first entry.</p>}
    {sorted.map(it => { const o = open[it.id]; return <div className="item" key={it.id}>
      <div className="row">
        <button className="ghost sm" onClick={() => setOpen({ ...open, [it.id]: !o })}>{o ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
        {cf.head(it)}<span className="sp" />
        <button className="ghost sm" onClick={() => setEd({ c, item: it })}><Pencil size={13} /></button>
        <button className="ghost sm" onClick={() => del(c, it.id)}><Trash2 size={13} /></button>
      </div>
      {o && <div className="body">{cf.fields.map(f => {
        const val = it[f.k]
        if (!val || (Array.isArray(val) && !val.length) || f.k === 'date' || f.k === 'acc') return null
        if (f.t === 'img') return <Img key={f.k} s={val} />
        if (f.k === 'subs') return <div key={f.k}>{val.split('\n').filter(Boolean).map((s, i) => { const dn = it.done || []; return <label className="sub" key={i}><input type="checkbox" style={{ width: 'auto' }} checked={dn.includes(i)} onChange={() => upd(c, { ...it, done: dn.includes(i) ? dn.filter(x => x !== i) : [...dn, i] })} />{s}</label> })}</div>
        return <p key={f.k}><b>{f.l}:</b> {Array.isArray(val) ? val.join(', ') : val}</p>
      })}</div>}
    </div> })}
  </>
}

const St = ({ l, v, c }) => <div className="card"><small>{l}</small><b className={c}>{v}</b></div>

function Dash({ d, setD, trades }) {
  const T = [...trades].sort((a, b) => (a.date + (a.entry || '')).localeCompare(b.date + (b.entry || '')))
  const N = T.map(net), W = N.filter(x => x > 0), L = N.filter(x => x < 0)
  const days = {}; T.forEach(t => { days[t.date] = (days[t.date] || 0) + net(t) })
  const dv = Object.values(days)
  const aw = W.length ? sum(W) / W.length : 0, al = L.length ? sum(L) / L.length : 0
  const pf = L.length ? sum(W) / Math.abs(sum(L)) : W.length ? Infinity : 0
  let s = 0, dir = 0
  for (let i = N.length - 1; i >= 0; i--) { const g = Math.sign(N[i]); if (i === N.length - 1) dir = g; if (g !== dir) break; s++ }
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—'
  let cum = 0; const pts = N.map(x => (cum += x))
  const mx = Math.max(0, ...pts), mn = Math.min(0, ...pts), rg = (mx - mn) || 1
  const y = p => 150 - (p - mn) / rg * 140
  const path = pts.map((p, i) => (pts.length > 1 ? i / (pts.length - 1) * 600 : 300) + ',' + y(p)).join(' ')
  const now = new Date(), [m, setM] = useState(now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0'))
  const [yy, mo] = m.split('-').map(Number)
  const first = (new Date(yy, mo - 1, 1).getDay() + 6) % 7, dim = new Date(yy, mo, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)]
  const shift = k => { const n = new Date(yy, mo - 1 + k, 1); setM(n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0')) }
  const mxd = Math.max(1, ...dv.map(Math.abs))
  const cnt = r => trades.filter(t => t.result === r).length
  const nw = cnt('Win'), nl = cnt('Loss'), nb = cnt('BE'), tot = nw + nl + nb || 1
  const a = nw / tot * 100, b = a + nl / tot * 100
  const models = [...new Set([...d.models, ...trades.map(t => t.model).filter(Boolean)])]
  return <>
    <div className="hd"><h1>Dashboard</h1></div>
    <div className="grid5">
      <St l="Net P&L" v={money(sum(N))} c={cls(sum(N))} /><St l="Trade win %" v={pct(W.length, N.length)} />
      <St l="Daily win %" v={pct(dv.filter(x => x > 0).length, dv.length)} /><St l="Avg R:R" v={al ? (aw / Math.abs(al)).toFixed(2) : '—'} />
      <St l="Profit factor" v={pf === Infinity ? '∞' : pf.toFixed(2)} />
    </div>
    <div className="grid5">
      <St l="Total trades" v={N.length} /><St l="Avg win" v={money(aw)} c="pos" /><St l="Avg loss" v={money(al)} c="neg" />
      <St l="Best trade" v={N.length ? money(Math.max(...N)) : '—'} c={N.length ? cls(Math.max(...N)) : ''} />
      <St l="Current streak" v={s ? s + (dir > 0 ? ' W' : dir < 0 ? ' L' : ' BE') : '—'} />
    </div>
    <div className="card" style={{ marginBottom: 10 }}><h3>Equity curve</h3>
      {N.length ? <svg viewBox="0 0 600 160" width="100%"><line x1="0" x2="600" y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,.2)" strokeDasharray="4" /><polyline points={path} fill="none" stroke="#e9e7e2" strokeWidth="2" /></svg> : <p className="mu">Log a trade to see your equity curve.</p>}
    </div>
    <div className="card" style={{ marginBottom: 10 }}>
      <div className="row"><button className="ghost sm" onClick={() => shift(-1)}><ChevronLeft size={14} /></button><b>{m}</b><button className="ghost sm" onClick={() => shift(1)}><ChevronRight size={14} /></button></div>
      <div className="cal" style={{ marginTop: 10 }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => <small key={x}>{x}</small>)}
        {cells.map((c, i) => { const p = c && days[m + '-' + String(c).padStart(2, '0')]; const has = p !== undefined && c
          return <div key={i} style={c ? { background: has && p ? (p > 0 ? 'rgba(62,207,142,' : 'rgba(255,93,93,') + (.15 + .45 * Math.abs(p) / mxd) + ')' : undefined } : { border: 0 }}>{c && <><small>{c}</small>{has && <b className={cls(p)} style={{ display: 'block' }}>{money(p)}</b>}</>}</div> })}
      </div>
    </div>
    <div className="grid2">
      <div className="card"><h3>Trade breakdown</h3><div className="row"><div className="pie" style={{ background: `conic-gradient(#3ecf8e 0 ${a}%, #ff5d5d ${a}% ${b}%, #6b7280 ${b}% 100%)` }} />
        <div><div className="pos">Win {nw}</div><div className="neg">Loss {nl}</div><div className="mu">BE {nb}</div></div></div></div>
      <div className="card"><h3>Accounts</h3><table><tbody>{d.accounts.map(a => { const r = d.trades.filter(t => t.acc === a.id); return <tr key={a.id}><td>{a.name}</td><td>{r.length} trades</td><td className={cls(sum(r.map(net)))}>{money(sum(r.map(net)))}</td></tr> })}</tbody></table></div>
    </div>
    <div className="card"><h3>Model performance</h3>
      <table><thead><tr><th>Model</th><th>Trades</th><th>Win %</th><th>Net P&L</th></tr></thead><tbody>
        {models.map(mdl => { const r = trades.filter(t => t.model === mdl); return <tr key={mdl}><td>{mdl}</td><td>{r.length}</td><td>{pct(r.filter(t => net(t) > 0).length, r.length)}</td><td className={cls(sum(r.map(net)))}>{money(sum(r.map(net)))}</td></tr> })}
      </tbody></table></div>
  </>
}

function List({ title, items, onChange }) {
  const [t, setT] = useState('')
  const add = () => { if (t.trim()) { onChange([...items, t.trim()]); setT('') } }
  return <div className="card" style={{ marginBottom: 10 }}><h3>{title}</h3>
    <div className="chips">{items.map(i => <span className="chip" key={i}>{i}<button onClick={() => onChange(items.filter(x => x !== i))} aria-label="Remove"><X size={12} /></button></span>)}</div>
    <div className="row"><input style={{ flex: 1 }} value={t} onChange={e => setT(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="Add…" /><button className="primary" onClick={add}>Add</button></div></div>
}

function System({ d, setD }) {
  const exp = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'trading-journal-backup.json'; a.click() }
  const imp = f => { if (!f) return; const r = new FileReader(); r.onload = () => { try { setD(norm(JSON.parse(r.result))) } catch { alert('This file is not a valid backup.') } }; r.readAsText(f) }
  const up = k => v => setD(p => ({ ...p, [k]: v }))
  const addAcc = () => { const n = prompt('Account name'); if (n && n.trim()) setD(p => ({ ...p, accounts: [...p.accounts, { id: uid(), name: n.trim() }] })) }
  const rmAcc = a => { if (d.accounts.length < 2) return alert('You need at least one account.'); if (d.trades.some(t => t.acc === a.id)) return alert('This account has trades. Delete them first.'); setD(p => ({ ...p, accounts: p.accounts.filter(x => x.id !== a.id), sel: p.sel === a.id ? 'all' : p.sel })) }
  return <>
    <div className="hd"><h1>System</h1></div>
    <div className="card" style={{ marginBottom: 10 }}><h3>Trading accounts</h3>
      {d.accounts.map(a => <div className="row" key={a.id} style={{ marginBottom: 6 }}><input style={{ flex: 1 }} value={a.name} onChange={e => setD(p => ({ ...p, accounts: p.accounts.map(x => x.id === a.id ? { ...x, name: e.target.value } : x) }))} /><button className="ghost" onClick={() => rmAcc(a)}>Delete</button></div>)}
      <button className="primary" onClick={addAcc}>Add account</button></div>
    <List title="Trading models" items={d.models} onChange={up('models')} />
    <List title="Risk management checklist" items={d.rc} onChange={up('rc')} />
    <List title="Trade checklist" items={d.tc} onChange={up('tc')} />
    <div className="card"><h3>Backup</h3>
      <p className="mu">Data lives only in this browser. Clearing site data deletes it, so export a backup regularly.</p>
      <div className="row"><button className="primary" onClick={exp}>Export JSON</button><input type="file" accept=".json" style={{ width: 'auto' }} onChange={e => imp(e.target.files[0])} /></div></div>
  </>
}

export default function App() {
  const [d, setD] = useState(load), [tab, setTab] = useState('dash'), [col, setCol] = useState(false), [ed, setEd] = useState(null)
  useEffect(() => { try { localStorage.setItem('tj', JSON.stringify(d)) } catch { alert('Storage is full. Export a backup and remove large screenshots.') } }, [d])
  const C = cfg(d)
  const vis = d.sel === 'all' ? d.trades : d.trades.filter(t => t.acc === d.sel)
  const addAcc = () => { const n = prompt('Account name'); if (n && n.trim()) { const id = uid(); setD(p => ({ ...p, accounts: [...p.accounts, { id, name: n.trim() }], sel: id })) } }
  const save = v => { const c = ed.c; setD(p => ({ ...p, [c]: v.id ? p[c].map(x => x.id === v.id ? v : x) : [{ ...v, id: uid() }, ...p[c]] })); setEd(null) }
  const del = (c, id) => confirm('Delete this entry?') && setD(p => ({ ...p, [c]: p[c].filter(x => x.id !== id) }))
  const upd = (c, x) => setD(p => ({ ...p, [c]: p[c].map(i => i.id === x.id ? x : i) }))
  return <div className="app">
    <nav className={'side' + (col ? ' c' : '')}>
      <button onClick={() => setCol(!col)} aria-label="Toggle sidebar">{col ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}{!col && 'Collapse'}</button>
      {TABS.map(([id, name, Ic]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)} title={name}><Ic size={18} />{!col && name}</button>)}
    </nav>
    <main className="main">
      {(tab === 'dash' || tab === 'trades') && <div className="chips">{[{ id: 'all', name: 'All accounts' }, ...d.accounts].map(a => <button key={a.id} className={d.sel === a.id ? 'on' : ''} onClick={() => setD(p => ({ ...p, sel: a.id }))}>{a.name}</button>)}<button onClick={addAcc}>+ New account</button></div>}
      {tab === 'dash' ? <Dash d={d} setD={setD} trades={vis} /> : tab === 'sys' ? <System d={d} setD={setD} /> : <Section key={tab} c={tab} cf={C[tab]} items={tab === 'trades' ? vis : d[tab]} defAcc={d.sel === 'all' ? d.accounts[0].id : d.sel} setEd={setEd} del={del} upd={upd} />}
    </main>
    {ed && <aside className="panel" style={{ width: C[ed.c].w }}>
      <div className="hd"><h1>{ed.item.id ? 'Edit' : 'New'} · {C[ed.c].title}</h1><button className="ghost" onClick={() => setEd(null)} aria-label="Close"><X size={16} /></button></div>
      <Form key={ed.item.id || 'new'} fields={C[ed.c].fields} init={ed.item} onSave={save} />
    </aside>}
  </div>
}
