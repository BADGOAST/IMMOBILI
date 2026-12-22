// App.jsx : coquille SOMMEIL-ERP (connexion, navigation par rôle, thème, données, fenêtres).
// Toutes les données viennent de l'API Laravel /api/v1 via services/apiClient.js.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BedDouble, LayoutDashboard, Package, Boxes, FileText, Factory, ShoppingCart, Truck, Receipt,
  Bell, LogOut, Search, X, Plus, Trash2, RotateCcw,
} from 'lucide-react';
import { api, setAccessToken, clearAccessToken } from './services/apiClient';
import { MagneticButton, MotionButton, MorphThemeIcon, SpotlightSurface } from './components/MotionUI';
import { DELAY_REASONS, OF_COLUMNS } from './data/mockData';
import { formatEUR, formatDate } from './utils/format';
import LoginPage from './pages/LoginPage';
import AccueilPage from './pages/AccueilPage';
import CataloguePage from './pages/CataloguePage';
import StocksPage from './pages/StocksPage';
import VentesPage from './pages/VentesPage';
import AtelierPage from './pages/AtelierPage';
import AchatsPage from './pages/AchatsPage';
import LivraisonsPage from './pages/LivraisonsPage';
import FacturesPage from './pages/FacturesPage';

/* ---------- Thème ---------- */

const THEMES = {
  light: {
    bgCanvas: 'bg-[#F9FAF8] text-[#121412]',
    cardCls: 'bg-white border-[#E2E4DF] text-[#121412]',
    heroCls: 'bg-[#121412] border-[#121412] text-[#F9FAF8]',
    inputCls: 'bg-white border-[#E2E4DF] text-[#121412] placeholder:text-[#9BA39A] focus:border-[#121412] focus:ring-2 focus:ring-[#121412]/10 outline-none',
    mutedCls: 'text-[#6B7269]',
    outlineBtn: 'bg-white border-[#E2E4DF] text-[#121412] hover:bg-[#EFF1ED]',
    solidBtn: 'bg-[#121412] text-[#F9FAF8] hover:bg-[#262926]',
  },
  dark: {
    bgCanvas: 'bg-[#0C0D0C] text-[#F9FAF8]',
    cardCls: 'bg-[#121412] border-[#262926] text-[#F9FAF8]',
    heroCls: 'bg-[#1D211D] border-[#2F342F] text-[#F9FAF8]',
    inputCls: 'bg-[#0C0D0C] border-[#262926] text-[#F9FAF8] placeholder:text-[#5B625A] focus:border-[#F9FAF8] focus:ring-2 focus:ring-white/10 outline-none',
    mutedCls: 'text-[#9BA39A]',
    outlineBtn: 'bg-[#121412] border-[#262926] text-[#F9FAF8] hover:bg-[#1C1F1C]',
    solidBtn: 'bg-[#F9FAF8] text-[#0C0D0C] hover:bg-[#E2E4DF]',
  },
};

const ALL = ['admin', 'atelier', 'commercial', 'achats'];
const NAV = [
  { id: 'accueil', label: 'Tableau de bord', icon: LayoutDashboard, roles: ALL },
  { id: 'catalogue', label: 'Catalogue', icon: Package, roles: ALL },
  { id: 'stocks', label: 'Stocks', icon: Boxes, roles: ALL },
  { id: 'ventes', label: 'Ventes', icon: FileText, roles: ['admin', 'commercial'] },
  { id: 'atelier', label: 'Atelier (OF)', icon: Factory, roles: ALL },
  { id: 'achats', label: 'Achats', icon: ShoppingCart, roles: ['admin', 'achats', 'atelier'] },
  { id: 'livraisons', label: 'Livraisons', icon: Truck, roles: ALL },
  { id: 'factures', label: 'Facturation', icon: Receipt, roles: ['admin', 'commercial'] },
];
const ROLE_LABEL = { admin: 'Direction', atelier: 'Atelier', commercial: 'Commercial', achats: 'Achats' };

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

