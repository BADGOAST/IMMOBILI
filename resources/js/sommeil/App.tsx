import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const paths = {
  bed: 'M3 18v-6m18 6v-6M3 15h18M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M3 12h18M8 12V9h8v3',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  box: 'm12 3 9 5v8l-9 5-9-5V8zm-9 5 9 5 9-5m-9 5v8M7.5 5.5l9 5',
  layers: 'm12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
  cart: 'M3 4h2l2.5 11H18l3-8H6m3 13h.01M18 20h.01',
  factory: 'M3 21V7h4v10l6-4v4l8-4v8zM7 9V4H3v3m4 14v-2m5 2v-2m5 2v-2',
  bag: 'M5 8h14l2 13H3zm4 1V6a3 3 0 0 1 6 0v3',
  truck: 'M2 5h13v12H2zm13 5h4l3 4v3h-7M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  receipt: 'M5 3l2 1 2-1 3 1 3-1 2 1 2-1v18l-2-1-2 1-3-1-3 1-2-1-2 1zm4 6h6m-6 4h6m-6 4h3',
  search: 'M21 21l-4.5-4.5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  right: 'm9 18 6-6-6-6', down: 'm6 9 6 6 6-6', arrow: 'M4 12h15m-6-6 6 6-6 6',
  calendar: 'M4 6h16v15H4zm0 5h16M8 3v5m8-5v5',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-5v5l3 2',
  alert: 'M10.3 4.8 2.6 18a1.5 1.5 0 0 0 1.3 2h16.2a1.5 1.5 0 0 0 1.3-2L13.7 4.8a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01',
  file: 'M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6',
  check: 'm5 12 4 4L19 6', plus: 'M12 5v14M5 12h14', close: 'm6 6 12 12M6 18 18 6',
  menu: 'M4 6h16M4 12h16M4 18h16', info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-1v6m0-10h.01',
  flow: 'M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6m4 4v6',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18M10.6 6.1A11 11 0 0 1 12 6c6.5 0 10 6 10 6a15 15 0 0 1-3.2 3.5M6.2 7.5A16 16 0 0 0 2 12s3.5 6 10 6a11 11 0 0 0 3.1-.4m-5.2-7.7a3 3 0 0 0 4.2 4.2',
  mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
  lock: 'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3',
  logout: 'M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5m5-14 5 5-5 5m-7-5h12',
} as const
type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d={paths[name]} /></svg>
}

