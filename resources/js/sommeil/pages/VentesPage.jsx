import React, { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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

// Page 5 / 9 : Ventes (Devis clients & Bons de Commande Client BCC)
export default function VentesPage({
  dark, theme, isMobile, salesTab, setSalesTab, quotes, setQuotes, bccs,
  exitingIds, restoredId, onConvertQuote, onQuoteStatus, onCreateInvoice, onDeleteWithUndo, onOpenNew,
}) {
  const [quoteFilter, setQuoteFilter] = useState('Tous');
  const [sortQuotes, setSortQuotes] = useState({ key: 'id', dir: 'desc' });

  const filteredQuotes = useMemo(() => {
    const base = quoteFilter === 'Tous' ? quotes : quotes.filter((q) => q.status === quoteFilter);
    return sortList(base, sortQuotes);
  }, [quotes, quoteFilter, sortQuotes]);

  const flipQuotes = useFlipList(`${quoteFilter}-${sortQuotes.key}-${sortQuotes.dir}-${quotes.length}-${isMobile}`);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif-lux text-[28px] sm:text-[32px] lg:text-[36px] font-medium tracking-[-0.02em] leading-[1.12]">
            Ventes : Devis &amp; BCC
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${theme.mutedCls}`}>
            Transformation directe en BCC avec réservation stock &amp; OF
          </p>
        </div>
        <MagneticButton onClick={() => onOpenNew('devis')} className={`px-4 py-2.5 sm:py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
          <Plus className="w-3.5 h-3.5" /> Nouveau devis
        </MagneticButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <SlidingTabs
            dark={dark}
            size="sm"
            activeId={salesTab}
            onChange={setSalesTab}
            items={[
              { id: 'bcc', label: 'Commandes (BCC)' },
              { id: 'devis', label: 'Devis clients' },
            ]}
          />
        </div>
        {salesTab === 'devis' && (
          <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            {['Tous', 'Brouillon', 'Envoyé', 'Accepté', 'Transformé', 'Refusé'].map((st) => (
              <MotionButton
                key={st}
                onClick={() => setQuoteFilter(st)}
                className={`px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-medium border shrink-0 ${
                  quoteFilter === st ? theme.solidBtn : theme.outlineBtn
                }`}
              >
                {st}
              </MotionButton>
            ))}
          </div>
        )}
      </div>

      {salesTab === 'bcc' ? (
        <div className="space-y-4">
          {bccs.map((bcc, idx) => {
            const isHero = idx === 0;
            return (
              <SpotlightSurface
                key={bcc.id}
                hero={isHero}
                dark={dark}
                className={`p-4 sm:p-6 rounded-[20px] border space-y-4 ${isHero ? theme.heroCls : theme.cardCls}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-lux text-xs font-semibold opacity-80">{bcc.id}</span>
                      <span className="text-[11px] opacity-60">depuis {bcc.quoteId}</span>
                    </div>
                    <h3 className="font-serif-lux text-xl sm:text-2xl font-medium mt-1">{bcc.client}</h3>
                    <p className="text-xs opacity-75 mt-0.5 tabular-nums">
                      {bcc.city} · Délai prod : {bcc.prodDelay}j · Transport : +{bcc.transportDelay}j · Livraison estimée : {bcc.estimatedDate}
                    </p>
                  </div>
                  <StatusPill status={bcc.deliveryStatus} dark={isHero ? !dark : dark} />
                </div>

                <div className={`space-y-2 border-t pt-3 ${isHero ? 'border-current/15' : 'border-current/10'}`}>
                  {bcc.lines.map((ln, i) => (
                    <div key={i} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium">{ln.label}</span>
                      <span className="opacity-70">{ln.note}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-sm font-semibold tabular-nums">Total TTC : {formatEUR(bcc.totalTTC)}</div>
                  <MagneticButton
                    onClick={() => onCreateInvoice(bcc)}
                    className={`px-4 py-2 sm:py-1.5 rounded-full text-xs font-semibold ${
                      isHero ? (dark ? 'bg-[#0C0D0C] text-[#F9FAF8]' : 'bg-[#F9FAF8] text-[#0C0D0C]') : theme.solidBtn
                    }`}
                  >
                    Générer facture
                  </MagneticButton>
                </div>
              </SpotlightSurface>
            );
          })}
        </div>
      ) : isMobile ? (
        <div className="space-y-3">
          <MobileSortBar
            options={[
              { k: 'id', l: 'N°' },
              { k: 'client', l: 'Client' },
              { k: 'totalHT', l: 'Total HT' },
              { k: 'status', l: 'Statut' },
            ]}
            sortCfg={sortQuotes}
            onSort={(k) => toggleSortCfg(setSortQuotes, k)}
            dark={dark}
            theme={theme}
          />
          {filteredQuotes.map((q) => (
            <div
              key={q.id}
              ref={flipQuotes(q.id)}
              className={`p-4 rounded-[20px] border space-y-3 ${exitingIds[q.id] ? 'sommeil-row-exit' : ''} ${restoredId === q.id ? 'sommeil-row-restored' : ''} ${theme.cardCls}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`font-mono-lux text-[11px] ${theme.mutedCls}`}>{q.id} · {q.date}</div>
                  <div className="font-semibold text-[15px] mt-0.5">{q.client}</div>
                  <div className={`text-xs ${theme.mutedCls}`}>{q.city} · {q.lines.length} ligne(s)</div>
                </div>
                <StatusPill status={q.status} dark={dark} />
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10">
                <div className="font-semibold tabular-nums text-[15px]">
                  {formatEUR(q.totalHT)} <span className={`text-[11px] font-normal ${theme.mutedCls}`}>HT</span>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  {q.status === 'Brouillon' && onQuoteStatus && (
                    <MotionButton onClick={() => onQuoteStatus(q, 'Envoyé')} className={`px-3.5 py-2 rounded-full text-xs font-semibold border ${theme.outlineBtn}`}>Envoyer</MotionButton>
                  )}
                  {q.status === 'Envoyé' && onQuoteStatus && (
                    <>
                      <MotionButton onClick={() => onQuoteStatus(q, 'Refusé')} className={`px-3.5 py-2 rounded-full text-xs font-semibold border ${theme.outlineBtn}`}>Refuser</MotionButton>
                      <MotionButton onClick={() => onQuoteStatus(q, 'Accepté')} className={`px-3.5 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>Accepter</MotionButton>
                    </>
                  )}
                  {q.status === 'Accepté' && (
                    <MagneticButton onClick={() => onConvertQuote(q)} className={`px-3.5 py-2 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                      Transformer en BCC
                    </MagneticButton>
                  )}
                  <MotionButton
                    onClick={() => onDeleteWithUndo(q.id, q.id, quotes, setQuotes)}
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
                  { k: 'id', l: 'N° Devis' },
                  { k: 'client', l: 'Client' },
                  { k: 'city', l: 'Ville' },
                  { k: 'totalHT', l: 'Total HT' },
                  { k: 'status', l: 'Statut' },
                ].map((col) => (
                  <th key={col.k} className="px-5 py-3.5 font-semibold">
                    <button type="button" onClick={() => toggleSortCfg(setSortQuotes, col.k)} className="inline-flex items-center cursor-pointer">
                      {col.l}
                      <MorphSortIcon active={sortQuotes.key === col.k} dir={sortQuotes.dir} />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuotes.map((q) => (
                <tr
                  key={q.id}
                  ref={flipQuotes(q.id)}
                  className={`border-b last:border-b-0 ${dark ? 'border-[#222522]' : 'border-[#ECEFE9]'} ${exitingIds[q.id] ? 'sommeil-row-exit' : ''} ${restoredId === q.id ? 'sommeil-row-restored' : ''}`}
                >
                  <td className="px-5 py-3.5 font-mono-lux text-xs">{q.id}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold">{q.client}</td>
                  <td className={`px-5 py-3.5 text-xs ${theme.mutedCls}`}>{q.city}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold tabular-nums">{formatEUR(q.totalHT)}</td>
                  <td className="px-5 py-3.5"><StatusPill status={q.status} dark={dark} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {q.status === 'Brouillon' && onQuoteStatus && (
                        <MotionButton onClick={() => onQuoteStatus(q, 'Envoyé')} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${theme.outlineBtn}`}>Envoyer</MotionButton>
                      )}
                      {q.status === 'Envoyé' && onQuoteStatus && (
                        <>
                          <MotionButton onClick={() => onQuoteStatus(q, 'Refusé')} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${theme.outlineBtn}`}>Refuser</MotionButton>
                          <MotionButton onClick={() => onQuoteStatus(q, 'Accepté')} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}>Accepter</MotionButton>
                        </>
                      )}
                      {q.status === 'Accepté' && (
                        <MagneticButton onClick={() => onConvertQuote(q)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${theme.solidBtn}`}>
                          Transformer en BCC
                        </MagneticButton>
                      )}
                      <ExpandingButton
                        icon={Trash2}
                        label="Supprimer"
                        onClick={() => onDeleteWithUndo(q.id, q.id, quotes, setQuotes)}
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
