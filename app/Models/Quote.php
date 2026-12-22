<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Quote extends Model
{
    use SoftDeletes;
    protected $table = 'quotes';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['total_ht' => 'float', 'quote_date' => 'date'];

    public function lines() { return $this->hasMany(QuoteLine::class, 'quote_id'); }
}
