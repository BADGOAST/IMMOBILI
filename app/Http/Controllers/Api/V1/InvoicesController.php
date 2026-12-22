<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{Invoice, InvoicePayment, Order};
use App\Support\{Api, Pdf, Present};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InvoicesController extends Controller
{
    private const TRIGGERS = 'À la commande,À la validation,À la livraison,Acompte + solde';
    private const METHODS = 'Virement,Chèque,Carte,Espèces';

    public static function make(Request $request, Order $o, string $trigger, float $amount): Invoice
    {
        $inv = Invoice::create(['id' => Api::nextId('invoices', 'FAC-'.Api::year().'-', 3), 'bcc_id' => $o->id, 'client' => $o->client,
            'trigger_mode' => $trigger, 'amount_ttc' => $amount, 'amount_paid' => 0, 'status' => 'Émise', 'issued_date' => now()->toDateString()]);
        Api::audit($request, 'invoice', $inv->id, 'create', ['bcc' => $o->id]);
        return $inv;
    }

    public function listInvoices(Request $request)
    {
        $q = Invoice::query();
        if ($s = $request->query('status')) {
            $q->where('status', $s);
        }
        return Api::ok(Api::sort($q->get()->map(fn ($i) => Present::invoice($i)), $request, 'id', 'desc'));
    }

    public function getStats()
    {
        $all = Invoice::all();
        return Api::ok(['totalTTC' => round($all->sum('amount_ttc'), 2), 'totalPaid' => round($all->sum('amount_paid'), 2),
            'totalPending' => round($all->sum('amount_ttc') - $all->sum('amount_paid'), 2)]);
    }

    public function getInvoice(string $id)
    {
        return Api::ok(Present::invoice(Api::find(Invoice::class, $id)->load('payments'), true));
    }

    public function createInvoice(Request $request)
    {
        $d = Api::validate($request, ['bccId' => 'required|exists:orders,id', 'trigger' => 'required|in:'.self::TRIGGERS, 'amountTTC' => 'required|numeric|min:0']);
        $inv = DB::transaction(fn () => self::make($request, Order::find($d['bccId']), $d['trigger'], $d['amountTTC']));
        return Api::ok(Present::invoice($inv), null, 201);
    }

    private function pay(Request $request, Invoice $inv, float $amount, string $method, ?string $ref): void
    {
        DB::transaction(function () use ($inv, $amount, $method, $ref, $request) {
            InvoicePayment::create(['invoice_id' => $inv->id, 'amount' => $amount, 'payment_method' => $method, 'reference' => $ref, 'paid_at' => now()]);
            $paid = round($inv->amount_paid + $amount, 2);
            $inv->update(['amount_paid' => $paid, 'status' => $paid >= $inv->amount_ttc ? 'Payée' : 'Partielle']);
            Api::audit($request, 'invoice', $inv->id, 'payment', compact('amount', 'method', 'ref'));
        });
    }

    public function addPayment(Request $request, string $id)
    {
        $inv = Api::find(Invoice::class, $id);
        $rest = round($inv->amount_ttc - $inv->amount_paid, 2);
        if ($rest <= 0) {
            Api::fail('INVOICE_PAID', 'Cette facture est déjà payée.', 409);
        }
        $d = Api::validate($request, ['amount' => 'required|numeric|gt:0|max:'.$rest, 'paymentMethod' => 'required|in:'.self::METHODS, 'reference' => 'nullable|string|max:80']);
        $this->pay($request, $inv, $d['amount'], $d['paymentMethod'], $d['reference'] ?? null);
        return Api::ok(['id' => $id, 'amountPaid' => $inv->amount_paid, 'status' => $inv->status]);
    }

    // Encaissement rapide du solde (paymentMethod obligatoire, cf. dossier technique)
    public function updateStatus(Request $request, string $id)
    {
        $inv = Api::find(Invoice::class, $id);
        $d = Api::validate($request, ['status' => 'required|in:Payée', 'paymentMethod' => 'required|in:'.self::METHODS, 'reference' => 'nullable|string|max:80']);
        $rest = round($inv->amount_ttc - $inv->amount_paid, 2);
        if ($rest > 0) {
            $this->pay($request, $inv, $rest, $d['paymentMethod'], $d['reference'] ?? null);
        }
        return Api::ok(['id' => $id, 'status' => $inv->status, 'amountPaid' => $inv->amount_paid]);
    }

    public function streamPdf(string $id)
    {
        $inv = Api::find(Invoice::class, $id)->load('payments');
        $o = Order::with('lines')->find($inv->bcc_id);
        $eur = fn ($v) => number_format($v, 2, ',', ' ').' EUR';
        $lines = ["FACTURE {$inv->id}", '', 'SOMMEIL-ERP - Atelier de literie', "Date : {$inv->issued_date->format('d/m/Y')}", "Client : {$inv->client}".($o?->city ? " ({$o->city})" : ''),
            "Bon de commande : {$inv->bcc_id}", "Déclenchement : {$inv->trigger_mode}", ''];
        foreach ($o?->lines ?? [] as $l) {
            $lines[] = '- '.$l->label;
        }
        $lines = array_merge($lines, ['', 'Montant TTC : '.$eur($inv->amount_ttc), 'Montant HT : '.$eur($inv->amount_ttc / 1.2), 'Déjà payé : '.$eur($inv->amount_paid),
            'Reste dû : '.$eur($inv->amount_ttc - $inv->amount_paid), "Statut : {$inv->status}"]);
        return response(Pdf::text($lines), 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => "inline; filename=\"{$inv->id}.pdf\""]);
    }

    public function softDeleteInvoice(Request $request, string $id)
    {
        Api::find(Invoice::class, $id)->delete();
        Api::audit($request, 'invoice', $id, 'delete');
        return Api::ok(['deleted' => true, 'id' => $id]);
    }

    public function restoreInvoice(Request $request, string $id)
    {
        Api::find(Invoice::class, $id, true)->restore();
        Api::audit($request, 'invoice', $id, 'restore');
        return Api::ok(['id' => $id, 'restored' => true]);
    }
}
