<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Variante;
use Illuminate\Http\Request;

class VarianteController extends Controller
{
    public function index() { return Variante::latest()->get(); }
    public function store(Request $r) { return response()->json(Variante::create($r->all()), 201); }
    public function show(Variante $item) { return $item; }
    public function update(Request $r, Variante $item) { $item->update($r->all()); return $item; }
    public function destroy(Variante $item) { $item->delete(); return response()->noContent(); }
}
