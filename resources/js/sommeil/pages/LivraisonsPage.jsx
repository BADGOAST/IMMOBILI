import React, { useState, useMemo } from 'react';
import { toggleSortCfg, sortList } from '../utils/format';
import {
  MotionButton,
  SpotlightSurface,
  AnimatedNumber,
  MorphSortIcon,
  StatusPill,
  useFlipList,
  MobileSortBar,
} from '../components/MotionUI';

// Page 8 / 9 : Livraisons, écarts de délais & motifs normés
export default function LivraisonsPage({ dark, theme, isMobile, bccs, onOpenCloseDelivery }) {
  const [sortDel, setSortDel] = useState({ key: 'estimatedDate', dir: 'asc' });

  const sortedDeliveries = useMemo(() => sortList(bccs, sortDel), [bccs, sortDel]);
  const flipDel = useFlipList(`${sortDel.key}-${sortDel.dir}-${bccs.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
          Livraisons &amp; Écarts de Délais
        </h1>
        <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
          Comparaison date estimée vs date réelle et motif normé en cas de retard
        </p>
      </div>

      {/* KPI Livraisons */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SpotlightSurface hero dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.heroCls}`}>
          <div className="text-[11px] sm:text-xs opacity-70">Taux à l’heure</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={92} suffix="%" /></div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-[11px] sm:text-xs ${theme.mutedCls}`}>En cours OF</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5">
            <AnimatedNumber value={bccs.filter((b) => b.deliveryStatus === 'En cours OF').length} />
          </div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-[11px] sm:text-xs ${theme.mutedCls}`}>Prêts à livrer</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5">
            <AnimatedNumber value={bccs.filter((b) => b.deliveryStatus === 'Prêt à livrer').length} />
          </div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-[11px] sm:text-xs ${theme.mutedCls}`}>Retards notés</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5">
            <AnimatedNumber value={bccs.filter((b) => b.deliveryStatus === 'Livré avec retard').length} />
          </div>
        </SpotlightSurface>
      </div>

      {isMobile && (
        <MobileSortBar
          options={[
            { k: 'id', l: 'BCC' },
            { k: 'client', l: 'Client' },
            { k: 'estimatedDate', l: 'Estimée' },
            { k: 'deliveryStatus', l: 'Statut' },
          ]}
          sortCfg={sortDel}
          onSort={(k) => toggleSortCfg(setSortDel, k)}
          dark={dark}
          theme={theme}
        />
      )}

      {isMobile ? (
        <div className="space-y-3">
          {sortedDeliveries.map((b) => (
            <div key={b.id} ref={flipDel(b.id)} className={`p-4 rounded-[20px] border space-y-2.5 ${theme.cardCls}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>{b.id} · {b.city}</div>
                  <div className="font-semibold text-[15px] mt-0.5">{b.client}</div>
                </div>
                <StatusPill status={b.deliveryStatus} dark={dark} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className={`p-2.5 rounded-xl border ${dark ? 'bg-[#121412]/70 border-[#262926]' : 'bg-white/75 border-[#E2E4DF]'}`}>
                  <div className={`text-[10px] uppercase ${theme.mutedCls}`}>Délai prévu</div>
                  <div className="font-medium tabular-nums mt-0.5">{b.prodDelay}j +{b.transportDelay}j · {b.estimatedDate}</div>
                </div>
                <div className={`p-2.5 rounded-xl border ${dark ? 'bg-[#121412]/70 border-[#262926]' : 'bg-white/75 border-[#E2E4DF]'}`}>
                  <div className={`text-[10px] uppercase ${theme.mutedCls}`}>Réelle</div>
                  <div className="font-medium tabular-nums mt-0.5">{b.actualDate || 'En attente'}</div>
                </div>
              </div>
              {b.delayReason && <div className="text-xs text-[#DC2626] font-medium">Motif : {b.delayReason}</div>}
              {!b.deliveryStatus.startsWith('Livré') && (
                <div className="flex justify-end pt-1">
                  <MotionButton
                    onClick={() => onOpenCloseDelivery(b)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}
                  >
                    Clôturer la livraison
                  </MotionButton>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <SpotlightSurface dark={dark} className={`rounded-[20px] border overflow-x-auto ${theme.cardCls}`}>
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className={`border-b text-[11px] uppercase tracking-[0.08em] ${dark ? 'border-[#262926]' : 'border-[#E2E4DF]'} ${theme.mutedCls}`}>
                {[
                  { k: 'id', l: 'BCC' },
                  { k: 'client', l: 'Client & Ville' },
                  { k: 'prodDelay', l: 'Prod / Transport' },
                  { k: 'estimatedDate', l: 'Estimée' },
                  { k: 'actualDate', l: 'Réelle' },
                  { k: 'deliveryStatus', l: 'Statut' },
                ].map((col) => (
                  <th key={col.k} className="px-5 py-3.5 font-semibold">
                    <button type="button" onClick={() => toggleSortCfg(setSortDel, col.k)} className="inline-flex items-center cursor-pointer">
                      {col.l}
                      <MorphSortIcon active={sortDel.key === col.k} dir={sortDel.dir} />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-semibold">Clôture</th>
              </tr>
            </thead>
            <tbody>
              {sortedDeliveries.map((b) => (
                <tr key={b.id} ref={flipDel(b.id)} className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'}`}>
                  <td className="px-5 py-3.5 font-mono-lux text-xs">{b.id}</td>
                  <td className="px-5 py-3.5">
                    <div className="text-sm font-semibold">{b.client}</div>
                    <div className={`text-xs ${theme.mutedCls}`}>{b.city}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs tabular-nums">{b.prodDelay}j + {b.transportDelay}j</td>
                  <td className="px-5 py-3.5 text-xs tabular-nums">{b.estimatedDate}</td>
                  <td className="px-5 py-3.5 text-xs tabular-nums">
                    {b.actualDate || '—'}
                    {b.delayReason && <div className="text-[11px] text-[#DC2626] mt-0.5">{b.delayReason}</div>}
                  </td>
                  <td className="px-5 py-3.5"><StatusPill status={b.deliveryStatus} dark={dark} /></td>
                  <td className="px-5 py-3.5 text-right">
                    {!b.deliveryStatus.startsWith('Livré') && (
                      <MotionButton
                        onClick={() => onOpenCloseDelivery(b)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}
                      >
                        Clôturer
                      </MotionButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SpotlightSurface>
      )}
    </div>
  );
}