const nav = [
  ['Tableau de bord', '/', 'grid'], ['Référencement', '/referentiel', 'box'], ['Stocks', '/stocks', 'layers'],
  ['Ventes (Devis & BC)', '/ventes', 'cart'], ['Production (OF)', '/production', 'factory'], ['Achats', '/achats', 'bag'],
  ['Livraisons & Délais', '/livraisons', 'truck'], ['Facturation', '/facturation', 'receipt'],
] as const
const stageInfo = [
  { name: 'Devis', icon: 'file', color: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500', detail: 'En attente de validation' },
  { name: 'Bon de commande', icon: 'check', color: 'bg-blue-50 text-blue-700', dot: 'bg-blue-600', detail: 'Commande confirmée' },
  { name: 'Production', icon: 'factory', color: 'bg-amber-50 text-amber-800', dot: 'bg-amber-600', detail: 'OF en cours de fabrication' },
  { name: 'Livraison', icon: 'truck', color: 'bg-emerald-50 text-emerald-800', dot: 'bg-emerald-600', detail: 'Expédition en cours' },
] as const
const initialOrders: { ref: string; client: string; product: string; stage: number; due: number | Date }[] = [
  { ref: 'OF-024', client: 'Maison Delaunay', product: 'Lit Coffre Oslo', stage: 2, due: 2 },
  { ref: 'BC-018', client: 'Les Intérieurs Martin', product: 'Chevet Nordik', stage: 1, due: 3 },
  { ref: 'BL-012', client: 'Hôtel des Pins', product: 'Matelas Hybride', stage: 3, due: 1 },
  { ref: 'DEV-032', client: 'Mobilier du Parc', product: 'Armoire 2 Portes', stage: 0, due: 5 },
  { ref: 'OF-023', client: 'Atelier du Chêne', product: 'Chevet Nordik', stage: 2, due: 3 },
  { ref: 'BC-2026-017', client: 'Hôtel Atlas', product: 'Armoire 2 Portes', stage: 2, due: new Date(2026, 11, 16) },
  { ref: 'BC-2026-019', client: 'Sophie Martin', product: 'Lit Coffre Oslo et Chevet Nordik', stage: 2, due: new Date(2026, 11, 17) },
  { ref: 'DEV-031', client: 'Les Chambres du Sud', product: 'Matelas Hybride', stage: 0, due: 7 },
]
const materials = [
  { name: 'Bois/MDF', detail: 'Panneau MDF 18 mm', ref: 'MAT-MDF-02', qty: '2 panneaux', stock: '8 panneaux' },
  { name: 'Tissu gris', detail: 'Revêtement du coffre', ref: 'MAT-TIS-01', qty: '3 m', stock: '4 m' },
  { name: 'Mousse', detail: 'Garnissage de la tête de lit', ref: 'MAT-MOU-03', qty: '1 plaque', stock: '24 plaques' },
  { name: 'Quincaillerie', detail: 'Visserie et mécanisme de relevage', ref: 'MAT-QUI-04', qty: '1 kit', stock: '18 kits' },
]
const categories = ['Lit', 'Chevet', 'Armoire', 'Commode', 'Matelas']
type Product = { ref: string; name: string; category: string; dimensions: string; finish: string; made: boolean; delay: number; price: number }
const initialProducts: Product[] = [
  { ref: 'REF-LIT-01', name: 'Lit Coffre Oslo', category: 'Lit', dimensions: '140×190, 160×200', finish: 'Tissu gris, Chêne', made: true, delay: 5, price: 680 },
  { ref: 'REF-CHV-02', name: 'Chevet Nordik', category: 'Chevet', dimensions: 'Standard', finish: 'Chêne, Blanc mat', made: true, delay: 2, price: 145 },
  { ref: 'REF-ARM-03', name: 'Armoire 2 Portes', category: 'Armoire', dimensions: '180×210', finish: 'Noyer, Blanc mat', made: true, delay: 6, price: 890 },
  { ref: 'REF-MAT-04', name: 'Matelas Hybride', category: 'Matelas', dimensions: '160×200, 180×200', finish: '', made: false, delay: 0, price: 420 },
  { ref: 'REF-COM-05', name: 'Commode 4 Tiroirs', category: 'Commode', dimensions: '100×90', finish: 'Blanc mat', made: true, delay: 4, price: 390 },
]
const card = 'rounded-lg border border-slate-200 bg-white shadow-[0_1px_2px_#0f172a06]'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold'
const secondary = `${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`
const primary = `${button} bg-blue-600 px-4 text-white hover:bg-blue-700`
const control = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900'
const euro = (value: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(value)
function date(offset: number | Date, full = false) {
  const d = typeof offset === 'number' ? new Date() : offset
  if (typeof offset === 'number') d.setDate(d.getDate() + offset)
  return new Intl.DateTimeFormat('fr-FR', full ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' }).format(d)
}
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
function Pill({ color, children, dot }: { color: string; children: ReactNode; dot?: string }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${color}`}>{dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}{children}</span>
}

function Panel({ title, sub, icon, action, children }: { title: string; sub: string; icon: IconName; action?: ReactNode; children: ReactNode }) {
  return <section className={`${card} min-w-0`}><div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 px-5 py-5"><div className="flex items-start gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon name={icon} size={18} /></div><div><h2 className="text-base font-bold leading-6">{title}</h2><p className="mt-0.5 text-sm text-slate-600">{sub}</p></div></div>{action}</div>{children}</section>
}

function Modal({ title, subtitle, drawer, close, children }: { title: string; subtitle?: string; drawer?: boolean; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element?.showModal()
    return () => { element?.close(); if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus() }
  }, [])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close() } }} className={`fixed max-h-dvh w-full overflow-y-auto bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/45 ${drawer ? 'inset-y-0 right-0 left-auto m-0 h-dvh max-w-[480px]' : 'inset-0 m-auto max-w-[550px] rounded-xl'}`}>
    <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-6"><div><h2 id="dialog-title" className="text-xl font-bold">{title}</h2>{subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}</div><button onClick={close} className={`${button} -m-2 text-slate-600 hover:bg-slate-100`} aria-label="Fermer"><Icon name="close" /></button></div>{children}
  </dialog>
}

function Dashboard({ orders, alerts, openStock, openOrder }: { orders: typeof initialOrders; alerts: ReturnType<typeof materialAlerts>; openStock: (ref?: string) => void; openOrder: (order: typeof initialOrders[number]) => void }) {
  const [stage, setStage] = useState<number | null>(null)
  const [expanded, setExpanded] = useState(false)
  const filtered = orders.filter(o => stage === null || o.stage === stage)
  const metrics = [
    { label: 'Commandes actives', value: orders.length, note: 'Tous parcours confondus', icon: 'cart', color: 'bg-blue-50 text-blue-700' },
    { label: 'OF en cours', value: orders.filter(o => o.stage === 2).length, note: 'En cours de fabrication', icon: 'factory', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Alertes stock', value: alerts.length, note: 'Articles sous le seuil', icon: 'alert', color: 'bg-red-50 text-red-700', danger: true },
    { label: 'Délai moyen livraison', value: '6,5', unit: 'j', note: 'Sur les 30 derniers jours', icon: 'clock', color: 'bg-emerald-50 text-emerald-800' },
  ] as const
  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-[clamp(1.55rem,2.35vw,2rem)] font-bold tracking-tight">Pilotage Atelier — SOMMEIL-ERP</h1><p className="mt-1.5 text-sm text-slate-600">Vue d’ensemble de vos commandes, de la production et des stocks.</p></div>
      <div className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700"><Icon name="calendar" size={17} /><span className="first-letter:uppercase">{date(0, true)}</span></div>
    </div>
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(m => {
      const content = <><div className="flex items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${m.color}`}><Icon name={m.icon} size={20} /></span><span className="text-sm font-semibold text-slate-700">{m.label}</span></div><div className={`mt-3 text-[32px] leading-none font-bold tracking-tight tabular-nums ${'danger' in m ? 'text-red-700' : ''}`}>{m.value}{'unit' in m && <span className="ml-1 text-xl">{m.unit}</span>}</div><p className="mt-2 text-sm text-slate-600">{m.note}</p></>
      const classes = `${card} p-4 text-left sm:p-5`
      return 'danger' in m ? <button key={m.label} className={`${classes} hover:border-red-300`} onClick={() => openStock()}>{content}</button> : <div key={m.label} className={classes}>{content}</div>
    })}</div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2.05fr)_minmax(0,1fr)]">
      <Panel title="Suivi Parcours Client" sub="Devis → BC → OF → Livraison" icon="flow" action={<Pill color="bg-slate-100 text-slate-700">{orders.length} commandes</Pill>}>
        <div className="grid grid-cols-2 gap-2 px-5 py-4 md:grid-cols-4">{stageInfo.map((s, i) => <button key={s.name} aria-pressed={stage === i} onClick={() => { setStage(stage === i ? null : i); setExpanded(false) }} className={`min-w-0 rounded-lg border p-2.5 text-left transition-colors ${stage === i ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50/75 hover:border-blue-300'}`}><span className="flex items-center justify-between gap-1"><span className={`grid size-8 place-items-center rounded-md ${s.color}`}><Icon name={s.icon} size={16} /></span><span className="text-xl font-bold tabular-nums">{orders.filter(o => o.stage === i).length}</span></span><span className="mt-2 block text-sm leading-tight font-semibold">{s.name}</span></button>)}</div>
        <div className="overflow-x-auto"><table className="w-full min-w-[495px] text-left text-sm"><thead className="border-y border-slate-200 bg-slate-50 text-slate-600"><tr>{['Référence', 'Client / Produit', 'Étape', 'Échéance'].map((x, i) => <th key={x} className={`px-2 py-2.5 font-semibold ${i === 0 ? 'pl-5' : ''}`}>{x}</th>)}<th className="w-12"><span className="sr-only">Détail</span></th></tr></thead><tbody>{filtered.slice(0, expanded ? filtered.length : 4).map(o => <tr key={o.ref} className="border-b border-slate-200 hover:bg-slate-50"><td className="py-3 pr-2 pl-5 font-semibold whitespace-nowrap text-blue-700"><button className="min-h-11 rounded-sm hover:underline" onClick={() => openOrder(o)}>{o.ref}</button></td><td className="px-2 py-3"><div className="font-semibold">{o.client}</div><div className="text-slate-600">{o.product}</div></td><td className="px-2 py-3"><Pill color={stageInfo[o.stage].color} dot={stageInfo[o.stage].dot}>{o.stage === 1 ? 'Confirmée' : stageInfo[o.stage].name}</Pill></td><td className="px-2 py-3 whitespace-nowrap text-slate-700 tabular-nums">{date(o.due)}</td><td><button onClick={() => openOrder(o)} className={`${button} text-slate-600 hover:text-blue-700`} aria-label={`Voir ${o.ref}`}><Icon name="right" size={16} /></button></td></tr>)}</tbody></table></div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-5 py-1"><span className="text-sm text-slate-600">{expanded ? filtered.length : Math.min(filtered.length, 4)} sur {filtered.length} commandes</span>{stage !== null ? <button className={`${button} -mr-3 text-blue-700 hover:underline`} onClick={() => { setStage(null); setExpanded(false) }}>Effacer le filtre</button> : <button className={`${button} -mr-3 text-blue-700 hover:underline`} onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>{expanded ? 'Afficher moins' : 'Toutes les commandes'}<Icon name="arrow" size={16} /></button>}</div>
      </Panel>
      <Panel title="Alertes Matières & Variantes" sub="Suivi des stocks sous le seuil" icon="alert" action={<Pill color="bg-red-50 text-red-700">{alerts.length} alertes</Pill>}>
        <div className="space-y-3 p-4">{alerts.map(a => <button key={a.ref} className="block w-full rounded-lg border border-slate-200 p-3 text-left hover:border-blue-300" onClick={() => openStock(a.ref)}><span className="flex flex-wrap items-start justify-between gap-2"><span className="flex items-start gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-md ${a.color}`}><Icon name={a.icon} size={18} /></span><span><span className="block text-sm font-bold">{a.name}</span><span className="block text-sm text-slate-600">{a.ref}</span></span></span><Pill color={a.color}>{a.status}</Pill></span><span className="mt-3 flex flex-wrap justify-between gap-x-1 text-sm text-slate-600"><span className="font-semibold text-slate-800">{a.left} en stock</span><span>Seuil : {a.min}</span></span><span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${a.bar}`} style={{ width: `${a.percent}%` }} /></span></button>)}</div>
        {!alerts.length && <p className="px-5 pb-4 text-sm text-slate-600">Aucune matière sous le seuil.</p>}
        <div className="border-t border-slate-200 px-4 py-1"><button className={`${button} w-full justify-between text-blue-700 hover:bg-blue-50`} onClick={() => openStock()}>Voir les alertes de stock <Icon name="arrow" size={16} /></button></div>
      </Panel>
    </div>
  </>
}

function Catalog({ products, stock, tab, setTab, category, setCategory, query, onNew, onProduct }: { products: Product[]; stock: StockItem[]; tab: boolean; setTab: (v: boolean) => void; category: string; setCategory: (v: string) => void; query: string; onNew: () => void; onProduct: (p: Product) => void }) {
  const list = products.filter(p => (category === 'Tous' || p.category === category) && normalize(`${p.ref} ${p.name} ${p.category} ${p.dimensions} ${p.finish}`).includes(normalize(query)))
  const matchedMaterials = materials.filter(m => normalize(`${m.ref} ${m.name} ${m.detail}`).includes(normalize(query))).map(m => {
    const item = stock.find(i => i.id === m.ref)
    return { ...m, stock: item ? units(item.available, item.unit) : m.stock }
  })
  const alerts = materialAlerts(stock)
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-[clamp(1.55rem,2.35vw,2rem)] font-bold tracking-tight">Catalogue Produits & Matières Premières</h1><p className="mt-1.5 text-sm text-slate-600">Gérez vos articles, leurs variantes et leurs nomenclatures de fabrication.</p></div><button className={primary} onClick={onNew}><Icon name="plus" size={18} />Nouvel article</button></div>
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap gap-x-5 border-b border-slate-200 px-5" aria-label="Sections du catalogue" role="group">{['Produits finis & Variantes', 'Matières & BOM'].map((label, i) => <button key={label} aria-pressed={tab === Boolean(i)} onClick={() => setTab(Boolean(i))} className={`min-h-[54px] border-b-2 px-1 text-sm font-semibold ${tab === Boolean(i) ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>{label}</button>)}</div>
      {!tab ? <>
        <div className="flex flex-wrap items-center gap-2 px-5 py-4" role="group" aria-label="Filtrer par catégorie">{['Tous', ...categories].map(c => <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)} className={`${button} rounded-full border ${category === c ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{c}</button>)}</div>
        <div className="overflow-x-auto"><table className="w-full min-w-[825px] text-left text-sm"><thead className="border-y border-slate-200 bg-slate-50 text-slate-600"><tr>{['REF', 'Produit', 'Catégorie', 'Variantes (Dim / Finition)', 'Obtention', 'Délai std', 'Prix HT'].map((label, i) => <th key={label} className={`px-3 py-3 font-semibold whitespace-nowrap ${i === 0 ? 'pl-5' : ''} ${i === 6 ? 'text-right' : ''}`}>{label}</th>)}<th className="w-12"><span className="sr-only">Fiche article</span></th></tr></thead><tbody>{list.map(p => <tr key={p.ref} className="border-b border-slate-200 hover:bg-slate-50"><td className="py-4 pr-3 pl-5 font-semibold whitespace-nowrap text-blue-700"><button onClick={() => onProduct(p)} className="min-h-11 hover:underline">{p.ref}</button></td><td className="px-3 py-4 font-semibold">{p.name}</td><td className="px-3 py-4"><Pill color="bg-slate-100 text-slate-700">{p.category}</Pill></td><td className="px-3 py-4"><div className="font-medium">{p.dimensions}</div>{p.finish && <div className="mt-0.5 text-slate-600">{p.finish}</div>}</td><td className="px-3 py-4"><Pill color={p.made ? 'bg-emerald-50 text-emerald-800' : 'bg-blue-50 text-blue-700'}>{p.made ? 'Fabriqué' : 'Acheté/Revendu'}</Pill></td><td className="px-3 py-4 whitespace-nowrap text-slate-700 tabular-nums">{p.made ? `${p.delay} ${p.delay === 1 ? 'jour' : 'jours'}` : `${p.delay} j (Achat)`}</td><td className="px-3 py-4 text-right font-semibold whitespace-nowrap tabular-nums">{euro(p.price)}</td><td><button onClick={() => onProduct(p)} className={`${button} text-slate-600 hover:text-blue-700`} aria-label={`Voir la fiche : ${p.name}`}><Icon name="right" size={17} /></button></td></tr>)}</tbody></table></div>
        {!list.length && <p className="p-8 text-center text-sm text-slate-600">Aucun article ne correspond à votre sélection.</p>}
        <p aria-live="polite" className="px-5 py-4 text-sm text-slate-600">{list.length} {list.length === 1 ? 'article affiché' : 'articles affichés'} sur {products.length}</p>
      </> : <div className="p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Matières premières</h2><p className="text-sm text-slate-600">Composants de la nomenclature du Lit Coffre Oslo.</p></div><button className={secondary} onClick={() => onProduct(products[0])}>Voir la nomenclature <Icon name="arrow" size={16} /></button></div><div className="overflow-hidden rounded-lg border border-slate-200">{matchedMaterials.map(m => <div key={m.ref} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-3 last:border-b-0"><div><div className="text-sm font-semibold">{m.name}</div><div className="text-sm text-slate-600">{m.ref} · {m.detail}</div></div><Pill color={alerts.find(a => a.ref === m.ref)?.color ?? 'bg-emerald-50 text-emerald-800'}>{m.stock} en stock</Pill></div>)}{!matchedMaterials.length && <p className="p-4 text-sm text-slate-600">Aucune matière ne correspond à votre recherche.</p>}</div></div>}
    </section>
  </>
}

function NewProduct({ products, save, close }: { products: Product[]; save: (p: Product) => void; close: () => void }) {
  const [error, setError] = useState('')
  const [made, setMade] = useState(true)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (key: string) => String(data.get(key) ?? '').trim()
    const ref = get('ref').toUpperCase()
    if (!ref || !get('name') || !get('dimensions')) { setError('Renseignez la référence, le nom et les dimensions.'); return }
    if (products.some(p => p.ref === ref)) { setError('Cette référence est déjà utilisée.'); return }
    save({ ref, name: get('name'), category: get('category'), dimensions: get('dimensions'), finish: get('finish'), made, delay: Number(get('delay')), price: Number(get('price')) })
  }
  return <Modal title="Nouvel article" subtitle="Ajout temporaire au catalogue de démonstration." close={close}><form onSubmit={submit} className="space-y-4 p-6 text-sm"><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5 font-semibold">Référence<input required name="ref" className={control} placeholder="REF-COM-05" /></label><label className="grid gap-1.5 font-semibold">Nom du produit<input required name="name" className={control} placeholder="Commode Alba" /></label><label className="grid gap-1.5 font-semibold">Catégorie<select name="category" className={control}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label className="grid gap-1.5 font-semibold">Obtention<select className={control} value={made ? 'fabrication' : 'achat'} onChange={e => setMade(e.target.value === 'fabrication')}><option value="fabrication">Fabriqué</option><option value="achat">Acheté/Revendu</option></select></label><label className="grid gap-1.5 font-semibold">Dimensions<input required name="dimensions" className={control} placeholder="100×90" /></label><label className="grid gap-1.5 font-semibold">Finitions<input name="finish" className={control} placeholder="Chêne, Blanc mat" /></label><label className="grid gap-1.5 font-semibold">Délai standard (jours)<input required name="delay" type="number" min="0" defaultValue="0" className={control} /></label><label className="grid gap-1.5 font-semibold">Prix HT (€)<input required name="price" type="number" min="0" step="0.01" className={control} /></label></div>{error && <p role="alert" className="text-red-700">{error}</p>}<div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={primary}>Ajouter l’article</button></div></form></Modal>
}

type StockItem = {
  id: string; productRef?: string; name: string; variant: string; category: string; unit?: string
  available: number; reserved: number; threshold: number; inbound: { ref: string; qty: number }[]
}
const stockSeed: StockItem[] = [
  { id: 'LIT-160-GRIS', productRef: 'REF-LIT-01', name: 'Lit Coffre 160x200', variant: 'Tissu gris', category: 'Lit', available: 0, reserved: 1, threshold: 2, inbound: [{ ref: 'OF-2026-042', qty: 1 }] },
  { id: 'CHV-CHENE', productRef: 'REF-CHV-02', name: 'Chevet Nordik', variant: 'Chêne', category: 'Chevet', available: 6, reserved: 2, threshold: 3, inbound: [] },
  { id: 'MAT-160', productRef: 'REF-MAT-04', name: 'Matelas Hybride 160x200', variant: '', category: 'Matelas', available: 1, reserved: 0, threshold: 2, inbound: [{ ref: 'BA-2026-108', qty: 4 }] },
  { id: 'ARM-180-NOYER', productRef: 'REF-ARM-03', name: 'Armoire 2 Portes', variant: '180×210 · Noyer', category: 'Armoire', available: 4, reserved: 3, threshold: 2, inbound: [{ ref: 'OF-2026-041', qty: 3 }] },
  { id: 'COM-4-BLANC', productRef: 'REF-COM-05', name: 'Commode 4 Tiroirs', variant: 'Blanc mat', category: 'Commode', available: 3, reserved: 0, threshold: 2, inbound: [{ ref: 'OF-2026-040', qty: 4 }] },
  { id: 'CHV-ATELIER', productRef: 'REF-CHV-02', name: 'Chevet Nordik', variant: 'Chêne fumé', category: 'Chevet', available: 1, reserved: 1, threshold: 0, inbound: [{ ref: 'OF-2026-043', qty: 1 }] },
  ...[
    { product: initialProducts[0], variants: ['140×190 · Tissu gris', '140×190 · Chêne', '160×200 · Chêne', '160×200 · Lin beige', '180×200 · Chêne', '180×200 · Tissu gris', '140×190 · Lin beige'] },
    { product: initialProducts[1], variants: ['Blanc mat', 'Noyer', 'Sable', 'Gris perle', 'Noir mat'] },
    { product: initialProducts[2], variants: ['180×210 · Blanc mat', '180×210 · Chêne', '160×210 · Noyer', '160×210 · Blanc mat', '160×210 · Chêne'] },
    { product: initialProducts[3], variants: ['180×200', '140×190', '90×190', '90×200', '120×190', '200×200'] },
  ].flatMap(({ product, variants }) => variants.map((variant, index) => ({
    id: `${product.ref}-${String(index + 1).padStart(2, '0')}`, productRef: product.ref, name: product.name, variant, category: product.category,
    available: 4 + (index * 3) % 10, reserved: product.category === 'Lit' && index < 4 ? (index === 3 ? 2 : 3) : 0, threshold: 2,
    inbound: [],
  }))),
  { id: 'MAT-VEL-05', name: 'Tissu Velours Gris', variant: 'Matière', category: 'Tissu', unit: 'ml', available: 45, reserved: 12, threshold: 20, inbound: [] },
  { id: 'MAT-TIS-01', name: 'Tissu gris', variant: 'Revêtement du coffre', category: 'Tissu', unit: 'm', available: 4, reserved: 0, threshold: 12, inbound: [] },
  { id: 'MAT-MDF-02', name: 'Panneau MDF 18 mm', variant: 'Bois/MDF', category: 'Bois', unit: 'panneaux', available: 8, reserved: 0, threshold: 10, inbound: [{ ref: 'BA-2026-107', qty: 15 }] },
  { id: 'MAT-MOU-03', name: 'Mousse', variant: 'Garnissage', category: 'Mousse', unit: 'plaques', available: 24, reserved: 0, threshold: 8, inbound: [] },
  { id: 'MAT-QUI-04', name: 'Quincaillerie', variant: 'Mécanisme de relevage', category: 'Quincaillerie', unit: 'kits', available: 18, reserved: 0, threshold: 5, inbound: [] },
]
const quoteStatuses = ['Brouillon', 'Envoyé', 'Accepté', 'Refusé', 'Expiré'] as const
type QuoteStatus = typeof quoteStatuses[number]
type QuoteLine = { id: string; qty: number; price: number }
type Quote = { ref: string; client: string; status: QuoteStatus; lines: QuoteLine[]; orderRef?: string }
type SaleLine = QuoteLine & { reserved: number; available: number; delay: number; production: number; supply?: { ref: string; qty: number; made: boolean; fulfilled?: boolean } }
type Sale = { ref: string; quoteRef: string; client: string; city?: string; start: Date; lines: SaleLine[]; delivery?: { at: Date; reason: string } }
const seedLines = [{ id: 'LIT-160-GRIS', qty: 1, price: 680 }, { id: 'CHV-CHENE', qty: 2, price: 145 }]
const atlasLine = { id: 'ARM-180-NOYER', qty: 3, price: 890 }
const quoteSeed: Quote[] = [
  { ref: 'DEV-2026-031', client: 'Sophie Martin', status: 'Accepté', lines: seedLines, orderRef: 'BC-2026-019' },
  { ref: 'DEV-2026-032', client: 'Maison Delaunay', status: 'Accepté', lines: [{ id: 'CHV-CHENE', qty: 1, price: 145 }] },
  { ref: 'DEV-2026-033', client: 'Hôtel des Pins', status: 'Envoyé', lines: [{ id: 'MAT-160', qty: 2, price: 420 }] },
  { ref: 'DEV-2026-034', client: 'Mobilier du Parc', status: 'Brouillon', lines: seedLines },
  { ref: 'DEV-2026-029', client: 'Maison des Dunes', status: 'Refusé', lines: [seedLines[0]] },
  { ref: 'DEV-2026-028', client: 'Hôtel du Lac', status: 'Expiré', lines: [seedLines[1]] },
  { ref: 'DEV-2026-027', client: 'Hôtel Atlas', status: 'Accepté', lines: [atlasLine], orderRef: 'BC-2026-017' },
]
const saleSeed: Sale[] = [{
  ref: 'BC-2026-019', quoteRef: 'DEV-2026-031', client: 'Sophie Martin', city: 'Marrakech', start: new Date(2026, 11, 10),
  lines: [
    { ...seedLines[0], reserved: 0, available: 0, delay: 5, production: 5, supply: { ref: 'OF-2026-042', qty: 1, made: true } },
    { ...seedLines[1], reserved: 2, available: 8, delay: 0, production: 0 },
  ],
}, {
  ref: 'BC-2026-017', quoteRef: 'DEV-2026-027', client: 'Hôtel Atlas', city: 'Marrakech', start: new Date(2026, 11, 8),
  lines: [{ ...atlasLine, reserved: 0, available: 0, delay: 6, production: 6, supply: { ref: 'OF-2026-041', qty: 3, made: true } }],
}]
const total = (lines: QuoteLine[]) => lines.reduce((sum, line) => sum + line.qty * line.price, 0)
const inboundQty = (item: StockItem) => item.inbound.reduce((sum, x) => sum + x.qty, 0)
const critical = (item: StockItem) => item.available <= item.threshold
const productionDelay = (sale: Sale) => Math.max(0, ...sale.lines.map(line => line.production))
const supplyDelay = (sale: Sale) => Math.max(0, ...sale.lines.map(line => line.delay))
const transport = 2
const days = (n: number) => `${n} ${n === 1 ? 'jour' : 'jours'}`
function deliveryDate(sale: Sale) {
  const delivery = new Date(sale.start)
  delivery.setDate(delivery.getDate() + supplyDelay(sale) + transport)
  return delivery
}
const dateNumeric = (value: Date) => value.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dateShort = (value: Date) => dateNumeric(value).slice(0, 5)
const units = (qty: number, unit?: string) => `${qty.toLocaleString('fr-FR')}${unit ? ` ${qty === 1 ? ({ panneaux: 'panneau', plaques: 'plaque', kits: 'kit' }[unit] ?? unit) : unit}` : ''}`
function materialAlerts(stock: StockItem[]) {
  return stock.filter(item => !item.productRef && critical(item)).map(item => {
    const percent = item.threshold ? Math.round(100 * item.available / item.threshold) : 0
    const severe = percent <= 50
    return { name: item.name, ref: item.id, percent, status: severe ? 'Stock critique' : 'Stock faible', left: units(item.available, item.unit), min: units(item.threshold, item.unit), color: severe ? 'text-red-700 bg-red-50' : 'text-amber-800 bg-amber-50', bar: severe ? 'bg-red-500' : 'bg-amber-500', icon: (severe ? 'alert' : 'layers') as IconName }
  })
}
const stockName = (item?: StockItem) => item ? [item.name, item.variant].filter(Boolean).join(' · ') : 'Article'
const heading = 'text-[clamp(1.55rem,2.35vw,2rem)] font-bold tracking-tight'
const quoteColors: Record<QuoteStatus, string> = { Brouillon: 'bg-slate-100 text-slate-700', Envoyé: 'bg-blue-50 text-blue-700', Accepté: 'bg-emerald-50 text-emerald-800', Refusé: 'bg-red-50 text-red-700', Expiré: 'bg-amber-50 text-amber-800' }

function SectionTabs({ labels, active, change }: { labels: string[]; active: number; change: (index: number) => void }) {
  return <div className="flex flex-wrap gap-x-5 border-b border-slate-200 px-5" role="group" aria-label="Sections">{labels.map((label, index) =>
    <button key={label} aria-pressed={active === index} onClick={() => change(index)} className={`min-h-[54px] border-b-2 px-1 text-sm font-semibold ${active === index ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>{label}</button>)}</div>
}

function TableHeader({ labels }: { labels: string[] }) {
  return <thead className="border-y border-slate-200 bg-slate-50 text-slate-600"><tr>{labels.map((label, index) => <th key={label} scope="col" className={`px-3 py-3 font-semibold whitespace-nowrap ${index === 0 ? 'pl-5' : ''}`}>{label}</th>)}</tr></thead>
}

function Stocks({ stock, materialsTab, changeTab, replenish }: { stock: StockItem[]; materialsTab: boolean; changeTab: (v: boolean) => void; replenish: (id: string) => void }) {
  const [onlyCritical, setOnlyCritical] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const scope = stock.filter(item => !item.productRef === materialsTab)
  const listed = scope.filter(item => (!onlyCritical || critical(item)) && normalize(`${item.name} ${item.variant} ${item.id} ${item.category}`).includes(normalize(search)))
  const pageSize = 6
  const lastPage = Math.max(0, Math.ceil(listed.length / pageSize) - 1)
  const at = Math.min(page, lastPage)
  const metrics = [
    { label: 'Références', value: stock.length, note: 'Produits et matières', icon: 'box', color: 'bg-blue-50 text-blue-700' },
    { label: 'Sous seuil alerte', value: scope.filter(critical).length, note: 'Dans la vue sélectionnée', icon: 'alert', color: 'bg-red-50 text-red-700' },
    { label: 'Stock réservé BC', value: materialsTab ? scope.filter(x => x.reserved > 0).length : scope.reduce((sum, x) => sum + x.reserved, 0), note: materialsTab ? 'Références avec réservation' : 'Unités affectées aux commandes', icon: 'cart', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'En cours OF/Achat', value: materialsTab ? scope.filter(x => inboundQty(x) > 0).length : scope.reduce((sum, x) => sum + inboundQty(x), 0), note: materialsTab ? 'Références à réceptionner' : 'Unités à réceptionner', icon: 'truck', color: 'bg-emerald-50 text-emerald-800' },
  ] as const
  const quantity = (n: number, item: StockItem) => `${n}${item.unit ? ` ${item.unit}` : ''}`
  return <>
    <div className="mb-7"><h1 className={heading}>Gestion des Stocks (Produits & Matières)</h1><p className="mt-1.5 text-sm text-slate-600">Suivez les disponibilités, les réservations et les approvisionnements.</p></div>
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(m => {
      const content = <><div className="flex items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${m.color}`}><Icon name={m.icon} /></span><span className="text-sm font-semibold text-slate-700">{m.label}</span></div><div className={`mt-3 text-[32px] leading-none font-bold tracking-tight ${m.icon === 'alert' ? 'text-red-700' : ''}`}>{m.value}</div><p className="mt-2 text-sm text-slate-600">{m.note}</p></>
      const style = `${card} p-4 text-left sm:p-5`
      return m.icon === 'alert' ? <button key={m.label} aria-pressed={onlyCritical} onClick={() => { setOnlyCritical(!onlyCritical); setPage(0) }} className={`${style} ${onlyCritical ? 'ring-2 ring-red-600' : 'hover:border-red-300'}`}>{content}</button> : <div key={m.label} className={style}>{content}</div>
    })}</div>
    <section className={`${card} overflow-hidden`}>
      <SectionTabs labels={['Produits finis (Variantes)', 'Matières premières']} active={Number(materialsTab)} change={index => { changeTab(Boolean(index)); setPage(0); setSearch(''); setOnlyCritical(false) }} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="relative w-full max-w-[300px]"><span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-600"><Icon name="search" size={17} /></span><input className={`${control} pl-9`} aria-label="Filtrer les articles en stock" placeholder="Filtrer les articles…" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} /></div>
        <button aria-pressed={onlyCritical} className={onlyCritical ? `${secondary} border-red-200 text-red-700` : secondary} onClick={() => { setOnlyCritical(!onlyCritical); setPage(0) }}><Icon name="alert" size={16} />Seuils critiques</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm">
        <TableHeader labels={['Article & Variante', 'Catégorie', 'Disponible', 'Réservé (BC)', 'En cours (OF/Achat)', 'Seuil alerte', 'Statut']} />
        <tbody>{listed.slice(at * pageSize, (at + 1) * pageSize).map(item => {
          const low = critical(item)
          return <tr key={item.id} className={`border-b border-slate-200 ${low ? 'bg-red-50/70' : 'hover:bg-slate-50'}`}>
            <th scope="row" className="py-3 pr-3 pl-5 text-left font-semibold">{item.name}<span className="mt-0.5 block font-normal text-slate-600">{item.variant || item.id}</span></th>
            <td className="px-3 py-3"><Pill color="bg-slate-100 text-slate-700">{item.category}</Pill></td>
            <td className={`px-3 py-3 font-bold whitespace-nowrap ${low ? 'text-red-700' : ''}`}>{quantity(item.available, item)}</td>
            <td className="px-3 py-3 whitespace-nowrap">{quantity(item.reserved, item)}</td>
            <td className="px-3 py-3"><span className="font-semibold whitespace-nowrap">{quantity(inboundQty(item), item)}</span>{item.inbound.length > 0 && <span className="mt-0.5 block max-w-48 text-slate-600">{item.inbound.slice(0, 2).map(x => x.ref).join(', ')}{item.inbound.length > 2 ? ` +${item.inbound.length - 2}` : ''}</span>}</td>
            <td className="px-3 py-3 whitespace-nowrap">{quantity(item.threshold, item)}</td>
            <td className="px-3 py-2"><div className="flex flex-wrap items-center gap-2"><Pill color={low ? 'bg-red-100 text-red-800' : 'bg-emerald-50 text-emerald-800'} dot={low ? 'bg-red-600' : 'bg-emerald-600'}>{low ? 'Seuil critique' : 'Disponible OK'}</Pill>{low && <button className={`${button} border border-red-200 bg-white text-red-700 hover:bg-red-50`} aria-label={`Approvisionner : ${stockName(item)}`} onClick={() => replenish(item.id)}>Approvisionner</button>}</div></td>
          </tr>
        })}</tbody>
      </table></div>
      {!listed.length && <p className="p-6 text-center text-sm text-slate-600">Aucun article ne correspond aux filtres.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2"><p aria-live="polite" className="text-sm text-slate-600">{listed.length ? `${at * pageSize + 1}–${Math.min((at + 1) * pageSize, listed.length)} sur ${listed.length}` : '0'} {listed.length === 1 ? 'référence' : 'références'}</p>{lastPage > 0 && <div className="flex flex-wrap gap-2"><button className={`${secondary} disabled:cursor-not-allowed disabled:text-slate-500`} disabled={at === 0} onClick={() => setPage(at - 1)}>Précédent</button><button className={`${secondary} disabled:cursor-not-allowed disabled:text-slate-500`} disabled={at === lastPage} onClick={() => setPage(at + 1)}>Suivant</button></div>}</div>
    </section>
  </>
}

function Sales({ stock, quotes, sales, tab, setTab, sale, selectSale, newQuote, inspectQuote, invoice, hasInvoice, viewDelivery }: {
  stock: StockItem[]; quotes: Quote[]; sales: Sale[]; tab: number; setTab: (n: number) => void; sale: Sale; selectSale: (ref: string) => void; newQuote: () => void; inspectQuote: (ref: string) => void; invoice: () => void; hasInvoice: boolean; viewDelivery: () => void
}) {
  const [status, setStatus] = useState('Tous');
  const listed = quotes.filter(q => status === 'Tous' || q.status === status)
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className={heading}>Ventes : Devis & Bons de Commande</h1><p className="mt-1.5 text-sm text-slate-600">Suivez vos devis, réservez les articles et planifiez les livraisons.</p></div><button className={primary} onClick={newQuote}><Icon name="plus" size={18} />Nouveau Devis</button></div>
    <section className={`${card} overflow-hidden`}><SectionTabs labels={['Devis', 'Bons de Commande (BC)']} active={tab} change={setTab} />
      {tab === 0 ? <>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><h2 className="font-bold">Liste des devis</h2><label className="flex items-center gap-2 text-sm font-semibold">Statut<select className={`${control} w-auto`} value={status} onChange={e => setStatus(e.target.value)}>{['Tous', ...quoteStatuses].map(s => <option key={s}>{s}</option>)}</select></label></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[670px] text-left text-sm"><TableHeader labels={['Devis', 'Client', 'Montant HT', 'Statut', 'Action']} /><tbody>{listed.map(q => <tr key={q.ref} className="border-b border-slate-200 last:border-b-0 hover:bg-slate-50">
          <td className="pr-3 pl-5 font-semibold text-blue-700"><button className="min-h-11 hover:underline" onClick={() => inspectQuote(q.ref)}>{q.ref}</button></td><td className="px-3 py-3 font-semibold">{q.client}</td><td className="px-3 py-3 whitespace-nowrap">{euro(total(q.lines))}</td><td className="px-3 py-3"><Pill color={quoteColors[q.status]}>{q.status}</Pill></td><td className="px-3 py-2">{q.orderRef ? <button className={`${button} text-blue-700 hover:underline`} onClick={() => { selectSale(q.orderRef!); setTab(1) }}>Voir {q.orderRef}</button> : <button className={q.status === 'Accepté' ? primary : secondary} aria-label={`${q.status === 'Accepté' ? 'Transformer en BC' : 'Voir le devis'} : ${q.ref}`} onClick={() => inspectQuote(q.ref)}>{q.status === 'Accepté' ? 'Transformer en BC' : 'Voir le devis'}</button>}</td>
        </tr>)}</tbody></table></div>{!listed.length && <p className="p-6 text-center text-sm text-slate-600">Aucun devis avec ce statut.</p>}
      </> : <>
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-5">
          <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon name="file" /></span><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{sale.ref}</h2><Pill color="bg-emerald-50 text-emerald-800" dot="bg-emerald-600">{sale.delivery ? 'Livré' : 'Confirmé'}</Pill></div><p className="mt-1 text-sm text-slate-600">Client : <span className="font-semibold text-slate-900">{sale.client}</span>{sale.quoteRef && <> · Issu du devis accepté <button className="min-h-11 font-semibold text-blue-700 hover:underline" onClick={() => inspectQuote(sale.quoteRef)}>{sale.quoteRef}</button></>}</p></div></div>
          {sales.length > 1 && <label className="grid gap-1 text-sm font-semibold">Bon de commande<select className={control} value={sale.ref} onChange={e => selectSale(e.target.value)}>{sales.map(s => <option key={s.ref}>{s.ref}</option>)}</select></label>}
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><TableHeader labels={['Article & Variante', 'Quantité', 'Stock à la commande', 'Traitement', 'Délai']} /><tbody>{sale.lines.map(line => {
          const item = stock.find(i => i.id === line.id)
          return <tr key={line.id} className="border-b border-slate-200"><th scope="row" className="py-4 pr-3 pl-5 text-left font-semibold">{item?.name}<span className="mt-0.5 block font-normal text-slate-600">{item?.variant}</span></th><td className="px-3 py-4 font-semibold">{line.qty}×</td><td className="px-3 py-4 text-slate-700">{line.available ? `${line.available} en stock` : '0 en stock'}</td><td className="px-3 py-4"><div className="flex flex-wrap gap-1.5">{(sale.delivery || line.reserved > 0) && <Pill color="bg-emerald-50 text-emerald-800" dot="bg-emerald-600">{sale.delivery ? 'Livré' : `${line.reserved} ${line.reserved === 1 ? 'réservé' : 'réservés'}`}</Pill>}{line.supply && <Pill color={line.supply.fulfilled ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}>{line.supply.ref} {line.supply.fulfilled ? (line.supply.made ? 'clôturé' : 'reçu') : 'déclenché'}</Pill>}</div></td><td className="px-3 py-4 font-semibold whitespace-nowrap">{days(line.delay)}</td></tr>
        })}</tbody></table></div>
        <div className="flex flex-wrap items-center justify-between gap-1 px-5 py-4 text-sm"><span className="text-slate-600">{sale.lines.length} {sale.lines.length === 1 ? 'ligne de commande' : 'lignes de commande'}</span><span className="font-semibold">Total HT : {euro(total(sale.lines))}</span></div>
      </>}
    </section>
    {tab === 1 && <div className="mt-5"><Panel title="Synthèse de livraison" sub={`Calcul à partir du ${dateNumeric(sale.start)} · jours calendaires`} icon="truck" action={<div className="flex flex-wrap gap-2"><button className={secondary} onClick={viewDelivery}>Suivre la livraison</button><button className={primary} onClick={invoice}><Icon name="receipt" size={18} />{hasInvoice ? 'Voir la facture' : 'Générer Facture'}</button></div>}>
      <dl className="grid gap-3 p-5 sm:grid-cols-3">{[
        ['Délai production', days(productionDelay(sale)), supplyDelay(sale) > productionDelay(sale) ? `Disponibilité après achat : ${days(supplyDelay(sale))}` : 'Fabrication des articles manquants'],
        ['Transport', `+${days(transport)}`, 'Après disponibilité des articles'],
        ['Livraison estimée', days(supplyDelay(sale) + transport), dateNumeric(deliveryDate(sale))],
      ].map(([label, value, note], index) => <div key={label} className={`rounded-lg border p-4 ${index === 2 ? 'border-blue-200 bg-blue-50' : 'border-slate-200 bg-slate-50'}`}><dt className="text-sm font-semibold text-slate-700">{label}</dt><dd className={`mt-1 text-xl font-bold ${index === 2 ? 'text-blue-800' : ''}`}>{value}</dd><dd className="mt-1 text-sm text-slate-600">{note}</dd></div>)}</dl>
    </Panel></div>}
  </>
}

