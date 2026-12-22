<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('produits', function (Blueprint $t) {
            $t->id();
            $t->string('reference', 50)->unique();
            $t->string('nom', 150);
            $t->enum('categorie', ['lit', 'chevet', 'armoire', 'commode', 'matelas']);
            $t->enum('mode_obtention', ['fabrique', 'achete'])->default('fabrique');
            $t->decimal('prix_ht', 10, 2)->default(0);
            $t->integer('delai_production_jours')->default(0);
            $t->timestamps();
        });

        Schema::create('variantes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('produit_id')->constrained('produits')->cascadeOnDelete();
            $t->string('dimensions', 60);
            $t->string('finition', 80);
            $t->decimal('supplement_prix_ht', 10, 2)->default(0);
            $t->integer('supplement_delai_jours')->default(0);
            $t->timestamps();
        });

        Schema::create('matieres_premieres', function (Blueprint $t) {
            $t->id();
            $t->string('code', 50)->unique();
            $t->string('nom', 150);
            $t->string('unite', 30);
            $t->decimal('seuil_alerte', 10, 2)->default(0);
            $t->integer('delai_fournisseur_jours')->default(3);
            $t->timestamps();
        });

        Schema::create('stocks', function (Blueprint $t) {
            $t->id();
            $t->enum('type_article', ['variante', 'matiere']);
            $t->unsignedBigInteger('article_id');
            $t->decimal('quantite_disponible', 10, 2)->default(0);
            $t->decimal('quantite_reservee', 10, 2)->default(0);
            $t->decimal('quantite_en_cours', 10, 2)->default(0);
            $t->timestamps();
        });

        Schema::create('devis', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 40)->unique();
            $t->string('client_nom', 150);
            $t->enum('statut', ['brouillon', 'envoye', 'accepte', 'refuse'])->default('brouillon');
            $t->decimal('montant_ht', 10, 2)->default(0);
            $t->decimal('tva_taux', 5, 2)->default(20);
            $t->decimal('montant_ttc', 10, 2)->default(0);
            $t->date('date_creation');
            $t->timestamps();
        });

        Schema::create('bons_commande', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 40)->unique();
            $t->foreignId('devis_id')->nullable()->constrained('devis');
            $t->string('client_nom', 150);
            $t->enum('statut', ['valide', 'en_production', 'pret_livraison', 'livre', 'annule'])->default('valide');
            $t->integer('delai_production_estime_jours')->default(0);
            $t->integer('delai_livraison_estime_jours')->default(0);
            $t->date('date_livraison_prevue')->nullable();
            $t->date('date_livraison_reelle')->nullable();
            $t->timestamps();
        });

        Schema::create('ordres_fabrication', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 40)->unique();
            $t->foreignId('bon_commande_id')->nullable()->constrained('bons_commande');
            $t->foreignId('variante_id')->constrained('variantes');
            $t->integer('quantite')->default(1);
            $t->enum('statut', ['planifie', 'en_fabrication', 'controle_qualite', 'termine'])->default('planifie');
            $t->integer('delai_estime_jours')->default(0);
            $t->date('date_debut')->nullable();
            $t->date('date_fin_prevue')->nullable();
            $t->date('date_fin_reelle')->nullable();
            $t->timestamps();
        });

        Schema::create('achats_fournisseurs', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 40)->unique();
            $t->string('fournisseur_nom', 150);
            $t->foreignId('matiere_id')->constrained('matieres_premieres');
            $t->decimal('quantite', 10, 2);
            $t->decimal('cout_unitaire', 10, 2);
            $t->integer('delai_livraison_jours')->default(3);
            $t->enum('statut', ['commande', 'recu', 'en_retard'])->default('commande');
            $t->timestamps();
        });

        Schema::create('factures', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 40)->unique();
            $t->foreignId('bon_commande_id')->constrained('bons_commande');
            $t->decimal('montant_ttc', 10, 2);
            $t->enum('statut', ['emise', 'payee_partiellement', 'payee', 'annulee'])->default('emise');
            $t->date('date_emission');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['factures', 'achats_fournisseurs', 'ordres_fabrication', 'bons_commande', 'devis',
                  'stocks', 'matieres_premieres', 'variantes', 'produits'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
