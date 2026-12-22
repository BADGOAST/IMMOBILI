<?php

namespace Database\Seeders;

use App\Models\{Produit, Variante, MatierePremiere, Stock, Devis, BonCommande, OrdreFabrication};
use Illuminate\Database\Seeder;

class SommeilDemoSeeder extends Seeder
{
    public function run(): void
    {
        $lit = Produit::create(['reference' => 'LIT-OSLO', 'nom' => 'Lit Coffre Oslo', 'categorie' => 'lit', 'prix_ht' => 4500, 'delai_production_jours' => 10]);
        $chevet = Produit::create(['reference' => 'CHE-NORDIK', 'nom' => 'Chevet Nordik', 'categorie' => 'chevet', 'prix_ht' => 900, 'delai_production_jours' => 4]);
        Produit::create(['reference' => 'MAT-HYB', 'nom' => 'Matelas Hybride', 'categorie' => 'matelas', 'mode_obtention' => 'achete', 'prix_ht' => 3200]);
        Produit::create(['reference' => 'ARM-2P', 'nom' => 'Armoire 2 Portes', 'categorie' => 'armoire', 'prix_ht' => 5200, 'delai_production_jours' => 12]);

        $v = Variante::create(['produit_id' => $lit->id, 'dimensions' => '160x200', 'finition' => 'Chêne naturel']);
        Variante::create(['produit_id' => $chevet->id, 'dimensions' => '45x40', 'finition' => 'Blanc mat']);

        $tissu = MatierePremiere::create(['code' => 'MAT-TIS-01', 'nom' => 'Tissu gris', 'unite' => 'm', 'seuil_alerte' => 12]);
        $mdf = MatierePremiere::create(['code' => 'MAT-MDF-02', 'nom' => 'Panneau MDF 18 mm', 'unite' => 'panneau', 'seuil_alerte' => 10]);
        Stock::create(['type_article' => 'matiere', 'article_id' => $tissu->id, 'quantite_disponible' => 4]);
        Stock::create(['type_article' => 'matiere', 'article_id' => $mdf->id, 'quantite_disponible' => 8]);

        Devis::create(['numero' => 'DEV-032', 'client_nom' => 'Mobilier du Parc', 'statut' => 'envoye', 'montant_ht' => 5200, 'montant_ttc' => 6240, 'date_creation' => now()]);
        $bc = BonCommande::create(['numero' => 'BC-018', 'client_nom' => 'Les Intérieurs Martin', 'delai_production_estime_jours' => 4, 'date_livraison_prevue' => '2026-12-24']);
        OrdreFabrication::create(['numero' => 'OF-024', 'bon_commande_id' => $bc->id, 'variante_id' => $v->id, 'statut' => 'en_fabrication', 'date_fin_prevue' => '2026-12-23']);
    }
}
