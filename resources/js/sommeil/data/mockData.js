// Constantes d'interface. Les vraies données viennent de l'API /api/v1 (voir App.jsx).

// Comptes de démonstration créés par SommeilErpSeeder (mot de passe : Sommeil2026!)
export const DEMO_ROLES = [
  { id: 'admin', label: 'Direction', email: 'admin@atelier-sommeil.ma' },
  { id: 'atelier', label: 'Atelier', email: 'karim@atelier-sommeil.ma' },
  { id: 'commercial', label: 'Commercial', email: 'salma@atelier-sommeil.ma' },
  { id: 'achats', label: 'Achats', email: 'omar@atelier-sommeil.ma' },
];

export const DEMO_PASSWORD = 'Sommeil2026!';

export const OF_COLUMNS = ['Planifié', 'En fabrication', 'Contrôle qualité', 'Terminé'];

export const DELAY_REASONS = ['Retard fournisseur matière', 'Pic de charge atelier', 'Aléa transporteur', 'Report demandé par le client'];

// Libellés de 12 semaines (remplacés par ceux de GET /dashboard/series)
export const DASH_LABELS_12 = Array.from({ length: 12 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (11 - i) * 7);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).replace('.', '');
});

const zeros = () => Array(12).fill(0);

// Textes des graphiques ; primary/secondary/unit/heroDelta sont remplacés par l'API
export const DASH_DATA = {
  commandes: {
    heroTitle: 'Commandes actives', label: 'Commandes reçues vs livrées', sub: 'BCC créés (plein) et livrés (pointillé) par semaine',
    barTitle: 'Nouvelles commandes', barSub: 'BCC créés par semaine', unit: ' BCC', heroDelta: '—', primary: zeros(), secondary: zeros(),
  },
  delais: {
    heroTitle: 'Délai moyen promis', label: 'Délai promis vs délai réel', sub: 'Jours entre commande et livraison',
    barTitle: 'Délai promis', barSub: 'Moyenne hebdomadaire en jours', unit: ' j', heroDelta: '—', primary: zeros(), secondary: zeros(),
  },
  stock: {
    heroTitle: 'Taux de service stock', label: 'Entrées vs sorties de stock', sub: 'Unités entrées (production, achats) et expédiées',
    barTitle: 'Entrées en stock', barSub: 'Unités par semaine', unit: ' u', heroDelta: '—', primary: zeros(), secondary: zeros(),
  },
  ca: {
    heroTitle: 'Chiffre d’affaires facturé', label: 'Facturé vs encaissé (HT)', sub: 'Montants hebdomadaires hors taxes',
    barTitle: 'CA facturé', barSub: 'Euros HT par semaine', unit: ' €', heroDelta: '—', primary: zeros(), secondary: zeros(),
  },
};
