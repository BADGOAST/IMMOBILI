<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AchatFournisseur;
use Illuminate\Http\Request;

class AchatFournisseurController extends Controller
{
    public function index() { return AchatFournisseur::latest()->get(); }
    public function store(Request $r) { return response()->json(AchatFournisseur::create($r->all()), 201); }
    public function show(AchatFournisseur $item) { return $item; }
    public function update(Request $r, AchatFournisseur $item) { $item->update($r->all()); return $item; }
    public function destroy(AchatFournisseur $item) { $item->delete(); return response()->noContent(); }
}
