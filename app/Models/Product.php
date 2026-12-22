<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;
    protected $table = 'products';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['price_ht' => 'float', 'lead_days' => 'integer'];

    public function bom() { return $this->hasMany(BomItem::class, 'product_id'); }
}
