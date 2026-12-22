<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Devis;
use Illuminate\Http\Request;

class DevisController extends Controller
{
    public function index() { return Devis::latest()->get(); }
    public function store(Request $r) { return response()->json(Devis::create($r->all()), 201); }
    public function show(Devis $item) { return $item; }
    public function update(Request $r, Devis $item) { $item->update($r->all()); return $item; }
    public function destroy(Devis $item) { $item->delete(); return response()->noContent(); }
}
