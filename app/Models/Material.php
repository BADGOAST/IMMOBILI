<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Material extends Model
{
    use SoftDeletes;
    protected $table = 'materials';
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = ['cost_ht' => 'float'];
}
