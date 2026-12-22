<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class QuoteLine extends Model
{

    protected $table = 'quote_lines';
    protected $guarded = [];

    public $timestamps = false;
    protected $casts = ['unit_ht' => 'float', 'qty' => 'integer', 'lead_days' => 'integer'];
}
