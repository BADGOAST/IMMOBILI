import React, { useState, useMemo } from 'react';
import { Printer, Trash2 } from 'lucide-react';
import { formatEUR, toggleSortCfg, sortList } from '../utils/format';
import {
  MotionButton,
  MagneticButton,
  SpotlightSurface,
  AnimatedNumber,
  MorphSortIcon,
  ExpandingButton,
  StatusPill,
  useFlipList,
  MobileSortBar,
} from '../components/MotionUI';

// Page 9 / 9 : Facturation clients, encaissements & aperçu PDF
export default function FacturesPage({
  dark, theme, isMobile, invoices, setInvoices, invTotal, invPaid, invPending,
  exitingIds, restoredId, onCollectInvoice, onOpenPdf, onDeleteWithUndo,
}) {
  const [sortInv, setSortInv] = useState({ key: 'id', dir: 'desc' });

  const sortedInvoices = useMemo(() => sortList(invoices, sortInv), [invoices, sortInv]);
  const flipInv = useFlipList(`${sortInv.key}-${sortInv.dir}-${invoices.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
          Facturation Clients
        </h1>
        <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
          Encaissements rapides avec Undo et aperçu PDF imprimable
        </p>
      </div>

      {/* KPI Facturation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <SpotlightSurface hero dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.heroCls}`}>
          <div className="text-xs opacity-70">Facturé total</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={invTotal} formatCurrency /></div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-xs ${theme.mutedCls}`}>Encaissé</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={invPaid} formatCurrency /></div>
        </SpotlightSurface>
        <SpotlightSurface dark={dark} className={`p-4 sm:p-5 rounded-[20px] border ${theme.cardCls}`}>
          <div className={`text-xs ${theme.mutedCls}`}>Reste à encaisser</div>
          <div className="text-2xl sm:text-3xl font-semibold mt-1.5"><AnimatedNumber value={invPending} formatCurrency /></div>
        </SpotlightSurface>
      </div>

      {isMobile && (
        <MobileSortBar
          options={[
            { k: 'id', l: 'N°' },
            { k: 'client', l: 'Client' },
            { k: 'amountTTC', l: 'TTC' },
            { k: 'status', l: 'Statut' },
          ]}
          sortCfg={sortInv}
          onSort={(k) => toggleSortCfg(setSortInv, k)}
          dark={dark}
          theme={theme}
        />
      )}

      {isMobile ? (
        <div className="space-y-3">
          {sortedInvoices.map((inv) => (
            <div
              key={inv.id}
              ref={flipInv(inv.id)}
              className={`p-4 rounded-[20px] border space-y-2.5 ${exitingIds[inv.id] ? 'sommeil-row-exit' : ''} ${restoredId === inv.id ? 'sommeil-row-restored' : ''} ${theme.cardCls}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>{inv.id} · {inv.bccId}</div>
                  <div className="font-semibold text-[15px] mt-0.5">{inv.client}</div>
                  <div className={`text-xs ${theme.mutedCls}`}>{inv.trigger}</div>
                </div>
                <StatusPill status={inv.status} dark={dark} />
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10">
                <div className="font-bold tabular-nums text-[15px]">
                  {formatEUR(inv.amountTTC)} <span className={`text-[11px] font-normal ${theme.mutedCls}`}>TTC</span>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  {inv.status !== 'Payée' && (
                    <MagneticButton onClick={() => onCollectInvoice(inv)} className={`px-3.5 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                      Encaisser
                    </MagneticButton>
                  )}
                  <MotionButton onClick={() => onOpenPdf(inv)} ariaLabel="Aperçu PDF" className={`p-2 rounded-full border ${theme.outlineBtn}`}>
                    <Printer className="w-4 h-4" />
                  </MotionButton>
                  <MotionButton
                    onClick={() => onDeleteWithUndo(inv.id, inv.id, invoices, setInvoices)}
                    ariaLabel="Supprimer"
                    className={`p-2 rounded-full border ${theme.outlineBtn}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </MotionButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <SpotlightSurface dark={dark} className={`rounded-[20px] border overflow-x-auto ${theme.cardCls}`}>
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className={`border-b text-[11px] uppercase tracking-[0.08em] ${dark ? 'border-[#262926]' : 'border-[#E2E4DF]'} ${theme.mutedCls}`}>
                {[
                  { k: 'id', l: 'N° Facture' },
                  { k: 'bccId', l: 'BCC' },
                  { k: 'client', l: 'Client' },
                  { k: 'trigger', l: 'Déclencheur' },
                  { k: 'amountTTC', l: 'Montant TTC' },
                  { k: 'status', l: 'Statut' },
                ].map((col) => (
                  <th key={col.k} className="px-5 py-3.5 font-semibold">
                    <button type="button" onClick={() => toggleSortCfg(setSortInv, col.k)} className="inline-flex items-center cursor-pointer">
                      {col.l}
                      <MorphSortIcon active={sortInv.key === col.k} dir={sortInv.dir} />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  ref={flipInv(inv.id)}
                  className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'} ${exitingIds[inv.id] ? 'sommeil-row-exit' : ''} ${restoredId === inv.id ? 'sommeil-row-restored' : ''}`}
                >
                  <td className="px-5 py-3.5 font-mono-lux text-xs">{inv.id}</td>
                  <td className={`px-5 py-3.5 font-mono-lux text-xs ${theme.mutedCls}`}>{inv.bccId}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold">{inv.client}</td>
                  <td className={`px-5 py-3.5 text-xs ${theme.mutedCls}`}>{inv.trigger}</td>
                  <td className="px-5 py-3.5 text-sm font-bold tabular-nums">{formatEUR(inv.amountTTC)}</td>
                  <td className="px-5 py-3.5"><StatusPill status={inv.status} dark={dark} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {inv.status !== 'Payée' && (
                        <MagneticButton onClick={() => onCollectInvoice(inv)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                          Encaisser
                        </MagneticButton>
                      )}
                      <ExpandingButton
                        icon={Printer}
                        label="PDF"
                        onClick={() => onOpenPdf(inv)}
                        className={`border ${theme.outlineBtn}`}
                      />
                      <ExpandingButton
                        icon={Trash2}
                        label="Supprimer"
                        onClick={() => onDeleteWithUndo(inv.id, inv.id, invoices, setInvoices)}
                        className={`border ${theme.outlineBtn}`}
                      />
                    </div>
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
