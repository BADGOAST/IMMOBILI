<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MatierePremiere;
use Illuminate\Http\Request;

class MatierePremiereController extends Controller
{
    public function index() { return MatierePremiere::latest()->get(); }
    public function store(Request $r) { return response()->json(MatierePremiere::create($r->all()), 201); }
    public function show(MatierePremiere $item) { return $item; }
    public function update(Request $r, MatierePremiere $item) { $item->update($r->all()); return $item; }
    public function destroy(MatierePremiere $item) { $item->delete(); return response()->noContent(); }
}
