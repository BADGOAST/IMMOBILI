import React, { useState, useMemo } from 'react';
import { Plus, PackageCheck, Trash2 } from 'lucide-react';
import { toggleSortCfg, sortList } from '../utils/format';
import {
  MotionButton,
  MagneticButton,
  SpotlightSurface,
  MorphSortIcon,
  ExpandingButton,
  StatusPill,
  useFlipList,
  MobileSortBar,
} from '../components/MotionUI';

// Page 7 / 9 : Achats fournisseurs (Bons d'achat BA & réceptions)
export default function AchatsPage({
  dark, theme, isMobile, bas, setBas,
  exitingIds, restoredId, onReceiveBa, onDeleteWithUndo, onOpenNew,
}) {
  const [sortBas, setSortBas] = useState({ key: 'id', dir: 'desc' });

  const sortedBas = useMemo(() => sortList(bas, sortBas), [bas, sortBas]);
  const flipBas = useFlipList(`${sortBas.key}-${sortBas.dir}-${bas.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
            Achats Fournisseurs (BA)
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
            Réceptionner un BA incrémente le stock et lève les ruptures
          </p>
        </div>
        <MagneticButton onClick={() => onOpenNew('ba')} className={`px-4 py-2.5 sm:py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
          <Plus className="w-3.5 h-3.5" /> Nouveau BA
        </MagneticButton>
      </div>

      {isMobile && (
        <MobileSortBar
          options={[
            { k: 'id', l: 'N° BA' },
            { k: 'supplier', l: 'Fournisseur' },
            { k: 'qty', l: 'Qté' },
            { k: 'status', l: 'Statut' },
          ]}
          sortCfg={sortBas}
          onSort={(k) => toggleSortCfg(setSortBas, k)}
          dark={dark}
          theme={theme}
        />
      )}

      {isMobile ? (
        <div className="space-y-3">
          {sortedBas.map((ba) => (
            <div
              key={ba.id}
              ref={flipBas(ba.id)}
              className={`p-4 rounded-[20px] border space-y-2.5 ${exitingIds[ba.id] ? 'sommeil-row-exit' : ''} ${restoredId === ba.id ? 'sommeil-row-restored' : ''} ${theme.cardCls}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>{ba.id} · Prévu {ba.expectedDate}</div>
                  <div className="font-semibold text-[15px] mt-0.5">{ba.supplier}</div>
                  <div className={`text-xs ${theme.mutedCls}`}>{ba.itemName} · Qté {ba.qty}</div>
                </div>
                <StatusPill status={ba.status} dark={dark} />
              </div>
              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-current/10">
                {ba.status !== 'Reçu' && (
                  <MagneticButton onClick={() => onReceiveBa(ba)} className={`px-3.5 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                    <PackageCheck className="w-3.5 h-3.5" /> Réceptionner
                  </MagneticButton>
                )}
                <MotionButton
                  onClick={() => onDeleteWithUndo(ba.id, ba.id, bas, setBas)}
                  ariaLabel="Supprimer"
                  className={`p-2 rounded-full border ${theme.outlineBtn}`}
                >
                  <Trash2 className="w-4 h-4" />
                </MotionButton>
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
                  { k: 'id', l: 'N° BA' },
                  { k: 'supplier', l: 'Fournisseur' },
                  { k: 'itemName', l: 'Article' },
                  { k: 'qty', l: 'Qté' },
                  { k: 'expectedDate', l: 'Prévu le' },
                  { k: 'status', l: 'Statut' },
                ].map((col) => (
                  <th key={col.k} className="px-5 py-3.5 font-semibold">
                    <button type="button" onClick={() => toggleSortCfg(setSortBas, col.k)} className="inline-flex items-center cursor-pointer">
                      {col.l}
                      <MorphSortIcon active={sortBas.key === col.k} dir={sortBas.dir} />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedBas.map((ba) => (
                <tr
                  key={ba.id}
                  ref={flipBas(ba.id)}
                  className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'} ${exitingIds[ba.id] ? 'sommeil-row-exit' : ''} ${restoredId === ba.id ? 'sommeil-row-restored' : ''}`}
                >
                  <td className="px-5 py-3.5 font-mono-lux text-xs">{ba.id}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold">{ba.supplier}</td>
                  <td className={`px-5 py-3.5 text-xs ${theme.mutedCls}`}>{ba.itemName}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold tabular-nums">{ba.qty}</td>
                  <td className="px-5 py-3.5 text-xs tabular-nums">{ba.expectedDate}</td>
                  <td className="px-5 py-3.5"><StatusPill status={ba.status} dark={dark} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {ba.status !== 'Reçu' && (
                        <MagneticButton onClick={() => onReceiveBa(ba)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                          <PackageCheck className="w-3.5 h-3.5" /> Réceptionner
                        </MagneticButton>
                      )}
                      <ExpandingButton
                        icon={Trash2}
                        label="Supprimer"
                        onClick={() => onDeleteWithUndo(ba.id, ba.id, bas, setBas)}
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
