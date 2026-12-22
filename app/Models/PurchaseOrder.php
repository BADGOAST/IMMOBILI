<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PurchaseOrder extends Model
{
    use SoftDeletes;
    protected $table = 'purchase_orders';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['qty' => 'float', 'received_qty' => 'float', 'unit_cost_ht' => 'float', 'expected_date' => 'date', 'received_at' => 'datetime'];
}
