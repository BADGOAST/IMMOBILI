import React, { useState, useMemo } from 'react';
import {
  Plus,
  LayoutGrid,
  List,
  GripVertical,
  Clock,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { OF_COLUMNS } from '../data/mockData';
import { toggleSortCfg, sortList } from '../utils/format';
import {
  MotionButton,
  MagneticButton,
  SpotlightSurface,
  SlidingTabs,
  MorphSortIcon,
  ExpandingButton,
  StatusPill,
  useFlipList,
  MobileSortBar,
} from '../components/MotionUI';

// Page 6 / 9 : Atelier & Ordres de Fabrication (Kanban Drag & Drop + Tableau)
export default function AtelierPage({
  dark, theme, isMobile, ofs, setOfs, colRefs, dragOf, dropCol,
  startOfDrag, moveOfByStep, onCloseOf, exitingIds, restoredId,
  onDeleteWithUndo, onOpenNew,
}) {
  const [ofView, setOfView] = useState('kanban');
  const [sortOfs, setSortOfs] = useState({ key: 'id', dir: 'desc' });

  const sortedOfs = useMemo(() => sortList(ofs, sortOfs), [ofs, sortOfs]);
  const flipOfs = useFlipList(`${sortOfs.key}-${sortOfs.dir}-${ofs.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
            Ordres de Fabrication (OF)
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
            <span className="hidden md:inline">Glissez-déposez les cartes entre colonnes ou utilisez les flèches</span>
            <span className="md:hidden">Déplacez via la poignée ⋮⋮ ou les flèches &lt; &gt;</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SlidingTabs
            dark={dark}
            size="sm"
            activeId={ofView}
            onChange={setOfView}
            items={[
              { id: 'kanban', label: 'Kanban', icon: LayoutGrid },
              { id: 'tableau', label: 'Tableau', icon: List },
            ]}
          />
          <MagneticButton onClick={() => onOpenNew('of')} className={`px-4 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
            <Plus className="w-3.5 h-3.5" /> Nouvel OF
          </MagneticButton>
        </div>
      </div>

      {ofView === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {OF_COLUMNS.map((col) => {
            const colItems = ofs.filter((o) => o.status === col);
            const isOver = dragOf && dropCol === col;
            return (
              <div
                key={col}
                ref={(el) => { colRefs.current[col] = el; }}
                className={`p-3 sm:p-3.5 rounded-[20px] border transition-colors md:min-h-[260px] space-y-2.5 sm:space-y-3 ${
                  isOver
                    ? dark ? 'bg-[#1D211D] border-[#F9FAF8]' : 'bg-white border-[#0C0D0C]'
                    : dark ? 'bg-[#121412] border-[#262926]' : 'bg-[#E7EAE4]/65 border-[#E2E4DF]'
                }`}
              >
                <div className="flex items-center justify-between px-1.5">
                  <span className="text-xs font-semibold">{col}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums border ${theme.cardCls}`}>
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colItems.map((o) => (
                    <div
                      key={o.id}
                      onPointerDown={(e) => startOfDrag(e, o, false)}
                      className={`p-4 rounded-[16px] border md:cursor-grab md:active:cursor-grabbing space-y-2.5 transition-all select-none ${
                        dragOf?.id === o.id ? 'opacity-35 scale-[0.98]' : 'hover:-translate-y-0.5'
                      } ${theme.cardCls}`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          onPointerDown={(e) => startOfDrag(e, o, true)}
                          className="font-mono-lux text-[12px] font-medium inline-flex items-center gap-1 touch-none py-1 px-1.5 -ml-1.5 rounded-lg cursor-grab active:cursor-grabbing"
                          title="Maintenir pour déplacer"
                        >
                          <GripVertical className="w-4 h-4 md:w-3.5 md:h-3.5 opacity-50" /> {o.id}
                        </span>
                        <span className={theme.mutedCls}>{o.bccId}</span>
                      </div>
                      <div className="font-semibold text-sm">{o.qty}x {o.productName}</div>
                      <div className={`text-xs ${theme.mutedCls}`}>{o.variant} · {o.client}</div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <StatusPill status={o.bomStatus} dark={dark} />
                        <span className={`text-[11px] tabular-nums flex items-center gap-1 ${theme.mutedCls}`}>
                          <Clock className="w-3 h-3" /> {o.leadDays}j · {o.endDate}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-current/10">
                        <div className="inline-flex gap-1.5">
                          <MotionButton
                            onClick={() => moveOfByStep(o, -1)}
                            disabled={OF_COLUMNS.indexOf(o.status) === 0}
                            title="Colonne précédente"
                            className={`w-9 h-9 md:w-7 md:h-7 rounded-full border flex items-center justify-center ${theme.outlineBtn}`}
                          >
                            <ChevronLeft className="w-4 h-4 md:w-3.5 md:h-3.5" />
                          </MotionButton>
                          <MotionButton
                            onClick={() => moveOfByStep(o, 1)}
                            disabled={OF_COLUMNS.indexOf(o.status) === OF_COLUMNS.length - 1}
                            title="Colonne suivante"
                            className={`w-9 h-9 md:w-7 md:h-7 rounded-full border flex items-center justify-center ${theme.outlineBtn}`}
                          >
                            <ChevronRight className="w-4 h-4 md:w-3.5 md:h-3.5" />
                          </MotionButton>
                        </div>
                        {o.status !== 'Terminé' && (
                          <MotionButton onClick={() => onCloseOf(o)} className={`px-3.5 py-2 md:px-2.5 md:py-1 rounded-full text-xs md:text-[11px] font-semibold ${theme.solidBtn}`}>
                            Clôturer OF
                          </MotionButton>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : isMobile ? (
        <div className="space-y-3">
          <MobileSortBar
            options={[
              { k: 'id', l: 'Réf OF' },
              { k: 'productName', l: 'Produit' },
              { k: 'qty', l: 'Qté' },
              { k: 'status', l: 'Statut' },
            ]}
            sortCfg={sortOfs}
            onSort={(k) => toggleSortCfg(setSortOfs, k)}
            dark={dark}
            theme={theme}
          />
          {sortedOfs.map((o) => (
            <div
              key={o.id}
              ref={flipOfs(o.id)}
              className={`p-4 rounded-[20px] border space-y-2.5 ${exitingIds[o.id] ? 'sommeil-row-exit' : ''} ${restoredId === o.id ? 'sommeil-row-restored' : ''} ${theme.cardCls}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>{o.id} · {o.bccId}</div>
                  <div className="font-semibold text-[15px] mt-0.5">{o.qty}x {o.productName}</div>
                  <div className={`text-xs ${theme.mutedCls}`}>{o.variant} · {o.client}</div>
                </div>
                <StatusPill status={o.status} dark={dark} />
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10">
                <StatusPill status={o.bomStatus} dark={dark} />
                <div className="inline-flex items-center gap-1.5">
                  {o.status !== 'Terminé' && (
                    <MotionButton onClick={() => onCloseOf(o)} className={`px-3.5 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                      Clôturer
                    </MotionButton>
                  )}
                  <MotionButton
                    onClick={() => onDeleteWithUndo(o.id, o.id, ofs, setOfs)}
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
                  { k: 'id', l: 'Réf OF' },
                  { k: 'bccId', l: 'Lien BCC' },
                  { k: 'productName', l: 'Produit & Variante' },
                  { k: 'qty', l: 'Qté' },
                  { k: 'status', l: 'Statut' },
                ].map((col) => (
                  <th key={col.k} className="px-5 py-3.5 font-semibold">
                    <button type="button" onClick={() => toggleSortCfg(setSortOfs, col.k)} className="inline-flex items-center cursor-pointer">
                      {col.l}
                      <MorphSortIcon active={sortOfs.key === col.k} dir={sortOfs.dir} />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3.5 font-semibold">BOM</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedOfs.map((o) => (
                <tr
                  key={o.id}
                  ref={flipOfs(o.id)}
                  className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'} ${exitingIds[o.id] ? 'sommeil-row-exit' : ''} ${restoredId === o.id ? 'sommeil-row-restored' : ''}`}
                >
                  <td className="px-5 py-3.5 font-mono-lux text-xs">{o.id}</td>
                  <td className={`px-5 py-3.5 text-xs ${theme.mutedCls}`}>{o.bccId}</td>
                  <td className="px-5 py-3.5">
                    <div className="text-sm font-semibold">{o.productName}</div>
                    <div className={`text-xs ${theme.mutedCls}`}>{o.variant}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold tabular-nums">{o.qty}</td>
                  <td className="px-5 py-3.5"><StatusPill status={o.status} dark={dark} /></td>
                  <td className="px-5 py-3.5"><StatusPill status={o.bomStatus} dark={dark} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {o.status !== 'Terminé' && (
                        <MotionButton onClick={() => onCloseOf(o)} className={`px-3 py-1 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                          Clôturer
                        </MotionButton>
                      )}
                      <ExpandingButton
                        icon={Trash2}
                        label="Supprimer"
                        onClick={() => onDeleteWithUndo(o.id, o.id, ofs, setOfs)}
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
