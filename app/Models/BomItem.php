<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class BomItem extends Model
{

    protected $table = 'bom_items';
    protected $guarded = [];

    public $timestamps = false;
    protected $casts = ['qty_per_unit' => 'float'];

    public function material() { return $this->belongsTo(Material::class, 'material_id')->withTrashed(); }
}
