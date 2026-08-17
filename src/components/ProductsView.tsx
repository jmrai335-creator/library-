import React, { useState } from 'react';
import { Product } from '../types';
import { BookOpen, Plus, Search, Filter, AlertCircle, Edit, Trash2, FileSpreadsheet } from 'lucide-react';

interface ProductsViewProps {
  products: Product[];
  searchQuery: string;
  onOpenNewProduct: () => void;
  onOpenExcelImport: () => void;
  onDeleteProduct: (id: string) => void;
  onUpdateStock: (id: string, newStock: number) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  searchQuery,
  onOpenNewProduct,
  onOpenExcelImport,
  onDeleteProduct,
  onUpdateStock,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  const categories = ['Tous', ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'Tous' || p.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div id="products-view" className="flex-1 p-6 overflow-y-auto space-y-4">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Catalogue & Inventaire</h2>
            <p className="text-xs text-slate-500">
              Gérez l'ensemble des articles, prix d'achat/vente et seuils d'alerte
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-slate-700 font-semibold"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onOpenExcelImport}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Importer Excel</span>
          </button>

          <button
            onClick={onOpenNewProduct}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Produit</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Désignation</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3 text-right">Prix Achat</th>
                <th className="px-4 py-3 text-right">Prix Vente</th>
                <th className="px-4 py-3 text-center">Marge</th>
                <th className="px-4 py-3 text-center">Stock / Seuil</th>
                <th className="px-4 py-3 text-center">Statut Stock</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Aucun produit ne correspond à vos critères.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const margin = p.sellPrice - p.buyPrice;
                  const isLow = p.stock <= p.minStock;
                  const isOut = p.stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-slate-600">{p.code}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-600">
                        {p.buyPrice.toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                        {p.sellPrice.toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-emerald-600 font-semibold">
                        +{margin.toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="px-4 py-3 text-center font-mono">
                        <div className="flex items-center justify-center gap-1">
                          <input
                            type="number"
                            value={p.stock}
                            onChange={(e) => onUpdateStock(p.id, Number(e.target.value))}
                            className="w-12 text-center bg-slate-50 border border-slate-200 rounded py-0.5 text-xs font-bold font-mono focus:outline-indigo-500"
                          />
                          <span className="text-slate-400 text-[10px]">/ {p.minStock}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {isOut ? (
                          <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                            Rupture
                          </span>
                        ) : isLow ? (
                          <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                            Alerte Stock
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                            En Stock
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => onDeleteProduct(p.id)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
