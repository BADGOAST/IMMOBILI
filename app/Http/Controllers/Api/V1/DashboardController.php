<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{Invoice, InvoicePayment, Material, Order, Product, ProductionOrder, PurchaseOrder, Quote, StockItem, StockMovement};
use App\Support\{Api, Present};
use Carbon\Carbon;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    private const MONTHS = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];

    // atelier et achats ne voient pas les montants financiers (dossier technique, point « fuite de données »)
    private function seesMoney(Request $request): bool
    {
        return in_array($request->user()->role, ['admin', 'commercial'], true);
    }

    public function getSummary(Request $request)
    {
        $orders = Order::all();
        $data = [
            'activeOrders' => $orders->whereNotIn('delivery_status', ['Livré', 'Livré avec retard'])->count(),
            'completedOfs' => ProductionOrder::where('status', 'Terminé')->count(),
            'ofsInProgress' => ProductionOrder::where('status', '!=', 'Terminé')->count(),
            'avgLeadDays' => round((float) $orders->avg(fn ($o) => $o->prod_delay_days + $o->transport_delay_days), 1),
            'stockAlertsCount' => StockItem::all()->filter->isCritical()->count(),
        ];
        if ($this->seesMoney($request)) {
            $data['monthlyRevenueHT'] = round(Invoice::whereBetween('issued_date', [now()->startOfMonth(), now()->endOfMonth()])->sum('amount_ttc') / 1.2, 2);
            $data['invoicesTotalTTC'] = round(Invoice::sum('amount_ttc'), 2);
        }
        return Api::ok($data);
    }

    private function weeks(int $n): array
    {
        $start = now()->startOfWeek()->subWeeks($n - 1);
        return collect(range(0, $n - 1))->map(fn ($i) => $start->copy()->addWeeks($i))->all();
    }

    private function label(Carbon $d): string
    {
        return $d->format('d').' '.self::MONTHS[$d->month - 1];
    }

    public function getSeries(Request $request)
    {
        $d = Api::validate($request, ['metric' => 'nullable|in:commandes,delais,stock,ca', 'period' => 'nullable|in:6,12']);
        $metric = $d['metric'] ?? 'commandes';
        if ($metric === 'ca' && ! $this->seesMoney($request)) {
            Api::fail('FORBIDDEN', 'Le chiffre d\'affaires est réservé aux rôles admin et commercial.', 403);
        }
        $weeks = $this->weeks((int) ($d['period'] ?? 12));
        $in = fn ($date, Carbon $w) => $date && $date->between($w, $w->copy()->endOfWeek());
        $orders = Order::all();
        [$primary, $secondary, $unit] = match ($metric) {
            'commandes' => [
                array_map(fn ($w) => $orders->filter(fn ($o) => $in($o->created_at, $w))->count(), $weeks),
                array_map(fn ($w) => $orders->filter(fn ($o) => $in($o->actual_date, $w))->count(), $weeks), ' BCC'],
            'delais' => [
                array_map(fn ($w) => round((float) $orders->filter(fn ($o) => $in($o->created_at, $w))->avg(fn ($o) => $o->prod_delay_days + $o->transport_delay_days), 1), $weeks),
                array_map(fn ($w) => round((float) $orders->filter(fn ($o) => $in($o->actual_date, $w))->avg(fn ($o) => $o->created_at->startOfDay()->diffInDays($o->actual_date)), 1), $weeks), ' j'],
            'stock' => (function () use ($weeks, $in) {
                $mv = StockMovement::all();
                return [
                    array_map(fn ($w) => round($mv->filter(fn ($m) => $m->qty_delta > 0 && $in($m->created_at, $w))->sum('qty_delta'), 1), $weeks),
                    array_map(fn ($w) => round(abs($mv->filter(fn ($m) => $m->movement_type === 'SHIP_OUT' && $in($m->created_at, $w))->sum('qty_delta')), 1), $weeks), ' u'];
            })(),
            'ca' => (function () use ($weeks, $in) {
                $inv = Invoice::all();
                $pay = InvoicePayment::all();
                return [
                    array_map(fn ($w) => round($inv->filter(fn ($i) => $in($i->issued_date, $w))->sum('amount_ttc') / 1.2), $weeks),
                    array_map(fn ($w) => round($pay->filter(fn ($p) => $in($p->paid_at, $w))->sum('amount') / 1.2), $weeks), ' €'];
            })(),
        };
        $last = end($primary) ?: 0;
        $prev = $primary[count($primary) - 2] ?? 0;
        $delta = $prev ? (int) round(100 * ($last - $prev) / $prev) : 0;
        return Api::ok(['labels' => array_map(fn ($w) => $this->label($w), $weeks), 'primary' => $primary, 'secondary' => $secondary,
            'unit' => $unit, 'heroDelta' => ($delta >= 0 ? '↑ ' : '↓ ').abs($delta).'%']);
    }

    public function exportCsv(Request $request)
    {
        $money = $this->seesMoney($request);
        $rows = [['BCC', 'Devis', 'Client', 'Ville', 'Date prévue', 'Date réelle', 'Statut livraison', 'Motif retard'] + ($money ? [8 => 'Total TTC'] : [])];
        foreach (Order::orderBy('id')->get() as $o) {
            $rows[] = [$o->id, $o->quote_id, $o->client, $o->city, $o->estimated_date?->toDateString(), $o->actual_date?->toDateString(), $o->delivery_status, $o->delay_reason]
                + ($money ? [8 => $o->total_ttc] : []);
        }
        $csv = "\xEF\xBB\xBF".collect($rows)->map(fn ($r) => collect($r)->map(fn ($c) => '"'.str_replace('"', '""', (string) $c).'"')->join(';'))->join("\n");
        return response($csv, 200, ['Content-Type' => 'text/csv; charset=utf-8', 'Content-Disposition' => 'attachment; filename="sommeil-erp-export.csv"']);
    }

    public function getNotifications()
    {
        return Api::ok(StockItem::all()->filter->isCritical()->map(fn ($s) => [
            'id' => $s->id, 'kind' => $s->kind, 'name' => $s->name, 'variant' => $s->variant, 'available' => $s->available, 'threshold' => $s->threshold, 'unit' => $s->unit,
        ])->values());
    }

    public function globalSearch(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return Api::ok([]);
        }
        $like = '%'.$q.'%';
        $role = $request->user()->role;
        $out = collect();
        $out = $out->merge(Product::where('name', 'like', $like)->orWhere('ref', 'like', $like)->limit(5)->get()
            ->map(fn ($p) => ['type' => 'product', 'id' => $p->id, 'label' => "{$p->ref} · {$p->name}", 'sub' => "Produit ({$p->category})"]));
        $out = $out->merge(Material::where('name', 'like', $like)->orWhere('ref', 'like', $like)->limit(5)->get()
            ->map(fn ($m) => ['type' => 'material', 'id' => $m->id, 'label' => "{$m->ref} · {$m->name}", 'sub' => 'Matière première']));
        if (in_array($role, ['admin', 'commercial'], true)) {
            $out = $out->merge(Quote::where('id', 'like', $like)->orWhere('client', 'like', $like)->limit(5)->get()
                ->map(fn ($x) => ['type' => 'quote', 'id' => $x->id, 'label' => "{$x->id} · {$x->client}", 'sub' => "Devis ({$x->status})"]));
            $out = $out->merge(Invoice::where('id', 'like', $like)->orWhere('client', 'like', $like)->limit(5)->get()
                ->map(fn ($x) => ['type' => 'invoice', 'id' => $x->id, 'label' => "{$x->id} · {$x->client}", 'sub' => "Facture ({$x->status})"]));
        }
        $out = $out->merge(Order::where('id', 'like', $like)->orWhere('client', 'like', $like)->limit(5)->get()
            ->map(fn ($x) => ['type' => 'order', 'id' => $x->id, 'label' => "{$x->id} · {$x->client}", 'sub' => "BCC ({$x->delivery_status})"]));
        $out = $out->merge(ProductionOrder::where('id', 'like', $like)->orWhere('product_name', 'like', $like)->limit(5)->get()
            ->map(fn ($x) => ['type' => 'of', 'id' => $x->id, 'label' => "{$x->id} · {$x->product_name}", 'sub' => "OF ({$x->status})"]));
        if (in_array($role, ['admin', 'achats', 'atelier'], true)) {
            $out = $out->merge(PurchaseOrder::where('id', 'like', $like)->orWhere('supplier', 'like', $like)->limit(5)->get()
                ->map(fn ($x) => ['type' => 'ba', 'id' => $x->id, 'label' => "{$x->id} · {$x->supplier}", 'sub' => "Bon d'achat ({$x->status})"]));
        }
        return Api::ok($out->take(20)->values());
    }
}
