<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

use App\Http\Controllers\Api;
use App\Models\{BonCommande, OrdreFabrication, MatierePremiere, Stock};

Route::apiResource('produits', Api\ProduitController::class)->parameters(['produits' => 'item']);
Route::apiResource('variantes', Api\VarianteController::class)->parameters(['variantes' => 'item']);
Route::apiResource('matieres', Api\MatierePremiereController::class)->parameters(['matieres' => 'item']);
Route::apiResource('stocks', Api\StockController::class)->parameters(['stocks' => 'item']);
Route::apiResource('devis', Api\DevisController::class)->parameters(['devis' => 'item']);
Route::apiResource('commandes', Api\BonCommandeController::class)->parameters(['commandes' => 'item']);
Route::apiResource('ordres-fabrication', Api\OrdreFabricationController::class)->parameters(['ordres-fabrication' => 'item']);
Route::apiResource('achats', Api\AchatFournisseurController::class)->parameters(['achats' => 'item']);
Route::apiResource('factures', Api\FactureController::class)->parameters(['factures' => 'item']);

Route::get('dashboard', function () {
    $alertes = MatierePremiere::all()->filter(function ($m) {
        $s = Stock::where('type_article', 'matiere')->where('article_id', $m->id)->first();
        $m->stock = $s?->quantite_disponible ?? 0;
        return $m->stock <= $m->seuil_alerte;
    })->values();
    return [
        'commandes_actives' => BonCommande::whereNotIn('statut', ['livre', 'annule'])->count(),
        'of_en_cours' => OrdreFabrication::where('statut', 'en_fabrication')->count(),
        'alertes_stock' => $alertes,
    ];
});