function NewQuote({ stock, products, save, close }: { stock: StockItem[]; products: Product[]; save: (client: string, lines: QuoteLine[]) => void; close: () => void }) {
  const items = stock.filter(item => item.productRef)
  const [rows, setRows] = useState([{ key: 1, id: items[0].id, qty: '1' }])
  const [error, setError] = useState('')
  const serial = useRef(2)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const client = String(new FormData(e.currentTarget).get('client') ?? '').trim()
    if (!client) { setError('Renseignez le nom du client.'); return }
    const merged = new Map<string, QuoteLine>()
    for (const row of rows) {
      const item = items.find(x => x.id === row.id)
      const product = products.find(x => x.ref === item?.productRef)
      const qty = Number(row.qty)
      if (!product || !Number.isSafeInteger(qty) || qty < 1) { setError('Choisissez un article et une quantité entière positive pour chaque ligne.'); return }
      merged.set(row.id, { id: row.id, qty: qty + (merged.get(row.id)?.qty ?? 0), price: product.price })
    }
    save(client, [...merged.values()])
  }
  return <Modal title="Nouveau devis" subtitle="Le devis sera créé au statut Brouillon." close={close}><form className="space-y-4 p-6 text-sm" onSubmit={submit}>
    <label className="grid gap-1.5 font-semibold">Client<input name="client" required className={control} placeholder="Nom du client" /></label>
    {rows.map((row, index) => <div key={row.key} className="grid grid-cols-[minmax(0,1fr)_80px_auto] items-end gap-2"><label className="grid min-w-0 gap-1.5 font-semibold">Article {index + 1}<select className={control} value={row.id} onChange={e => setRows(rows.map(x => x.key === row.key ? { ...x, id: e.target.value } : x))}>{items.map(item => <option value={item.id} key={item.id}>{stockName(item)}</option>)}</select></label><label className="grid gap-1.5 font-semibold">Quantité<input className={control} type="number" min="1" step="1" required value={row.qty} onChange={e => setRows(rows.map(x => x.key === row.key ? { ...x, qty: e.target.value } : x))} /></label>{rows.length > 1 && <button type="button" className={secondary} aria-label={`Supprimer la ligne ${index + 1}`} onClick={() => setRows(rows.filter(x => x.key !== row.key))}><Icon name="close" size={16} /></button>}</div>)}
    <button type="button" className={secondary} onClick={() => { const key = serial.current++; setRows([...rows, { key, id: items[0].id, qty: '1' }]) }}><Icon name="plus" size={16} />Ajouter une ligne</button>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={primary}>Créer le devis</button></div>
  </form></Modal>
}

