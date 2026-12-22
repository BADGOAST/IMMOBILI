<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// SOMMEIL-ERP v2 : schéma du dossier technique, adapté à MariaDB.
// Corrections du dossier intégrées : order_lines.stock_id/qty, purchase_orders.received_qty.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->string('initials', 4)->default('');
            $t->string('role', 20)->default('commercial'); // admin, atelier, commercial, achats
            $t->boolean('is_active')->default(true);
        });

        Schema::create('products', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('ref', 40)->unique();
            $t->string('name', 160);
            $t->string('category', 40); // Lit, Chevet, Armoire, Commode, Matelas
            $t->string('dimensions', 180)->default('');
            $t->string('finitions', 180)->default('');
            $t->string('obtention', 30)->default('Fabriqué'); // Fabriqué, Acheté/Revendu
            $t->unsignedInteger('lead_days')->default(0);
            $t->decimal('price_ht', 12, 2)->default(0);
            $t->softDeletes();
            $t->timestamps();
        });

        Schema::create('materials', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('ref', 40)->unique();
            $t->string('name', 160);
            $t->string('category', 60);
            $t->string('unit', 16);
            $t->decimal('cost_ht', 12, 2)->default(0);
            $t->string('supplier', 140)->default('');
            $t->softDeletes();
            $t->timestamps();
        });

        Schema::create('bom_items', function (Blueprint $t) {
            $t->id();
            $t->string('product_id', 40);
            $t->string('material_id', 40);
            $t->decimal('qty_per_unit', 10, 3);
            $t->string('unit', 16);
            $t->unique(['product_id', 'material_id']);
            $t->foreign('product_id')->references('id')->on('products')->cascadeOnDelete();
            $t->foreign('material_id')->references('id')->on('materials')->restrictOnDelete();
        });

        Schema::create('stock_items', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('kind', 20); // product, material
            $t->string('product_id', 40)->nullable();
            $t->string('material_id', 40)->nullable();
            $t->string('category', 60);
            $t->string('name', 160);
            $t->string('variant', 160)->default('');
            $t->decimal('available', 12, 2)->default(0);
            $t->decimal('reserved', 12, 2)->default(0);
            $t->decimal('incoming', 12, 2)->default(0);
            $t->string('incoming_ref', 40)->nullable();
            $t->decimal('threshold', 12, 2)->default(0);
            $t->string('unit', 16)->default('u');
            $t->string('obtention', 30)->default('Fabriqué'); // Fabriqué, Acheté/Revendu, Matière
            $t->string('supplier', 140)->default('');
            $t->timestamps();
            $t->index(['available', 'threshold']);
        });

        Schema::create('stock_movements', function (Blueprint $t) {
            $t->id();
            $t->string('stock_item_id', 40);
            $t->string('movement_type', 30); // RESERVE, RELEASE, PRODUCE_IN, PURCHASE_IN, ADJUST, SHIP_OUT
            $t->decimal('qty_delta', 12, 2);
            $t->string('ref_doc', 40)->nullable();
            $t->text('reason')->nullable();
            $t->foreignId('user_id')->nullable();
            $t->timestamp('created_at')->useCurrent();
            $t->foreign('stock_item_id')->references('id')->on('stock_items');
        });

        Schema::create('quotes', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('client', 160);
            $t->string('city', 80)->default('');
            $t->date('quote_date');
            $t->string('status', 25)->default('Brouillon'); // Brouillon, Envoyé, Accepté, Transformé, Refusé
            $t->decimal('total_ht', 12, 2)->default(0);
            $t->softDeletes();
            $t->timestamps();
        });

        Schema::create('quote_lines', function (Blueprint $t) {
            $t->id();
            $t->string('quote_id', 40);
            $t->string('stock_id', 40);
            $t->string('product_name', 160);
            $t->string('variant', 160)->default('');
            $t->unsignedInteger('qty');
            $t->decimal('unit_ht', 12, 2);
            $t->string('obtention', 30)->default('Fabriqué');
            $t->unsignedInteger('lead_days')->default(0);
            $t->foreign('quote_id')->references('id')->on('quotes')->cascadeOnDelete();
            $t->foreign('stock_id')->references('id')->on('stock_items');
        });

        Schema::create('orders', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('quote_id', 40)->nullable();
            $t->string('client', 160);
            $t->string('city', 80)->default('');
            $t->unsignedInteger('prod_delay_days')->default(0);
            $t->unsignedInteger('transport_delay_days')->default(2);
            $t->date('estimated_date');
            $t->date('actual_date')->nullable();
            $t->string('delay_reason', 120)->nullable();
            $t->string('delivery_status', 30)->default('En cours OF'); // En cours OF, Prêt à livrer, Livré, Livré avec retard
            $t->decimal('total_ttc', 12, 2)->default(0);
            $t->timestamps();
        });

        Schema::create('order_lines', function (Blueprint $t) {
            $t->id();
            $t->string('order_id', 40);
            $t->string('stock_id', 40)->nullable();
            $t->unsignedInteger('qty')->default(1);
            $t->string('label', 200);
            $t->string('note', 240)->nullable();
            $t->foreign('order_id')->references('id')->on('orders')->cascadeOnDelete();
        });

        Schema::create('production_orders', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('bcc_id', 40)->nullable();
            $t->string('stock_id', 40);
            $t->string('client', 160);
            $t->string('product_name', 160);
            $t->string('variant', 160)->default('');
            $t->unsignedInteger('qty');
            $t->unsignedInteger('lead_days')->default(5);
            $t->date('end_date');
            $t->string('bom_status', 40)->default('BOM OK');
            $t->string('status', 30)->default('Planifié'); // Planifié, En fabrication, Contrôle qualité, Terminé
            $t->softDeletes();
            $t->timestamps();
            $t->index('status');
        });

        Schema::create('purchase_orders', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('supplier', 160);
            $t->string('stock_id', 40);
            $t->string('item_name', 180);
            $t->string('item_type', 40); // Matière première, Produit revendu
            $t->decimal('qty', 12, 2);
            $t->decimal('received_qty', 12, 2)->default(0);
            $t->decimal('unit_cost_ht', 12, 2)->default(0);
            $t->date('expected_date');
            $t->timestamp('received_at')->nullable();
            $t->string('status', 25)->default('Brouillon'); // Brouillon, Commandé, En retard, Reçu
            $t->softDeletes();
            $t->timestamps();
        });

        Schema::create('invoices', function (Blueprint $t) {
            $t->string('id', 40)->primary();
            $t->string('bcc_id', 40);
            $t->string('client', 160);
            $t->string('trigger_mode', 40); // À la commande, À la validation, À la livraison, Acompte + solde
            $t->decimal('amount_ttc', 12, 2);
            $t->decimal('amount_paid', 12, 2)->default(0);
            $t->string('status', 20)->default('Émise'); // Émise, Partielle, Payée
            $t->date('issued_date');
            $t->softDeletes();
            $t->timestamps();
            $t->foreign('bcc_id')->references('id')->on('orders');
        });

        Schema::create('invoice_payments', function (Blueprint $t) {
            $t->id();
            $t->string('invoice_id', 40);
            $t->decimal('amount', 12, 2);
            $t->string('payment_method', 30); // Virement, Chèque, Carte, Espèces
            $t->string('reference', 80)->nullable();
            $t->timestamp('paid_at')->useCurrent();
            $t->foreign('invoice_id')->references('id')->on('invoices')->cascadeOnDelete();
        });

        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable();
            $t->string('entity_type', 40);
            $t->string('entity_id', 40);
            $t->string('action', 40);
            $t->json('payload')->nullable();
            $t->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        foreach (['audit_logs', 'invoice_payments', 'invoices', 'purchase_orders', 'production_orders', 'order_lines', 'orders',
            'quote_lines', 'quotes', 'stock_movements', 'stock_items', 'bom_items', 'materials', 'products'] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['initials', 'role', 'is_active']));
    }
};
