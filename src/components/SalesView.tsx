import React, { useState } from 'react';
import { Transaction } from '../types';
import { ShoppingCart, Plus, Printer, User, Filter } from 'lucide-react';

interface SalesViewProps {
  transactions: Transaction[];
  searchQuery: string;
  onOpenNewSale: () => void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  transactions,
  searchQuery,
  onOpenNewSale,
}) => {
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [cashierFilter, setCashierFilter] = useState<string>('ALL');

  const salesOnly = transactions.filter((t) => t.type === 'Vente');

  // Extract unique cashier names for filter dropdown
  const cashierNames = Array.from(
    new Set(salesOnly.map((s) => s.cashierName || 'Administrateur'))
  );

  const filteredSales = salesOnly.filter((s) => {
    // Filter by cashier
    if (cashierFilter !== 'ALL') {
      const cashier = s.cashierName || 'Administrateur';
      if (cashier.toLowerCase() !== cashierFilter.toLowerCase()) return false;
    }

    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.reference.toLowerCase().includes(q) ||
      s.productOrDetail.toLowerCase().includes(q) ||
      (s.customerOrSupplier && s.customerOrSupplier.toLowerCase().includes(q)) ||
      (s.cashierName && s.cashierName.toLowerCase().includes(q))
    );
  });

  const totalSalesRevenue = salesOnly.reduce((acc, curr) => acc + curr.amount, 0);
  const filteredRevenue = filteredSales.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div id="sales-view" className="flex-1 p-6 overflow-y-auto space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <ShoppingCart className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Historique des Ventes & POS Caisses</h2>
            <p className="text-xs text-slate-500">
              Total Ventes Cumulées : <span className="font-bold text-slate-800 font-mono">{totalSalesRevenue.toLocaleString('fr-FR')} FCFA</span>
              {cashierFilter !== 'ALL' && (
                <span className="ml-2 text-indigo-600 font-semibold">
                  (Filtre {cashierFilter} : {filteredRevenue.toLocaleString('fr-FR')} FCFA)
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Cashier Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={cashierFilter}
              onChange={(e) => setCashierFilter(e.target.value)}
              className="bg-transparent font-medium text-slate-700 outline-none text-xs cursor-pointer"
            >
              <option value="ALL">Toutes les Caisses</option>
              {cashierNames.map((name) => (
                <option key={name} value={name}>
                  Caisse : {name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onOpenNewSale}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Vente / Caisse</span>
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Réf Vente</th>
                <th className="px-4 py-3">Date & Heure</th>
                <th className="px-4 py-3">Caissier / Agent</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Articles / Détails</th>
                <th className="px-4 py-3 text-center">Quantité</th>
                <th className="px-4 py-3 text-right">Montant Total</th>
                <th className="px-4 py-3 text-center">Statut</th>
                <th className="px-4 py-3 text-center">Reçu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                    Aucune vente enregistrée pour cette caisse / sélection.
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-700">{s.reference}</td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">{s.date}</td>
                    <td className="px-4 py-3 font-semibold text-indigo-700">
                      <span className="inline-flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded text-[11px]">
                        <User className="w-3 h-3 text-indigo-500" />
                        {s.cashierName || 'Administrateur'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {s.customerOrSupplier || 'Client Comptoir'}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700 max-w-[240px] truncate">
                      {s.productOrDetail}
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-slate-800">
                      {s.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 text-sm">
                      {s.amount.toLocaleString('fr-FR')} FCFA
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setSelectedTx(s)}
                        className="text-slate-500 hover:text-indigo-600 p-1 rounded inline-flex items-center gap-1 font-medium text-[11px] cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Reçu
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable / Receipt Modal */}
      {selectedTx && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden p-6 space-y-4 font-mono text-xs">
            <div className="text-center border-b border-dashed border-slate-300 pb-3">
              <h3 className="font-bold text-base text-slate-900 font-sans">LIBRAIRIE ÉDUCATION+</h3>
              <p className="text-[11px] text-slate-500">Ticket de Caisse N° {selectedTx.reference}</p>
              <p className="text-[10px] text-slate-400 mt-1">{selectedTx.date}</p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Caissier :</span>
                <span className="font-bold text-indigo-700">{selectedTx.cashierName || 'Administrateur'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Client :</span>
                <span className="font-bold text-slate-800">{selectedTx.customerOrSupplier || 'Client Comptoir'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Paiement :</span>
                <span className="font-bold text-slate-800">Espèces / Mobile Money</span>
              </div>
            </div>

            <div className="border-t border-b border-dashed border-slate-300 py-3 space-y-2">
              <div className="flex justify-between font-bold text-slate-800">
                <span>Désignation</span>
                <span>Total</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span className="truncate max-w-[200px]">{selectedTx.productOrDetail}</span>
                <span>{selectedTx.amount.toLocaleString('fr-FR')} FCFA</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-sm font-bold text-slate-900 pt-1">
              <span>TOTAL PAYÉ:</span>
              <span className="text-indigo-900 text-base">{selectedTx.amount.toLocaleString('fr-FR')} FCFA</span>
            </div>

            <div className="text-center text-[10px] text-slate-400 pt-3 border-t border-dashed border-slate-200">
              <p>Merci de votre visite à la LIBRAIRIE ÉDUCATION+ !</p>
              <p>Conservez ce ticket pour tout échange sous 7 jours.</p>
            </div>

            <button
              onClick={() => setSelectedTx(null)}
              className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white font-sans text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Fermer le Reçu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

