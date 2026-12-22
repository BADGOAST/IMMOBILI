<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{Order, ProductionOrder, StockItem};
use App\Support\{Api, Present, Stock};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductionController extends Controller
{
    public const COLUMNS = ['Planifié', 'En fabrication', 'Contrôle qualité', 'Terminé'];

    public function listOfs(Request $request)
    {
        $q = ProductionOrder::query();
        if ($s = $request->query('status')) {
            $q->where('status', $s);
        }
        return Api::ok(Api::sort($q->get()->map(fn ($o) => Present::of($o)), $request, 'id', 'desc'));
    }

    public function getOf(string $id)
    {
        $of = Api::find(ProductionOrder::class, $id);
        return Api::ok(Present::of($of) + ['bomNeeds' => Stock::bomNeeds(StockItem::find($of->stock_id), $of->qty)]);
    }

    public function createOf(Request $request)
    {
        $d = Api::validate($request, ['stockId' => 'required|exists:stock_items,id', 'client' => 'required|string|max:160',
            'qty' => 'required|integer|min:1', 'leadDays' => 'nullable|integer|min:0', 'bccId' => 'nullable|exists:orders,id']);
        $s = StockItem::find($d['stockId']);
        if ($s->kind !== 'product') {
            Api::fail('NOT_MANUFACTURABLE', 'Un OF ne peut porter que sur un produit fini.', 422);
        }
        $of = DB::transaction(fn () => Stock::createOf($s, $d['qty'], $d['client'], $d['bccId'] ?? null, $d['leadDays'] ?? null, $request->user()->id));
        Api::audit($request, 'of', $of->id, 'create', $d);
        return Api::ok(Present::of($of), null, 201);
    }

    // Glisser-déposer du Kanban (la colonne « Terminé » passe par /close)
    public function moveOfStatus(Request $request, string $id)
    {
        $of = Api::find(ProductionOrder::class, $id);
        $d = Api::validate($request, ['status' => 'required|in:Planifié,En fabrication,Contrôle qualité']);
        if ($of->status === 'Terminé') {
            Api::fail('OF_CLOSED', 'Cet OF est déjà terminé.', 409);
        }
        $of->update(['status' => $d['status']]);
        Api::audit($request, 'of', $id, 'status', $d);
        return Api::ok(['id' => $id, 'status' => $of->status]);
    }

    // Clôture : produit en stock (+ réservé pour le BCC), matières consommées, BCC « Prêt à livrer » si tous ses OF sont finis
    public function closeOf(Request $request, string $id)
    {
        $of = Api::find(ProductionOrder::class, $id);
        if ($of->status === 'Terminé') {
            Api::fail('OF_CLOSED', 'Cet OF est déjà terminé.', 409);
        }
        $result = DB::transaction(function () use ($of, $request) {
            $uid = $request->user()->id;
            $s = StockItem::lockForUpdate()->find($of->stock_id);
            foreach (Stock::bomNeeds($s, $of->qty) as $need) {
                if ($need['stockId'] && $ms = StockItem::lockForUpdate()->find($need['stockId'])) {
                    $used = min($need['required'], $ms->available);
                    $ms->update(['available' => $ms->available - $used]);
                    Stock::log($ms, 'ADJUST', -$used, $of->id, 'Consommation OF', $uid);
                }
            }
            $s->update(['available' => $s->available + $of->qty, 'incoming' => max(0, $s->incoming - $of->qty),
                'incoming_ref' => $s->incoming_ref === $of->id ? null : $s->incoming_ref]);
            Stock::log($s, 'PRODUCE_IN', $of->qty, $of->id, null, $uid);
            $updated = null;
            if ($of->bcc_id && $order = Order::find($of->bcc_id)) {
                $s->update(['reserved' => $s->reserved + $of->qty]);
                Stock::log($s, 'RESERVE', -$of->qty, $order->id, null, $uid);
                $of->update(['status' => 'Terminé']);
                $open = ProductionOrder::where('bcc_id', $order->id)->where('status', '!=', 'Terminé')->count();
                if ($open === 0 && $order->delivery_status === 'En cours OF') {
                    $order->update(['delivery_status' => 'Prêt à livrer']);
                }
                $updated = ['id' => $order->id, 'deliveryStatus' => $order->delivery_status];
            }
            $of->update(['status' => 'Terminé']);
            return ['ofId' => $of->id, 'status' => 'Terminé', 'stockDelta' => $of->qty, 'updatedBcc' => $updated];
        });
        Api::audit($request, 'of', $id, 'close', $result);
        return Api::ok($result);
    }

    public function softDeleteOf(Request $request, string $id)
    {
        $of = Api::find(ProductionOrder::class, $id);
        if ($of->status === 'Terminé') {
            Api::fail('OF_CLOSED', 'Un OF terminé ne peut pas être supprimé.', 409);
        }
        DB::transaction(function () use ($of) {
            $s = StockItem::find($of->stock_id);
            $s?->update(['incoming' => max(0, $s->incoming - $of->qty)]);
            $of->delete();
        });
        Api::audit($request, 'of', $id, 'delete');
        return Api::ok(['deleted' => true, 'id' => $id]);
    }

    public function restoreOf(Request $request, string $id)
    {
        $of = Api::find(ProductionOrder::class, $id, true);
        DB::transaction(function () use ($of) {
            $of->restore();
            $s = StockItem::find($of->stock_id);
            $s?->update(['incoming' => $s->incoming + $of->qty]);
        });
        Api::audit($request, 'of', $id, 'restore');
        return Api::ok(['id' => $id, 'restored' => true]);
    }
}
