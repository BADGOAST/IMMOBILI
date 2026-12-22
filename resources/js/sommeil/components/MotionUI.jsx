// MotionUI : composants animés partagés par les 9 pages SOMMEIL-ERP.
// Recréés d'après leur usage dans les pages (props identiques), sans dépendance externe.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const cx = (...c) => c.filter(Boolean).join(' ');
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------- Surfaces & boutons ---------- */

// Carte avec halo lumineux qui suit le pointeur
export function SpotlightSurface({ dark, hero, className = '', children, onClick, style, ...rest }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--sx', `${e.clientX - r.left}px`);
    el.style.setProperty('--sy', `${e.clientY - r.top}px`);
  };
  const glow = hero ? 'rgba(255,255,255,0.16)' : dark ? 'rgba(255,255,255,0.06)' : 'rgba(18,20,18,0.05)';
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick(e) : undefined}
      className={cx('sommeil-spotlight relative isolate', className)}
      style={{ '--glow': glow, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

// Bouton légèrement attiré par le pointeur
export function MagneticButton({ className = '', children, onClick, type = 'button', disabled, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    if (prefersReducedMotion() || e.pointerType !== 'mouse') return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.18;
    const y = (e.clientY - r.top - r.height / 2) * 0.28;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      onPointerMove={move}
      onPointerLeave={reset}
      className={cx('inline-flex items-center justify-center gap-1.5 transition-[transform,background-color,color,box-shadow] duration-200 ease-out active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none', className)}
      {...rest}
    >
      {children}
    </button>
  );
}

// Bouton avec retour tactile (pression)
export function MotionButton({ className = '', children, onClick, type = 'button', disabled, title, ariaLabel, ...rest }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel || rest['aria-label'] || title}
      className={cx('transition-[transform,background-color,color,border-color,opacity] duration-150 ease-out active:scale-[0.94] disabled:opacity-35 disabled:pointer-events-none', className)}
      {...rest}
    >
      {children}
    </button>
  );
}

// Bouton icône qui dévoile son libellé au survol (actions destructives)
export function ExpandingButton({ icon: Icon, label, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      aria-label={label}
      title={label}
      className={cx(
        'group inline-flex items-center h-8 rounded-full border border-transparent px-2 text-[#DC2626] hover:bg-[#FEE2E2] hover:border-[#FECACA] transition-all duration-200 active:scale-95 dark:hover:bg-[#3A1515]',
        className,
      )}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-semibold opacity-0 transition-all duration-200 group-hover:max-w-[90px] group-hover:ml-1.5 group-hover:opacity-100 group-focus-visible:max-w-[90px] group-focus-visible:ml-1.5 group-focus-visible:opacity-100">
        {label}
      </span>
    </button>
  );
}

/* ---------- Onglets ---------- */

