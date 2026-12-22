<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class InvoicePayment extends Model
{

    protected $table = 'invoice_payments';
    protected $guarded = [];

    public $timestamps = false;
    protected $casts = ['amount' => 'float', 'paid_at' => 'datetime'];
}
