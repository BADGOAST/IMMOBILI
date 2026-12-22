<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{Product, StockItem, StockMovement};
use App\Support\{Api, Present, Stock};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
{
    public function listStock(Request $request)
    {
        $q = StockItem::query();
        if ($k = $request->query('kind')) {
            $q->where('kind', $k);
        }
        $rows = $q->get();
        if (filter_var($request->query('criticalOnly', false), FILTER_VALIDATE_BOOLEAN)) {
            $rows = $rows->filter->isCritical();
        }
        return Api::ok(Api::sort($rows->map(fn ($s) => Present::stock($s)), $request, 'id'));
    }

    public function listAlerts()
    {
        $items = StockItem::all()->filter->isCritical()->map(fn ($s) => Present::stock($s))->values();
        return Api::ok(['count' => $items->count(), 'items' => $items]);
    }

    public function listMovements(string $id)
    {
        Api::find(StockItem::class, $id);
        $rows = StockMovement::where('stock_item_id', $id)->orderByDesc('id')->get()->map(fn ($m) => [
            'type' => $m->movement_type, 'qtyDelta' => $m->qty_delta, 'refDoc' => $m->ref_doc, 'reason' => $m->reason, 'createdAt' => $m->created_at?->toIso8601String(),
        ]);
        return Api::ok($rows);
    }

    public function updateThreshold(Request $request, string $id)
    {
        $s = Api::find(StockItem::class, $id);
        $d = Api::validate($request, ['threshold' => 'required|numeric|min:0']);
        $s->update(['threshold' => $d['threshold']]);
        Api::audit($request, 'stock', $id, 'threshold', $d);
        return Api::ok(['id' => $id, 'threshold' => $s->threshold, 'isCritical' => $s->isCritical()]);
    }

    public function adjustStock(Request $request, string $id)
    {
        $s = Api::find(StockItem::class, $id);
        $d = Api::validate($request, ['delta' => 'required|numeric|not_in:0', 'reason' => 'required|string|max:240']);
        if ($s->available + $d['delta'] < 0) {
            Api::fail('STOCK_NEGATIVE', 'Le stock disponible ne peut pas devenir négatif.', 422, ['delta' => ['Résultat < 0']]);
        }
        DB::transaction(function () use ($s, $d, $request) {
            $s->update(['available' => $s->available + $d['delta']]);
            Stock::log($s, 'ADJUST', $d['delta'], null, $d['reason'], $request->user()->id);
        });
        return Api::ok(['id' => $id, 'available' => $s->available, 'isCritical' => $s->isCritical()]);
    }

    // Réapprovisionner : OF si le produit est fabriqué, sinon bon d'achat fournisseur
    public function replenishStock(Request $request, string $id)
    {
        $s = Api::find(StockItem::class, $id);
        $d = Api::validate($request, ['qty' => 'required|numeric|gt:0']);
        $result = DB::transaction(function () use ($s, $d, $request) {
            if ($s->kind === 'product' && $s->obtention === 'Fabriqué') {
                $of = Stock::createOf($s, (int) ceil($d['qty']), 'Stock atelier', null, null, $request->user()->id);
                return ['createdType' => 'OF', 'ref' => $of->id];
            }
            $lead = $s->product_id ? Product::find($s->product_id)?->lead_days : null;
            $ba = Stock::createBa($s, $d['qty'], null, null, null, 'Commandé', $lead ?: 7);
            return ['createdType' => 'BA', 'ref' => $ba->id];
        });
        Api::audit($request, 'stock', $id, 'replenish', $result);
        return Api::ok($result + ['stockIncoming' => $s->fresh()->incoming], null, 201);
    }
}
