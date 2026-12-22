<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Produit;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index() { return Produit::latest()->get(); }
    public function store(Request $r) { return response()->json(Produit::create($r->all()), 201); }
    public function show(Produit $item) { return $item; }
    public function update(Request $r, Produit $item) { $item->update($r->all()); return $item; }
    public function destroy(Produit $item) { $item->delete(); return response()->noContent(); }
}
