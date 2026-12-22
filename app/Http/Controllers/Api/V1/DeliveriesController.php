<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{Order, StockItem};
use App\Support\{Api, Present, Stock};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DeliveriesController extends Controller
{
    public const REASONS = ['Retard fournisseur matière', 'Pic de charge atelier', 'Aléa transporteur', 'Report demandé par le client'];

    public function listDeliveries(Request $request)
    {
        $q = Order::with('lines');
        if ($s = $request->query('status')) {
            $q->where('delivery_status', $s);
        }
        return Api::ok(Api::sort($q->get()->map(fn ($o) => Present::order($o)), $request, 'estimatedDate', 'asc'));
    }

    public function getStats()
    {
        $orders = Order::all();
        $delivered = $orders->whereIn('delivery_status', ['Livré', 'Livré avec retard']);
        $onTime = $delivered->where('delivery_status', 'Livré')->count();
        return Api::ok([
            'onTimeRate' => $delivered->count() ? (int) round(100 * $onTime / $delivered->count()) : 100,
            'inProduction' => $orders->where('delivery_status', 'En cours OF')->count(),
            'readyToShip' => $orders->where('delivery_status', 'Prêt à livrer')->count(),
            'lateCount' => $delivered->where('delivery_status', 'Livré avec retard')->count(),
            'byReason' => $delivered->whereNotNull('delay_reason')->countBy('delay_reason'),
        ]);
    }

    public function getDelayReasons()
    {
        return Api::ok(self::REASONS);
    }

    // Clôture : sortie de stock (SHIP_OUT) des lignes réservées, statut Livré ou Livré avec retard
    public function closeDelivery(Request $request, string $bccId)
    {
        $o = Api::find(Order::class, $bccId)->load('lines');
        if (in_array($o->delivery_status, ['Livré', 'Livré avec retard'], true)) {
            Api::fail('ALREADY_DELIVERED', 'Cette commande est déjà livrée.', 409);
        }
        $d = Api::validate($request, ['actualDate' => 'required|date_format:Y-m-d', 'delayReason' => 'nullable|in:'.implode(',', self::REASONS)]);
        $late = $d['actualDate'] > $o->estimated_date->toDateString();
        if ($late && empty($d['delayReason'])) {
            Api::fail('DELAY_REASON_REQUIRED', 'Livraison en retard : indiquez un motif.', 422, ['delayReason' => ['Obligatoire en cas de retard']]);
        }
        DB::transaction(function () use ($o, $d, $late, $request) {
            foreach ($o->lines as $l) {
                if ($l->stock_id && $s = StockItem::lockForUpdate()->find($l->stock_id)) {
                    $out = min($l->qty, $s->available);
                    $s->update(['available' => $s->available - $out, 'reserved' => max(0, $s->reserved - $l->qty)]);
                    Stock::log($s, 'SHIP_OUT', -$out, $o->id, null, $request->user()->id);
                }
            }
            $o->update(['actual_date' => $d['actualDate'], 'delay_reason' => $late ? $d['delayReason'] : null,
                'delivery_status' => $late ? 'Livré avec retard' : 'Livré']);
        });
        Api::audit($request, 'order', $o->id, 'deliver', $d);
        $p = Present::order($o->fresh('lines'));
        return Api::ok(['id' => $o->id, 'deliveryStatus' => $p['deliveryStatus'], 'delayDays' => $p['delayDays']]);
    }
}
