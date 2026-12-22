<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class StockItem extends Model
{

    protected $table = 'stock_items';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['available' => 'float', 'reserved' => 'float', 'incoming' => 'float', 'threshold' => 'float'];

    public function isCritical(): bool { return $this->available <= $this->threshold; }
}