function useIsMobile() {
  const q = '(max-width: 767px)';
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

const pageFromHash = () => (window.location.hash.replace(/^#\/?/, '') || 'accueil');

/* ---------- Petits composants d'interface ---------- */

function Modal({ title, subtitle, onClose, children, dark, theme, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-black/40 backdrop-blur-[2px] sommeil-fade-in" onClick={onClose} />
      <div className={`relative w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'} max-h-[92dvh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] border shadow-2xl sommeil-pop-in ${theme.cardCls}`}>
        <div className={`sticky top-0 z-10 flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 ${dark ? 'bg-[#121412]' : 'bg-white'}`}>
          <div>
            <h2 className="font-serif-lux text-xl font-medium tracking-[-0.015em]">{title}</h2>
            {subtitle && <p className={`text-xs mt-0.5 ${theme.mutedCls}`}>{subtitle}</p>}
          </div>
          <MotionButton onClick={onClose} title="Fermer" className={`w-9 h-9 rounded-full border flex items-center justify-center ${theme.outlineBtn}`}>
            <X className="w-4 h-4" />
          </MotionButton>
        </div>
        <div className="px-5 sm:px-6 pb-6">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children, theme, hint }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium mb-1.5">{label}</span>
      {children}
      {hint && <span className={`block text-[11px] mt-1 ${theme.mutedCls}`}>{hint}</span>}
    </label>
  );
}

const inputBase = 'w-full min-h-11 px-3.5 rounded-xl border text-sm transition-colors';

function FormActions({ theme, onCancel, submitLabel, busy }) {
  return (
    <div className="flex flex-wrap justify-end gap-2 pt-2">
      <MotionButton onClick={onCancel} className={`px-4 py-2.5 rounded-full border text-xs font-semibold ${theme.outlineBtn}`}>Annuler</MotionButton>
      <MagneticButton type="submit" disabled={busy} className={`px-5 py-2.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
        {busy ? 'Enregistrement…' : submitLabel}
      </MagneticButton>
    </div>
  );
}

/* ---------- Formulaires ---------- */

function NewQuoteForm({ theme, stock, products, onSubmit, onCancel }) {
  const items = stock.filter((s) => s.kind === 'product');
  const priceOf = (sid) => products.find((p) => p.id === items.find((s) => s.id === sid)?.productId)?.priceHT ?? 0;
  const [client, setClient] = useState('');
  const [city, setCity] = useState('');
  const [lines, setLines] = useState([{ stockId: items[0]?.id || '', qty: 1, unitHT: priceOf(items[0]?.id) }]);
  const [busy, setBusy] = useState(false);
  const total = lines.reduce((t, l) => t + (Number(l.qty) || 0) * (Number(l.unitHT) || 0), 0);
  const set = (i, patch) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await onSubmit({ client, city, lines: lines.map((l) => ({ stockId: l.stockId, qty: Number(l.qty), unitHT: Number(l.unitHT) })) });
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Client" theme={theme}><input required maxLength={160} value={client} onChange={(e) => setClient(e.target.value)} className={`${inputBase} ${theme.inputCls}`} placeholder="Villa Anfa Suites" /></Field>
        <Field label="Ville" theme={theme}><input required maxLength={80} value={city} onChange={(e) => setCity(e.target.value)} className={`${inputBase} ${theme.inputCls}`} placeholder="Casablanca" /></Field>
      </div>
      <div className="space-y-2">
        <div className="text-xs font-medium">Lignes du devis</div>
        {lines.map((l, i) => (
          <div key={i} className="grid grid-cols-[1fr_70px_90px_auto] gap-2 items-center">
            <select aria-label="Article" value={l.stockId} onChange={(e) => set(i, { stockId: e.target.value, unitHT: priceOf(e.target.value) })} className={`${inputBase} ${theme.inputCls}`}>
              {items.map((s) => <option key={s.id} value={s.id}>{s.name}{s.variant ? ` · ${s.variant}` : ''}</option>)}
            </select>
            <input aria-label="Quantité" type="number" min="1" required value={l.qty} onChange={(e) => set(i, { qty: e.target.value })} className={`${inputBase} ${theme.inputCls} tabular-nums`} />
            <input aria-label="Prix unitaire HT" type="number" min="0" step="0.01" required value={l.unitHT} onChange={(e) => set(i, { unitHT: e.target.value })} className={`${inputBase} ${theme.inputCls} tabular-nums`} />
            <MotionButton title="Retirer la ligne" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className={`w-10 h-10 rounded-full border flex items-center justify-center ${theme.outlineBtn}`}>
              <Trash2 className="w-4 h-4" />
            </MotionButton>
          </div>
        ))}
        <MotionButton onClick={() => setLines((ls) => [...ls, { stockId: items[0]?.id || '', qty: 1, unitHT: priceOf(items[0]?.id) }])} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold ${theme.outlineBtn}`}>
          <Plus className="w-3.5 h-3.5" /> Ajouter une ligne
        </MotionButton>
      </div>
      <div className="flex items-center justify-between text-sm pt-1">
        <span className={theme.mutedCls}>Total HT</span>
        <span className="font-semibold tabular-nums">{formatEUR(total)}</span>
      </div>
      <FormActions theme={theme} onCancel={onCancel} submitLabel="Créer le devis (Brouillon)" busy={busy} />
    </form>
  );
}

function NewOfForm({ theme, stock, onSubmit, onCancel }) {
  const items = stock.filter((s) => s.kind === 'product' && s.obtention === 'Fabriqué');
  const [f, setF] = useState({ stockId: items[0]?.id || '', client: 'Stock atelier', qty: 1, leadDays: '' });
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit({ stockId: f.stockId, client: f.client, qty: Number(f.qty), ...(f.leadDays !== '' ? { leadDays: Number(f.leadDays) } : {}) }); } finally { setBusy(false); } }}>
      <Field label="Produit à fabriquer" theme={theme}>
        <select value={f.stockId} onChange={(e) => setF({ ...f, stockId: e.target.value })} className={`${inputBase} ${theme.inputCls}`}>
          {items.map((s) => <option key={s.id} value={s.id}>{s.name}{s.variant ? ` · ${s.variant}` : ''}</option>)}
        </select>
      </Field>
      <Field label="Client ou destination" theme={theme}><input required maxLength={160} value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantité" theme={theme}><input type="number" min="1" required value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
        <Field label="Délai (jours)" theme={theme} hint="Vide = délai du produit"><input type="number" min="0" value={f.leadDays} onChange={(e) => setF({ ...f, leadDays: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
      </div>
      <FormActions theme={theme} onCancel={onCancel} submitLabel="Planifier l’OF" busy={busy} />
    </form>
  );
}

function NewBaForm({ theme, stock, materials, onSubmit, onCancel }) {
  const items = stock.filter((s) => s.kind === 'material' || s.obtention === 'Acheté/Revendu');
  const costOf = (sid) => materials.find((m) => m.id === items.find((s) => s.id === sid)?.materialId)?.costHT ?? 0;
  const first = items[0];
  const [f, setF] = useState({ stockId: first?.id || '', supplier: first?.supplier || '', qty: 10, unitCostHT: costOf(first?.id), expectedDate: plusDays(7), draft: false });
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit({ ...f, qty: Number(f.qty), unitCostHT: Number(f.unitCostHT) }); } finally { setBusy(false); } }}>
      <Field label="Article" theme={theme}>
        <select value={f.stockId} onChange={(e) => { const s = items.find((x) => x.id === e.target.value); setF({ ...f, stockId: e.target.value, supplier: s?.supplier || f.supplier, unitCostHT: costOf(e.target.value) }); }} className={`${inputBase} ${theme.inputCls}`}>
          {items.map((s) => <option key={s.id} value={s.id}>{s.name}{s.kind === 'material' ? ` (${s.unit})` : ` · ${s.variant}`}</option>)}
        </select>
      </Field>
      <Field label="Fournisseur" theme={theme}><input required maxLength={160} value={f.supplier} onChange={(e) => setF({ ...f, supplier: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Quantité" theme={theme}><input type="number" min="0.01" step="0.01" required value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
        <Field label="Coût unit. HT" theme={theme}><input type="number" min="0" step="0.01" required value={f.unitCostHT} onChange={(e) => setF({ ...f, unitCostHT: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
        <Field label="Livraison prévue" theme={theme}><input type="date" required value={f.expectedDate} onChange={(e) => setF({ ...f, expectedDate: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={f.draft} onChange={(e) => setF({ ...f, draft: e.target.checked })} /> Enregistrer comme brouillon (non envoyé)</label>
      <div className={`text-sm flex justify-between ${theme.mutedCls}`}><span>Total HT</span><span className="font-semibold tabular-nums">{formatEUR(f.qty * f.unitCostHT)}</span></div>
      <FormActions theme={theme} onCancel={onCancel} submitLabel={f.draft ? 'Enregistrer le brouillon' : 'Commander'} busy={busy} />
    </form>
  );
}

function QtyForm({ theme, label, initial, unit, submitLabel, onSubmit, onCancel, hint }) {
  const [qty, setQty] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit(Number(qty)); } finally { setBusy(false); } }}>
      <Field label={`${label}${unit ? ` (${unit})` : ''}`} theme={theme} hint={hint}>
        <input type="number" min="0.01" step="0.01" required value={qty} onChange={(e) => setQty(e.target.value)} className={`${inputBase} ${theme.inputCls}`} />
      </Field>
      <FormActions theme={theme} onCancel={onCancel} submitLabel={submitLabel} busy={busy} />
    </form>
  );
}

function CloseDeliveryForm({ theme, bcc, onSubmit, onCancel }) {
  const [date, setDate] = useState(today());
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const late = bcc.estimatedDate && date > bcc.estimatedDate;
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit({ actualDate: date, ...(late ? { delayReason: reason } : {}) }); } finally { setBusy(false); } }}>
      <p className={`text-xs ${theme.mutedCls}`}>Livraison promise le <strong>{formatDate(bcc.estimatedDate)}</strong>. Le stock réservé sortira de l’entrepôt.</p>
      <Field label="Date de livraison réelle" theme={theme}><input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={`${inputBase} ${theme.inputCls}`} /></Field>
      {late && (
        <Field label="Motif du retard" theme={theme}>
          <select required value={reason} onChange={(e) => setReason(e.target.value)} className={`${inputBase} ${theme.inputCls}`}>
            <option value="">Choisir un motif…</option>
            {DELAY_REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
      )}
      <FormActions theme={theme} onCancel={onCancel} submitLabel={late ? 'Clôturer avec retard' : 'Confirmer la livraison'} busy={busy} />
    </form>
  );
}

