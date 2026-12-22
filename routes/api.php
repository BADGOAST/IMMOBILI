<?php

use App\Http\Controllers\Api\V1\{AuthController as Auth, CatalogueController as Cat, DashboardController as Dash, DeliveriesController as Del,
    InvoicesController as Inv, ProductionController as Prod, PurchasingController as Buy, SalesController as Sales, StockController as Stock};
use App\Http\Middleware\{AllowRoles, ApiAuth, ForceJson};
use Illuminate\Support\Facades\Route;

// SOMMEIL-ERP v2 : /api/v1, mêmes routes que le routeur Express du dossier technique
$role = fn (string ...$roles) => AllowRoles::class.':'.implode(',', $roles);
$ALL = $role('admin', 'atelier', 'commercial', 'achats');

Route::prefix('v1')->middleware(ForceJson::class)->group(function () use ($role, $ALL) {
    // 1. Authentification (public sauf /me et /logout)
    Route::middleware('throttle:10,1')->group(function () {
        Route::post('auth/login', [Auth::class, 'login']);
        Route::post('auth/forgot-password', [Auth::class, 'forgotPassword']);
        Route::post('auth/reset-password', [Auth::class, 'resetPassword']);
    });
    Route::post('auth/refresh', [Auth::class, 'refresh']);

    Route::middleware(ApiAuth::class)->group(function () use ($role, $ALL) {
        Route::post('auth/logout', [Auth::class, 'logout']);
        Route::get('auth/me', [Auth::class, 'me']);

        // 2. Tableau de bord, notifications, recherche
        Route::middleware($ALL)->group(function () {
            Route::get('dashboard/summary', [Dash::class, 'getSummary']);
            Route::get('dashboard/series', [Dash::class, 'getSeries']);
            Route::get('dashboard/export-csv', [Dash::class, 'exportCsv']);
            Route::get('notifications', [Dash::class, 'getNotifications']);
            Route::get('search', [Dash::class, 'globalSearch']);
        });

        // 3. Catalogue, matières, nomenclature
        Route::get('products', [Cat::class, 'listProducts'])->middleware($ALL);
        Route::get('products/{id}', [Cat::class, 'getProduct'])->middleware($ALL);
        Route::post('products', [Cat::class, 'createProduct'])->middleware($role('admin', 'atelier'));
        Route::patch('products/{id}', [Cat::class, 'updateProduct'])->middleware($role('admin', 'atelier'));
        Route::delete('products/{id}', [Cat::class, 'softDeleteProduct'])->middleware($role('admin'));
        Route::post('products/{id}/restore', [Cat::class, 'restoreProduct'])->middleware($role('admin'));
        Route::get('products/{id}/bom', [Cat::class, 'getBom'])->middleware($ALL);
        Route::put('products/{id}/bom', [Cat::class, 'replaceBom'])->middleware($role('admin', 'atelier'));
        Route::get('materials', [Cat::class, 'listMaterials'])->middleware($ALL);
        Route::post('materials', [Cat::class, 'createMaterial'])->middleware($role('admin', 'achats'));
        Route::patch('materials/{id}', [Cat::class, 'updateMaterial'])->middleware($role('admin', 'achats'));
        Route::delete('materials/{id}', [Cat::class, 'softDeleteMaterial'])->middleware($role('admin', 'achats'));
        Route::post('materials/{id}/restore', [Cat::class, 'restoreMaterial'])->middleware($role('admin', 'achats'));

        // 4. Stocks et alertes
        Route::get('stock', [Stock::class, 'listStock'])->middleware($ALL);
        Route::get('stock/alerts', [Stock::class, 'listAlerts'])->middleware($ALL);
        Route::get('stock/{id}/movements', [Stock::class, 'listMovements'])->middleware($ALL);
        Route::patch('stock/{id}/threshold', [Stock::class, 'updateThreshold'])->middleware($role('admin', 'achats', 'atelier'));
        Route::post('stock/{id}/adjust', [Stock::class, 'adjustStock'])->middleware($role('admin', 'achats', 'atelier'));
        Route::post('stock/{id}/replenish', [Stock::class, 'replenishStock'])->middleware($role('admin', 'achats', 'atelier'));

        // 5. Ventes : devis et bons de commande client
        Route::middleware($role('admin', 'commercial'))->group(function () {
            Route::get('quotes', [Sales::class, 'listQuotes']);
            Route::get('quotes/{id}', [Sales::class, 'getQuote']);
            Route::post('quotes', [Sales::class, 'createQuote']);
            Route::patch('quotes/{id}', [Sales::class, 'updateQuote']);
            Route::patch('quotes/{id}/status', [Sales::class, 'updateQuoteStatus']);
            Route::post('quotes/{id}/convert-to-bcc', [Sales::class, 'convertQuoteToBcc']);
            Route::delete('quotes/{id}', [Sales::class, 'softDeleteQuote']);
            Route::post('quotes/{id}/restore', [Sales::class, 'restoreQuote']);
            Route::post('orders/{id}/generate-invoice', [Sales::class, 'generateInvoiceFromOrder']);
        });
        Route::get('orders', [Sales::class, 'listOrders'])->middleware($ALL);
        Route::get('orders/{id}', [Sales::class, 'getOrder'])->middleware($ALL);

        // 6. Atelier : ordres de fabrication
        Route::get('production-orders', [Prod::class, 'listOfs'])->middleware($ALL);
        Route::get('production-orders/{id}', [Prod::class, 'getOf'])->middleware($ALL);
        Route::middleware($role('admin', 'atelier'))->group(function () {
            Route::post('production-orders', [Prod::class, 'createOf']);
            Route::patch('production-orders/{id}/status', [Prod::class, 'moveOfStatus']);
            Route::post('production-orders/{id}/close', [Prod::class, 'closeOf']);
            Route::delete('production-orders/{id}', [Prod::class, 'softDeleteOf']);
            Route::post('production-orders/{id}/restore', [Prod::class, 'restoreOf']);
        });

        // 7. Achats fournisseurs : bons d'achat
        Route::get('purchase-orders', [Buy::class, 'listBas'])->middleware($role('admin', 'achats', 'atelier'));
        Route::get('purchase-orders/{id}', [Buy::class, 'getBa'])->middleware($role('admin', 'achats', 'atelier'));
        Route::middleware($role('admin', 'achats'))->group(function () {
            Route::post('purchase-orders', [Buy::class, 'createBa']);
            Route::patch('purchase-orders/{id}', [Buy::class, 'updateBa']);
            Route::post('purchase-orders/{id}/send', [Buy::class, 'sendBa']);
            Route::post('purchase-orders/{id}/receive', [Buy::class, 'receiveBa']);
            Route::delete('purchase-orders/{id}', [Buy::class, 'softDeleteBa']);
            Route::post('purchase-orders/{id}/restore', [Buy::class, 'restoreBa']);
        });

        // 8. Livraisons et écarts de délais
        Route::get('deliveries', [Del::class, 'listDeliveries'])->middleware($ALL);
        Route::get('deliveries/stats', [Del::class, 'getStats'])->middleware($ALL);
        Route::get('deliveries/delay-reasons', [Del::class, 'getDelayReasons'])->middleware($ALL);
        Route::post('deliveries/{bccId}/close', [Del::class, 'closeDelivery'])->middleware($role('admin', 'atelier'));

        // 9. Facturation et encaissements
        Route::middleware($role('admin', 'commercial'))->group(function () {
            Route::get('invoices', [Inv::class, 'listInvoices']);
            Route::get('invoices/stats', [Inv::class, 'getStats']);
            Route::get('invoices/{id}', [Inv::class, 'getInvoice']);
            Route::post('invoices', [Inv::class, 'createInvoice']);
            Route::get('invoices/{id}/pdf', [Inv::class, 'streamPdf']);
        });
        Route::middleware($role('admin'))->group(function () {
            Route::post('invoices/{id}/payments', [Inv::class, 'addPayment']);
            Route::patch('invoices/{id}/status', [Inv::class, 'updateStatus']);
            Route::delete('invoices/{id}', [Inv::class, 'softDeleteInvoice']);
            Route::post('invoices/{id}/restore', [Inv::class, 'restoreInvoice']);
        });
    });
});
