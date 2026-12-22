<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\{BomItem, Material, Product, StockItem};
use App\Support\{Api, Present};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CatalogueController extends Controller
{
    private const CATEGORIES = 'Lit,Chevet,Armoire,Commode,Matelas';

    // ----- Produits -----
    public function listProducts(Request $request)
    {
        $q = Product::with('bom.material');
        if ($c = $request->query('category')) {
            $q->where('category', $c);
        }
        $rows = $q->get()->map(fn ($p) => Present::product($p));
        return Api::ok(Api::sort($rows, $request, 'ref'));
    }

    public function getProduct(string $id)
    {
        return Api::ok(Present::product(Api::find(Product::class, $id)->load('bom.material')));
    }

    public function createProduct(Request $request)
    {
        $d = Api::validate($request, [
            'ref' => 'required|string|max:40|unique:products,ref', 'name' => 'required|string|max:160',
            'category' => 'required|in:'.self::CATEGORIES, 'dimensions' => 'nullable|string|max:180', 'finitions' => 'nullable|string|max:180',
            'obtention' => 'nullable|in:Fabriqué,Acheté/Revendu', 'leadDays' => 'nullable|integer|min:0', 'priceHT' => 'required|numeric|min:0',
            'threshold' => 'nullable|numeric|min:0', 'supplier' => 'nullable|string|max:140',
        ]);
        $p = DB::transaction(function () use ($d, $request) {
            $p = Product::create([
                'id' => Api::nextId('products', 'p'), 'ref' => $d['ref'], 'name' => $d['name'], 'category' => $d['category'],
                'dimensions' => $d['dimensions'] ?? '', 'finitions' => $d['finitions'] ?? '', 'obtention' => $d['obtention'] ?? 'Fabriqué',
                'lead_days' => $d['leadDays'] ?? 0, 'price_ht' => $d['priceHT'],
            ]);
            // Une ligne de stock par produit (variante principale)
            StockItem::create([
                'id' => Api::nextId('stock_items', 's'), 'kind' => 'product', 'product_id' => $p->id, 'category' => $p->category,
                'name' => $p->name, 'variant' => trim(collect([explode(',', $p->dimensions)[0] ?? '', explode(',', $p->finitions)[0] ?? ''])->map('trim')->filter()->join(' · ')),
                'available' => 0, 'reserved' => 0, 'incoming' => 0, 'threshold' => $d['threshold'] ?? 2, 'unit' => 'u', 'obtention' => $p->obtention, 'supplier' => $d['supplier'] ?? '',
            ]);
            Api::audit($request, 'product', $p->id, 'create', $d);
            return $p;
        });
        return Api::ok(Present::product($p->load('bom.material')), null, 201);
    }

    public function updateProduct(Request $request, string $id)
    {
        $p = Api::find(Product::class, $id);
        $d = Api::validate($request, [
            'name' => 'sometimes|string|max:160', 'category' => 'sometimes|in:'.self::CATEGORIES, 'dimensions' => 'sometimes|string|max:180',
            'finitions' => 'sometimes|string|max:180', 'obtention' => 'sometimes|in:Fabriqué,Acheté/Revendu',
            'leadDays' => 'sometimes|integer|min:0', 'priceHT' => 'sometimes|numeric|min:0',
        ]);
        $map = ['leadDays' => 'lead_days', 'priceHT' => 'price_ht'];
        $p->update(collect($d)->mapWithKeys(fn ($v, $k) => [$map[$k] ?? $k => $v])->all());
        StockItem::where('product_id', $p->id)->update(['name' => $p->name, 'category' => $p->category, 'obtention' => $p->obtention]);
        Api::audit($request, 'product', $p->id, 'update', $d);
        return Api::ok(Present::product($p->load('bom.material')));
    }

    public function softDeleteProduct(Request $request, string $id)
    {
        $p = Api::find(Product::class, $id);
        $p->delete();
        Api::audit($request, 'product', $id, 'delete');
        return Api::ok(['deleted' => true, 'id' => $id, 'restoreUntil' => now()->addDays(30)->toIso8601String()]);
    }

    public function restoreProduct(Request $request, string $id)
    {
        Api::find(Product::class, $id, true)->restore();
        Api::audit($request, 'product', $id, 'restore');
        return Api::ok(['id' => $id, 'restored' => true]);
    }

    public function getBom(string $id)
    {
        $p = Api::find(Product::class, $id)->load('bom.material');
        return Api::ok($p->bom->map(fn ($b) => Present::bomItem($b))->values());
    }

    public function replaceBom(Request $request, string $id)
    {
        $p = Api::find(Product::class, $id);
        $d = Api::validate($request, [
            'items' => 'present|array', 'items.*.materialId' => 'required|distinct|exists:materials,id',
            'items.*.qty' => 'required|numeric|gt:0', 'items.*.unit' => 'nullable|string|max:16',
        ]);
        DB::transaction(function () use ($p, $d) {
            BomItem::where('product_id', $p->id)->delete();
            foreach ($d['items'] as $it) {
                BomItem::create(['product_id' => $p->id, 'material_id' => $it['materialId'], 'qty_per_unit' => $it['qty'],
                    'unit' => $it['unit'] ?? Material::find($it['materialId'])->unit]);
            }
        });
        Api::audit($request, 'product', $p->id, 'bom', $d);
        return Api::ok(['productId' => $p->id, 'count' => count($d['items'])]);
    }

    // ----- Matières premières -----
    public function listMaterials(Request $request)
    {
        return Api::ok(Api::sort(Material::all()->map(fn ($m) => Present::material($m)), $request, 'ref'));
    }

    public function createMaterial(Request $request)
    {
        $d = Api::validate($request, [
            'ref' => 'required|string|max:40|unique:materials,ref', 'name' => 'required|string|max:160', 'category' => 'required|string|max:60',
            'unit' => 'required|string|max:16', 'costHT' => 'required|numeric|min:0', 'supplier' => 'required|string|max:140',
            'threshold' => 'nullable|numeric|min:0', 'available' => 'nullable|numeric|min:0',
        ]);
        $m = DB::transaction(function () use ($d, $request) {
            $m = Material::create(['id' => Api::nextId('materials', 'm'), 'ref' => $d['ref'], 'name' => $d['name'], 'category' => $d['category'],
                'unit' => $d['unit'], 'cost_ht' => $d['costHT'], 'supplier' => $d['supplier']]);
            StockItem::create(['id' => Api::nextId('stock_items', 's'), 'kind' => 'material', 'material_id' => $m->id, 'category' => $m->category,
                'name' => $m->name, 'variant' => 'Matière', 'available' => $d['available'] ?? 0, 'reserved' => 0, 'incoming' => 0, 'threshold' => $d['threshold'] ?? 0,
                'unit' => $m->unit, 'obtention' => 'Matière', 'supplier' => $m->supplier]);
            Api::audit($request, 'material', $m->id, 'create', $d);
            return $m;
        });
        return Api::ok(Present::material($m), null, 201);
    }

    public function updateMaterial(Request $request, string $id)
    {
        $m = Api::find(Material::class, $id);
        $d = Api::validate($request, ['name' => 'sometimes|string|max:160', 'category' => 'sometimes|string|max:60', 'unit' => 'sometimes|string|max:16',
            'costHT' => 'sometimes|numeric|min:0', 'supplier' => 'sometimes|string|max:140']);
        $m->update(collect($d)->mapWithKeys(fn ($v, $k) => [$k === 'costHT' ? 'cost_ht' : $k => $v])->all());
        StockItem::where('material_id', $m->id)->update(['name' => $m->name, 'category' => $m->category, 'unit' => $m->unit, 'supplier' => $m->supplier]);
        Api::audit($request, 'material', $id, 'update', $d);
        return Api::ok(Present::material($m));
    }

    public function softDeleteMaterial(Request $request, string $id)
    {
        Api::find(Material::class, $id)->delete();
        Api::audit($request, 'material', $id, 'delete');
        return Api::ok(['deleted' => true, 'id' => $id]);
    }

    public function restoreMaterial(Request $request, string $id)
    {
        Api::find(Material::class, $id, true)->restore();
        Api::audit($request, 'material', $id, 'restore');
        return Api::ok(['id' => $id, 'restored' => true]);
    }
}
