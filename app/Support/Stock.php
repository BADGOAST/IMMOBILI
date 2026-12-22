<?php

namespace App\Support;

use App\Models\{Material, Product, ProductionOrder, PurchaseOrder, StockItem, StockMovement};

// Règles de stock partagées par les contrôleurs (réservations, OF, BA, livraisons).
class Stock
{
    public static function log(StockItem $s, string $type, float $delta, ?string $ref, ?string $reason = null, ?int $userId = null): void
    {
        StockMovement::create(['stock_item_id' => $s->id, 'movement_type' => $type, 'qty_delta' => $delta, 'ref_doc' => $ref, 'reason' => $reason, 'user_id' => $userId, 'created_at' => now()]);
    }

    public static function free(StockItem $s): float
    {
        return max(0, $s->available - $s->reserved);
    }

    // Besoins matière d'un OF : [{materialId, name, required, available}]
    public static function bomNeeds(StockItem $s, int $qty): array
    {
        $product = $s->product_id ? Product::with('bom.material')->find($s->product_id) : null;
        if (! $product) {
            return [];
        }
        return $product->bom->map(function ($b) use ($qty) {
            $ms = StockItem::where('material_id', $b->material_id)->first();
            return ['materialId' => $b->material_id, 'name' => $b->material?->name, 'unit' => $b->unit,
                'required' => round($b->qty_per_unit * $qty, 3), 'available' => $ms ? self::free($ms) : 0, 'stockId' => $ms?->id];
        })->values()->all();
    }

    public static function bomStatus(array $needs): string
    {
        foreach ($needs as $n) {
            if ($n['required'] > $n['available']) {
                return 'Manque matière';
            }
        }
        return 'BOM OK';
    }

    public static function createOf(StockItem $s, int $qty, string $client, ?string $bccId, ?int $leadDays, ?int $userId): ProductionOrder
    {
        $lead = $leadDays ?? (Product::find($s->product_id)?->lead_days ?? 5);
        $of = ProductionOrder::create([
            'id' => Api::nextId('production_orders', 'OF-'.Api::year().'-', 3), 'bcc_id' => $bccId, 'stock_id' => $s->id, 'client' => $client,
            'product_name' => $s->name, 'variant' => $s->variant, 'qty' => $qty, 'lead_days' => $lead,
            'end_date' => now()->addDays($lead)->toDateString(), 'bom_status' => self::bomStatus(self::bomNeeds($s, $qty)), 'status' => 'Planifié',
        ]);
        $s->update(['incoming' => $s->incoming + $qty, 'incoming_ref' => $of->id]);
        return $of;
    }

    public static function createBa(StockItem $s, float $qty, ?string $supplier, ?float $unitCost, ?string $expected, string $status, ?int $leadDays = null): PurchaseOrder
    {
        $material = $s->material_id ? Material::find($s->material_id) : null;
        $product = $s->product_id ? Product::find($s->product_id) : null;
        $ba = PurchaseOrder::create([
            'id' => Api::nextId('purchase_orders', 'BA-'.Api::year().'-', 3), 'supplier' => $supplier ?: ($s->supplier ?: 'Fournisseur à définir'),
            'stock_id' => $s->id, 'item_name' => $s->name.($s->unit && $s->kind === 'material' ? " ({$s->unit})" : ''),
            'item_type' => $s->kind === 'material' ? 'Matière première' : 'Produit revendu', 'qty' => $qty, 'received_qty' => 0,
            'unit_cost_ht' => $unitCost ?? ($material?->cost_ht ?? round(($product?->price_ht ?? 0) * 0.6, 2)),
            'expected_date' => $expected ?? now()->addDays($leadDays ?? 7)->toDateString(), 'status' => $status,
        ]);
        if ($status !== 'Brouillon') {
            $s->update(['incoming' => $s->incoming + $qty, 'incoming_ref' => $ba->id]);
        }
        return $ba;
    }
}
