import React, { useEffect, useState } from 'react';
import { api } from '../services/apiClient';
import { Download, ArrowUpRight } from 'lucide-react';
import { DASH_DATA, DASH_LABELS_12 } from '../data/mockData';
import {
  MagneticButton,
  SpotlightSurface,
  SlidingTabs,
  AnimatedNumber,
  SmoothAreaChart,
  RoundedBarChart,
} from '../components/MotionUI';

// Page 2 / 9 : Tableau de bord KPI, graphiques SVG interactifs & export CSV
export default function AccueilPage({ dark, theme, bccs, ofs, stockAlerts, invTotal, summary = {}, stockServiceRate = 100, onExportCSV, onOpenKpi }) {
  const [dashMetric, setDashMetric] = useState('commandes');
  const [dashPeriod, setDashPeriod] = useState('12');

  // En production : recharger via GET /api/v1/dashboard/series?metric=${dashMetric}&period=${dashPeriod}
  // Séries réelles : GET /api/v1/dashboard/series (textes des graphiques dans DASH_DATA)
  const [apiSeries, setApiSeries] = useState(null);
  useEffect(() => {
    let alive = true;
    setApiSeries(null);
    api.dashboard.series(dashMetric, 12)
      .then((r) => alive && setApiSeries(r.data))
      .catch(() => alive && setApiSeries(null));
    return () => { alive = false; };
  }, [dashMetric]);
  const series = { ...DASH_DATA[dashMetric], ...(apiSeries || {}) };
  const sliceCount = dashPeriod === '6' ? 6 : 12;
  const cLabels = (apiSeries?.labels || DASH_LABELS_12).slice(-sliceCount);
  const cPrimary = series.primary.slice(-sliceCount);
  const cSecondary = series.secondary.slice(-sliceCount);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
            Tableau de bord
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
            Pilotage atelier, variantes &amp; délais
          </p>
        </div>
        <MagneticButton onClick={onExportCSV} className={`px-4 py-2.5 sm:py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </MagneticButton>
      </div>

      {/* Sélecteurs métrique & période */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <SlidingTabs
            dark={dark}
            size="sm"
            activeId={dashMetric}
            onChange={setDashMetric}
            items={[
              { id: 'commandes', label: 'Commandes' },
              { id: 'delais', label: 'Délais' },
              { id: 'stock', label: 'Stock' },
              { id: 'ca', label: 'CA HT' },
            ]}
          />
        </div>
        <SlidingTabs
          dark={dark}
          size="sm"
          activeId={dashPeriod}
          onChange={setDashPeriod}
          items={[
            { id: '6', label: '6 sem.' },
            { id: '12', label: '12 sem.' },
          ]}
        />
      </div>

      {/* 4 cartes KPI (1 héro sombre + 3 claires) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SpotlightSurface
          hero
          dark={dark}
          onClick={() => onOpenKpi({
            title: 'Commandes actives (BCC)',
            value: `${bccs.length}`,
            sub: 'En cours de fabrication ou prêtes à expédier',
          })}
          className={`p-5 sm:p-6 rounded-[20px] border cursor-pointer transition-transform hover:-translate-y-0.5 ${theme.heroCls}`}
        >
          <div className="flex items-center justify-between text-xs opacity-70">
            <span>{series.heroTitle}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
          <div className="text-3xl font-semibold mt-2 tracking-tight">
            {dashMetric === 'commandes' && <AnimatedNumber value={summary.activeOrders ?? bccs.length} />}
            {dashMetric === 'delais' && <AnimatedNumber value={summary.avgLeadDays ?? 0} decimals={1} suffix=" j" />}
            {dashMetric === 'stock' && <AnimatedNumber value={stockServiceRate} suffix="%" />}
            {dashMetric === 'ca' && <AnimatedNumber value={invTotal} formatCurrency />}
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15">
            {series.heroDelta} <span className="font-normal opacity-75">vs {dashPeriod} sem.</span>
          </div>
        </SpotlightSurface>

        <SpotlightSurface
          dark={dark}
          onClick={() => onOpenKpi({
            title: 'OF terminés & prêts',
            value: `${(summary.completedOfs ?? ofs.filter((o) => o.status === 'Terminé').length)}`,
            sub: 'Productions clôturées sur la période',
          })}
          className={`p-5 sm:p-6 rounded-[20px] border cursor-pointer transition-transform hover:-translate-y-0.5 ${theme.cardCls}`}
        >
          <div className={`text-xs ${theme.mutedCls}`}>OF terminés</div>
          <div className="text-3xl font-semibold mt-2 tracking-tight">
            <AnimatedNumber value={(summary.completedOfs ?? ofs.filter((o) => o.status === 'Terminé').length)} />
          </div>
          <div className={`text-xs mt-3 ${theme.mutedCls}`}>Contrôle qualité validé</div>
        </SpotlightSurface>

        <SpotlightSurface
          dark={dark}
          onClick={() => onOpenKpi({
            title: 'Délai moyen de livraison',
            value: `${(summary.avgLeadDays ?? 0).toLocaleString('fr-FR')} j`,
            sub: 'Fabrication standard + 2 jours de transport',
          })}
          className={`p-5 sm:p-6 rounded-[20px] border cursor-pointer transition-transform hover:-translate-y-0.5 ${theme.cardCls}`}
        >
          <div className={`text-xs ${theme.mutedCls}`}>Délai moyen</div>
          <div className="text-3xl font-semibold mt-2 tracking-tight">
            <AnimatedNumber value={summary.avgLeadDays ?? 0} decimals={1} suffix=" j" />
          </div>
          <div className={`text-xs mt-3 ${theme.mutedCls}`}>Transport +2j inclus</div>
        </SpotlightSurface>

        <SpotlightSurface
          dark={dark}
          onClick={() => onOpenKpi({
            title: 'Alertes sous seuil',
            value: `${stockAlerts.length}`,
            sub: stockAlerts.map((a) => a.name).join(' · ') || 'Aucune alerte critique',
          })}
          className={`p-5 sm:p-6 rounded-[20px] border cursor-pointer transition-transform hover:-translate-y-0.5 ${theme.cardCls}`}
        >
          <div className={`text-xs ${theme.mutedCls}`}>Alertes stock</div>
          <div className="text-3xl font-semibold mt-2 tracking-tight">
            <AnimatedNumber value={stockAlerts.length} />
          </div>
          <div className={`text-xs mt-3 ${theme.mutedCls}`}>
            {stockAlerts.length > 0 ? 'Action réassort requise' : 'Tout est sous contrôle'}
          </div>
        </SpotlightSurface>
      </div>

      {/* 2 graphiques SVG interactifs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        <SpotlightSurface dark={dark} className={`lg:col-span-8 p-4 sm:p-6 rounded-[20px] border ${theme.cardCls}`}>
          <h2 className="font-serif-lux text-lg sm:text-xl font-medium tracking-[-0.015em]">{series.label}</h2>
          <p className={`text-xs mb-2 ${theme.mutedCls}`}>
            {series.sub} <span className="sm:hidden">· touchez un point</span>
          </p>
          <SmoothAreaChart labels={cLabels} primary={cPrimary} secondary={cSecondary} unit={series.unit} dark={dark} animKey={`${dashMetric}-${dashPeriod}`} />
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`lg:col-span-4 p-4 sm:p-6 rounded-[20px] border ${theme.cardCls}`}>
          <h2 className="font-serif-lux text-lg sm:text-xl font-medium tracking-[-0.015em]">{series.barTitle}</h2>
          <p className={`text-xs mb-2 ${theme.mutedCls}`}>{series.barSub}</p>
          <RoundedBarChart labels={cLabels} values={cPrimary} unit={series.unit} dark={dark} animKey={`b-${dashMetric}-${dashPeriod}`} />
        </SpotlightSurface>
      </div>
    </div>
  );
}
