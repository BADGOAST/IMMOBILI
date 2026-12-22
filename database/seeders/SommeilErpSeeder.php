<?php

namespace Database\Seeders;

use App\Models\{BomItem, Invoice, InvoicePayment, Material, Order, OrderLine, Product, ProductionOrder, PurchaseOrder, Quote, QuoteLine, StockItem, User};
use Illuminate\Database\Seeder;

// Données de démonstration SOMMEIL-ERP v2. Mot de passe de tous les comptes : Sommeil2026!
class SommeilErpSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['Yasmine Alaoui', 'admin@atelier-sommeil.ma', 'admin', 'YA'],
            ['Karim Benjelloun', 'karim@atelier-sommeil.ma', 'atelier', 'KB'],
            ['Salma Idrissi', 'salma@atelier-sommeil.ma', 'commercial', 'SI'],
            ['Omar Tazi', 'omar@atelier-sommeil.ma', 'achats', 'OT'],
        ] as [$name, $email, $role, $ini]) {
            User::updateOrCreate(['email' => $email], ['name' => $name, 'password' => 'Sommeil2026!', 'role' => $role, 'initials' => $ini, 'is_active' => true]);
        }

        $m = fn ($id, $ref, $name, $cat, $unit, $cost, $sup) => Material::create(compact('id', 'ref', 'name') + ['category' => $cat, 'unit' => $unit, 'cost_ht' => $cost, 'supplier' => $sup]);
        $m('m1', 'MAT-BOIS-01', 'Panneau MDF 18mm', 'Bois / MDF', 'm²', 22, 'Bois & Panneaux Atlas');
        $m('m2', 'MAT-TIS-02', 'Tissu gris', 'Tissu', 'm', 14, 'Textiles du Souss');
        $m('m3', 'MAT-MOU-03', 'Mousse HR 35kg', 'Mousse', 'plaque', 38, 'Mousses Maghreb');
        $m('m4', 'MAT-QUI-04', 'Mécanisme de relevage', 'Quincaillerie', 'kit', 45, 'Quincaillerie Centrale');

        $p = fn ($id, $ref, $name, $cat, $dim, $fin, $obt, $lead, $price) => Product::create(compact('id', 'ref', 'name') + ['category' => $cat, 'dimensions' => $dim, 'finitions' => $fin, 'obtention' => $obt, 'lead_days' => $lead, 'price_ht' => $price]);
        $p('p1', 'REF-LIT-01', 'Lit Coffre Oslo', 'Lit', '140x190, 160x200, 180x200', 'Tissu gris, Chêne', 'Fabriqué', 5, 680);
        $p('p2', 'REF-CHV-02', 'Chevet Nordik', 'Chevet', 'Standard', 'Chêne, Blanc mat', 'Fabriqué', 2, 145);
        $p('p3', 'REF-ARM-03', 'Armoire 2 Portes', 'Armoire', '180x210', 'Noyer, Blanc mat', 'Fabriqué', 6, 890);
        $p('p4', 'REF-MAT-04', 'Matelas Hybride', 'Matelas', '160x200, 180x200', '', 'Acheté/Revendu', 4, 420);
        $p('p5', 'REF-COM-05', 'Commode 4 Tiroirs', 'Commode', '100x90', 'Blanc mat', 'Fabriqué', 4, 390);

        foreach ([['p1', 'm1', 4.5, 'm²'], ['p1', 'm2', 3, 'm'], ['p1', 'm3', 1, 'plaque'], ['p1', 'm4', 1, 'kit'], ['p2', 'm1', 1.2, 'm²'], ['p3', 'm1', 7, 'm²'], ['p5', 'm1', 3.5, 'm²']] as [$pid, $mid, $q, $u]) {
            BomItem::create(['product_id' => $pid, 'material_id' => $mid, 'qty_per_unit' => $q, 'unit' => $u]);
        }

        $s = fn ($id, $kind, $pid, $mid, $cat, $name, $var, $av, $res, $inc, $incRef, $thr, $unit, $obt, $sup) => StockItem::create([
            'id' => $id, 'kind' => $kind, 'product_id' => $pid, 'material_id' => $mid, 'category' => $cat, 'name' => $name, 'variant' => $var,
            'available' => $av, 'reserved' => $res, 'incoming' => $inc, 'incoming_ref' => $incRef, 'threshold' => $thr, 'unit' => $unit, 'obtention' => $obt, 'supplier' => $sup]);
        $s('s1', 'product', 'p1', null, 'Lit', 'Lit Coffre Oslo', '160x200 · Tissu gris', 0, 0, 1, 'OF-2026-042', 2, 'u', 'Fabriqué', '');
        $s('s2', 'product', 'p1', null, 'Lit', 'Lit Coffre Oslo', '140x190 · Chêne', 4, 1, 0, null, 2, 'u', 'Fabriqué', '');
        $s('s3', 'product', 'p2', null, 'Chevet', 'Chevet Nordik', 'Chêne', 9, 2, 0, null, 3, 'u', 'Fabriqué', '');
        $s('s4', 'product', 'p3', null, 'Armoire', 'Armoire 2 Portes', '180x210 · Noyer', 2, 0, 0, null, 1, 'u', 'Fabriqué', '');
        $s('s5', 'product', 'p4', null, 'Matelas', 'Matelas Hybride', '160x200', 6, 0, 0, null, 3, 'u', 'Acheté/Revendu', 'Literie Atlas Distribution');
        $s('s6', 'product', 'p5', null, 'Commode', 'Commode 4 Tiroirs', '100x90 · Blanc mat', 3, 0, 0, null, 2, 'u', 'Fabriqué', '');
        $s('s7', 'material', null, 'm1', 'Bois / MDF', 'Panneau MDF 18mm', 'Matière', 12, 0, 30, 'BA-2026-107', 20, 'm²', 'Matière', 'Bois & Panneaux Atlas');
        $s('s8', 'material', null, 'm2', 'Tissu', 'Tissu gris', 'Matière', 4, 0, 0, null, 12, 'm', 'Matière', 'Textiles du Souss');
        $s('s9', 'material', null, 'm3', 'Mousse', 'Mousse HR 35kg', 'Matière', 24, 0, 0, null, 8, 'plaque', 'Matière', 'Mousses Maghreb');
        $s('s10', 'material', null, 'm4', 'Quincaillerie', 'Mécanisme de relevage', 'Matière', 18, 0, 0, null, 5, 'kit', 'Matière', 'Quincaillerie Centrale');

        $quote = function ($id, $client, $city, $status, $daysAgo, array $lines) {
            $q = Quote::create(['id' => $id, 'client' => $client, 'city' => $city, 'status' => $status, 'quote_date' => now()->subDays($daysAgo)->toDateString(),
                'total_ht' => collect($lines)->sum(fn ($l) => $l[1] * $l[2])]);
            foreach ($lines as [$sid, $qty, $unit]) {
                $st = StockItem::find($sid);
                QuoteLine::create(['quote_id' => $id, 'stock_id' => $sid, 'product_name' => $st->name, 'variant' => $st->variant, 'qty' => $qty, 'unit_ht' => $unit,
                    'obtention' => $st->obtention, 'lead_days' => Product::find($st->product_id)?->lead_days ?? 0]);
            }
        };
        $quote('DEV-2026-028', 'Hôtel du Lac', 'Ifrane', 'Refusé', 30, [['s3', 4, 145]]);
        $quote('DEV-2026-031', 'Sophie Martin', 'Rabat', 'Transformé', 9, [['s1', 1, 680], ['s3', 2, 145]]);
        $quote('DEV-2026-030', 'Palmeraie Résidence', 'Marrakech', 'Transformé', 25, [['s4', 2, 890]]);
        $quote('DEV-2026-032', 'Villa Anfa Suites', 'Casablanca', 'Accepté', 3, [['s2', 2, 680], ['s5', 1, 290]]);
        $quote('DEV-2026-033', 'Riad Dar Zitoun', 'Fès', 'Envoyé', 2, [['s6', 2, 390]]);
        $quote('DEV-2026-034', 'Mobilier du Parc', 'Tanger', 'Brouillon', 0, [['s5', 4, 420]]);

        $o1 = Order::create(['id' => 'BCC-2026-019', 'quote_id' => 'DEV-2026-031', 'client' => 'Sophie Martin', 'city' => 'Rabat', 'prod_delay_days' => 5, 'transport_delay_days' => 2,
            'estimated_date' => now()->addDays(3)->toDateString(), 'delivery_status' => 'En cours OF', 'total_ttc' => 1164]);
        OrderLine::create(['order_id' => $o1->id, 'stock_id' => 's1', 'qty' => 1, 'label' => 'Lit Coffre Oslo · 160x200 · Tissu gris × 1', 'note' => 'OF-2026-042']);
        OrderLine::create(['order_id' => $o1->id, 'stock_id' => 's3', 'qty' => 2, 'label' => 'Chevet Nordik · Chêne × 2', 'note' => 'En stock']);
        $o1->forceFill(['created_at' => now()->subDays(4)])->save();
        $o2 = Order::create(['id' => 'BCC-2026-014', 'quote_id' => 'DEV-2026-030', 'client' => 'Palmeraie Résidence', 'city' => 'Marrakech', 'prod_delay_days' => 6, 'transport_delay_days' => 2,
            'estimated_date' => now()->subDays(12)->toDateString(), 'actual_date' => now()->subDays(9)->toDateString(), 'delay_reason' => 'Retard fournisseur matière',
            'delivery_status' => 'Livré avec retard', 'total_ttc' => 2136]);
        OrderLine::create(['order_id' => $o2->id, 'stock_id' => 's4', 'qty' => 2, 'label' => 'Armoire 2 Portes · 180x210 · Noyer × 2', 'note' => 'OF-2026-038']);
        $o2->forceFill(['created_at' => now()->subDays(20)])->save();

        ProductionOrder::create(['id' => 'OF-2026-042', 'bcc_id' => 'BCC-2026-019', 'stock_id' => 's1', 'client' => 'Sophie Martin', 'product_name' => 'Lit Coffre Oslo',
            'variant' => '160x200 · Tissu gris', 'qty' => 1, 'lead_days' => 5, 'end_date' => now()->addDays(1)->toDateString(), 'bom_status' => 'Manque matière', 'status' => 'En fabrication']);
        ProductionOrder::create(['id' => 'OF-2026-038', 'bcc_id' => 'BCC-2026-014', 'stock_id' => 's4', 'client' => 'Palmeraie Résidence', 'product_name' => 'Armoire 2 Portes',
            'variant' => '180x210 · Noyer', 'qty' => 2, 'lead_days' => 6, 'end_date' => now()->subDays(13)->toDateString(), 'status' => 'Terminé']);
        ProductionOrder::create(['id' => 'OF-2026-043', 'stock_id' => 's6', 'client' => 'Stock atelier', 'product_name' => 'Commode 4 Tiroirs',
            'variant' => '100x90 · Blanc mat', 'qty' => 2, 'lead_days' => 4, 'end_date' => now()->addDays(4)->toDateString(), 'status' => 'Planifié']);
        StockItem::find('s6')->update(['incoming' => 2, 'incoming_ref' => 'OF-2026-043']);

        PurchaseOrder::create(['id' => 'BA-2026-107', 'supplier' => 'Bois & Panneaux Atlas', 'stock_id' => 's7', 'item_name' => 'Panneau MDF 18mm (m²)', 'item_type' => 'Matière première',
            'qty' => 30, 'unit_cost_ht' => 22, 'expected_date' => now()->subDays(2)->toDateString(), 'status' => 'Commandé']);
        PurchaseOrder::create(['id' => 'BA-2026-108', 'supplier' => 'Textiles du Souss', 'stock_id' => 's8', 'item_name' => 'Tissu gris (m)', 'item_type' => 'Matière première',
            'qty' => 20, 'unit_cost_ht' => 14, 'expected_date' => now()->addDays(5)->toDateString(), 'status' => 'Brouillon']);

        Invoice::create(['id' => 'FAC-2026-050', 'bcc_id' => 'BCC-2026-014', 'client' => 'Palmeraie Résidence', 'trigger_mode' => 'Acompte + solde', 'amount_ttc' => 2136,
            'amount_paid' => 1068, 'status' => 'Partielle', 'issued_date' => now()->subDays(18)->toDateString()]);
        InvoicePayment::create(['invoice_id' => 'FAC-2026-050', 'amount' => 1068, 'payment_method' => 'Virement', 'reference' => 'VIR-88231', 'paid_at' => now()->subDays(15)]);
        Invoice::create(['id' => 'FAC-2026-052', 'bcc_id' => 'BCC-2026-019', 'client' => 'Sophie Martin', 'trigger_mode' => 'À la livraison', 'amount_ttc' => 1164,
            'status' => 'Émise', 'issued_date' => now()->subDays(2)->toDateString()]);
    }
}
