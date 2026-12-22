<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{PurchaseOrder, StockItem};
use App\Support\{Api, Present, Stock};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchasingController extends Controller
{
    // Un BA commandé dont la date prévue est passée devient « En retard »
    private function refreshLate(): void
    {
        PurchaseOrder::where('status', 'Commandé')->whereDate('expected_date', '<', now()->toDateString())->update(['status' => 'En retard']);
    }

    public function listBas(Request $request)
    {
        $this->refreshLate();
        $q = PurchaseOrder::query();
        if ($s = $request->query('status')) {
            $q->where('status', $s);
        }
        return Api::ok(Api::sort($q->get()->map(fn ($b) => Present::ba($b)), $request, 'id', 'desc'));
    }

    public function getBa(string $id)
    {
        $this->refreshLate();
        return Api::ok(Present::ba(Api::find(PurchaseOrder::class, $id)));
    }

    public function createBa(Request $request)
    {
        $d = Api::validate($request, ['supplier' => 'required|string|max:160', 'stockId' => 'required|exists:stock_items,id',
            'qty' => 'required|numeric|gt:0', 'unitCostHT' => 'required|numeric|min:0', 'expectedDate' => 'required|date_format:Y-m-d',
            'draft' => 'boolean']);
        $s = StockItem::find($d['stockId']);
        $ba = DB::transaction(fn () => Stock::createBa($s, $d['qty'], $d['supplier'], $d['unitCostHT'], $d['expectedDate'], ($d['draft'] ?? false) ? 'Brouillon' : 'Commandé'));
        Api::audit($request, 'ba', $ba->id, 'create', $d);
        return Api::ok(Present::ba($ba), null, 201);
    }

    public function updateBa(Request $request, string $id)
    {
        $b = Api::find(PurchaseOrder::class, $id);
        if ($b->status === 'Reçu') {
            Api::fail('BA_RECEIVED', 'Un bon reçu ne peut plus être modifié.', 409);
        }
        $d = Api::validate($request, ['expectedDate' => 'sometimes|date_format:Y-m-d', 'qty' => 'sometimes|numeric|gt:0',
            'unitCostHT' => 'sometimes|numeric|min:0', 'supplier' => 'sometimes|string|max:160']);
        DB::transaction(function () use ($b, $d) {
            if (isset($d['qty']) && $b->status !== 'Brouillon') {
                $s = StockItem::find($b->stock_id);
                $s->update(['incoming' => max(0, $s->incoming + $d['qty'] - $b->qty)]);
            }
            $map = ['expectedDate' => 'expected_date', 'unitCostHT' => 'unit_cost_ht'];
            $b->update(collect($d)->mapWithKeys(fn ($v, $k) => [$map[$k] ?? $k => $v])->all());
            if ($b->status === 'En retard' && $b->expected_date->gte(now()->startOfDay())) {
                $b->update(['status' => 'Commandé']);
            }
        });
        Api::audit($request, 'ba', $id, 'update', $d);
        return Api::ok(Present::ba($b->fresh()));
    }

    public function sendBa(Request $request, string $id)
    {
        $b = Api::find(PurchaseOrder::class, $id);
        if ($b->status !== 'Brouillon') {
            Api::fail('INVALID_TRANSITION', 'Seul un brouillon peut être envoyé.', 409);
        }
        DB::transaction(function () use ($b) {
            $b->update(['status' => 'Commandé']);
            $s = StockItem::find($b->stock_id);
            $s->update(['incoming' => $s->incoming + $b->qty, 'incoming_ref' => $b->id]);
        });
        Api::audit($request, 'ba', $id, 'send');
        // Pas encore d'envoi d'email réel : emailed=false tant qu'aucun serveur mail n'est configuré
        return Api::ok(['id' => $id, 'status' => 'Commandé', 'emailed' => false]);
    }

    // Réception (totale par défaut, ou partielle avec receivedQty)
    public function receiveBa(Request $request, string $id)
    {
        $b = Api::find(PurchaseOrder::class, $id);
        if (! in_array($b->status, ['Commandé', 'En retard'], true)) {
            Api::fail('INVALID_TRANSITION', 'Ce bon n\'est pas en attente de réception.', 409);
        }
        $rest = $b->qty - $b->received_qty;
        $d = Api::validate($request, ['receivedQty' => 'nullable|numeric|gt:0|max:'.$rest]);
        $qty = $d['receivedQty'] ?? $rest;
        $result = DB::transaction(function () use ($b, $qty, $request) {
            $s = StockItem::lockForUpdate()->find($b->stock_id);
            $wasCritical = $s->isCritical();
            $s->update(['available' => $s->available + $qty, 'incoming' => max(0, $s->incoming - $qty),
                'incoming_ref' => $s->incoming_ref === $b->id && $qty >= $b->qty - $b->received_qty ? null : $s->incoming_ref]);
            Stock::log($s, 'PURCHASE_IN', $qty, $b->id, null, $request->user()->id);
            $b->update(['received_qty' => $b->received_qty + $qty]);
            if ($b->received_qty >= $b->qty) {
                $b->update(['status' => 'Reçu', 'received_at' => now()]);
            }
            return ['id' => $b->id, 'status' => $b->status, 'receivedQty' => $b->received_qty, 'remainingQty' => max(0, $b->qty - $b->received_qty),
                'stockAvailable' => $s->available, 'alertCleared' => $wasCritical && ! $s->isCritical()];
        });
        Api::audit($request, 'ba', $id, 'receive', $result);
        return Api::ok($result);
    }

    public function softDeleteBa(Request $request, string $id)
    {
        $b = Api::find(PurchaseOrder::class, $id);
        if ($b->status === 'Reçu') {
            Api::fail('BA_RECEIVED', 'Un bon reçu ne peut pas être supprimé.', 409);
        }
        DB::transaction(function () use ($b) {
            if ($b->status !== 'Brouillon') {
                $s = StockItem::find($b->stock_id);
                $s?->update(['incoming' => max(0, $s->incoming - ($b->qty - $b->received_qty))]);
            }
            $b->delete();
        });
        Api::audit($request, 'ba', $id, 'delete');
        return Api::ok(['deleted' => true, 'id' => $id]);
    }

    public function restoreBa(Request $request, string $id)
    {
        $b = Api::find(PurchaseOrder::class, $id, true);
        DB::transaction(function () use ($b) {
            $b->restore();
            if ($b->status !== 'Brouillon') {
                $s = StockItem::find($b->stock_id);
                $s?->update(['incoming' => $s->incoming + ($b->qty - $b->received_qty)]);
            }
        });
        Api::audit($request, 'ba', $id, 'restore');
        return Api::ok(['id' => $id, 'restored' => true]);
    }
}