function CollectForm({ theme, inv, onSubmit, onCancel }) {
  const rest = Math.max(0, (inv.amountTTC || 0) - (inv.amountPaid || 0));
  const [f, setF] = useState({ amount: rest, paymentMethod: 'Virement', reference: '' });
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onSubmit({ amount: Number(f.amount), paymentMethod: f.paymentMethod, ...(f.reference ? { reference: f.reference } : {}) }); } finally { setBusy(false); } }}>
      <p className={`text-xs ${theme.mutedCls}`}>Reste dû : <strong>{formatEUR(rest)}</strong> sur {formatEUR(inv.amountTTC)} TTC.</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Montant encaissé" theme={theme}><input type="number" min="0.01" max={rest} step="0.01" required value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} className={`${inputBase} ${theme.inputCls}`} /></Field>
        <Field label="Mode de paiement" theme={theme}>
          <select value={f.paymentMethod} onChange={(e) => setF({ ...f, paymentMethod: e.target.value })} className={`${inputBase} ${theme.inputCls}`}>
            {['Virement', 'Chèque', 'Carte', 'Espèces'].map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Référence (facultatif)" theme={theme}><input maxLength={80} value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} className={`${inputBase} ${theme.inputCls}`} placeholder="VIR-88231" /></Field>
      <FormActions theme={theme} onCancel={onCancel} submitLabel="Enregistrer l’encaissement" busy={busy} />
    </form>
  );
}

