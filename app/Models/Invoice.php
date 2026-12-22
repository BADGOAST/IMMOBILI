<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use SoftDeletes;
    protected $table = 'invoices';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['amount_ttc' => 'float', 'amount_paid' => 'float', 'issued_date' => 'date'];

    public function payments() { return $this->hasMany(InvoicePayment::class, 'invoice_id'); }
}
