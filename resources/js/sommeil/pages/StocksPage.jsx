import React, { useState, useMemo } from 'react';
import { toggleSortCfg, sortList } from '../utils/format';
import {
  MagneticButton,
  SpotlightSurface,
  SlidingTabs,
  AnimatedNumber,
  MorphSortIcon,
  StatusPill,
  useFlipList,
  MobileSortBar,
} from '../components/MotionUI';

// Page 4 / 9 : Stocks par variante, réservations BCC & alertes de seuil
export default function StocksPage({ dark, theme, isMobile, stock, stockAlerts, stockTab, setStockTab, onQuickOrder }) {
  const [sortStock, setSortStock] = useState({ key: 'available', dir: 'asc' });

  const filteredStock = useMemo(() => {
    const base = stock.filter((s) => (stockTab === 'matieres' ? s.kind === 'material' : s.kind === 'product'));
    return sortList(base, sortStock);
  }, [stock, stockTab, sortStock]);

  const flipStock = useFlipList(`${stockTab}-${sortStock.key}-${sortStock.dir}-${stock.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
            Stocks &amp; Alertes
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
            Suivi par variante : disponible, réservé (BCC), en cours (OF/BA)
          </p>
        </div>
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <SlidingTabs
            dark={dark}
            size="sm"
            activeId={stockTab}
            onChange={setStockTab}
            items={[
              { id: 'produits', label: 'Variantes produits' },
              { id: 'matieres', label: 'Matières premières' },
            ]}
          />
        </div>
      </div>

      {/* KPI Stock */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SpotlightSurface hero dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.heroCls}`}>
          <div className="text-[11px] sm:text-xs opacity-70">Alertes seuil</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={stockAlerts.length} /></div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-[11px] sm:text-xs ${theme.mutedCls}`}>Références suivies</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={stock.length} /></div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-[11px] sm:text-xs ${theme.mutedCls}`}>Réservé (BCC)</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={stock.reduce((a, s) => a + s.reserved, 0)} /></div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-[11px] sm:text-xs ${theme.mutedCls}`}>En cours (OF/BA)</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={stock.reduce((a, s) => a + s.incoming, 0)} /></div>
        </SpotlightSurface>
      </div>

      {isMobile && (
        <MobileSortBar
          options={[
            { k: 'name', l: 'Article' },
            { k: 'available', l: 'Dispo' },
            { k: 'reserved', l: 'Réservé' },
            { k: 'incoming', l: 'En cours' },
            { k: 'threshold', l: 'Seuil' },
          ]}
          sortCfg={sortStock}
          onSort={(k) => toggleSortCfg(setSortStock, k)}
          dark={dark}
          theme={theme}
        />
      )}

      {isMobile ? (
        <div className="space-y-3">
          {filteredStock.map((s) => {
            const isCritical = s.available <= s.threshold;
            return (
              <div
                key={s.id}
                ref={flipStock(s.id)}
                className={`p-4 rounded-[20px] border space-y-3 ${
                  isCritical
                    ? dark ? 'bg-[#DC2626]/12 border-[#DC2626]/35' : 'bg-[#FEE2E2]/40 border-[#DC2626]/25'
                    : theme.cardCls
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[15px]">{s.name}</div>
                    <div className={`text-xs mt-0.5 ${theme.mutedCls}`}>{s.variant} · {s.category}</div>
                  </div>
                  <StatusPill status={isCritical ? 'Critique' : 'OK'} dark={dark} />
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { l: 'Dispo', v: `${s.available} ${s.unit}`, bold: true },
                    { l: 'Réservé', v: `${s.reserved} ${s.unit}` },
                    { l: 'En cours', v: `${s.incoming} ${s.unit}` },
                    { l: 'Seuil', v: `${s.threshold} ${s.unit}` },
                  ].map((cell) => (
                    <div key={cell.l} className={`py-2 px-1 rounded-xl border ${dark ? 'bg-[#121412]/70 border-[#262926]' : 'bg-white/75 border-[#E2E4DF]'}`}>
                      <div className={`text-[9px] uppercase tracking-[0.06em] ${theme.mutedCls}`}>{cell.l}</div>
                      <div className={`text-xs tabular-nums mt-0.5 ${cell.bold ? 'font-bold' : 'font-medium'}`}>{cell.v}</div>
                    </div>
                  ))}
                </div>
                {(isCritical || s.incomingRef) && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>
                      {s.incomingRef ? `Réf : ${s.incomingRef}` : 'Sous seuil minimum'}
                    </span>
                    {isCritical && (
                      <MagneticButton onClick={() => onQuickOrder(s)} className={`px-4 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                        Approvisionner
                      </MagneticButton>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <SpotlightSurface dark={dark} className={`rounded-[20px] border overflow-x-auto ${theme.cardCls}`}>
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className={`border-b text-[11px] uppercase tracking-[0.08em] ${dark ? 'border-[#262926]' : 'border-[#E2E4DF]'} ${theme.mutedCls}`}>
                {[
                  { k: 'name', l: 'Article & Variante' },
                  { k: 'available', l: 'Dispo' },
                  { k: 'reserved', l: 'Réservé (BCC)' },
                  { k: 'incoming', l: 'En cours (OF/BA)' },
                  { k: 'threshold', l: 'Seuil' },
                ].map((col) => (
                  <th key={col.k} className="px-5 py-3.5 font-semibold">
                    <button type="button" onClick={() => toggleSortCfg(setSortStock, col.k)} className="inline-flex items-center cursor-pointer">
                      {col.l}
                      <MorphSortIcon active={sortStock.key === col.k} dir={sortStock.dir} />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3.5 font-semibold">Statut</th>
                <th className="px-5 py-3.5 text-right font-semibold">Action rapide</th>
              </tr>
            </thead>
            <tbody>
              {filteredStock.map((s) => {
                const isCritical = s.available <= s.threshold;
                return (
                  <tr
                    key={s.id}
                    ref={flipStock(s.id)}
                    className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'} ${
                      isCritical ? (dark ? 'bg-[#DC2626]/10' : 'bg-[#FEE2E2]/35') : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="text-sm font-semibold">{s.name}</div>
                      <div className={`text-xs ${theme.mutedCls}`}>{s.variant}</div>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold tabular-nums">{s.available} {s.unit}</td>
                    <td className="px-5 py-3.5 text-xs tabular-nums">{s.reserved} {s.unit}</td>
                    <td className="px-5 py-3.5 text-xs tabular-nums">
                      {s.incoming} {s.unit}
                      {s.incomingRef && <span className={`ml-1.5 font-mono-lux text-[11px] ${theme.mutedCls}`}>({s.incomingRef})</span>}
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums">{s.threshold} {s.unit}</td>
                    <td className="px-5 py-3.5"><StatusPill status={isCritical ? 'Critique' : 'OK'} dark={dark} /></td>
                    <td className="px-5 py-3.5 text-right">
                      {isCritical && (
                        <MagneticButton onClick={() => onQuickOrder(s)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                          Approvisionner
                        </MagneticButton>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </SpotlightSurface>
      )}
    </div>
  );
}