export function SlidingTabs({ items = [], activeId, onChange, dark, size = 'md' }) {
  const wrap = useRef(null);
  const [ind, setInd] = useState({ left: 0, width: 0, ready: false });
  const measure = useCallback(() => {
    const el = wrap.current?.querySelector(`[data-tab-id="${CSS.escape(String(activeId))}"]`);
    if (el) setInd({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [activeId]);
  useLayoutEffect(() => {
    measure();
  }, [measure, items.length]);
  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);
  const pad = size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs';
  return (
    <div
      ref={wrap}
      role="tablist"
      className={cx('relative inline-flex items-center p-1 rounded-full border shrink-0', dark ? 'bg-[#121412] border-[#262926]' : 'bg-[#EFF1ED] border-[#E2E4DF]')}
    >
      <span
        aria-hidden
        className={cx('absolute top-1 bottom-1 rounded-full shadow-sm transition-[left,width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]', dark ? 'bg-[#F9FAF8]' : 'bg-[#121412]', !ind.ready && 'opacity-0')}
        style={{ left: ind.left, width: ind.width }}
      />
      {items.map((it) => {
        const active = it.id === activeId;
        const Icon = it.icon;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-tab-id={it.id}
            onClick={() => onChange?.(it.id)}
            className={cx(
              'relative z-10 inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors duration-200',
              pad,
              active ? (dark ? 'text-[#0C0D0C]' : 'text-[#F9FAF8]') : dark ? 'text-[#9BA39A] hover:text-[#F9FAF8]' : 'text-[#5B625A] hover:text-[#121412]',
            )}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {it.label}
            {it.count != null && <span className="opacity-60 tabular-nums">{it.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Chiffres & statuts ---------- */

const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

export function AnimatedNumber({ value = 0, decimals = 0, suffix = '', formatCurrency = false, duration = 700 }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(target);
      from.current = target;
      return undefined;
    }
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(a + (target - a) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = target;
    };
  }, [target, duration]);
  const text = formatCurrency
    ? eur.format(shown)
    : shown.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span className="tabular-nums">
      {text}
      {suffix}
    </span>
  );
}

const PILL = {
  ok: ['bg-[#E7F5EC] text-[#15803D] border-[#C9EBD5]', 'bg-[#13261A] text-[#5BD38A] border-[#1F3D2A]', 'bg-[#16A34A]'],
  info: ['bg-[#E8EEF9] text-[#1D4ED8] border-[#CFDCF5]', 'bg-[#141C2E] text-[#8AB0FF] border-[#233150]', 'bg-[#2563EB]'],
  warn: ['bg-[#FDF3E2] text-[#B45309] border-[#F6E0B8]', 'bg-[#2A1F10] text-[#F2B661] border-[#46341A]', 'bg-[#D97706]'],
  danger: ['bg-[#FEE2E2] text-[#B91C1C] border-[#FBCACA]', 'bg-[#2C1414] text-[#F38B8B] border-[#4A2020]', 'bg-[#DC2626]'],
  neutral: ['bg-[#EFF1ED] text-[#3F453E] border-[#E2E4DF]', 'bg-[#1C1F1C] text-[#C4CAC3] border-[#262926]', 'bg-[#8A9189]'],
  dark: ['bg-[#121412] text-[#F9FAF8] border-[#121412]', 'bg-[#F9FAF8] text-[#0C0D0C] border-[#F9FAF8]', 'bg-[#F9FAF8]'],
};

const STATUS_TONE = {
  // Devis
  Brouillon: 'neutral', 'Envoyé': 'info', 'Accepté': 'ok', 'Transformé': 'dark', 'Refusé': 'danger', 'Expiré': 'warn',
  // Livraison / BCC
  'En cours OF': 'info', 'Prêt à livrer': 'ok', 'Livré': 'dark', 'Livré avec retard': 'danger',
  // OF
  'Planifié': 'neutral', 'En fabrication': 'info', 'Contrôle qualité': 'warn', 'Terminé': 'ok', 'BOM OK': 'ok', 'Manque matière': 'danger',
  // BA
  'Commandé': 'info', 'En retard': 'danger', 'Reçu': 'ok', 'Partielle': 'warn',
  // Factures
  'Émise': 'info', 'Payée': 'ok',
  // Stock / catalogue
  Critique: 'danger', OK: 'ok', 'Fabriqué': 'neutral', 'Acheté/Revendu': 'warn', 'Matière': 'neutral',
};

export function StatusPill({ status, dark, className = '' }) {
  const tone = PILL[STATUS_TONE[status] || 'neutral'];
  return (
    <span className={cx('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap', dark ? tone[1] : tone[0], className)}>
      <span className={cx('w-1.5 h-1.5 rounded-full', tone[2])} />
      {status}
    </span>
  );
}

/* ---------- Icônes morphing ---------- */

export function MorphSortIcon({ active, dir }) {
  const up = active && dir === 'asc';
  const down = active && dir === 'desc';
  return (
    <svg viewBox="0 0 12 12" className={cx('w-3 h-3 shrink-0 transition-opacity', active ? 'opacity-100' : 'opacity-35')} aria-hidden>
      <path d="M3 4.6 6 1.8l3 2.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="transition-opacity duration-200" style={{ opacity: down ? 0.25 : 1 }} />
      <path d="M3 7.4 6 10.2l3-2.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="transition-opacity duration-200" style={{ opacity: up ? 0.25 : 1 }} />
    </svg>
  );
}

export function MorphEyeIcon({ shown }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" className="transition-transform duration-300 origin-center" style={{ transform: shown ? 'scale(1)' : 'scale(0.6)' }} />
      <path d="M4 4l16 16" className="transition-[stroke-dashoffset] duration-300" style={{ strokeDasharray: 23, strokeDashoffset: shown ? 23 : 0 }} />
    </svg>
  );
}

export function MorphThemeIcon({ dark }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 transition-transform duration-500" style={{ transform: dark ? 'rotate(-40deg)' : 'rotate(0deg)' }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <mask id="sommeil-moon">
        <rect width="24" height="24" fill="white" />
        <circle cx={dark ? 17 : 30} cy={dark ? 7 : -6} r="6" fill="black" className="transition-all duration-500" />
      </mask>
      <circle cx="12" cy="12" r={dark ? 8 : 4.5} fill="currentColor" stroke="none" mask="url(#sommeil-moon)" className="transition-all duration-500" />
      <g className="transition-opacity duration-300" style={{ opacity: dark ? 0 : 1 }}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1="12" y1="1.8" x2="12" y2="4" transform={`rotate(${a} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}

/* ---------- Tri mobile ---------- */

export function MobileSortBar({ options = [], sortCfg, onSort }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5" aria-label="Trier">
      <span className="text-[11px] font-medium opacity-60 shrink-0">Trier :</span>
      {options.map((o) => {
        const active = sortCfg?.key === o.k;
        return (
          <button
            key={o.k}
            type="button"
            onClick={() => onSort?.(o.k)}
            className={cx(
              'shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors',
              active ? 'bg-[#121412] text-[#F9FAF8] border-[#121412] dark:bg-[#F9FAF8] dark:text-[#0C0D0C] dark:border-[#F9FAF8]' : 'border-[#E2E4DF] dark:border-[#262926]',
            )}
          >
            {o.l}
            <MorphSortIcon active={active} dir={sortCfg?.dir} />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Animation FLIP des listes ---------- */

// const flip = useFlipList(cléDeTri) ; <tr ref={flip(item.id)}> : les lignes glissent vers leur nouvelle place
export function useFlipList(key) {
  const nodes = useRef(new Map());
  const pos = useRef(new Map());
  const refs = useRef(new Map());
  // offsetLeft/offsetTop ignorent les transformations : mesure fiable même pendant une animation
  const measure = (el) => ({ x: el.offsetLeft, y: el.offsetTop, p: el.offsetParent });

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    nodes.current.forEach((el, id) => {
      const prev = pos.current.get(id);
      if (!prev || !el.isConnected) return;
      const now = measure(el);
      if (now.p !== prev.p) return;
      const dx = prev.x - now.x;
      const dy = prev.y - now.y;
      if ((Math.abs(dx) < 1 && Math.abs(dy) < 1) || Math.abs(dy) > 2000) return;
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = 'transform 380ms cubic-bezier(.2,.8,.2,1)';
        el.style.transform = '';
      });
    });
  }, [key]);

  // Après chaque rendu : mémorise la position de référence de chaque ligne
  useLayoutEffect(() => {
    const next = new Map();
    nodes.current.forEach((el, id) => { if (el.isConnected) next.set(id, measure(el)); });
    pos.current = next;
  });

  return useCallback((id) => {
    if (!refs.current.has(id)) {
      refs.current.set(id, (el) => {
        if (el) nodes.current.set(id, el);
        else nodes.current.delete(id);
      });
    }
    return refs.current.get(id);
  }, []);
}

/* ---------- Graphiques SVG ---------- */

const W = 640;
const H = 230;
const PAD = { l: 34, r: 12, t: 14, b: 26 };

function useAnimIn(animKey) {
  const [k, setK] = useState(0);
  useEffect(() => {
    setK(0);
    const id = requestAnimationFrame(() => setK(1));
    return () => cancelAnimationFrame(id);
  }, [animKey]);
  return k;
}

function niceMax(values) {
  const m = Math.max(1, ...values.map((v) => Number(v) || 0));
  const p = Math.pow(10, Math.floor(Math.log10(m)));
  return Math.ceil(m / p) * p;
}

function smoothPath(pts) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0] = pts[i - 1] || pts[i];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const [x3, y3] = pts[i + 2] || pts[i + 1];
    const lo = Math.min(y1, y2);
    const hi = Math.max(y1, y2);
    const clamp = (v) => Math.max(lo, Math.min(hi, v)); // pas de dépassement sous zéro
    const c1 = [x1 + (x2 - x0) / 6, clamp(y1 + (y2 - y0) / 6)];
    const c2 = [x2 - (x3 - x1) / 6, clamp(y2 - (y3 - y1) / 6)];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${x2},${y2}`;
  }
  return d;
}

const fmtVal = (v, unit) => `${(Number(v) || 0).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}${unit || ''}`;

function Tooltip({ x, y, dark, children, w = W }) {
  return (
    <div
      className={cx('pointer-events-none absolute -translate-x-1/2 -translate-y-full px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shadow-lg whitespace-nowrap', dark ? 'bg-[#F9FAF8] text-[#0C0D0C]' : 'bg-[#121412] text-[#F9FAF8]')}
      style={{ left: `${(x / w) * 100}%`, top: `calc(${(y / H) * 100}% - 8px)` }}
    >
      {children}
    </div>
  );
}

function Axes({ max, labels, xs, dark, w = W }) {
  const grid = dark ? '#262926' : '#E2E4DF';
  const txt = dark ? '#7D857C' : '#8A9189';
  const step = Math.max(1, Math.ceil(labels.length / Math.max(3, Math.floor((w - PAD.l) / 70))));
  return (
    <g>
      {[0, 0.5, 1].map((f) => {
        const y = PAD.t + (1 - f) * (H - PAD.t - PAD.b);
        return (
          <g key={f}>
            <line x1={PAD.l} x2={w - PAD.r} y1={y} y2={y} stroke={grid} strokeDasharray={f === 0 ? '' : '3 4'} />
            <text x={PAD.l - 6} y={y + 3} textAnchor="end" fontSize="10" fill={txt}>
              {(max * f).toLocaleString('fr-FR', { maximumFractionDigits: max < 4 ? 1 : 0 })}
            </text>
          </g>
        );
      })}
      {labels.map((l, i) =>
        i % step === 0 ? (
          <text key={i} x={xs(i)} y={H - 8} textAnchor="middle" fontSize="10" fill={txt}>
            {l}
          </text>
        ) : null,
      )}
    </g>
  );
}

export function SmoothAreaChart({ labels = [], primary = [], secondary = [], unit = '', dark, animKey }) {
  const k = useAnimIn(animKey);
  const [hover, setHover] = useState(null);
  const n = Math.max(labels.length, primary.length);
  const max = niceMax([...primary, ...secondary]);
  const xs = (i) => PAD.l + (n <= 1 ? 0 : (i * (W - PAD.l - PAD.r)) / (n - 1));
  const ys = (v) => PAD.t + (1 - (Number(v) || 0) / max) * (H - PAD.t - PAD.b);
  const p1 = primary.map((v, i) => [xs(i), ys(v)]);
  const p2 = secondary.map((v, i) => [xs(i), ys(v)]);
  const line = dark ? '#F9FAF8' : '#121412';
  const fillId = useMemo(() => `area-${Math.random().toString(36).slice(2)}`, []);
  const area = p1.length ? `${smoothPath(p1)} L${xs(n - 1)},${H - PAD.b} L${xs(0)},${H - PAD.b} Z` : '';
  const pick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    for (let i = 1; i < n; i += 1) if (Math.abs(xs(i) - x) < Math.abs(xs(best) - x)) best = i;
    setHover(best);
  };
  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none touch-pan-y" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setHover(null)} role="img" aria-label="Graphique en aires">
        <defs>
          <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={line} stopOpacity={dark ? 0.28 : 0.16} />
            <stop offset="100%" stopColor={line} stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${fillId}-clip`}>
            <rect x="0" y="0" height={H} width={W} style={{ transform: `scaleX(${k})`, transition: 'transform 900ms cubic-bezier(.2,.8,.2,1)', transformOrigin: 'left' }} />
          </clipPath>
        </defs>
        <Axes max={max} labels={labels} xs={xs} dark={dark} />
        <g clipPath={`url(#${fillId}-clip)`}>
          <path d={area} fill={`url(#${fillId})`} />
          {p2.length > 1 && <path d={smoothPath(p2)} fill="none" stroke={dark ? '#7D857C' : '#9BA39A'} strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />}
          <path d={smoothPath(p1)} fill="none" stroke={line} strokeWidth="2.4" strokeLinecap="round" />
        </g>
        {hover != null && (
          <g>
            <line x1={xs(hover)} x2={xs(hover)} y1={PAD.t} y2={H - PAD.b} stroke={dark ? '#3A3F3A' : '#D5D9D2'} />
            <circle cx={xs(hover)} cy={ys(primary[hover])} r="4.5" fill={line} stroke={dark ? '#0C0D0C' : '#fff'} strokeWidth="2" />
            {secondary[hover] != null && <circle cx={xs(hover)} cy={ys(secondary[hover])} r="3.5" fill={dark ? '#7D857C' : '#9BA39A'} />}
          </g>
        )}
      </svg>
      {hover != null && (
        <Tooltip x={xs(hover)} y={ys(Math.max(primary[hover] || 0, secondary[hover] || 0))} dark={dark}>
          {labels[hover]} · {fmtVal(primary[hover], unit)}
          {secondary[hover] != null && <span className="opacity-60"> / {fmtVal(secondary[hover], unit)}</span>}
        </Tooltip>
      )}
    </div>
  );
}

export function RoundedBarChart({ labels = [], values = [], unit = '', dark, animKey }) {
  const k = useAnimIn(animKey);
  const [hover, setHover] = useState(null);
  const n = Math.max(1, values.length);
  const max = niceMax(values);
  const BW = 360;
  const band = (BW - PAD.l - PAD.r) / n;
  const bw = Math.min(22, band * 0.6);
  const xs = (i) => PAD.l + band * i + band / 2;
  const hgt = (v) => ((Number(v) || 0) / max) * (H - PAD.t - PAD.b);
  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${BW} ${H}`} className="w-full h-auto select-none" role="img" aria-label="Graphique en barres" onPointerLeave={() => setHover(null)}>
        <Axes max={max} labels={labels} xs={xs} dark={dark} w={BW} />
        {values.map((v, i) => {
          const h = hgt(v) * k;
          const last = i === values.length - 1;
          const fill = last || hover === i ? (dark ? '#F9FAF8' : '#121412') : dark ? '#3A3F3A' : '#CDD2CA';
          return (
            <rect
              key={i}
              x={xs(i) - bw / 2}
              y={H - PAD.b - h}
              width={bw}
              height={Math.max(0, h)}
              rx={Math.min(8, bw / 2)}
              fill={fill}
              style={{ transition: `y 700ms cubic-bezier(.2,.8,.2,1) ${i * 35}ms, height 700ms cubic-bezier(.2,.8,.2,1) ${i * 35}ms, fill 150ms` }}
              onPointerEnter={() => setHover(i)}
              onPointerDown={() => setHover(i)}
            />
          );
        })}
      </svg>
      {hover != null && (
        <Tooltip x={xs(hover)} y={H - PAD.b - hgt(values[hover])} dark={dark} w={BW}>
          {labels[hover]} · {fmtVal(values[hover], unit)}
        </Tooltip>
      )}
    </div>
  );
}
