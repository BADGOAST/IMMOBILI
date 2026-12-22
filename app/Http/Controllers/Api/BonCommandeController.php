<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BonCommande;
use Illuminate\Http\Request;

class BonCommandeController extends Controller
{
    public function index() { return BonCommande::latest()->get(); }
    public function store(Request $r) { return response()->json(BonCommande::create($r->all()), 201); }
    public function show(BonCommande $item) { return $item; }
    public function update(Request $r, BonCommande $item) { $item->update($r->all()); return $item; }
    public function destroy(BonCommande $item) { $item->delete(); return response()->noContent(); }
}
