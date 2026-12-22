import React, { useState, useMemo } from 'react';
import { Plus, Trash2, ChevronDown } from 'lucide-react';
import { formatEUR, toggleSortCfg, sortList } from '../utils/format';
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

// Page 3 / 9 : Catalogue produits, matières premières & nomenclature (BOM)
export default function CataloguePage({
  dark, theme, isMobile, products, setProducts, materials,
  exitingIds, restoredId, onDeleteWithUndo, onOpenNew,
}) {
  const [catTab, setCatTab] = useState('produits');
  const [catFilter, setCatFilter] = useState('Tous');
  const [expandedBomId, setExpandedBomId] = useState('p1');
  const [sortCat, setSortCat] = useState({ key: 'ref', dir: 'asc' });

  const filteredProducts = useMemo(() => {
    const base = catFilter === 'Tous' ? products : products.filter((p) => p.category === catFilter);
    return sortList(base, sortCat);
  }, [products, catFilter, sortCat]);

  const flipCat = useFlipList(`${catFilter}-${sortCat.key}-${sortCat.dir}-${products.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
            Catalogue &amp; BOM
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
            Cliquez sur un produit pour déplier sa nomenclature matières
          </p>
        </div>
        <MagneticButton onClick={() => onOpenNew('devis')} className={`px-4 py-2.5 sm:py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
          <Plus className="w-3.5 h-3.5" /> Nouvel article
        </MagneticButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <SlidingTabs
            dark={dark}
            size="sm"
            activeId={catTab}
            onChange={setCatTab}
            items={[
              { id: 'produits', label: 'Produits finis' },
              { id: 'matieres', label: 'Matières premières' },
            ]}
          />
        </div>
        {catTab === 'produits' && (
          <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            {['Tous', 'Lit', 'Chevet', 'Armoire', 'Commode', 'Matelas'].map((c) => (
              <MotionButton
                key={c}
                onClick={() => setCatFilter(c)}
                className={`px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-medium border shrink-0 ${
                  catFilter === c ? theme.solidBtn : theme.outlineBtn
                }`}
              >
                {c}
              </MotionButton>
            ))}
          </div>
        )}
      </div>

      {isMobile && catTab === 'produits' && (
        <MobileSortBar
          options={[
            { k: 'ref', l: 'REF' },
            { k: 'name', l: 'Produit' },
            { k: 'leadDays', l: 'Délai' },
            { k: 'priceHT', l: 'Prix HT' },
          ]}
          sortCfg={sortCat}
          onSort={(k) => toggleSortCfg(setSortCat, k)}
          dark={dark}
          theme={theme}
        />
      )}

      {isMobile ? (
        <div className="space-y-3">
          {catTab === 'produits'
            ? filteredProducts.map((p) => {
                const isOpen = expandedBomId === p.id;
                return (
                  <div
                    key={p.id}
                    ref={flipCat(p.id)}
                    className={`rounded-[20px] border overflow-hidden transition-all ${exitingIds[p.id] ? 'sommeil-row-exit' : ''} ${restoredId === p.id ? 'sommeil-row-restored' : ''} ${theme.cardCls}`}
                  >
                    <div
                      onClick={() => p.bom.length > 0 && setExpandedBomId(isOpen ? null : p.id)}
                      className="p-4 space-y-2.5 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className={`font-mono-lux text-[11px] font-medium ${theme.mutedCls}`}>{p.ref} · {p.obtention}</div>
                          <div className="font-semibold text-[15px] mt-0.5">{p.name}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-semibold tabular-nums text-[15px]">{formatEUR(p.priceHT)}</div>
                          <div className={`text-[11px] tabular-nums ${theme.mutedCls}`}>HT · {p.leadDays} j</div>
                        </div>
                      </div>
                      <div className={`text-xs ${theme.mutedCls}`}>{p.dimensions} · {p.finitions}</div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10" onClick={(e) => e.stopPropagation()}>
                        {p.bom.length > 0 ? (
                          <MotionButton
                            onClick={() => setExpandedBomId(isOpen ? null : p.id)}
                            className={`px-3.5 py-2 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 ${theme.outlineBtn}`}
                          >
                            Nomenclature (BOM)
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                          </MotionButton>
                        ) : (
                          <span className={`text-[11px] ${theme.mutedCls}`}>Produit acheté / revendu</span>
                        )}
                        <MotionButton
                          onClick={() => onDeleteWithUndo(p.id, p.name, products, setProducts)}
                          ariaLabel="Supprimer"
                          className={`p-2 rounded-full border ${theme.outlineBtn}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </MotionButton>
                      </div>
                    </div>
                    {p.bom.length > 0 && (
                      <div className="sommeil-accordion" data-open={isOpen ? 'true' : 'false'}>
                        <div>
                          <div className={`px-4 py-3.5 text-xs border-t ${dark ? 'bg-[#121412] border-[#262926]' : 'bg-[#EFF1ED]/70 border-[#E2E4DF]'}`}>
                            <div className="font-semibold mb-2">Matières requises / unité</div>
                            <div className="grid grid-cols-1 gap-2">
                              {p.bom.map((b, i) => (
                                <div key={i} className={`p-2.5 rounded-xl border flex items-center justify-between ${theme.cardCls}`}>
                                  <span className="font-medium">{b.name}</span>
                                  <span className={`tabular-nums ${theme.mutedCls}`}>{b.qty} {b.unit}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            : materials.map((m) => (
                <div key={m.id} className={`p-4 rounded-[20px] border space-y-1.5 ${theme.cardCls}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>{m.ref} · {m.category}</div>
                      <div className="font-semibold text-[15px] mt-0.5">{m.name}</div>
                    </div>
                    <div className="font-semibold tabular-nums text-sm shrink-0">{formatEUR(m.costHT)} / {m.unit}</div>
                  </div>
                  <div className={`text-xs ${theme.mutedCls}`}>Fournisseur : {m.supplier}</div>
                </div>
              ))}
        </div>
      ) : (
        <SpotlightSurface dark={dark} className={`rounded-[20px] border overflow-x-auto ${theme.cardCls}`}>
          {catTab === 'produits' ? (
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-[0.08em] ${dark ? 'border-[#262926]' : 'border-[#E2E4DF]'} ${theme.mutedCls}`}>
                  {[
                    { k: 'ref', l: 'REF' },
                    { k: 'name', l: 'Produit' },
                    { k: 'dimensions', l: 'Variantes (Dim / Finition)' },
                    { k: 'obtention', l: 'Mode' },
                    { k: 'leadDays', l: 'Délai std' },
                    { k: 'priceHT', l: 'Prix HT' },
                  ].map((col) => (
                    <th key={col.k} className="px-5 py-3.5 font-semibold">
                      <button type="button" onClick={() => toggleSortCfg(setSortCat, col.k)} className="inline-flex items-center cursor-pointer">
                        {col.l}
                        <MorphSortIcon active={sortCat.key === col.k} dir={sortCat.dir} />
                      </button>
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const isOpen = expandedBomId === p.id;
                  return (
                    <React.Fragment key={p.id}>
                      <tr
                        ref={flipCat(p.id)}
                        onClick={() => p.bom.length > 0 && setExpandedBomId(isOpen ? null : p.id)}
                        className={`border-b last:border-b-0 transition-colors cursor-pointer ${dark ? 'border-[#222522] hover:bg-[#1C1F1C]' : 'border-[#ECEFE9] hover:bg-[#EFF1ED]/60'} ${exitingIds[p.id] ? 'sommeil-row-exit' : ''} ${restoredId === p.id ? 'sommeil-row-restored' : ''}`}
                      >
                        <td className={`px-5 py-3.5 font-mono-lux text-xs ${theme.mutedCls}`}>{p.ref}</td>
                        <td className="px-5 py-3.5 text-sm font-semibold">{p.name}</td>
                        <td className={`px-5 py-3.5 text-xs ${theme.mutedCls}`}>{p.dimensions} · {p.finitions}</td>
                        <td className="px-5 py-3.5"><StatusPill status={p.obtention} dark={dark} /></td>
                        <td className="px-5 py-3.5 text-xs tabular-nums">{p.leadDays} j</td>
                        <td className="px-5 py-3.5 text-sm font-semibold tabular-nums">{formatEUR(p.priceHT)}</td>
                        <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5">
                            {p.bom.length > 0 && (
                              <MotionButton
                                onClick={() => setExpandedBomId(isOpen ? null : p.id)}
                                className={`px-2.5 py-1 rounded-full border text-[11px] inline-flex items-center gap-1 ${theme.outlineBtn}`}
                              >
                                BOM
                                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                              </MotionButton>
                            )}
                            <ExpandingButton
                              icon={Trash2}
                              label="Supprimer"
                              onClick={() => onDeleteWithUndo(p.id, p.name, products, setProducts)}
                              className={`border ${theme.outlineBtn}`}
                            />
                          </div>
                        </td>
                      </tr>
                      {p.bom.length > 0 && (
                        <tr>
                          <td colSpan={7} className="p-0">
                            <div className="sommeil-accordion" data-open={isOpen ? 'true' : 'false'}>
                              <div>
                                <div className={`px-6 py-4 text-xs border-b ${dark ? 'bg-[#121412] border-[#262926]' : 'bg-[#EFF1ED]/60 border-[#E2E4DF]'}`}>
                                  <div className="font-semibold mb-2">Nomenclature (BOM) par unité fabriquée</div>
                                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                                    {p.bom.map((b, i) => (
                                      <div key={i} className={`p-2.5 rounded-xl border flex items-center justify-between ${theme.cardCls}`}>
                                        <span className="font-medium">{b.name}</span>
                                        <span className={`tabular-nums ${theme.mutedCls}`}>{b.qty} {b.unit}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-[0.08em] ${dark ? 'border-[#262926]' : 'border-[#E2E4DF]'} ${theme.mutedCls}`}>
                  <th className="px-5 py-3.5 font-semibold">REF</th>
                  <th className="px-5 py-3.5 font-semibold">Matière première</th>
                  <th className="px-5 py-3.5 font-semibold">Famille</th>
                  <th className="px-5 py-3.5 font-semibold">Coût HT</th>
                  <th className="px-5 py-3.5 font-semibold">Fournisseur principal</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((m) => (
                  <tr key={m.id} className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'}`}>
                    <td className={`px-5 py-3.5 font-mono-lux text-xs ${theme.mutedCls}`}>{m.ref}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold">{m.name}</td>
                    <td className={`px-5 py-3.5 text-xs ${theme.mutedCls}`}>{m.category}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold tabular-nums">{formatEUR(m.costHT)} / {m.unit}</td>
                    <td className="px-5 py-3.5 text-xs">{m.supplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </SpotlightSurface>
      )}
    </div>
  );
}