const productionStages = [
  { label: 'Planifié', icon: 'calendar', tone: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
  { label: 'En fabrication', icon: 'factory', tone: 'bg-blue-50 text-blue-700', dot: 'bg-blue-600' },
  { label: 'Contrôle qualité', icon: 'check', tone: 'bg-amber-50 text-amber-800', dot: 'bg-amber-600' },
  { label: 'Terminé', icon: 'box', tone: 'bg-emerald-50 text-emerald-800', dot: 'bg-emerald-600' },
] as const
type Stage = 0 | 1 | 2 | 3
type WorkOrder = { ref: string; id: string; qty: number; start: Date; delay: number; stage: Stage; orderRef?: string; client?: string; completed?: Date }
type Purchase = { ref: string; id: string; supplier: string; qty: number; unit?: string; stockQty: number; price: number | null; ordered: Date; expected: Date; orderRef?: string; forceLate?: boolean; receipt?: { at: Date; variance: number } }
const december = (day: number) => new Date(2026, 11, day)
const workSeed: WorkOrder[] = [
  { ref: 'OF-2026-042', id: 'LIT-160-GRIS', qty: 1, stage: 1, start: december(10), delay: 5, orderRef: 'BC-2026-019', client: 'Sophie Martin' },
  { ref: 'OF-2026-041', id: 'ARM-180-NOYER', qty: 3, stage: 2, start: december(8), delay: 6, orderRef: 'BC-2026-017', client: 'Hôtel Atlas' },
  { ref: 'OF-2026-040', id: 'COM-4-BLANC', qty: 4, stage: 0, start: december(12), delay: 4 },
  { ref: 'OF-2026-043', id: 'CHV-ATELIER', qty: 1, stage: 0, start: december(13), delay: 2, orderRef: 'BC-2026-018', client: 'Atelier du Chêne' },
]
const purchaseSeed: Purchase[] = [
  { ref: 'BA-2026-108', id: 'MAT-160', supplier: 'Literie Pro', qty: 4, stockQty: 4, price: 210, ordered: december(9), expected: december(13), forceLate: false },
  { ref: 'BA-2026-107', id: 'MAT-MDF-02', supplier: 'Bois & Panneaux', qty: 30, unit: 'm²', stockQty: 15, price: 22, ordered: december(8), expected: december(11), forceLate: true },
  { ref: 'BA-2026-106', id: 'MAT-VEL-05', supplier: 'Textile Lyon', qty: 50, unit: 'ml', stockQty: 50, price: 18, ordered: december(2), expected: december(7), receipt: { at: december(8), variance: 1 } },
]
const plusDays = (start: Date, amount: number) => {
  const d = new Date(start)
  d.setDate(d.getDate() + amount)
  return d
}
const dayIndex = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000
const dayDifference = (later: Date, earlier: Date) => dayIndex(later) - dayIndex(earlier)
const purchaseStatus = (p: Purchase) => p.receipt ? 'Reçu' : (p.forceLate ?? dayDifference(new Date(), p.expected) > 0) ? 'En retard' : 'En cours'
const varianceText = (diff: number) => diff ? `${diff > 0 ? '+' : '−'}${days(Math.abs(diff))} ${diff > 0 ? 'de retard' : 'd’avance'}` : 'À la date prévue'
const inputDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parseDate = (value: string) => new Date(`${value}T00:00:00`)
function requirements(work: WorkOrder, stock: StockItem[]) {
  const item = stock.find(i => i.id === work.id)
  const components: [string, number][] = item?.productRef === 'REF-LIT-01'
    ? [['MAT-MDF-02', 2], ...(item.variant.includes('Tissu gris') ? [['MAT-TIS-01', 3] as [string, number]] : []), ['MAT-MOU-03', 1], ['MAT-QUI-04', 1]]
    : item?.productRef === 'REF-COM-05' ? [['MAT-MDF-02', 3]]
    : item?.productRef === 'REF-ARM-03' ? [['MAT-MDF-02', 2]]
    : item?.productRef === 'REF-CHV-02' ? [['MAT-MDF-02', 1]] : []
  return components.map(([id, qty]) => ({ item: stock.find(i => i.id === id)!, qty: qty * work.qty }))
}
function BomPill({ work, stock }: { work: WorkOrder; stock: StockItem[] }) {
  const needs = requirements(work, stock)
  const missing = needs.find(r => r.item.available < r.qty)
  const label = missing?.item.id === 'MAT-MDF-02' ? 'Panneau MDF' : missing?.item.name
  return work.stage === 3 ? <Pill color="bg-emerald-50 text-emerald-800">Stock mis à jour</Pill>
    : missing ? <Pill color="bg-red-50 text-red-700" dot="bg-red-600">Rupture {label}</Pill>
    : needs.length ? <Pill color="bg-emerald-50 text-emerald-800" dot="bg-emerald-600">Matières BOM OK</Pill>
    : <Pill color="bg-slate-100 text-slate-700">BOM non renseignée</Pill>
}
function Production({ work, stock, create, inspect, viewSale }: { work: WorkOrder[]; stock: StockItem[]; create: () => void; inspect: (ref: string) => void; viewSale: (ref: string) => void }) {
  const [view, setView] = useState(0)
  function closeButton(w: WorkOrder) {
    return w.stage === 3 ? <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800"><Icon name="check" size={16} />Clôturé{w.completed && ` le ${dateShort(w.completed)}`}</span>
      : <button className={`${secondary} text-blue-700`} onClick={() => inspect(w.ref)} aria-label={`Clôturer l’OF ${w.ref}`}>Clôturer l’OF <Icon name="right" size={16} /></button>
  }
  function orderLink(w: WorkOrder) {
    return w.orderRef ? <><button className="min-h-11 text-left text-sm font-semibold text-blue-700 hover:underline" onClick={() => viewSale(w.orderRef!)}>{w.orderRef}</button><span className="block text-sm text-slate-600">{w.client}</span></> : <span className="block min-h-11 py-3 text-sm text-slate-600">Stock atelier</span>
  }
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className={heading}>Ordres de Fabrication (OF)</h1><p className="mt-1.5 text-sm text-slate-600">Suivez les fabrications de l’atelier et les matières nécessaires à chaque ordre.</p></div><button className={primary} onClick={create}><Icon name="plus" size={18} />Nouvel OF</button></div>
    <div className={`${card} mb-5 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5`}><div role="group" aria-label="Vue de production" className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">{(['Kanban', 'Tableau'] as const).map((name, i) => <button key={name} className={`${button} ${i === view ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-700 hover:bg-white/70'}`} aria-pressed={view === i} onClick={() => setView(i)}><Icon name={i === 0 ? 'grid' : 'layers'} size={16} />{name}</button>)}</div><span className="text-sm text-slate-600">{work.filter(w => w.stage !== 3).length} OF ouverts · {work.filter(w => w.stage === 3).length} terminés</span></div>
    {view === 0 ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{productionStages.map((stage, index) => {
      const listed = work.filter(w => w.stage === index)
      return <section key={stage.label} className="min-h-[365px] min-w-0 rounded-lg border border-slate-200 bg-slate-100/65">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-3 py-3"><span className={`grid size-8 shrink-0 place-items-center rounded-md ${stage.tone}`}><Icon name={stage.icon} size={17} /></span><h2 className="flex-1 text-sm font-bold">{stage.label}</h2><Pill color={stage.tone}>{listed.length}</Pill></div>
        <div className="space-y-3 p-3">{listed.map(w => {
          const item = stock.find(i => i.id === w.id)
          return <article key={w.ref} className={`${card} p-3.5`}>
            <div className="flex items-center justify-between gap-1"><h3 className="text-sm font-bold tracking-tight">{w.ref}</h3><Pill color="bg-slate-100 text-slate-700">{w.qty}×</Pill></div>
            {orderLink(w)}
            <div className="mt-3 border-y border-slate-200 py-3"><p className="text-sm font-bold">{item?.name}</p><p className="mt-0.5 text-sm text-slate-600">{item?.variant}</p></div>
            <dl className="mt-3 space-y-1.5 text-sm text-slate-600"><div className="flex justify-between gap-1"><dt>Début</dt><dd className="font-semibold text-slate-800">{dateShort(w.start)}</dd></div><div className="flex justify-between gap-1"><dt>Fin prévue</dt><dd className="font-semibold text-slate-800">{dateShort(plusDays(w.start, w.delay))}</dd></div><div className="flex justify-between gap-1"><dt>Délai std</dt><dd className="font-semibold text-slate-800">{days(w.delay)}</dd></div></dl>
            <div className="mt-4"><BomPill work={w} stock={stock} /></div><div className="mt-3">{closeButton(w)}</div>
          </article>
        })}{listed.length === 0 && <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-600">Aucun OF à cette étape</div>}</div>
      </section>
    })}</div> : <section className={`${card} overflow-x-auto`}><table className="w-full min-w-[970px] text-left text-sm"><TableHeader labels={['Réf. OF / BC', 'Produit & Variante', 'Qté', 'Début / Fin prévue', 'Étape', 'Matières BOM', 'Action']} /><tbody>{work.map(w => {
      const stage = productionStages[w.stage]
      return <tr key={w.ref} className="border-b border-slate-200 last:border-0"><td className="py-3 pr-3 pl-5"><p className="font-bold">{w.ref}</p>{orderLink(w)}</td><td className="px-3 py-3 font-semibold">{stockName(stock.find(i => i.id === w.id))}</td><td className="px-3 py-3">{w.qty}</td><td className="px-3 py-3 whitespace-nowrap">{dateShort(w.start)} → {dateShort(plusDays(w.start, w.delay))}<span className="block text-slate-600">{days(w.delay)}</span></td><td className="px-3 py-3"><Pill color={stage.tone} dot={stage.dot}>{stage.label}</Pill></td><td className="px-3 py-3"><BomPill work={w} stock={stock} /></td><td className="px-3 py-3">{closeButton(w)}</td></tr>
    })}</tbody></table></section>}
  </>
}

function Purchases({ purchases, stock, create, open }: { purchases: Purchase[]; stock: StockItem[]; create: () => void; open: (ref: string) => void }) {
  const [filter, setFilter] = useState('Tous')
  const statuses = [
    { label: 'En cours', icon: 'clock', tone: 'bg-blue-50 text-blue-700', dot: 'bg-blue-600' },
    { label: 'En retard', icon: 'alert', tone: 'bg-amber-50 text-amber-800', dot: 'bg-amber-600' },
    { label: 'Reçu', icon: 'check', tone: 'bg-emerald-50 text-emerald-800', dot: 'bg-emerald-600' },
  ] as const
  const listed = purchases.filter(p => filter === 'Tous' || purchaseStatus(p) === filter)
  return <>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className={heading}>Achats & Approvisionnements Fournisseurs</h1><p className="mt-1.5 text-sm text-slate-600">Suivez les commandes fournisseurs, les réceptions et les écarts de délai.</p></div><button className={primary} onClick={create}><Icon name="plus" size={18} />Nouveau Bon d’Achat</button></div>
    <div className="mb-5 grid gap-3 sm:grid-cols-3" role="group" aria-label="Filtrer par statut">{statuses.map(s => <button key={s.label} aria-pressed={filter === s.label} onClick={() => setFilter(filter === s.label ? 'Tous' : s.label)} className={`${card} flex items-center gap-3 px-4 py-4 text-left hover:border-blue-300 ${filter === s.label ? 'ring-2 ring-blue-600' : ''}`}><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${s.tone}`}><Icon name={s.icon} /></span><span className="flex-1 text-sm font-semibold">{s.label}</span><span className="text-2xl font-bold">{purchases.filter(p => purchaseStatus(p) === s.label).length}</span></button>)}</div>
    <section className={`${card} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"><div><h2 className="font-bold">Bons d’achat</h2><p className="mt-0.5 text-sm text-slate-600">Registre des commandes et réceptions fournisseurs</p></div><div className="flex items-center gap-2"><Pill color="bg-slate-100 text-slate-700">{listed.length} {listed.length === 1 ? 'bon' : 'bons'}</Pill>{filter !== 'Tous' && <button className={`${button} text-blue-700 hover:underline`} onClick={() => setFilter('Tous')}>Effacer le filtre</button>}</div></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1030px] text-left text-sm"><TableHeader labels={['N° BA', 'Fournisseur', 'Articles', 'Qté', 'Coût unitaire', 'Date commande', 'Réception prévue', 'Statut', 'Action']} /><tbody>{listed.map(p => {
        const item = stock.find(i => i.id === p.id)
        const status = purchaseStatus(p)
        const tone = statuses.find(s => s.label === status)!
        return <tr key={p.ref} className="border-b border-slate-200 last:border-0 hover:bg-slate-50"><th scope="row" className="py-3 pr-3 pl-5 text-left font-semibold whitespace-nowrap text-blue-700"><button className="min-h-11 hover:underline" onClick={() => open(p.ref)}>{p.ref}</button></th><td className="px-3 py-3 font-semibold">{p.supplier}</td><td className="px-3 py-3"><p className="font-semibold">{item?.name}</p><p className="text-slate-600">{item?.productRef ? 'Revendu' : 'Matière première'}</p></td><td className="px-3 py-3 whitespace-nowrap">{units(p.qty, p.unit)}</td><td className="px-3 py-3 whitespace-nowrap">{p.price === null ? 'À renseigner' : euro(p.price)}</td><td className="px-3 py-3"><time dateTime={inputDate(p.ordered)}>{dateShort(p.ordered)}</time></td><td className="px-3 py-3"><time dateTime={inputDate(p.expected)}>{dateShort(p.expected)}</time></td><td className="px-3 py-3"><Pill color={tone.tone} dot={tone.dot}>{status}</Pill></td><td className="px-3 py-2">{p.receipt ? <button className={`${button} whitespace-nowrap text-blue-700 hover:bg-blue-50`} onClick={() => open(p.ref)}>Voir écarts</button> : <button className={`${button} bg-emerald-700 text-white hover:bg-emerald-800`} aria-label={`Réceptionner ${p.ref}`} onClick={() => open(p.ref)}>Réceptionner</button>}</td></tr>
      })}</tbody></table></div>{!listed.length && <p className="p-6 text-center text-sm text-slate-600">Aucun bon d’achat pour ce statut.</p>}
    </section>
  </>
}

function SupplyForm({ kind, items, save, close }: { kind: 'production' | 'achat'; items: StockItem[]; save: (item: StockItem, qty: number, start: Date, details?: { supplier: string; price: number; expected: Date }) => void; close: () => void }) {
  const buy = kind === 'achat'
  const [itemId, setItemId] = useState(items[0]?.id ?? '')
  const [error, setError] = useState('')
  const today = new Date()
  const [orderDate, setOrderDate] = useState(inputDate(today))
  const selected = items.find(i => i.id === itemId)
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const qty = Number(data.get('qty'))
    const start = parseDate(orderDate)
    if (!selected || !Number.isSafeInteger(qty) || qty < 1 || !Number.isFinite(+start)) { setError('Vérifiez l’article, la quantité et la date.'); return }
    if (!buy) { save(selected, qty, start); return }
    const supplier = String(data.get('supplier') ?? '').trim()
    const price = Number(data.get('price'))
    const expected = parseDate(String(data.get('expected')))
    if (!supplier || !Number.isFinite(price) || price < 0 || !Number.isFinite(+expected) || dayDifference(expected, start) < 0) { setError('Renseignez le fournisseur, le coût et une réception prévue au plus tôt à la date de commande.'); return }
    save(selected, qty, start, { supplier, price, expected })
  }
  return <Modal title={buy ? 'Nouveau bon d’achat' : 'Nouvel ordre de fabrication'} subtitle={buy ? 'Ajoutez une commande fournisseur.' : 'Planifiez une fabrication pour le stock atelier.'} close={close}><form className="space-y-4 p-6 text-sm" onSubmit={send}>
    {buy && <label className="grid gap-1.5 font-semibold">Fournisseur<input name="supplier" required className={control} placeholder="Nom du fournisseur" /></label>}
    <label className="grid gap-1.5 font-semibold">Article et variante<select className={control} required value={itemId} onChange={e => setItemId(e.target.value)}>{items.map(item => <option value={item.id} key={item.id}>{stockName(item)}</option>)}</select></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5 font-semibold">Quantité{selected?.unit ? ` (${selected.unit})` : ''}<input className={control} type="number" name="qty" min="1" step="1" required defaultValue="1" /></label>
      {buy && <label className="grid gap-1.5 font-semibold">Coût unitaire (€)<input className={control} type="number" name="price" min="0" step="0.01" required /></label>}
      <label className="grid gap-1.5 font-semibold">{buy ? 'Date de commande' : 'Date de début prévue'}<input className={control} type="date" required value={orderDate} onChange={e => setOrderDate(e.target.value)} /></label>
      {buy && <label className="grid gap-1.5 font-semibold">Réception prévue<input className={control} type="date" name="expected" min={orderDate} required defaultValue={inputDate(plusDays(today, 3))} /></label>}
    </div>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={primary}>{buy ? 'Créer le bon d’achat' : 'Créer l’OF'}</button></div>
  </form></Modal>
}

const recordedSales: Sale[] = [
  { ref: 'BC-2026-016', quoteRef: '', client: 'Karim Bennani', city: 'Casablanca', start: december(8), delivery: { at: december(10), reason: '' }, lines: [{ id: 'MAT-160', qty: 4, price: 350, reserved: 0, available: 4, delay: 0, production: 0 }] },
  { ref: 'BC-2026-014', quoteRef: '', client: 'Résidence Palmeraie', city: 'Marrakech', start: new Date(2026, 10, 28), delivery: { at: december(9), reason: 'Retard fournisseur tissu' }, lines: [{ id: 'REF-ARM-03-01', qty: 4, price: 900, reserved: 0, available: 0, delay: 6, production: 6 }] },
  { ref: 'BC-2026-018', quoteRef: '', client: 'Atelier du Chêne', city: 'Rabat', start: december(13), lines: [{ id: 'CHV-ATELIER', qty: 1, price: 145, reserved: 0, available: 0, delay: 2, production: 2, supply: { ref: 'OF-2026-043', qty: 1, made: true } }] },
  ...[
    ['BC-2026-015', 'Maison des Dunes', 'Essaouira', 'REF-LIT-01-01', 10],
    ['BC-2026-013', 'Les Intérieurs Martin', 'Casablanca', 'REF-LIT-01-02', 11],
  ].map(([ref, client, city, id, day]) => ({
    ref: String(ref), quoteRef: '', client: String(client), city: String(city), start: december(Number(day)),
    lines: [{ id: String(id), qty: 2, price: 680, reserved: 2, available: 6, delay: 0, production: 0 }],
  })),
]
const customerSales = [saleSeed[0], ...recordedSales.slice(0, 2), saleSeed[1], ...recordedSales.slice(2)]
const triggerOptions = ['À la validation', 'À la livraison'] as const
type Invoice = { ref: string; orderRef: string; trigger: typeof triggerOptions[number]; issued: Date; amount: number; paid: number }
const invoiceSeed: Invoice[] = [
  { ref: 'FAC-2026-052', orderRef: 'BC-2026-019', trigger: 'À la livraison', issued: december(10), amount: 116400, paid: 0 },
  { ref: 'FAC-2026-051', orderRef: 'BC-2026-016', trigger: 'À la validation', issued: december(8), amount: 168000, paid: 168000 },
  { ref: 'FAC-2026-050', orderRef: 'BC-2026-014', trigger: 'À la livraison', issued: december(9), amount: 432000, paid: 100000 },
]
const invoiceAmount = (sale: Sale) => Math.round(total(sale.lines) * 120)
const money = (cents: number) => euro(cents / 100)
const monthOf = (d: Date) => inputDate(d).slice(0, 7)
const invoiceStatus = (i: Invoice) => i.paid >= i.amount ? 'Payée' : i.paid ? 'Payée partiellement' : 'Émise'
const ready = (s: Sale) => s.lines.every(l => l.reserved >= l.qty)
const hasOpenWork = (s: Sale) => s.lines.some(l => l.supply?.made && !l.supply.fulfilled)
const deliveryVariance = (s: Sale) => s.delivery ? dayDifference(s.delivery.at, deliveryDate(s)) : 0
const shortDays = (value: number) => `${value} j`
const onTimeArchive = 11
const decemberBalance = { billed: 1_751_600, paid: 1_552_000 }

function OperationalMetric({ label, value, note, icon, tone }: { label: string; value: string | number; note: string; icon: IconName; tone: string }) {
  return <div className={`${card} min-w-0 p-4 sm:p-5`}><div className="flex items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone}`}><Icon name={icon} /></span><h2 className="text-sm font-semibold text-slate-700">{label}</h2></div><div className={`mt-3 text-[30px] leading-none font-bold tracking-tight ${tone.split(' ')[1]}`}>{value}</div><p className="mt-2 text-sm text-slate-600">{note}</p></div>
}

function Deliveries({ sales, viewSale, open }: { sales: Sale[]; viewSale: (ref: string) => void; open: (ref: string) => void }) {
  const [filter, setFilter] = useState('Tous')
  const delivered = sales.filter(s => s.delivery)
  const late = delivered.filter(s => deliveryVariance(s) > 0).length
  const rate = Math.round(100 * (delivered.length - late + onTimeArchive) / (delivered.length + onTimeArchive))
  const listed = sales.filter(s => filter === 'Tous' || (filter === 'À livrer' && !s.delivery) || (filter === 'Prêts à livrer' && !s.delivery && ready(s)) || (filter === 'Livrés' && s.delivery))
  return <>
    <div className="mb-7"><h1 className={heading}>Suivi des Livraisons & Écarts de Délais</h1><p className="mt-1.5 text-sm text-slate-600">Comparez les dates prévues et réelles, et consignez les motifs de retard.</p></div>
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <OperationalMetric label="En production" value={sales.filter(s => !s.delivery && hasOpenWork(s)).length} note="Commandes avec un OF ouvert" icon="factory" tone="bg-blue-50 text-blue-700" />
      <OperationalMetric label="Prêts à livrer" value={sales.filter(s => !s.delivery && ready(s)).length} note="Tous les articles sont réservés" icon="truck" tone="bg-indigo-50 text-indigo-700" />
      <OperationalMetric label="Livrés à l’heure" value={`${rate} %`} note={`Sur ${delivered.length + onTimeArchive} livraisons, archives incluses`} icon="check" tone="bg-emerald-50 text-emerald-800" />
      <OperationalMetric label="Retards enregistrés" value={late} note="Livraisons clôturées après l’échéance" icon="alert" tone="bg-red-50 text-red-700" />
    </div>
    <section className={`${card} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><h2 className="font-bold">Livraisons clients</h2><p className="mt-0.5 text-sm text-slate-600">{listed.length} commandes dans cette vue</p></div><label className="flex items-center gap-2 text-sm font-semibold">Afficher<select className={`${control} w-auto`} value={filter} onChange={e => setFilter(e.target.value)}>{['Tous', 'À livrer', 'Prêts à livrer', 'Livrés'].map(f => <option key={f}>{f}</option>)}</select></label></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1040px] text-left text-sm"><TableHeader labels={['N° BC Client', 'Client & Ville', 'Délai Prod (OF)', 'Transport', 'Date Estimée', 'Date Réelle', 'Écart / Motif retard', 'Statut']} /><tbody>
        {listed.map(s => {
          const variance = deliveryVariance(s)
          const canClose = ready(s)
          const refs = s.lines.flatMap(l => l.supply?.made ? [l.supply.ref] : [])
          return <tr key={s.ref} className="border-b border-slate-200 last:border-0 hover:bg-slate-50">
            <th scope="row" className="py-3 pr-3 pl-5 text-left whitespace-nowrap text-blue-700"><button className="min-h-11 font-semibold hover:underline" onClick={() => viewSale(s.ref)}>{s.ref}</button></th>
            <td className="px-3 py-3 font-semibold">{s.client}<p className="font-normal text-slate-600">{s.city || 'Ville non renseignée'}</p></td>
            <td className="px-3 py-3 font-semibold">{shortDays(productionDelay(s))}<p className="font-normal whitespace-nowrap text-slate-600">{refs.length ? refs.join(', ') : productionDelay(s) === 0 ? s.lines.some(l => l.supply) ? 'Sur achat' : 'En stock' : ''}</p></td>
            <td className="px-3 py-3 whitespace-nowrap">+{shortDays(transport)}</td><td className="px-3 py-3 whitespace-nowrap">{dateNumeric(deliveryDate(s))}</td><td className="px-3 py-3 whitespace-nowrap">{s.delivery ? dateNumeric(s.delivery.at) : '—'}</td>
            <td className={`px-3 py-3 ${variance > 0 ? 'font-semibold text-red-700' : 'text-slate-700'}`}>{s.delivery ? variance === 0 ? '0 j (Conforme)' : varianceText(variance) : 'À l’heure'}{s.delivery?.reason && <p className="mt-0.5">{s.delivery.reason}</p>}</td>
            <td className="px-3 py-3"><Pill color={s.delivery ? variance > 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800' : canClose ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-800'}>{s.delivery ? variance > 0 ? 'Livré avec retard' : 'Livré' : canClose ? 'Prêt à livrer' : hasOpenWork(s) ? 'En cours OF' : 'En attente d’achat'}</Pill>{!s.delivery && <button className={`${button} -ml-3 block whitespace-nowrap text-blue-700 hover:underline`} onClick={() => open(s.ref)}>{canClose ? 'Clôturer la livraison' : 'Voir le suivi'}</button>}</td>
          </tr>
        })}
      </tbody></table></div>{!listed.length && <p className="p-6 text-center text-sm text-slate-600">Aucune livraison dans cette vue.</p>}
    </section>
  </>
}

function DeliveryDialog({ sale, close, save }: { sale: Sale; close: () => void; save: (at: Date, reason: string) => void }) {
  const planned = deliveryDate(sale)
  const [actual, setActual] = useState(inputDate(new Date(Math.max(+planned, +new Date()))))
  const [error, setError] = useState('')
  const variance = dayDifference(parseDate(actual), planned)
  return <Modal title="Clôturer livraison & noter motif retard" subtitle={`${sale.ref} · ${sale.client}`} close={close}>
    <form className="space-y-4 p-6 text-sm" onSubmit={e => {
      e.preventDefault()
      const at = parseDate(actual)
      const reason = String(new FormData(e.currentTarget).get('motif') ?? '').trim()
      if (!Number.isFinite(+at) || dayDifference(at, sale.start) < 0) { setError('La date réelle doit être postérieure ou égale à la date de commande.'); return }
      if (variance > 0 && !reason) { setError('Indiquez le motif du retard.'); return }
      save(at, reason)
    }}>
      <p className="rounded-lg border border-slate-200 bg-slate-50 p-3">Livraison estimée : <strong>{dateNumeric(planned)}</strong></p>
      {!ready(sale) ? <p className="rounded-lg bg-amber-50 p-3 text-amber-800">La livraison pourra être clôturée après la fabrication ou la réception des articles manquants.</p> : <>
        <label className="grid gap-1.5 font-semibold">Date réelle<input className={control} type="date" min={inputDate(sale.start)} required value={actual} onChange={e => setActual(e.target.value)} /></label>
        {Number.isFinite(variance) && <Pill color={variance > 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}>{varianceText(variance)}</Pill>}
        <label className="grid gap-1.5 font-semibold">Motif du retard {variance > 0 ? '(obligatoire)' : '(facultatif)'}<textarea className={`${control} py-2.5`} name="motif" rows={3} required={variance > 0} maxLength={240} placeholder="Ex. : retard fournisseur tissu" /></label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={primary}>Confirmer la livraison</button></div>
      </>}
    </form>
  </Modal>
}

function Billing({ invoices, sales, month, changeMonth, create, open, collect, viewSale }: { invoices: Invoice[]; sales: Sale[]; month: string; changeMonth: (m: string) => void; create: () => void; open: (r: string) => void; collect: (r: string) => void; viewSale: (r: string) => void }) {
  const listed = invoices.filter(i => monthOf(i.issued) === month)
  const prior = month === '2026-12' ? decemberBalance : { billed: 0, paid: 0 }
  const billed = listed.reduce((n, i) => n + i.amount, prior.billed)
  const paid = listed.reduce((n, i) => n + i.paid, prior.paid)
  const months = [...new Set([month, monthOf(new Date()), ...invoices.map(i => monthOf(i.issued))])].sort().reverse()
  return <>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className={heading}>Facturation Clients</h1><p className="mt-1.5 text-sm text-slate-600">Émettez les factures, consultez les PDF et enregistrez les règlements.</p></div><button className={primary} onClick={create}><Icon name="plus" size={18} />Créer une facture</button></div>
    <div className="mb-6 grid gap-4 sm:grid-cols-3">
      <OperationalMetric label="Facturé Mois" value={money(billed)} note="Montant total TTC de la période" icon="receipt" tone="bg-blue-50 text-blue-700" />
      <OperationalMetric label="Encaissé" value={money(paid)} note="Règlements des factures de la période" icon="check" tone="bg-emerald-50 text-emerald-800" />
      <OperationalMetric label="En attente" value={money(billed - paid)} note="Solde restant à encaisser" icon="clock" tone="bg-amber-50 text-amber-800" />
    </div>
    <section className={`${card} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><h2 className="font-bold">Factures clients</h2><p className="mt-0.5 text-sm text-slate-600">{listed.length} {listed.length === 1 ? 'facture' : 'factures'} dans le registre</p></div><label className="flex items-center gap-2 text-sm font-semibold">Période<select className={`${control} w-auto capitalize`} value={month} onChange={e => changeMonth(e.target.value)}>{months.map(m => <option key={m} value={m}>{parseDate(`${m}-01`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</option>)}</select></label></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><TableHeader labels={['N° Facture', 'BC Client lié', 'Client', 'Déclenchement', 'Montant TTC', 'Statut', 'Actions']} /><tbody>{listed.map(i => {
        const status = invoiceStatus(i)
        return <tr key={i.ref} className="border-b border-slate-200 last:border-0 hover:bg-slate-50"><th scope="row" className="py-3 pr-3 pl-5 text-left font-bold whitespace-nowrap">{i.ref}</th><td className="px-3 py-3 whitespace-nowrap"><button onClick={() => viewSale(i.orderRef)} className="min-h-11 font-semibold text-blue-700 hover:underline">{i.orderRef}</button></td><td className="px-3 py-3 font-semibold">{sales.find(s => s.ref === i.orderRef)?.client}</td><td className="px-3 py-3 text-slate-700">{i.trigger}</td><td className="px-3 py-3 font-bold whitespace-nowrap">{money(i.amount)}</td><td className="px-3 py-3"><Pill color={status === 'Payée' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'} dot={status === 'Payée' ? 'bg-emerald-600' : 'bg-amber-600'}>{status}</Pill></td><td className="px-3 py-3"><div className="flex flex-wrap gap-1">{status !== 'Payée' && <button className={primary} onClick={() => collect(i.ref)} aria-label={`Encaisser ${i.ref}`}>Encaisser</button>}<button className={`${secondary} whitespace-nowrap`} onClick={() => open(i.ref)} aria-label={`Aperçu PDF ${i.ref}`}><Icon name="file" size={16} />{status === 'Payée' ? 'Aperçu PDF' : 'PDF'}</button></div></td></tr>
      })}</tbody></table></div>{!listed.length && <p className="p-6 text-center text-sm text-slate-600">Aucune facture pour cette période.</p>}
      {month === '2026-12' && <p className="border-t border-slate-200 px-5 py-4 text-sm text-slate-600">Indicateurs incluant les archives : {money(prior.billed)} facturés, dont {money(prior.paid)} encaissés.</p>}
    </section>
  </>
}

function CreateInvoice({ choices, initialRef, close, save }: { choices: Sale[]; initialRef?: string; close: () => void; save: (sale: Sale, trigger: Invoice['trigger']) => void }) {
  const [ref, setRef] = useState(initialRef ?? choices[0]?.ref ?? '')
  const [trigger, setTrigger] = useState<Invoice['trigger']>(triggerOptions[0])
  const sale = choices.find(s => s.ref === ref)
  return <Modal title="Créer une facture" subtitle="Une facture par bon de commande." close={close}><form className="space-y-4 p-6 text-sm" onSubmit={e => { e.preventDefault(); if (sale && (trigger === 'À la validation' || sale.delivery)) save(sale, trigger) }}>
    {!choices.length ? <p className="text-slate-600">Tous les bons de commande ont déjà une facture.</p> : <>
      <label className="grid gap-1.5 font-semibold">Bon de commande<select className={control} value={ref} onChange={e => { setRef(e.target.value); setTrigger(triggerOptions[0]) }}>{choices.map(s => <option key={s.ref} value={s.ref}>{s.ref} · {s.client}</option>)}</select></label>
      <label className="grid gap-1.5 font-semibold">Déclenchement<select className={control} value={trigger} onChange={e => setTrigger(e.target.value as Invoice['trigger'])}>{triggerOptions.map(t => <option key={t} disabled={t === 'À la livraison' && !sale?.delivery}>{t}</option>)}</select></label>
      {sale && <p className="rounded-lg bg-blue-50 p-3 font-semibold text-blue-800">Total TTC : {money(invoiceAmount(sale))} · TVA 20 %</p>}
      <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={primary}>Émettre la facture</button></div>
    </>}
  </form></Modal>
}

function invoicePdf(i: Invoice, sale: Sale, stock: StockItem[]) {
  const safe = (text: string) => text.replace(/\s/g, ' ').replaceAll('€', '\x80').replaceAll('’', '\x92').replaceAll('–', '-').replaceAll('×', 'x').replace(/[^ -~]/g, c => c.charCodeAt(0) <= 255 ? `\\${c.charCodeAt(0).toString(8).padStart(3, '0')}` : '?')
  const literal = (text: string) => safe(text.replace(/[\\()]/g, '\\$&'))
  const rows = [
    `SOMMEIL-ERP | Facture ${i.ref}`, 'Document de demonstration - non comptable', '',
    `Client : ${sale.client}`, `Bon de commande : ${i.orderRef}`, `Date d'émission : ${dateNumeric(i.issued)}`, '',
    ...sale.lines.map(l => `${l.qty} x ${stockName(stock.find(item => item.id === l.id))} : ${euro(l.qty * l.price)} HT`),
    '', `Total HT : ${euro(total(sale.lines))}`, `Total TTC : ${money(i.amount)}`, `Encaissé : ${money(i.paid)}`, `Solde à régler : ${money(i.amount - i.paid)}`,
  ].flatMap(row => row.match(/.{1,76}(?:\s|$)|.{1,76}/g) ?? [''])
  const pages = Array.from({ length: Math.ceil(rows.length / 36) }, (_, k) => rows.slice(k * 36, k * 36 + 36))
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${pages.map((_, k) => `${4 + k * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']
  pages.forEach((page, k) => {
    const stream = `BT /F 12 Tf 19 TL 48 785 Td ${page.map((row, j) => `${j ? 'T* ' : ''}(${literal(row)}) Tj`).join('\n')} ET`
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F 3 0 R >> >> /Contents ${5 + k * 2} 0 R >>`, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`)
  })
  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((object, k) => { const offset = pdf.length; pdf += `${k + 1} 0 obj\n${object}\nendobj\n`; return offset })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Root 1 0 R /Size ${objects.length + 1} >>\nstartxref\n${xref}\n%%EOF\n`
  return new Blob([pdf], { type: 'application/pdf' })
}

const demoRoles = [
  { id: 'atelier', label: 'Responsable Atelier', email: 'karim@atelier-sommeil.ma', password: 'Demo-Atelier-01' },
  { id: 'commercial', label: 'Commercial (Devis/BC)', email: 'commercial@atelier-sommeil.ma', password: 'Demo-Ventes-02' },
  { id: 'achats', label: 'Achats & Stock', email: 'achats@atelier-sommeil.ma', password: 'Demo-Stocks-03' },
] as const
type DemoRole = typeof demoRoles[number]
const demoSessionKey = 'sommeil-erp:profil-demo'
function savedDemoRole() {
  try {
    const id = window.sessionStorage.getItem(demoSessionKey) ?? window.localStorage.getItem(demoSessionKey)
    return demoRoles.find(role => role.id === id) ?? null
  } catch { return null }
}
function rememberDemoRole(role: DemoRole | null, remember = false) {
  try { window.sessionStorage.removeItem(demoSessionKey) } catch { /* Le navigateur peut bloquer le stockage. */ }
  try { window.localStorage.removeItem(demoSessionKey) } catch { /* Le navigateur peut bloquer le stockage. */ }
  if (role) {
    try { (remember ? window.localStorage : window.sessionStorage).setItem(demoSessionKey, role.id) } catch { /* La session reste en mémoire. */ }
  }
}

function FurnitureDrawing() {
  return <svg aria-hidden="true" viewBox="0 0 560 285" fill="none" className="h-auto w-full max-w-[565px]">
    <defs>
      <pattern id="atelier-grille" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#94A3B8" strokeOpacity=".15" /></pattern>
      <linearGradient id="atelier-trait" x1="50" y1="20" x2="502" y2="270" gradientUnits="userSpaceOnUse"><stop stopColor="#93C5FD" /><stop offset="1" stopColor="#3B82F6" /></linearGradient>
      <linearGradient id="atelier-fond" x1="0" y1="0" x2="0" y2="285" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity=".2" /><stop offset=".48" stopColor="white" /><stop offset="1" stopColor="white" stopOpacity=".24" /></linearGradient>
      <mask id="atelier-fondu"><rect width="560" height="285" fill="url(#atelier-fond)" /></mask>
    </defs>
    <g mask="url(#atelier-fondu)"><path d="M16 12h528v253H16z" fill="url(#atelier-grille)" /><path d="M44 209 284 279 526 170 288 104 44 209Z M85 221l241-106m-196 119 241-107m-196 120 240-108m-195 121 239-109M93 188l239 70M144 166l239 69M195 144l239 69M246 122l239 70" stroke="#60A5FA" strokeOpacity=".23" /></g>
    <g stroke="#93C5FD" strokeOpacity=".35" strokeDasharray="4 6"><path d="M57 183V42m0 0 219 61m1 0 117-53M121 91l-50-13m50 78-50-14M442 103l73 21m-73 53 73 21M342 234v25m113-76v27" /></g>
    <g stroke="url(#atelier-trait)" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" strokeOpacity=".88">
      <path d="M122 83 241 31l11 3-119 53-11-4v101l11 4V87m0 101 119-53V34M141 99l103-46v70l-103 46V99Zm34-15v70m35-86v71" fill="#111E35" />
      <path d="M133 157 252 104l164 46v36l-119 54-164-46v-37Z" fill="#142641" /><path d="m133 157 164 46 119-53m-119 53v37M133 174l164 46 119-54" />
      <path d="m141 148 111-49 155 43v12l-111 50-155-44v-12Z" fill="#193153" /><path d="m141 148 155 43 111-49m-111 49v13" />
      <path d="M155 148c-6-2-5-5 0-7l33-15c6-3 11-3 17-1l24 7c6 2 5 5 0 7l-33 15c-5 3-11 3-17 1l-24-7Zm56-25c-6-2-5-5 0-7l32-15c6-2 11-2 17 0l24 7c6 2 5 5 0 7l-32 15c-5 2-11 3-17 1l-24-8Z" fill="#223C60" />
      <path d="m229 163 91-41m-59 50 90-41M151 198v9l8 2v-9m229-1v9l8-4v-9m-103 44v9l8-4v-6" />
      <path d="m372 93 49-22 64 18v59l-49 22-64-18V93Z" fill="#13243E" /><path d="m372 93 64 18 49-22m-49 22v59m-64-49 64 18 49-22m-89-7 16 5m-16 23 16 5m27 27v7l6-3v-7m30-16v7l6-3v-7" />
      <path d="M80 210v12m-6-6h12m422-61v12m-6-6h12M272 48v12m-6-6h12" strokeOpacity=".55" />
    </g>
  </svg>
}

function Login({ signIn }: { signIn: (role: DemoRole, remember: boolean) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [help, setHelp] = useState(false)
  const selected = demoRoles.find(role => role.email === email.trim().toLowerCase() && role.password === password)
  const perks = [
    ['layers', 'Stocks & variantes en temps réel'],
    ['clock', 'Calcul automatique des délais OF & livraison'],
    ['file', 'Devis, Commandes et Facturation unifiés'],
  ] as const
  function fill(role: DemoRole) {
    setEmail(role.email)
    setPassword(role.password)
    setError('')
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selected) { setError('Identifiants de démonstration incorrects. Sélectionnez un profil ci-dessous.'); return }
    signIn(selected, remember)
  }
  return <main className="grid min-h-dvh bg-[#F8FAFC] text-slate-900 lg:grid-cols-[45%_55%]">
    <section aria-label="Présentation de SOMMEIL-ERP" className="flex min-w-0 flex-col overflow-hidden bg-[#0F172A] px-6 py-7 text-white sm:px-10 lg:px-[clamp(2rem,4.45vw,5rem)] lg:py-11">
      <div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#2563EB] shadow-[0_0_22px_#2563eb42]"><Icon name="bed" size={25} /></span><div><p className="text-base font-bold tracking-wide">SOMMEIL-ERP</p><p className="text-sm text-slate-300">Spécialiste Chambre à Coucher</p></div></div>
      <div className="mt-8 flex flex-1 flex-col justify-center lg:mt-12">
        <div className="flex items-center gap-2.5 text-sm font-semibold tracking-wider text-blue-200 uppercase"><span className="h-px w-6 bg-blue-400" />Gestion d’atelier</div>
        <p className="mt-4 max-w-[490px] text-[clamp(2rem,3.35vw,3.35rem)] leading-[1.1] font-bold tracking-[-0.045em] text-balance">Pilotez votre atelier de literie et mobilier de chambre</p>
        <ul className="mt-7 space-y-3 lg:space-y-4">{perks.map(([icon, label]) => <li key={label} className="flex items-center gap-3 text-sm font-medium text-slate-100"><span className="grid size-9 shrink-0 place-items-center rounded-lg border border-blue-400/25 bg-blue-500/15 text-blue-200"><Icon name={icon} size={18} /></span>{label}</li>)}</ul>
      </div>
      <div className="mt-5 hidden lg:block"><FurnitureDrawing /></div>
    </section>
    <section className="flex min-w-0 items-center justify-center px-5 py-10 sm:px-10 lg:py-14">
      <div className={`${card} w-full max-w-[420px] p-5 shadow-[0_12px_34px_#0f172a0a] sm:p-8`}>
        <span className="grid size-11 place-items-center rounded-lg border border-blue-100 bg-blue-50 text-blue-700"><Icon name="lock" size={21} /></span>
        <h1 className="mt-4 text-[25px] leading-tight font-bold tracking-tight">Connexion à l'espace atelier</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Accédez à la gestion de production et des ventes</p>
        <form className="mt-6 space-y-4 text-sm" onSubmit={submit}>
          <div><label className="mb-1.5 block font-semibold" htmlFor="login-email">Adresse email professionnelle</label><div className="relative"><span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-600"><Icon name="mail" size={17} /></span><input className={`${control} min-h-12 pl-10 placeholder:text-slate-600`} required type="email" id="login-email" autoComplete="username" placeholder="karim@atelier-sommeil.ma" value={email} onChange={e => { setEmail(e.target.value); setError('') }} /></div></div>
          <div><label className="mb-1.5 block font-semibold" htmlFor="login-password">Mot de passe</label><div className="relative"><span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-600"><Icon name="lock" size={17} /></span><input className={`${control} min-h-12 pr-12 pl-10 placeholder:text-slate-600`} required type={visible ? 'text' : 'password'} id="login-password" autoComplete="current-password" placeholder="Votre mot de passe" value={password} onChange={e => { setPassword(e.target.value); setError('') }} /><button type="button" className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-slate-600 hover:bg-slate-100" aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onClick={() => setVisible(!visible)}><Icon name={visible ? 'eyeOff' : 'eye'} size={19} /></button></div></div>
          <div className="flex flex-wrap items-center justify-between gap-x-3"><label className="flex min-h-11 cursor-pointer items-center gap-2 text-slate-700"><input type="checkbox" className="size-4 accent-[#2563EB]" checked={remember} onChange={e => setRemember(e.target.checked)} />Rester connecté</label><button className="min-h-11 rounded-sm font-semibold text-blue-700 hover:underline" type="button" onClick={() => setHelp(true)}>Mot de passe oublié ?</button></div>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>}
          <button className={`${button} min-h-12 w-full bg-[#2563EB] text-white hover:bg-blue-700`}>Se connecter <Icon name="arrow" size={17} /></button>
        </form>
        <div className="mt-6 flex items-center gap-3 text-sm font-semibold text-slate-600"><span className="h-px flex-1 bg-slate-200" /><h2>Connexion rapide démo</h2><span className="h-px flex-1 bg-slate-200" /></div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Profils de démonstration">{demoRoles.map(role => <button key={role.id} type="button" onClick={() => fill(role)} aria-pressed={selected?.id === role.id} className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${selected?.id === role.id ? 'border-blue-300 bg-blue-50 text-blue-800' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:text-blue-800'}`}>{role.label}</button>)}</div>
        <p className="mt-3 text-sm leading-5 text-slate-600">Choisissez un profil pour remplir les identifiants de démonstration.</p>
      </div>
    </section>
    {help && <Modal title="Mot de passe oublié ?" subtitle="Accès à l’espace de démonstration" close={() => setHelp(false)}><div className="space-y-4 p-6 text-sm">
      <p className="leading-6 text-slate-700">Aucun courriel de réinitialisation n’est envoyé dans la démo. Vous pouvez remplir à nouveau les identifiants d’un profil pour vous connecter.</p>
      <button className={primary} onClick={() => { fill(demoRoles.find(role => role.email === email.trim().toLowerCase()) ?? demoRoles[0]); setHelp(false) }}>Remplir les identifiants démo</button>
    </div></Modal>}
  </main>
}

export default function App() {
  const [demoRole, setDemoRole] = useState(savedDemoRole)
  const [route, setRoute] = useState(window.location.pathname.replace(/\/$/, '') || '/')
  const [products, setProducts] = useState(initialProducts)
  useEffect(() => {
    Promise.all([fetch('/api/produits').then(r => r.json()), fetch('/api/variantes').then(r => r.json())])
      .then(([rows, vars]: [any[], any[]]) => setProducts(rows.map(p => {
        const v = vars.filter(x => x.produit_id === p.id)
        const cat = String(p.categorie ?? '')
        return {
          ref: p.reference, name: p.nom, category: cat.charAt(0).toUpperCase() + cat.slice(1),
          dimensions: v.map(x => x.dimensions).filter(Boolean).join(', '),
          finish: v.map(x => x.finition).filter(Boolean).join(', '),
          made: p.mode_obtention !== 'achete', delay: p.delai_production_jours ?? 0, price: Number(p.prix_ht),
        }
      })))
      .catch(err => console.error('API produits', err))
  }, [])
  const [stock, setStock] = useState(stockSeed)
  useEffect(() => {
    Promise.all([fetch('/api/matieres').then(r => r.json()), fetch('/api/stocks').then(r => r.json())])
      .then(([mats, rows]: [any[], any[]]) => setStock(current => {
        const next = [...current]
        for (const m of mats) {
          const st = rows.find(x => x.type_article === 'matiere' && x.article_id === m.id)
          const old = next.find(x => x.id === m.code)
          const item: StockItem = {
            id: m.code, name: m.nom, variant: old?.variant ?? 'Matière', category: old?.category ?? 'Matière', unit: m.unite,
            available: Number(st?.quantite_disponible ?? 0), reserved: Number(st?.quantite_reservee ?? 0),
            threshold: Number(m.seuil_alerte ?? 0), inbound: old?.inbound ?? [],
          }
          if (old) next[next.indexOf(old)] = item; else next.push(item)
        }
        return next
      }))
      .catch(err => console.error('API stocks', err))
  }, [])
  const [quotes, setQuotes] = useState(quoteSeed)
  const [sales, setSales] = useState(customerSales)
  const [invoices, setInvoices] = useState(invoiceSeed)
  const [billingMonth, setBillingMonth] = useState('2026-12')
  const [work, setWork] = useState(workSeed)
  const [purchases, setPurchases] = useState(purchaseSeed)
  const [materialsTab, setMaterialsTab] = useState(false)
  const [salesTab, setSalesTab] = useState(1)
  const [saleRef, setSaleRef] = useState(saleSeed[0].ref)
  const sequence = useRef({ quote: 35, sale: 20, fabrication: 44, purchase: 109, invoice: 53 })
  const [tab, setTab] = useState(false)
  const [category, setCategory] = useState('Tous')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState(false)
  const [notice, setNotice] = useState('')
  const [overlay, setOverlay] = useState<{ type: 'nouveau' | 'alertes' | 'article' | 'commande' | 'profil' | 'reappro' | 'nouveau-devis' | 'devis' | 'facture' | 'nouvelle-facture' | 'encaissement' | 'livraison' | 'nouvel-of' | 'nouvel-achat' | 'cloture' | 'reception'; ref?: string } | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const contentRef = useRef<HTMLElement>(null)
  const focusDashboard = useRef(false)
  const close = () => setOverlay(null)
  function navigate(path: string, reset = true) {
    if (path !== route) window.history.pushState(null, '', path)
    setRoute(path)
    setMenu(false)
    setNotice('')
    if (reset) { setSearch(''); setQuery('') }
  }
  useEffect(() => {
    function pop() { setRoute(window.location.pathname.replace(/\/$/, '') || '/'); setSearch(''); setQuery(''); setOverlay(null); setNotice(''); setMenu(false) }
    function keyboard(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && searchRef.current && !document.querySelector('dialog[open]')) { e.preventDefault(); searchRef.current.focus() } }
    window.addEventListener('popstate', pop)
    window.addEventListener('keydown', keyboard)
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('keydown', keyboard) }
  }, [])
  useEffect(() => {
    const destination = !demoRole ? '/login' : route === '/login' ? '/' : route
    if (route !== destination) {
      window.history.replaceState(null, '', destination)
      setRoute(destination)
    }
    if (demoRole && route === '/' && focusDashboard.current) {
      focusDashboard.current = false
      contentRef.current?.focus({ preventScroll: true })
    }
  }, [demoRole, route])
  function changeDemoSession(role: DemoRole | null, remember = false) {
    rememberDemoRole(role, remember)
    focusDashboard.current = Boolean(role)
    setDemoRole(role)
    const next = role ? '/' : '/login'
    window.history.replaceState(null, '', next)
    setRoute(next)
    setOverlay(null)
    setMenu(false)
    setNotice('')
    setSearch('')
    setQuery('')
    window.scrollTo(0, 0)
  }
  function submitSearch(e: FormEvent) {
    e.preventDefault()
    navigate('/referentiel', false)
    setCategory('Tous')
    const text = normalize(search)
    const hasProducts = products.some(p => normalize(`${p.ref} ${p.name} ${p.category} ${p.dimensions} ${p.finish}`).includes(text))
    setTab(Boolean(text) && !hasProducts && materials.some(m => normalize(`${m.ref} ${m.name} ${m.detail}`).includes(text)))
    setQuery(search.trim())
  }
  const sale = sales.find(s => s.ref === saleRef) ?? sales[0]
  const saleInvoice = invoices.find(i => i.orderRef === sale.ref)
  const activeInvoice = invoices.find(i => i.ref === overlay?.ref)
  const billedSale = sales.find(s => s.ref === activeInvoice?.orderRef)
  const activeDelivery = sales.find(s => s.ref === overlay?.ref)
  const alerts = materialAlerts(stock)
  function saleStage(s: Sale) {
    return s.delivery ? 3 : hasOpenWork(s) ? 2 : ready(s) ? 3 : 1
  }
  const orders = [
    ...sales.slice(customerSales.length).map(s => ({ ref: s.ref, client: s.client, product: s.lines.map(l => stock.find(i => i.id === l.id)?.name ?? 'Article').join(', '), stage: saleStage(s), due: deliveryDate(s) })),
    ...initialOrders.map(o => { const s = sales.find(s => s.ref === o.ref); return s ? { ...o, stage: saleStage(s) } : o }),
  ]
  const activeQuote = quotes.find(q => q.ref === overlay?.ref)
  const stockItem = stock.find(i => i.id === overlay?.ref)
  const activeWork = work.find(w => w.ref === overlay?.ref)
  const activePurchase = purchases.find(p => p.ref === overlay?.ref)
  const workNeeds = activeWork ? requirements(activeWork, stock) : []
  const workBlocked = workNeeds.some(r => r.item.available < r.qty)
  function viewSale(ref: string) {
    navigate('/ventes')
    setSaleRef(ref)
    setSalesTab(1)
  }
  function addSupply(item: StockItem, qty: number, start = new Date(), orderRef?: string, client?: string, details?: { supplier: string; price: number; expected: Date }) {
    const product = products.find(p => p.ref === item.productRef)
    const made = Boolean(product?.made)
    const ref = made ? `OF-${start.getFullYear()}-${String(sequence.current.fabrication++).padStart(3, '0')}` : `BA-${start.getFullYear()}-${sequence.current.purchase++}`
    if (made) {
      setWork(records => [{ ref, id: item.id, qty, start, delay: product!.delay, stage: 0, orderRef, client }, ...records])
    } else {
      setPurchases(records => [{
        ref, id: item.id, supplier: details?.supplier ?? (item.category === 'Matelas' ? 'Literie Pro' : item.category === 'Bois' ? 'Bois & Panneaux' : item.category === 'Tissu' ? 'Textile Lyon' : 'Fournisseur à confirmer'),
        qty, unit: item.unit, stockQty: qty, price: details?.price ?? (item.id === 'MAT-160' ? 210 : null), ordered: start, expected: details?.expected ?? plusDays(start, product?.delay || 3), orderRef,
      }, ...records])
    }
    return { ref, qty, made }
  }
  function registerSupply(item: StockItem, qty: number, start: Date, details?: { supplier: string; price: number; expected: Date }) {
    const supply = addSupply(item, qty, start, undefined, undefined, details)
    setStock(current => current.map(i => i.id === item.id ? { ...i, inbound: [...i.inbound, supply] } : i))
    close()
    setNotice(`${supply.ref} créé. ${units(qty, item.unit)} ajouté${qty === 1 ? '' : 's'} aux approvisionnements en cours.`)
  }
  function fulfill(ref: string, orderRef?: string) {
    if (!orderRef) return
    setSales(current => current.map(s => s.ref !== orderRef ? s : {
      ...s, lines: s.lines.map(line => line.supply?.ref !== ref || line.supply.fulfilled ? line : {
        ...line, reserved: line.reserved + line.supply.qty, supply: { ...line.supply, fulfilled: true },
      }),
    }))
  }
  function finishWork(w: WorkOrder) {
    const required = requirements(w, stock)
    if (w.stage === 3 || required.some(r => r.item.available < r.qty)) return
    setWork(current => current.map(row => row.ref === w.ref ? { ...row, stage: 3, completed: new Date() } : row))
    setStock(current => current.map(item => {
      if (item.id === w.id) return { ...item, available: item.available + (w.orderRef ? 0 : w.qty), inbound: item.inbound.filter(entry => entry.ref !== w.ref) }
      const used = required.find(r => r.item.id === item.id)
      return used ? { ...item, available: item.available - used.qty } : item
    }))
    fulfill(w.ref, w.orderRef)
    close()
    setNotice(`${w.ref} clôturé. ${w.orderRef ? `La production est affectée à la réservation de ${w.orderRef}.` : 'La production a été ajoutée au stock disponible.'}`)
  }
  function receive(e: FormEvent<HTMLFormElement>, p: Purchase) {
    e.preventDefault()
    const at = parseDate(String(new FormData(e.currentTarget).get('date')))
    if (p.receipt || !Number.isFinite(+at) || dayDifference(at, p.ordered) < 0) return
    const variance = dayDifference(at, p.expected)
    setPurchases(current => current.map(row => row.ref === p.ref ? { ...row, receipt: { at, variance } } : row))
    setStock(current => current.map(item => item.id === p.id ? { ...item, available: item.available + (p.orderRef ? 0 : p.stockQty), inbound: item.inbound.filter(entry => entry.ref !== p.ref) } : item))
    fulfill(p.ref, p.orderRef)
    setNotice(`${p.ref} reçu. ${p.orderRef ? `Réservation ${p.orderRef} honorée.` : 'Stock disponible mis à jour.'} Écart : ${varianceText(variance)}.`)
  }
  function replenish(e: FormEvent<HTMLFormElement>, item: StockItem) {
    e.preventDefault()
    const qty = Number(new FormData(e.currentTarget).get('quantite'))
    if (!Number.isFinite(qty) || qty < 1) return
    const supply = addSupply(item, qty)
    setStock(current => current.map(i => i.id === item.id ? { ...i, inbound: [...i.inbound, supply] } : i))
    close()
    setNotice(`${supply.ref} créé. Le stock disponible n’augmente qu’à la réception.`)
  }
  function convert(quote: Quote) {
    if (quote.status !== 'Accepté' || quote.orderRef) return
    const start = new Date()
    const ref = `BC-${start.getFullYear()}-${String(sequence.current.sale++).padStart(3, '0')}`
    const lines = quote.lines.map((line): SaleLine => {
      const item = stock.find(i => i.id === line.id)!
      const product = products.find(p => p.ref === item.productRef)!
      const reserved = Math.min(line.qty, item.available)
      const missing = line.qty - reserved
      const supply = missing ? addSupply(item, missing, start, ref, quote.client) : undefined
      const delay = supply ? (supply.made ? product.delay : product.delay || 3) : 0
      return { ...line, available: item.available, reserved, supply, delay, production: supply?.made ? delay : 0 }
    })
    setStock(current => current.map(item => {
      const line = lines.find(l => l.id === item.id)
      return line ? { ...item, available: item.available - line.reserved, reserved: item.reserved + line.qty, inbound: line.supply ? [...item.inbound, line.supply] : item.inbound } : item
    }))
    setSales(current => [...current, { ref, quoteRef: quote.ref, client: quote.client, start, lines }])
    setQuotes(current => current.map(q => q.ref === quote.ref ? { ...q, orderRef: ref } : q))
    setSaleRef(ref)
    setSalesTab(1)
    close()
    setNotice(`${ref} confirmé. Les réservations et approvisionnements ont été mis à jour.`)
  }
  function generateInvoice() {
    setOverlay({ type: saleInvoice ? 'facture' : 'nouvelle-facture', ref: saleInvoice?.ref ?? sale.ref })
  }
  function createInvoice(s: Sale, trigger: Invoice['trigger']) {
    if (invoices.some(i => i.orderRef === s.ref) || (trigger === 'À la livraison' && !s.delivery)) return
    const issued = new Date()
    const ref = `FAC-${issued.getFullYear()}-${String(sequence.current.invoice++).padStart(3, '0')}`
    setInvoices(current => [{ ref, orderRef: s.ref, trigger, issued, amount: invoiceAmount(s), paid: 0 }, ...current])
    setBillingMonth(monthOf(issued))
    setOverlay({ type: 'facture', ref })
    setNotice(`${ref} émise pour ${s.ref}.`)
  }
  function collectInvoice(i: Invoice) {
    if (i.paid >= i.amount) return
    setInvoices(current => current.map(row => row.ref === i.ref ? { ...row, paid: row.amount } : row))
    close()
    setNotice(`${i.ref} : ${money(i.amount - i.paid)} encaissés. La facture est payée.`)
  }
  function closeDelivery(s: Sale, at: Date, reason: string) {
    if (s.delivery || !ready(s)) return
    setSales(current => current.map(row => row.ref === s.ref ? { ...row, delivery: { at, reason } } : row))
    setStock(current => current.map(item => {
      const line = s.lines.find(l => l.id === item.id)
      return line ? { ...item, reserved: Math.max(0, item.reserved - line.qty) } : item
    }))
    close()
    setNotice(`${s.ref} : livraison clôturée. ${varianceText(dayDifference(at, deliveryDate(s)))}.`)
  }
  function downloadInvoice(i: Invoice, s: Sale) {
    const url = URL.createObjectURL(invoicePdf(i, s, stock))
    const link = document.createElement('a')
    link.href = url
    link.download = `${i.ref}.pdf`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const current = nav.find(n => n[1] === route)
  const product = products.find(p => p.ref === overlay?.ref)
  const order = orders.find(o => o.ref === overlay?.ref)
  const shownAlerts = alerts.filter(a => !overlay?.ref || a.ref === overlay.ref)
  const bom = product?.ref === 'REF-LIT-01'
  const alertAction = (ref?: string) => setOverlay({ type: 'alertes', ref })
  if (!demoRole) return <Login signIn={changeDemoSession} />
  return <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
    <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-3">Aller au contenu</a>
    {menu && <button className="fixed inset-0 z-30 bg-slate-950/45 lg:hidden" onClick={() => setMenu(false)} aria-label="Fermer le menu" />}
    <aside id="navigation" className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col overflow-y-auto bg-[#0F172A] text-white ${menu ? 'flex' : 'hidden lg:flex'}`}>
      <a href="/" onClick={e => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate('/') } }} className="flex min-h-[92px] items-center gap-3 border-b border-slate-800 px-5"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-600 text-white shadow-[0_0_18px_#2563eb50]"><Icon name="bed" size={23} /></span><span><span className="block text-base font-bold tracking-wide">SOMMEIL-ERP</span><span className="mt-0.5 block text-sm leading-tight text-slate-400">Spécialiste Chambre à Coucher</span></span></a>
      <nav className="flex-1 px-3 pt-6" aria-label="Navigation principale"><p className="mb-2.5 px-3 text-xs font-semibold tracking-[0.15em] text-slate-400 uppercase">Espace atelier</p><div className="space-y-1">{nav.map(([label, href, icon]) => <a key={href} href={href} aria-current={route === href ? 'page' : undefined} onClick={e => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate(href) } }} className={`relative flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium ${route === href ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}><Icon name={icon} size={18} /><span>{label}</span></a>)}</div></nav>
      <div className="mx-4 mt-8 mb-4 flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/45 py-2 pr-1.5 pl-3"><div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />Atelier Sommeil</div><p className="mt-1 text-sm leading-snug text-slate-300">{demoRole.label}</p></div><button type="button" aria-label="Déconnexion" title="Déconnexion" className="grid size-11 shrink-0 place-items-center rounded-md text-slate-300 hover:bg-slate-700 hover:text-white" onClick={() => changeDemoSession(null)}><Icon name="logout" size={19} /></button></div>
    </aside>
    <div className="lg:ml-60">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex min-h-[68px] max-w-[1680px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:flex-nowrap xl:px-8">
        <button className={`${button} -ml-2 lg:hidden`} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="navigation" aria-label="Ouvrir le menu"><Icon name="menu" /></button>
        <div className="mr-auto flex items-center gap-2 text-sm font-semibold"><span className="hidden text-slate-600 sm:inline">Atelier</span><span className="hidden text-slate-500 sm:inline"><Icon name="right" size={14} /></span><span>{current?.[0] ?? 'Page introuvable'}</span></div>
        <form onSubmit={submitSearch} role="search" className="order-last w-full sm:order-none sm:w-auto"><div className="relative"><span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-600"><Icon name="search" size={17} /></span><input ref={searchRef} aria-label="Rechercher dans le catalogue" placeholder="Rechercher un article…" value={search} onChange={e => { setSearch(e.target.value); if (route === '/referentiel') setQuery(e.target.value) }} className="min-h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pr-16 pl-9 text-sm placeholder:text-slate-600 sm:w-[240px]" /><kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-xs font-medium text-slate-600 sm:block">Ctrl K</kbd><button type="submit" className="sr-only focus:not-sr-only focus:absolute focus:top-full focus:right-0 focus:z-10 focus:bg-white focus:p-3">Rechercher</button></div></form>
        <button className={`${button} text-slate-700 hover:bg-slate-50`} onClick={() => alertAction()} aria-label={`${alerts.length} alertes stock`}><span className="relative"><Icon name="bell" size={20} /><span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-red-600" /></span><span className="hidden text-red-700 xl:inline">{alerts.length} alertes stock</span></button>
        <button onClick={() => setOverlay({ type: 'profil' })} className="flex min-h-11 items-center gap-2 rounded-lg px-1.5 text-left hover:bg-slate-50" aria-label={`Profil Atelier Sommeil — ${demoRole.label}`}><span className="grid size-8 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">AS</span><span className="hidden text-sm font-semibold md:block">Atelier Sommeil</span><span className="hidden text-slate-600 md:block"><Icon name="down" size={14} /></span></button>
      </div></header>
      <main id="contenu" ref={contentRef} tabIndex={-1} className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:py-8 xl:px-8">
        {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{notice}</p>}
        {route === '/' ? <Dashboard orders={orders} alerts={alerts} openStock={alertAction} openOrder={o => {
          if (sales.some(s => s.ref === o.ref)) { viewSale(o.ref) }
          else setOverlay({ type: 'commande', ref: o.ref })
        }} /> : route === '/referentiel' ? <>
          {query.trim() && <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-700"><span>Recherche : « {query.trim()} »</span><button className={`${button} text-blue-700 hover:underline`} onClick={() => { setQuery(''); setSearch('') }}>Effacer</button></div>}
          <Catalog products={products} stock={stock} tab={tab} setTab={setTab} category={category} setCategory={setCategory} query={query} onNew={() => setOverlay({ type: 'nouveau' })} onProduct={p => setOverlay({ type: 'article', ref: p.ref })} />
        </> : route === '/stocks' ? <Stocks stock={stock} materialsTab={materialsTab} changeTab={setMaterialsTab} replenish={id => setOverlay({ type: 'reappro', ref: id })} />
          : route === '/ventes' ? <Sales stock={stock} quotes={quotes} sales={sales} tab={salesTab} setTab={setSalesTab} sale={sale} selectSale={setSaleRef} newQuote={() => setOverlay({ type: 'nouveau-devis' })} inspectQuote={ref => setOverlay({ type: 'devis', ref })} invoice={generateInvoice} hasInvoice={Boolean(saleInvoice)} viewDelivery={() => {
            navigate('/livraisons'); if (!sale.delivery) setOverlay({ type: 'livraison', ref: sale.ref })
          }} />
          : route === '/production' ? <Production work={work} stock={stock} create={() => setOverlay({ type: 'nouvel-of' })} inspect={ref => setOverlay({ type: 'cloture', ref })} viewSale={viewSale} />
          : route === '/achats' ? <Purchases purchases={purchases} stock={stock} create={() => setOverlay({ type: 'nouvel-achat' })} open={ref => setOverlay({ type: 'reception', ref })} />
          : route === '/livraisons' ? <Deliveries sales={sales} viewSale={viewSale} open={ref => setOverlay({ type: 'livraison', ref })} />
          : route === '/facturation' ? <Billing invoices={invoices} sales={sales} month={billingMonth} changeMonth={setBillingMonth} create={() => setOverlay({ type: 'nouvelle-facture' })} open={ref => setOverlay({ type: 'facture', ref })} collect={ref => setOverlay({ type: 'encaissement', ref })} viewSale={viewSale} />
          : <section className={`${card} p-6`}><h1 className="text-2xl font-bold">{current?.[0] ?? 'Page introuvable'}</h1><p className="mt-2 text-sm text-slate-600">Ce module n’est pas inclus dans cette version de démonstration.</p><div className="mt-4"><button className={primary} onClick={() => navigate('/')}>Retour au tableau de bord</button></div></section>}
      </main>
    </div>
    {(overlay?.type === 'nouvel-of' || overlay?.type === 'nouvel-achat') && <SupplyForm key={overlay.type} kind={overlay.type === 'nouvel-of' ? 'production' : 'achat'} items={stock.filter(i => products.some(p => p.ref === i.productRef && p.made) === (overlay.type === 'nouvel-of'))} save={registerSupply} close={close} />}
    {overlay?.type === 'cloture' && activeWork && <Modal close={close} title={`Clôturer ${activeWork.ref}`} subtitle={`${activeWork.qty} × ${stockName(stock.find(i => i.id === activeWork.id))}`}>
      <div className="space-y-4 p-6 text-sm">
        <p className="text-slate-600">{activeWork.orderRef ? `Les unités produites seront affectées à la réservation de ${activeWork.orderRef}, sans augmenter le stock libre.` : 'Les unités produites seront ajoutées au stock disponible.'}</p>
        {workNeeds.length > 0 && <ul className={`${card} divide-y divide-slate-200`}>{workNeeds.map(({ item, qty }) => <li key={item.id} className="flex flex-wrap justify-between gap-2 p-3"><span className="font-semibold">{item.name}</span><span className={item.available < qty ? 'font-semibold text-red-700' : 'text-slate-600'}>{units(qty, item.unit)} nécessaires · {units(item.available, item.unit)} en stock</span></li>)}</ul>}
        {workBlocked && <p className="rounded-lg bg-red-50 p-3 font-semibold text-red-700">La fabrication ne peut pas être clôturée : une matière est insuffisante.</p>}
        <div className="flex flex-wrap justify-end gap-2">
          {activeWork.stage < 2 && <button className={`${secondary} disabled:cursor-not-allowed disabled:text-slate-500`} disabled={workBlocked} onClick={() => {
            const stage: Stage = activeWork.stage === 0 ? 1 : 2
            setWork(current => current.map(w => w.ref === activeWork.ref ? { ...w, stage } : w))
            close()
            setNotice(`${activeWork.ref} : ${productionStages[stage].label}.`)
          }}>{activeWork.stage === 0 ? 'Lancer la fabrication' : 'Passer au contrôle qualité'}</button>}
          <button className={`${primary} disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600`} disabled={workBlocked} onClick={() => finishWork(activeWork)}>Confirmer la clôture</button>
        </div>
      </div>
    </Modal>}
    {overlay?.type === 'reception' && activePurchase && <Modal close={close} title={`${activePurchase.receipt ? 'Écarts de réception' : 'Réceptionner'} — ${activePurchase.ref}`} subtitle={`${activePurchase.supplier} · ${stockName(stock.find(i => i.id === activePurchase.id))}`}>
      <form className="space-y-4 p-6 text-sm" onSubmit={e => receive(e, activePurchase)}>
        <dl className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div><dt className="text-slate-600">Quantité commandée</dt><dd className="font-bold">{units(activePurchase.qty, activePurchase.unit)}</dd></div>
          <div><dt className="text-slate-600">Commandé le</dt><dd className="font-semibold">{dateNumeric(activePurchase.ordered)}</dd></div>
          <div><dt className="text-slate-600">Réception prévue</dt><dd className="font-semibold">{dateNumeric(activePurchase.expected)}</dd></div>
          <div><dt className="text-slate-600">Délai prévu</dt><dd className="font-semibold">{days(dayDifference(activePurchase.expected, activePurchase.ordered))}</dd></div>
          {activePurchase.receipt && <><div><dt className="text-slate-600">Réception effective</dt><dd className="font-semibold">{dateNumeric(activePurchase.receipt.at)}</dd></div><div><dt className="text-slate-600">Délai réel</dt><dd className="font-semibold">{days(dayDifference(activePurchase.receipt.at, activePurchase.ordered))}</dd></div></>}
        </dl>
        {activePurchase.qty !== activePurchase.stockQty && <p className="text-slate-600">Conversion de stock : {units(activePurchase.stockQty, stock.find(i => i.id === activePurchase.id)?.unit)} (2 m² par panneau).</p>}
        {activePurchase.receipt ? <Pill color={activePurchase.receipt.variance > 0 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}>Écart : {varianceText(activePurchase.receipt.variance)}</Pill> : <>
          <label className="grid gap-1.5 font-semibold">Date de réception effective<input className={control} type="date" name="date" required min={inputDate(activePurchase.ordered)} defaultValue={inputDate(new Date(Math.max(+new Date(), +(activePurchase.forceLate === undefined ? activePurchase.ordered : december(12)))))} /></label>
          <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={`${button} bg-emerald-700 text-white hover:bg-emerald-800`}>Confirmer la réception</button></div>
        </>}
      </form>
    </Modal>}
    {overlay?.type === 'nouveau' && <NewProduct products={products} close={close} save={p => {
      fetch('/api/produits', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: p.ref, nom: p.name, categorie: p.category.toLowerCase(), prix_ht: p.price, delai_production_jours: p.delay, ...(p.made ? {} : { mode_obtention: 'achete' }) }),
      }).then(r => { if (!r.ok) setNotice(`Erreur API : ${r.status}`) })
      setProducts([...products, p])
      setStock(current => [...current, { id: `NOUVEAU-${p.ref}`, productRef: p.ref, name: p.name, variant: [p.dimensions, p.finish].filter(Boolean).join(' · '), category: p.category, available: 0, reserved: 0, threshold: 0, inbound: [] }])
      setCategory('Tous'); setTab(false); setSearch(''); setQuery(''); close(); setNotice(`Article ${p.ref} ajouté pour cette session.`)
    }} />}
    {overlay?.type === 'reappro' && stockItem && <Modal title="Approvisionner" subtitle={stockName(stockItem)} close={close}><form className="space-y-4 p-6 text-sm" onSubmit={e => replenish(e, stockItem)}>
      <p className="text-slate-600">La quantité sera ajoutée aux approvisionnements en cours, sans modifier le disponible.</p>
      <label className="grid gap-1.5 font-semibold">Quantité à approvisionner{stockItem.unit ? ` (${stockItem.unit})` : ''}<input type="number" name="quantite" className={control} required min="1" step="1" defaultValue={Math.max(1, stockItem.threshold + 1 - stockItem.available - inboundQty(stockItem))} /></label>
      <div className="flex flex-wrap justify-end gap-2"><button type="button" className={secondary} onClick={close}>Annuler</button><button className={primary}>Créer l’approvisionnement</button></div>
    </form></Modal>}
    {overlay?.type === 'nouveau-devis' && <NewQuote stock={stock} products={products} close={close} save={(client, lines) => {
      const ref = `DEV-${new Date().getFullYear()}-${String(sequence.current.quote++).padStart(3, '0')}`
      setQuotes(current => [{ ref, client, lines, status: 'Brouillon' }, ...current])
      setSalesTab(0); close(); setNotice(`Devis ${ref} créé en brouillon.`)
    }} />}
    {overlay?.type === 'devis' && activeQuote && <Modal title={activeQuote.ref} subtitle={`Client : ${activeQuote.client}`} close={close}><div className="space-y-4 p-6 text-sm">
      <Pill color={quoteColors[activeQuote.status]}>{activeQuote.status}</Pill>
      <ul className={`${card} divide-y divide-slate-200`}>{activeQuote.lines.map(line => <li key={line.id} className="flex justify-between gap-3 p-3"><span>{line.qty} × {stockName(stock.find(i => i.id === line.id))}</span><span className="shrink-0 font-semibold">{euro(line.qty * line.price)}</span></li>)}</ul>
      <p className="text-right font-bold">Total HT : {euro(total(activeQuote.lines))}</p>
      <div className="flex flex-wrap justify-end gap-2">
        {activeQuote.orderRef ? <button className={primary} onClick={() => { setSaleRef(activeQuote.orderRef!); setSalesTab(1); close() }}>Voir {activeQuote.orderRef}</button>
          : activeQuote.status === 'Accepté' ? <button className={primary} onClick={() => convert(activeQuote)}>Transformer en BC</button>
          : activeQuote.status === 'Brouillon' || activeQuote.status === 'Envoyé' ? (activeQuote.status === 'Brouillon' ? [['Envoyé', 'Marquer comme envoyé']] : [['Refusé', 'Refuser'], ['Expiré', 'Marquer comme expiré'], ['Accepté', 'Accepter']]).map(([value, label]) => <button key={value} className={value === 'Accepté' || value === 'Envoyé' ? primary : secondary} onClick={() => setQuotes(current => current.map(q => q.ref === activeQuote.ref ? { ...q, status: value as QuoteStatus } : q))}>{label}</button>) : null}
      </div>
    </div></Modal>}
    {overlay?.type === 'livraison' && activeDelivery && !activeDelivery.delivery && <DeliveryDialog sale={activeDelivery} close={close} save={(at, reason) => closeDelivery(activeDelivery, at, reason)} />}
    {overlay?.type === 'nouvelle-facture' && <CreateInvoice choices={sales.filter(s => !invoices.some(i => i.orderRef === s.ref))} initialRef={overlay.ref} close={close} save={createInvoice} />}
    {overlay?.type === 'encaissement' && activeInvoice && <Modal title={`Encaisser ${activeInvoice.ref}`} subtitle={`${billedSale?.client} · ${activeInvoice.orderRef}`} close={close}><div className="space-y-4 p-6 text-sm">
      <p>Confirmez l’enregistrement du règlement intégral du solde. Aucun paiement en ligne n’est déclenché.</p>
      <p className="rounded-lg bg-amber-50 p-3 font-bold text-amber-800">Reste à encaisser : {money(activeInvoice.amount - activeInvoice.paid)}</p>
      <div className="flex flex-wrap justify-end gap-2"><button className={secondary} onClick={close}>Annuler</button><button className={primary} onClick={() => collectInvoice(activeInvoice)}>Confirmer l’encaissement</button></div>
    </div></Modal>}
    {overlay?.type === 'facture' && activeInvoice && billedSale && <Modal title={`Facture ${activeInvoice.ref}`} subtitle={`Aperçu PDF · Document de démonstration · ${activeInvoice.orderRef}`} close={close}><div className="space-y-4 p-6 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2"><p>Client : <strong>{billedSale.client}</strong><br />Émise le {dateNumeric(activeInvoice.issued)}</p><Pill color={activeInvoice.paid >= activeInvoice.amount ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}>{invoiceStatus(activeInvoice)}</Pill></div>
      <ul className={`${card} divide-y divide-slate-200`}>{billedSale.lines.map(line => <li key={line.id} className="flex justify-between gap-3 p-3"><span>{line.qty} × {stockName(stock.find(i => i.id === line.id))}</span><span className="shrink-0 font-semibold">{euro(line.qty * line.price)} HT</span></li>)}</ul>
      <dl className="space-y-1 text-right"><div><dt className="inline">Total TTC : </dt><dd className="inline font-bold">{money(activeInvoice.amount)}</dd></div><div><dt className="inline">Solde restant : </dt><dd className="inline font-bold">{money(activeInvoice.amount - activeInvoice.paid)}</dd></div></dl>
      <button className={secondary} onClick={() => downloadInvoice(activeInvoice, billedSale)}><Icon name="file" size={17} />Télécharger le PDF</button>
    </div></Modal>}
    {overlay?.type === 'article' && product && <Modal drawer close={close} title={bom ? 'Nomenclature (BOM)' : 'Fiche article'} subtitle={product.ref}>
      <div className="space-y-5 p-6"><div className={`${card} bg-slate-50 p-4`}><div className="mb-3 flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700"><Icon name={bom ? 'bed' : 'box'} /></span><div><h3 className="font-bold">{bom ? 'Lit Coffre 160x200 Tissu gris' : product.name}</h3><p className="text-sm text-slate-600">{bom ? 'Lit Coffre Oslo · Variante 160×200 cm' : product.category}</p></div></div><Pill color={product.made ? 'bg-emerald-50 text-emerald-800' : 'bg-blue-50 text-blue-700'}>{product.made ? 'Fabriqué' : 'Acheté/Revendu'}</Pill></div>
      {bom ? <><div><h3 className="font-bold">Composants</h3><p className="mt-1 text-sm text-slate-600">Quantités requises pour fabriquer 1 lit.</p></div><ul className={`${card} divide-y divide-slate-200`}>{materials.map(m => <li key={m.ref} className="flex items-start justify-between gap-2 p-3"><div><p className="text-sm font-bold">{m.name}</p><p className="text-sm text-slate-600">{m.detail}</p></div><span className="shrink-0 text-sm font-semibold tabular-nums">{m.qty}</span></li>)}</ul><button className={secondary} onClick={() => { close(); setTab(true) }}>Voir les matières et leurs stocks <Icon name="arrow" size={16} /></button></> : <dl className="space-y-3 text-sm">{[['Dimensions', product.dimensions], ['Finitions', product.finish || 'Non renseignées'], ['Délai standard', `${product.delay} j`], ['Prix HT', euro(product.price)]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 border-b border-slate-200 pb-3"><dt className="text-slate-600">{label}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>}</div>
    </Modal>}
    {overlay?.type === 'alertes' && <Modal close={close} title={overlay.ref ? shownAlerts[0]?.name ?? 'Alerte stock' : `${alerts.length} alertes stock`} subtitle="Matières en dessous du seuil de réapprovisionnement."><div className="space-y-3 p-6">{shownAlerts.map(a => <div key={a.ref} className={`${card} p-4`}><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{a.name}</h3><Pill color={a.color}>{a.status}</Pill></div><p className="text-sm text-slate-600">{a.ref} · {a.left} en stock · Seuil : {a.min}</p></div>)}<button className={secondary} onClick={() => { close(); navigate('/referentiel'); setTab(true) }}>Ouvrir les matières du catalogue<Icon name="arrow" size={16} /></button></div></Modal>}
    {overlay?.type === 'commande' && order && <Modal close={close} title={`Suivi ${order.ref}`} subtitle={order.client}><div className="space-y-4 p-6"><Pill color={stageInfo[order.stage].color} dot={stageInfo[order.stage].dot}>{stageInfo[order.stage].detail}</Pill><dl className="space-y-3 text-sm"><div><dt className="text-slate-600">Produit</dt><dd className="font-semibold">{order.product}</dd></div><div><dt className="text-slate-600">Échéance</dt><dd className="font-semibold first-letter:uppercase">{date(order.due, true)}</dd></div></dl></div></Modal>}
    {overlay?.type === 'profil' && <Modal close={close} title="Atelier Sommeil" subtitle={demoRole.label}><div className="space-y-4 p-6 text-sm text-slate-700"><p>Vous utilisez un profil de démonstration. Les modifications de l’ERP sont réinitialisées au rechargement de la page.</p><button className={secondary} onClick={() => changeDemoSession(null)}><Icon name="logout" size={17} />Déconnexion</button></div></Modal>}
  </div>
}