/* ---------- Application ---------- */

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('sommeil-theme') === 'dark');
  const theme = dark ? THEMES.dark : THEMES.light;
  const isMobile = useIsMobile();
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(pageFromHash);

  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [stock, setStock] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [bccs, setBccs] = useState([]);
  const [ofs, setOfs] = useState([]);
  const [bas, setBas] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState({});

  const [stockTab, setStockTab] = useState('produits');
  const [salesTab, setSalesTab] = useState('devis');
  const [exitingIds, setExitingIds] = useState({});
  const [restoredId, setRestoredId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const [dragOf, setDragOf] = useState(null);
  const [dropCol, setDropCol] = useState(null);
  const colRefs = useRef({});
  const dropRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sommeil-theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Mobile : garde l'onglet actif visible dans la barre de navigation
  useEffect(() => {
    document.querySelector('nav[aria-label="Navigation"] [aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [page, user]);

  useEffect(() => {
    const on = () => setPage(pageFromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const notify = useCallback((message, tone = 'ok', action = null, ms = 4500) => {
    clearTimeout(toastTimer.current);
    setToast({ message, tone, action, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);
  const fail = useCallback((err) => notify(err?.code === 'SESSION_EXPIRED' ? 'Session expirée, reconnectez-vous.' : err?.message || 'Erreur', 'error'), [notify]);

  /* ----- Chargement des données (chaque liste selon le rôle) ----- */
  const can = useCallback((roles) => roles.includes(user?.role), [user]);
  const safe = (p) => p.then((r) => r.data).catch(() => null);

  const reload = useCallback(async (what = 'all') => {
    if (!user) return;
    const r = user.role;
    const want = (k) => what === 'all' || what.includes(k);
    const jobs = [];
    if (want('products')) jobs.push(safe(api.catalogue.listProducts()).then((d) => d && setProducts(d)));
    if (want('materials')) jobs.push(safe(api.catalogue.listMaterials()).then((d) => d && setMaterials(d)));
    if (want('stock')) jobs.push(safe(api.stock.list()).then((d) => d && setStock(d)));
    if (want('quotes') && ['admin', 'commercial'].includes(r)) jobs.push(safe(api.sales.listQuotes()).then((d) => d && setQuotes(d)));
    if (want('orders')) jobs.push(safe(api.sales.listOrders()).then((d) => d && setBccs(d)));
    if (want('ofs')) jobs.push(safe(api.production.list()).then((d) => d && setOfs(d)));
    if (want('bas') && ['admin', 'achats', 'atelier'].includes(r)) jobs.push(safe(api.purchasing.list()).then((d) => d && setBas(d)));
    if (want('invoices') && ['admin', 'commercial'].includes(r)) jobs.push(safe(api.invoices.list()).then((d) => d && setInvoices(d)));
    if (want('summary')) jobs.push(safe(api.dashboard.summary()).then((d) => d && setSummary(d)));
    await Promise.all(jobs);
  }, [user]);

  useEffect(() => { reload('all'); }, [reload]);

  // Restauration de session : cookie de rafraîchissement → nouveau jeton d'accès
  useEffect(() => {
    api.auth.refresh()
      .then((r) => { setAccessToken(r.data.accessToken); setUser(r.data.user); })
      .catch(() => clearAccessToken())
      .finally(() => setBooting(false));
  }, []);

  const handleLogin = async ({ email, password, rememberMe }) => {
    const r = await api.auth.login({ email, password, rememberMe });
    setAccessToken(r.data.accessToken);
    setUser(r.data.user);
    const allowed = NAV.filter((n) => n.roles.includes(r.data.user.role)).map((n) => n.id);
    if (!allowed.includes(page)) window.location.hash = '/accueil';
  };

  const handleLogout = async () => {
    try { await api.auth.logout(); } catch { /* déjà déconnecté */ }
    clearAccessToken();
    setUser(null);
    setModal(null);
  };

  /* ----- Indicateurs dérivés ----- */
  const stockAlerts = useMemo(() => stock.filter((s) => s.isCritical), [stock]);
  const stockServiceRate = stock.length ? Math.round((100 * (stock.length - stockAlerts.length)) / stock.length) : 100;
  const invTotal = invoices.reduce((t, i) => t + (i.amountTTC || 0), 0);
  const invPaid = invoices.reduce((t, i) => t + (i.amountPaid || 0), 0);
  const invPending = invTotal - invPaid;

  /* ----- Suppression avec annulation ----- */
  const resources = [
    [setProducts, 'products', (id) => api.catalogue.deleteProduct(id), (id) => api.catalogue.restoreProduct(id), ['products', 'stock']],
    [setQuotes, 'quotes', (id) => api.sales.deleteQuote(id), (id) => api.sales.restoreQuote(id), ['quotes']],
    [setOfs, 'ofs', (id) => api.production.remove(id), (id) => api.production.restore(id), ['ofs', 'stock']],
    [setBas, 'bas', (id) => api.purchasing.remove(id), (id) => api.purchasing.restore(id), ['bas', 'stock']],
    [setInvoices, 'invoices', (id) => api.invoices.remove(id), (id) => api.invoices.restore(id), ['invoices', 'summary']],
  ];
  const onDeleteWithUndo = async (id, label, _list, setList) => {
    const res = resources.find((r) => r[0] === setList);
    if (!res) return;
    const [, , del, restore, reloadKeys] = res;
    try {
      await del(id);
    } catch (err) {
      fail(err);
      return;
    }
    setExitingIds((x) => ({ ...x, [id]: true }));
    setTimeout(() => {
      setList((l) => l.filter((it) => it.id !== id));
      setExitingIds((x) => { const n = { ...x }; delete n[id]; return n; });
    }, 320);
    notify(`${label} supprimé`, 'ok', {
      label: 'Annuler',
      run: async () => {
        try {
          await restore(id);
          await reload(reloadKeys);
          setRestoredId(id);
          setTimeout(() => setRestoredId(null), 1600);
          notify(`${label} restauré`);
        } catch (err) { fail(err); }
      },
    }, 7000);
    reload(reloadKeys.filter((k) => k !== reloadKeys[0]).concat(['summary']));
  };

  /* ----- Actions métier ----- */
  const run = async (fn, message, keys) => {
    try {
      const r = await fn();
      if (keys) await reload(keys);
      if (message) notify(typeof message === 'function' ? message(r) : message);
      return r;
    } catch (err) {
      fail(err);
      throw err;
    }
  };
  const close = () => setModal(null);

  const onQuoteStatus = (q, status) => run(() => api.sales.setQuoteStatus(q.id, status), `${q.id} : ${status}`, ['quotes']).catch(() => {});
  const onConvertQuote = (q) => run(() => api.sales.convertToBcc(q.id), (r) => {
    const d = r.data;
    const extra = [...d.createdOfs, ...d.createdBas];
    return `${d.order.id} créé${extra.length ? ` · lancé : ${extra.join(', ')}` : ' · tout est en stock'}`;
  }, ['quotes', 'orders', 'ofs', 'bas', 'stock', 'summary']).then(() => setSalesTab('bcc')).catch(() => {});
  const onCreateInvoice = (bcc) => run(() => api.sales.generateInvoice(bcc.id), (r) => `Facture ${r.data.id} émise pour ${bcc.id}`, ['invoices', 'summary']).catch(() => {});
  const onReceiveBa = (ba) => setModal({ type: 'receive', ba });
  const onCloseOf = (o) => run(() => api.production.close(o.id), (r) => `${o.id} terminé${r.data.updatedBcc ? ` · ${r.data.updatedBcc.id} : ${r.data.updatedBcc.deliveryStatus}` : ''}`, ['ofs', 'stock', 'orders', 'summary']).catch(() => {});
  const onQuickOrder = (s) => setModal({ type: 'replenish', item: s });
  const onOpenCloseDelivery = (b) => setModal({ type: 'deliver', bcc: b });
  const onCollectInvoice = (inv) => setModal({ type: 'collect', inv });
  const onOpenKpi = (kpi) => setModal({ type: 'kpi', kpi });
  const onOpenNew = (type) => setModal({ type: `new-${type}` });

  const onOpenPdf = async (inv) => {
    try {
      const blob = await api.invoices.downloadPdf(inv.id);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) { fail(err); }
  };
  const onExportCSV = async () => {
    try {
      const blob = await api.dashboard.exportCsv(12);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'sommeil-erp-export.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (err) { fail(err); }
  };

  /* ----- Kanban : déplacement des OF ----- */
  const moveOfTo = (o, col) => {
    if (!col || col === o.status) return;
    if (col === 'Terminé') { onCloseOf(o); return; }
    setOfs((l) => l.map((x) => (x.id === o.id ? { ...x, status: col } : x)));
    api.production.moveStatus(o.id, col).then(() => notify(`${o.id} → ${col}`)).catch((err) => { fail(err); reload(['ofs']); });
  };
  const moveOfByStep = (o, step) => moveOfTo(o, OF_COLUMNS[OF_COLUMNS.indexOf(o.status) + step]);

  const startOfDrag = (e, o, viaHandle) => {
    if (o.status === 'Terminé') return;
    if (e.button !== undefined && e.button !== 0) return;
    if (!viaHandle && (isMobile || e.pointerType === 'touch')) return;
    if (!viaHandle && e.target.closest('button')) return;
    e.preventDefault();
    setDragOf(o);
    const hit = (x, y) => Object.entries(colRefs.current).find(([, el]) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    })?.[0] || null;
    const move = (ev) => { const c = hit(ev.clientX, ev.clientY); dropRef.current = c; setDropCol(c); };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const target = dropRef.current;
      dropRef.current = null;
      setDragOf(null);
      setDropCol(null);
      moveOfTo(o, target);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  /* ----- Recherche globale (Ctrl+K) & notifications ----- */
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (!searchOpen || q.trim().length < 2) { setResults([]); return undefined; }
    const t = setTimeout(() => api.dashboard.search(q).then((r) => setResults(r.data)).catch(() => setResults([])), 220);
    return () => clearTimeout(t);
  }, [q, searchOpen]);
  const goTo = (type) => {
    const map = { product: 'catalogue', material: 'catalogue', quote: 'ventes', order: 'ventes', invoice: 'factures', of: 'atelier', ba: 'achats' };
    window.location.hash = `/${map[type] || 'accueil'}`;
    if (type === 'order') setSalesTab('bcc');
    if (type === 'quote') setSalesTab('devis');
    setSearchOpen(false);
    setQ('');
  };

  /* ----- Rendu ----- */
  if (booting) {
    return <div className={`min-h-[100dvh] grid place-items-center ${theme.bgCanvas}`}><BedDouble className="w-8 h-8 animate-pulse" /></div>;
  }
  if (!user) {
    return <LoginPage dark={dark} theme={theme} onToggleTheme={() => setDark((d) => !d)} onLogin={handleLogin} />;
  }

  const nav = NAV.filter((n) => n.roles.includes(user.role));
  const current = nav.some((n) => n.id === page) ? page : 'accueil';
  const common = { dark, theme, isMobile, exitingIds, restoredId, onDeleteWithUndo, onOpenNew };

  const pages = {
    accueil: <AccueilPage dark={dark} theme={theme} bccs={bccs.filter((b) => !b.deliveryStatus?.startsWith('Livré'))} ofs={ofs} stockAlerts={stockAlerts} invTotal={summary.invoicesTotalTTC ?? invTotal} summary={summary} stockServiceRate={stockServiceRate} onExportCSV={onExportCSV} onOpenKpi={onOpenKpi} />,
    catalogue: <CataloguePage {...common} products={products} setProducts={setProducts} materials={materials} />,
    stocks: <StocksPage dark={dark} theme={theme} isMobile={isMobile} stock={stock} stockAlerts={stockAlerts} stockTab={stockTab} setStockTab={setStockTab} onQuickOrder={onQuickOrder} />,
    ventes: <VentesPage {...common} salesTab={salesTab} setSalesTab={setSalesTab} quotes={quotes} setQuotes={setQuotes} bccs={bccs} onConvertQuote={onConvertQuote} onQuoteStatus={onQuoteStatus} onCreateInvoice={onCreateInvoice} />,
    atelier: <AtelierPage {...common} ofs={ofs} setOfs={setOfs} colRefs={colRefs} dragOf={dragOf} dropCol={dropCol} startOfDrag={startOfDrag} moveOfByStep={moveOfByStep} onCloseOf={onCloseOf} />,
    achats: <AchatsPage {...common} bas={bas} setBas={setBas} onReceiveBa={onReceiveBa} />,
    livraisons: <LivraisonsPage dark={dark} theme={theme} isMobile={isMobile} bccs={bccs} onOpenCloseDelivery={onOpenCloseDelivery} />,
    factures: <FacturesPage {...common} invoices={invoices} setInvoices={setInvoices} invTotal={invTotal} invPaid={invPaid} invPending={invPending} onCollectInvoice={onCollectInvoice} onOpenPdf={onOpenPdf} />,
  };

  const navBtn = (n, compact) => {
    const active = n.id === current;
    const Icon = n.icon;
    return (
      <a
        key={n.id}
        href={`#/${n.id}`}
        aria-current={active ? 'page' : undefined}
        className={`group flex items-center gap-2.5 rounded-full font-medium transition-colors shrink-0 ${compact ? 'px-3.5 py-2 text-xs' : 'px-3.5 py-2.5 text-sm'} ${
          active ? theme.solidBtn : dark ? 'text-[#C4CAC3] hover:bg-[#1C1F1C]' : 'text-[#3F453E] hover:bg-[#EFF1ED]'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        {n.label}
        {n.id === 'stocks' && stockAlerts.length > 0 && <span className={`ml-auto text-[10px] font-semibold px-1.5 rounded-full ${active ? 'bg-[#DC2626] text-white' : 'bg-[#FEE2E2] text-[#B91C1C]'}`}>{stockAlerts.length}</span>}
      </a>
    );
  };

  return (
    <div className={`min-h-[100dvh] transition-colors duration-300 ${theme.bgCanvas}`}>
      <div className="flex">
        {/* Barre latérale (bureau) */}
        <aside className={`hidden md:flex sticky top-0 h-[100dvh] w-[248px] shrink-0 flex-col border-r px-4 py-5 ${dark ? 'border-[#222522] bg-[#0C0D0C]' : 'border-[#E2E4DF] bg-[#F9FAF8]'}`}>
          <a href="#/accueil" className="flex items-center gap-2.5 px-2 mb-7">
            <span className={`w-9 h-9 rounded-xl grid place-items-center ${theme.solidBtn}`}><BedDouble className="w-4.5 h-4.5" /></span>
            <span>
              <span className="block font-serif-lux text-lg leading-none">Sommeil</span>
              <span className={`block text-[10px] uppercase tracking-[0.18em] mt-1 ${theme.mutedCls}`}>ERP atelier</span>
            </span>
          </a>
          <nav className="flex flex-col gap-1" aria-label="Navigation principale">{nav.map((n) => navBtn(n, false))}</nav>
          <div className={`mt-auto rounded-2xl border p-3 flex items-center gap-3 ${theme.cardCls}`}>
            <span className={`w-9 h-9 rounded-full grid place-items-center text-xs font-semibold ${theme.solidBtn}`}>{user.initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium truncate">{user.name}</span>
              <span className={`block text-[11px] ${theme.mutedCls}`}>{ROLE_LABEL[user.role]}</span>
            </span>
            <MotionButton onClick={handleLogout} title="Se déconnecter" className={`w-8 h-8 rounded-full border grid place-items-center ${theme.outlineBtn}`}><LogOut className="w-3.5 h-3.5" /></MotionButton>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {/* En-tête */}
          <header className={`sticky top-0 z-30 border-b backdrop-blur-md ${dark ? 'bg-[#0C0D0C]/85 border-[#222522]' : 'bg-[#F9FAF8]/85 border-[#E2E4DF]'}`}>
            <div className="flex items-center gap-2 px-4 sm:px-6 lg:px-8 h-14">
              <span className="md:hidden flex items-center gap-2 mr-auto font-serif-lux text-lg"><BedDouble className="w-5 h-5" /> Sommeil</span>
              <button type="button" onClick={() => setSearchOpen(true)} className={`hidden md:flex items-center gap-2 h-9 px-3.5 rounded-full border text-xs w-[320px] ${theme.outlineBtn} ${theme.mutedCls}`}>
                <Search className="w-3.5 h-3.5" /> Rechercher un devis, un OF, un client…
                <kbd className="ml-auto text-[10px] opacity-70">Ctrl K</kbd>
              </button>
              <div className="md:ml-auto flex items-center gap-1.5">
                <MotionButton onClick={() => setSearchOpen(true)} title="Rechercher" className={`md:hidden w-9 h-9 rounded-full border grid place-items-center ${theme.outlineBtn}`}><Search className="w-4 h-4" /></MotionButton>
                <div className="relative">
                  <MotionButton onClick={() => setBellOpen((b) => !b)} title="Alertes de stock" className={`relative w-9 h-9 rounded-full border grid place-items-center ${theme.outlineBtn}`}>
                    <Bell className="w-4 h-4" />
                    {stockAlerts.length > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-semibold grid place-items-center">{stockAlerts.length}</span>}
                  </MotionButton>
                  {bellOpen && (
                    <div className={`absolute right-0 mt-2 w-[290px] rounded-2xl border shadow-xl p-2 sommeil-pop-in ${theme.cardCls}`}>
                      <div className="px-2 py-1.5 text-xs font-semibold">Alertes de seuil</div>
                      {stockAlerts.length === 0 && <div className={`px-2 py-3 text-xs ${theme.mutedCls}`}>Aucune alerte critique.</div>}
                      {stockAlerts.map((s) => (
                        <a key={s.id} href="#/stocks" onClick={() => { setBellOpen(false); setStockTab(s.kind === 'material' ? 'matieres' : 'produits'); }} className={`block px-2 py-2 rounded-xl text-xs ${dark ? 'hover:bg-[#1C1F1C]' : 'hover:bg-[#EFF1ED]'}`}>
                          <span className="font-medium">{s.name}</span> <span className={theme.mutedCls}>{s.variant}</span>
                          <span className="block text-[#DC2626] mt-0.5 tabular-nums">{s.available} {s.unit} disponibles · seuil {s.threshold}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <MotionButton onClick={() => setDark((d) => !d)} title={dark ? 'Thème clair' : 'Thème sombre'} className={`w-9 h-9 rounded-full border grid place-items-center ${theme.outlineBtn}`}><MorphThemeIcon dark={dark} /></MotionButton>
                <MotionButton onClick={handleLogout} title="Se déconnecter" className={`md:hidden w-9 h-9 rounded-full border grid place-items-center ${theme.outlineBtn}`}><LogOut className="w-4 h-4" /></MotionButton>
              </div>
            </div>
            {/* Navigation mobile */}
            <nav className="md:hidden flex gap-1.5 overflow-x-auto no-scrollbar px-4 pb-2.5" aria-label="Navigation">{nav.map((n) => navBtn(n, true))}</nav>
          </header>

          <main className="px-4 sm:px-6 lg:px-8 py-5 sm:py-7 max-w-[1440px] mx-auto">
            <div key={current} className="sommeil-page-in">{pages[current]}</div>
          </main>
        </div>
      </div>

      {/* Recherche */}
      {searchOpen && (
        <Modal title="Recherche" subtitle="Devis, BCC, OF, bons d’achat, factures, produits" onClose={() => { setSearchOpen(false); setQ(''); }} dark={dark} theme={theme}>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex. oslo, BCC-2026-019, Sophie…" className={`${inputBase} ${theme.inputCls}`} />
          <div className="mt-3 space-y-1">
            {q.trim().length >= 2 && results.length === 0 && <div className={`text-xs px-1 py-2 ${theme.mutedCls}`}>Aucun résultat.</div>}
            {results.map((r) => (
              <button key={`${r.type}-${r.id}`} type="button" onClick={() => goTo(r.type)} className={`w-full text-left px-3 py-2.5 rounded-xl text-sm ${dark ? 'hover:bg-[#1C1F1C]' : 'hover:bg-[#EFF1ED]'}`}>
                <span className="font-medium">{r.label}</span>
                <span className={`block text-[11px] ${theme.mutedCls}`}>{r.sub}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {/* Fenêtres d'action */}
      {modal?.type === 'kpi' && (
        <Modal title={modal.kpi.title} onClose={close} dark={dark} theme={theme}>
          <SpotlightSurface hero dark={dark} className={`p-6 rounded-[20px] border ${theme.heroCls}`}>
            <div className="text-4xl font-semibold tracking-tight tabular-nums">{modal.kpi.value}</div>
          </SpotlightSurface>
          <p className={`text-sm mt-4 ${theme.mutedCls}`}>{modal.kpi.sub}</p>
        </Modal>
      )}
      {modal?.type === 'new-devis' && (
        <Modal wide title="Nouveau devis" subtitle="Le devis est créé en Brouillon ; envoyez-le puis acceptez-le pour le transformer en BCC." onClose={close} dark={dark} theme={theme}>
          {can(['admin', 'commercial'])
            ? <NewQuoteForm theme={theme} stock={stock} products={products} onCancel={close} onSubmit={(body) => run(() => api.sales.createQuote(body), (r) => `Devis ${r.data.id} créé`, ['quotes']).then(() => { close(); window.location.hash = '/ventes'; setSalesTab('devis'); }, () => {})} />
            : <p className={`text-sm ${theme.mutedCls}`}>Seuls les rôles Direction et Commercial peuvent créer des devis.</p>}
        </Modal>
      )}
      {modal?.type === 'new-of' && (
        <Modal title="Nouvel ordre de fabrication" onClose={close} dark={dark} theme={theme}>
          <NewOfForm theme={theme} stock={stock} onCancel={close} onSubmit={(body) => run(() => api.production.create(body), (r) => `${r.data.id} planifié (${r.data.bomStatus})`, ['ofs', 'stock']).then(close, () => {})} />
        </Modal>
      )}
      {modal?.type === 'new-ba' && (
        <Modal title="Nouveau bon d’achat" onClose={close} dark={dark} theme={theme}>
          <NewBaForm theme={theme} stock={stock} materials={materials} onCancel={close} onSubmit={(body) => run(() => api.purchasing.create(body), (r) => `${r.data.id} : ${r.data.status}`, ['bas', 'stock']).then(close, () => {})} />
        </Modal>
      )}
      {modal?.type === 'replenish' && (
        <Modal title="Réapprovisionner" subtitle={`${modal.item.name} · ${modal.item.variant} — ${modal.item.kind === 'product' && modal.item.obtention === 'Fabriqué' ? 'un OF sera planifié' : 'un bon d’achat sera commandé'}`} onClose={close} dark={dark} theme={theme}>
          <QtyForm theme={theme} label="Quantité" unit={modal.item.unit} initial={Math.max(1, Math.ceil(modal.item.threshold * 2 - modal.item.available))} hint={`Disponible ${modal.item.available} · seuil ${modal.item.threshold} · en commande ${modal.item.incoming}`} submitLabel="Lancer" onCancel={close}
            onSubmit={(qty) => run(() => api.stock.replenish(modal.item.id, { qty }), (r) => `${r.data.createdType} ${r.data.ref} créé`, ['stock', 'ofs', 'bas']).then(close, () => {})} />
        </Modal>
      )}
      {modal?.type === 'receive' && (
        <Modal title={`Réception ${modal.ba.id}`} subtitle={`${modal.ba.itemName} · ${modal.ba.supplier}`} onClose={close} dark={dark} theme={theme}>
          <QtyForm theme={theme} label="Quantité reçue" initial={Math.max(0.01, (modal.ba.qty || 0) - (modal.ba.receivedQty || 0))} hint="Moins que la quantité commandée = réception partielle" submitLabel="Confirmer la réception" onCancel={close}
            onSubmit={(receivedQty) => run(() => api.purchasing.receive(modal.ba.id, { receivedQty }), (r) => `${modal.ba.id} : ${r.data.status}${r.data.alertCleared ? ' · alerte levée' : ''}`, ['bas', 'stock', 'summary']).then(close, () => {})} />
        </Modal>
      )}
      {modal?.type === 'deliver' && (
        <Modal title={`Clôturer la livraison ${modal.bcc.id}`} subtitle={`${modal.bcc.client}${modal.bcc.city ? ` · ${modal.bcc.city}` : ''}`} onClose={close} dark={dark} theme={theme}>
          <CloseDeliveryForm theme={theme} bcc={modal.bcc} onCancel={close} onSubmit={(body) => run(() => api.deliveries.close(modal.bcc.id, body), (r) => `${r.data.id} : ${r.data.deliveryStatus}`, ['orders', 'stock', 'summary']).then(close, () => {})} />
        </Modal>
      )}
      {modal?.type === 'collect' && (
        <Modal title={`Encaisser ${modal.inv.id}`} subtitle={modal.inv.client} onClose={close} dark={dark} theme={theme}>
          {user.role === 'admin'
            ? <CollectForm theme={theme} inv={modal.inv} onCancel={close} onSubmit={(body) => run(() => api.invoices.addPayment(modal.inv.id, body), (r) => `${modal.inv.id} : ${r.data.status}`, ['invoices', 'summary']).then(close, () => {})} />
            : <p className={`text-sm ${theme.mutedCls}`}>L’encaissement est réservé à la Direction.</p>}
        </Modal>
      )}

      {/* Notification */}
      {toast && (
        <div key={toast.id} role="status" className={`fixed z-[60] left-1/2 -translate-x-1/2 bottom-5 flex items-center gap-3 pl-4 pr-2 py-2 rounded-full shadow-xl text-sm sommeil-toast-in max-w-[92vw] ${toast.tone === 'error' ? 'bg-[#DC2626] text-white' : dark ? 'bg-[#F9FAF8] text-[#0C0D0C]' : 'bg-[#121412] text-[#F9FAF8]'}`}>
          <span className="truncate">{toast.message}</span>
          {toast.action ? (
            <button type="button" onClick={() => { const a = toast.action; setToast(null); a.run(); }} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${dark && toast.tone !== 'error' ? 'bg-black/10 hover:bg-black/15' : 'bg-white/15 hover:bg-white/25'}`}>
              <RotateCcw className="w-3.5 h-3.5" /> {toast.action.label}
            </button>
          ) : (
            <button type="button" aria-label="Fermer" onClick={() => setToast(null)} className="w-7 h-7 rounded-full grid place-items-center hover:bg-white/15"><X className="w-3.5 h-3.5" /></button>
          )}
        </div>
      )}
    </div>
  );
}
