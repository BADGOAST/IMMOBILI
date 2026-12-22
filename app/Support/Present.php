<?php

namespace App\Support;

use App\Models\{Invoice, Material, Order, Product, ProductionOrder, PurchaseOrder, Quote, StockItem};

// Transforme les lignes de la base (snake_case) en JSON attendu par les pages React (camelCase).
class Present
{
    public static function product(Product $p): array
    {
        return [
            'id' => $p->id, 'ref' => $p->ref, 'name' => $p->name, 'category' => $p->category,
            'dimensions' => $p->dimensions, 'finitions' => $p->finitions, 'obtention' => $p->obtention,
            'leadDays' => $p->lead_days, 'priceHT' => $p->price_ht,
            'bom' => $p->bom->map(fn ($b) => self::bomItem($b))->values(),
        ];
    }

    public static function bomItem($b): array
    {
        return ['materialId' => $b->material_id, 'name' => $b->material?->name, 'qty' => $b->qty_per_unit, 'unit' => $b->unit];
    }

    public static function material(Material $m): array
    {
        return ['id' => $m->id, 'ref' => $m->ref, 'name' => $m->name, 'category' => $m->category, 'unit' => $m->unit, 'costHT' => $m->cost_ht, 'supplier' => $m->supplier];
    }

    public static function stock(StockItem $s): array
    {
        return [
            'id' => $s->id, 'kind' => $s->kind, 'productId' => $s->product_id, 'materialId' => $s->material_id,
            'category' => $s->category, 'name' => $s->name, 'variant' => $s->variant,
            'available' => $s->available, 'reserved' => $s->reserved, 'incoming' => $s->incoming, 'incomingRef' => $s->incoming_ref,
            'threshold' => $s->threshold, 'unit' => $s->unit, 'obtention' => $s->obtention, 'supplier' => $s->supplier,
            'isCritical' => $s->isCritical(),
        ];
    }

    public static function quote(Quote $q): array
    {
        return [
            'id' => $q->id, 'client' => $q->client, 'city' => $q->city, 'date' => $q->quote_date?->toDateString(),
            'status' => $q->status, 'totalHT' => $q->total_ht,
            'lines' => $q->lines->map(fn ($l) => [
                'stockId' => $l->stock_id, 'productName' => $l->product_name, 'variant' => $l->variant, 'qty' => $l->qty,
                'unitHT' => $l->unit_ht, 'obtention' => $l->obtention, 'leadDays' => $l->lead_days,
            ])->values(),
        ];
    }

    public static function order(Order $o): array
    {
        $delay = ($o->actual_date && $o->estimated_date) ? max(0, $o->estimated_date->diffInDays($o->actual_date, false)) : 0;
        return [
            'id' => $o->id, 'quoteId' => $o->quote_id, 'client' => $o->client, 'city' => $o->city,
            'prodDelay' => $o->prod_delay_days, 'transportDelay' => $o->transport_delay_days,
            'estimatedDate' => $o->estimated_date?->toDateString(), 'actualDate' => $o->actual_date?->toDateString(),
            'delayDays' => (int) $delay, 'delayReason' => $o->delay_reason, 'deliveryStatus' => $o->delivery_status,
            'totalTTC' => $o->total_ttc,
            'lines' => $o->lines->map(fn ($l) => ['label' => $l->label, 'note' => $l->note, 'stockId' => $l->stock_id, 'qty' => (int) $l->qty])->values(),
        ];
    }

    public static function of(ProductionOrder $o): array
    {
        return [
            'id' => $o->id, 'bccId' => $o->bcc_id, 'stockId' => $o->stock_id, 'client' => $o->client,
            'productName' => $o->product_name, 'variant' => $o->variant, 'qty' => $o->qty, 'leadDays' => $o->lead_days,
            'endDate' => $o->end_date?->toDateString(), 'bomStatus' => $o->bom_status, 'status' => $o->status,
        ];
    }

    public static function ba(PurchaseOrder $b): array
    {
        return [
            'id' => $b->id, 'supplier' => $b->supplier, 'stockId' => $b->stock_id, 'itemName' => $b->item_name, 'itemType' => $b->item_type,
            'qty' => $b->qty, 'receivedQty' => $b->received_qty, 'unitCostHT' => $b->unit_cost_ht, 'totalHT' => round($b->qty * $b->unit_cost_ht, 2),
            'expectedDate' => $b->expected_date?->toDateString(), 'receivedAt' => $b->received_at?->toIso8601String(), 'status' => $b->status,
        ];
    }

    public static function invoice(Invoice $i, bool $withPayments = false): array
    {
        $data = [
            'id' => $i->id, 'bccId' => $i->bcc_id, 'client' => $i->client, 'trigger' => $i->trigger_mode,
            'amountTTC' => $i->amount_ttc, 'amountPaid' => $i->amount_paid, 'status' => $i->status, 'date' => $i->issued_date?->toDateString(),
        ];
        if ($withPayments) {
            $data['payments'] = $i->payments->map(fn ($p) => ['amount' => $p->amount, 'method' => $p->payment_method, 'reference' => $p->reference, 'paidAt' => $p->paid_at?->toIso8601String()])->values();
        }
        return $data;
    }
}
