// Utilitaires de formatage et de tri partagés par les pages.
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 });

export const formatEUR = (value) => eur.format(Number(value) || 0);

export const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Clic sur une colonne : même colonne => inverse le sens, autre colonne => tri croissant
export const toggleSortCfg = (setCfg, key) =>
  setCfg((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

const collator = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' });

export const sortList = (list, cfg) => {
  if (!cfg?.key) return [...(list || [])];
  const sign = cfg.dir === 'desc' ? -1 : 1;
  return [...(list || [])].sort((a, b) => {
    const x = a?.[cfg.key];
    const y = b?.[cfg.key];
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
    return collator.compare(String(x), String(y)) * sign;
  });
};
