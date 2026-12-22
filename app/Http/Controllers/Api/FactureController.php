<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Facture;
use Illuminate\Http\Request;

class FactureController extends Controller
{
    public function index() { return Facture::latest()->get(); }
    public function store(Request $r) { return response()->json(Facture::create($r->all()), 201); }
    public function show(Facture $item) { return $item; }
    public function update(Request $r, Facture $item) { $item->update($r->all()); return $item; }
    public function destroy(Facture $item) { $item->delete(); return response()->noContent(); }
}
