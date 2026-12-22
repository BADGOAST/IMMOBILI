<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{Invoice, Order, OrderLine, Product, Quote, QuoteLine, StockItem};
use App\Support\{Api, Present, Stock};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SalesController extends Controller
{
    public const TVA = 0.20;

    // ----- Devis -----
    public function listQuotes(Request $request)
    {
        $q = Quote::with('lines');
        if ($s = $request->query('status')) {
            $q->where('status', $s);
        }
        return Api::ok(Api::sort($q->get()->map(fn ($x) => Present::quote($x)), $request, 'id', 'desc'));
    }

    public function getQuote(string $id)
    {
        return Api::ok(Present::quote(Api::find(Quote::class, $id)->load('lines')));
    }

    private function lineRules(string $presence): array
    {
        return ['lines' => "$presence|array|min:1", 'lines.*.stockId' => 'required|exists:stock_items,id',
            'lines.*.qty' => 'required|integer|min:1', 'lines.*.unitHT' => 'nullable|numeric|min:0'];
    }

    private function writeLines(Quote $q, array $lines): void
    {
        QuoteLine::where('quote_id', $q->id)->delete();
        $total = 0;
        foreach ($lines as $l) {
            $s = StockItem::find($l['stockId']);
            $p = $s->product_id ? Product::withTrashed()->find($s->product_id) : null;
            $unit = $l['unitHT'] ?? ($p?->price_ht ?? 0);
            QuoteLine::create(['quote_id' => $q->id, 'stock_id' => $s->id, 'product_name' => $s->name, 'variant' => $s->variant,
                'qty' => $l['qty'], 'unit_ht' => $unit, 'obtention' => $s->obtention, 'lead_days' => $p?->lead_days ?? 0]);
            $total += $unit * $l['qty'];
        }
        $q->update(['total_ht' => round($total, 2)]);
    }

    public function createQuote(Request $request)
    {
        $d = Api::validate($request, ['client' => 'required|string|max:160', 'city' => 'required|string|max:80'] + $this->lineRules('required'));
        $q = DB::transaction(function () use ($d, $request) {
            $q = Quote::create(['id' => Api::nextId('quotes', 'DEV-'.Api::year().'-', 3), 'client' => $d['client'], 'city' => $d['city'],
                'quote_date' => now()->toDateString(), 'status' => 'Brouillon']);
            $this->writeLines($q, $d['lines']);
            Api::audit($request, 'quote', $q->id, 'create', $d);
            return $q;
        });
        return Api::ok(Present::quote($q->fresh('lines')), null, 201);
    }

    public function updateQuote(Request $request, string $id)
    {
        $q = Api::find(Quote::class, $id);
        if (! in_array($q->status, ['Brouillon', 'Envoyé'], true)) {
            Api::fail('QUOTE_LOCKED', "Un devis « {$q->status} » ne peut plus être modifié.", 409);
        }
        $d = Api::validate($request, ['client' => 'sometimes|string|max:160', 'city' => 'sometimes|string|max:80'] + $this->lineRules('sometimes'));
        DB::transaction(function () use ($q, $d, $request) {
            $q->update(collect($d)->only(['client', 'city'])->all());
            if (isset($d['lines'])) {
                $this->writeLines($q, $d['lines']);
            }
            Api::audit($request, 'quote', $q->id, 'update', $d);
        });
        return Api::ok(Present::quote($q->fresh('lines')));
    }

    public function updateQuoteStatus(Request $request, string $id)
    {
        $q = Api::find(Quote::class, $id);
        $d = Api::validate($request, ['status' => 'required|in:Envoyé,Accepté,Refusé']);
        $allowed = ['Brouillon' => ['Envoyé', 'Accepté', 'Refusé'], 'Envoyé' => ['Accepté', 'Refusé']];
        if (! in_array($d['status'], $allowed[$q->status] ?? [], true)) {
            Api::fail('INVALID_TRANSITION', "Passage « {$q->status} » → « {$d['status']} » impossible.", 409);
        }
        $q->update(['status' => $d['status']]);
        Api::audit($request, 'quote', $id, 'status', $d);
        return Api::ok(['id' => $id, 'status' => $q->status]);
    }

    // Devis accepté → BCC : réserve le stock libre, lance un OF (fabriqué) ou un BA (revendu) pour le manque
    public function convertQuoteToBcc(Request $request, string $id)
    {
        $q = Api::find(Quote::class, $id)->load('lines');
        if ($q->status !== 'Accepté') {
            Api::fail('QUOTE_NOT_ACCEPTED', 'Seul un devis accepté peut devenir un bon de commande.', 409);
        }
        $result = DB::transaction(function () use ($q, $request) {
            $orderId = Api::nextId('orders', 'BCC-'.Api::year().'-', 3);
            $ofs = $bas = [];
            $prodDelay = 0;
            $order = Order::create(['id' => $orderId, 'quote_id' => $q->id, 'client' => $q->client, 'city' => $q->city,
                'prod_delay_days' => 0, 'transport_delay_days' => 2, 'estimated_date' => now()->toDateString(), 'total_ttc' => round($q->total_ht * (1 + self::TVA), 2), 'delivery_status' => 'Prêt à livrer']);
            foreach ($q->lines as $l) {
                $s = StockItem::lockForUpdate()->find($l->stock_id);
                $reserve = min($l->qty, Stock::free($s));
                if ($reserve > 0) {
                    $s->update(['reserved' => $s->reserved + $reserve]);
                    Stock::log($s, 'RESERVE', -$reserve, $orderId, null, $request->user()->id);
                }
                $missing = $l->qty - $reserve;
                $note = 'En stock';
                if ($missing > 0) {
                    $prodDelay = max($prodDelay, $l->lead_days);
                    if ($s->obtention === 'Fabriqué') {
                        $of = Stock::createOf($s, (int) $missing, $q->client, $orderId, $l->lead_days ?: null, $request->user()->id);
                        $ofs[] = $note = $of->id;
                    } else {
                        $ba = Stock::createBa($s, $missing, null, null, null, 'Commandé', $l->lead_days ?: 7);
                        $bas[] = $note = $ba->id;
                    }
                }
                OrderLine::create(['order_id' => $orderId, 'stock_id' => $s->id, 'qty' => $l->qty,
                    'label' => trim($l->product_name.($l->variant ? ' · '.$l->variant : '')).' × '.$l->qty, 'note' => $note]);
            }
            $order->update(['prod_delay_days' => $prodDelay, 'estimated_date' => now()->addDays($prodDelay + $order->transport_delay_days)->toDateString(),
                'delivery_status' => ($ofs || $bas) ? 'En cours OF' : 'Prêt à livrer']);
            $q->update(['status' => 'Transformé']);
            Api::audit($request, 'quote', $q->id, 'convert', ['order' => $orderId]);
            return ['order' => Present::order($order->fresh('lines')), 'createdOfs' => $ofs, 'createdBas' => $bas];
        });
        return Api::ok($result, null, 201);
    }

    public function softDeleteQuote(Request $request, string $id)
    {
        $q = Api::find(Quote::class, $id);
        if ($q->status === 'Transformé') {
            Api::fail('QUOTE_LOCKED', 'Un devis transformé en BCC ne peut pas être supprimé.', 409);
        }
        $q->delete();
        Api::audit($request, 'quote', $id, 'delete');
        return Api::ok(['deleted' => true, 'id' => $id]);
    }

    public function restoreQuote(Request $request, string $id)
    {
        Api::find(Quote::class, $id, true)->restore();
        Api::audit($request, 'quote', $id, 'restore');
        return Api::ok(['id' => $id, 'restored' => true]);
    }

    // ----- Bons de commande client (BCC) -----
    public function listOrders(Request $request)
    {
        $q = Order::with('lines');
        if ($s = $request->query('deliveryStatus')) {
            $q->where('delivery_status', $s);
        }
        return Api::ok(Api::sort($q->get()->map(fn ($o) => Present::order($o)), $request, 'id', 'desc'));
    }

    public function getOrder(string $id)
    {
        return Api::ok(Present::order(Api::find(Order::class, $id)->load('lines')));
    }

    public function generateInvoiceFromOrder(Request $request, string $id)
    {
        $o = Api::find(Order::class, $id);
        $d = Api::validate($request, ['trigger' => 'nullable|in:À la commande,À la validation,À la livraison,Acompte + solde']);
        if (Invoice::where('bcc_id', $o->id)->exists()) {
            Api::fail('INVOICE_EXISTS', "Une facture existe déjà pour {$o->id}.", 409);
        }
        $inv = InvoicesController::make($request, $o, $d['trigger'] ?? 'À la livraison', $o->total_ttc);
        return Api::ok(Present::invoice($inv), null, 201);
    }
}
