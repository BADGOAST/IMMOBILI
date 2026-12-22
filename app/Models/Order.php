<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class Order extends Model
{

    protected $table = 'orders';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['total_ttc' => 'float', 'estimated_date' => 'date', 'actual_date' => 'date'];

    public function lines() { return $this->hasMany(OrderLine::class, 'order_id'); }
}
