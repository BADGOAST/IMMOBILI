<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OrdreFabrication;
use Illuminate\Http\Request;

class OrdreFabricationController extends Controller
{
    public function index() { return OrdreFabrication::latest()->get(); }
    public function store(Request $r) { return response()->json(OrdreFabrication::create($r->all()), 201); }
    public function show(OrdreFabrication $item) { return $item; }
    public function update(Request $r, OrdreFabrication $item) { $item->update($r->all()); return $item; }
    public function destroy(OrdreFabrication $item) { $item->delete(); return response()->noContent(); }
}
