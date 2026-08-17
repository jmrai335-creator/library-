import React, { useState } from 'react';
import { Product, Transaction } from '../types';
import { Package, AlertTriangle, ArrowUpCircle, Check } from 'lucide-react';

interface StockViewProps {
  products: Product[];
  searchQuery: string;
  onUpdateStock: (id: string, newStock: number) => void;
  onAddTransaction: (tx: Transaction) => void;
}

export const StockView: React.FC<StockViewProps> = ({
  products,
  searchQuery,
  onUpdateStock,
  onAddTransaction,
}) => {
  const [replenishAmount, setReplenishAmount] = useState<{ [key: string]: number }>({});
  const [successMsg, setSuccessMsg] = useState<string>('');

  const lowStockItems = products.filter((p) => p.stock <= p.minStock);

  const handleReplenish = (prod: Product) => {
    const qtyToAdd = replenishAmount[prod.id] || 10;
    if (qtyToAdd <= 0) return;

    const newStock = prod.stock + qtyToAdd;
    onUpdateStock(prod.id, newStock);

    // Record purchase order transaction
    const totalCost = prod.buyPrice * qtyToAdd;
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);

    const newTx: Transaction = {
      id: 'tx-purch-' + Date.now(),
      reference: `A23-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Achat',
      productOrDetail: `Réapprovisionnement: ${prod.name}`,
      quantity: qtyToAdd,
      unitPrice: prod.buyPrice,
      amount: totalCost,
      status: 'Réceptionné',
      date: dateStr,
      customerOrSupplier: 'Fournisseur Agréé'
    };

    onAddTransaction(newTx);
    setSuccessMsg(`Stock de "${prod.name}" augmenté de +${qtyToAdd} unités.`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const filteredProducts = products.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q);
  });

  return (
    <div id="stock-view" className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Top Banner Alert if low stock exists */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600 border border-amber-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Gestion des Stocks & Commandes d'Achat
            </h2>
            <p className="text-xs text-slate-500">
              {lowStockItems.length} produit(s) nécessitent un réapprovisionnement prioritaire.
            </p>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
            <Check className="w-4 h-4" /> {successMsg}
          </div>
        )}
      </div>

      {/* Grid of Critical Items for Quick Order */}
      {lowStockItems.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-1.5">
            <span>🚨 Articles en Alerte Critique</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockItems.map((p) => {
              const qty = replenishAmount[p.id] || 20;
              return (
                <div key={p.id} className="bg-white p-4 rounded-xl border border-red-200 shadow-xs space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">{p.code}</span>
                      <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{p.name}</h4>
                    </div>
                    <span className="bg-red-100 text-red-700 font-bold text-[10px] px-2 py-0.5 rounded-full uppercase">
                      Stock: {p.stock}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Seuil Alerte: {p.minStock}</span>
                      <span>Coût unitaire: {p.buyPrice.toLocaleString('fr-FR')} FCFA</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-red-500 h-2 rounded-full"
                        style={{ width: `${Math.max(5, (p.stock / p.minStock) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <input
                      type="number"
                      min="1"
                      value={qty}
                      onChange={(e) =>
                        setReplenishAmount({ ...replenishAmount, [p.id]: Number(e.target.value) })
                      }
                      className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold font-mono"
                    />
                    <button
                      onClick={() => handleReplenish(p)}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" /> Réapprovisionner (+{qty})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Stock Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h4 className="font-bold text-slate-800 text-sm">Tous les Articles & Mouvements de Stock</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Réf</th>
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3 text-center">Niveau Actuel</th>
                <th className="px-4 py-3 text-center">Seuil Min</th>
                <th className="px-4 py-3 text-right">Valeur d'Achat</th>
                <th className="px-4 py-3 text-center">Entrée Express</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-slate-600">{p.code}</td>
                  <td className="px-4 py-3 font-bold text-slate-800">{p.name}</td>
                  <td className="px-4 py-3 text-slate-500">{p.category}</td>
                  <td className="px-4 py-3 text-center font-mono font-bold text-sm">
                    <span className={p.stock <= p.minStock ? 'text-red-600' : 'text-slate-800'}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-slate-500">{p.minStock}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-800">
                    {(p.stock * p.buyPrice).toLocaleString('fr-FR')} FCFA
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleReplenish(p)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700 font-bold rounded text-[11px] transition-colors"
                    >
                      +10 Unités
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
