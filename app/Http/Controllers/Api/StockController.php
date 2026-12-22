<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Stock;
use Illuminate\Http\Request;

class StockController extends Controller
{
    public function index() { return Stock::latest()->get(); }
    public function store(Request $r) { return response()->json(Stock::create($r->all()), 201); }
    public function show(Stock $item) { return $item; }
    public function update(Request $r, Stock $item) { $item->update($r->all()); return $item; }
    public function destroy(Stock $item) { $item->delete(); return response()->noContent(); }
}
