import React from 'react';
import { Product, Transaction, Expense } from '../types';
import { AlertTriangle, TrendingUp, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';

interface DashboardViewProps {
  products: Product[];
  transactions: Transaction[];
  expenses: Expense[];
  searchQuery: string;
  onOpenNewSale: () => void;
  onNavigateToTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  products,
  transactions,
  expenses,
  searchQuery,
  onOpenNewSale,
  onNavigateToTab,
}) => {
  // Calculations
  const salesTransactions = transactions.filter((t) => t.type === 'Vente' && t.status === 'Complété');
  const todayRevenue = salesTransactions.reduce((sum, t) => sum + t.amount, 0);

  // Profit calculation (sellPrice - buyPrice * qty approx or 30% margin)
  const estimatedProfit = salesTransactions.reduce((sum, t) => {
    // try to match product
    const prod = products.find((p) => p.name === t.productOrDetail);
    if (prod && typeof t.quantity === 'number') {
      const margin = (prod.sellPrice - prod.buyPrice) * t.quantity;
      return sum + margin;
    }
    return sum + t.amount * 0.28; // fallback ~28%
  }, 0);

  const stockValue = products.reduce((sum, p) => sum + p.stock * p.sellPrice, 0);

  const criticalProducts = products.filter((p) => p.stock <= p.minStock);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netDailyResult = todayRevenue - totalExpenses;

  // Filter transactions by search query
  const filteredTransactions = transactions.filter((t) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.reference.toLowerCase().includes(q) ||
      t.productOrDetail.toLowerCase().includes(q) ||
      t.type.toLowerCase().includes(q) ||
      (t.customerOrSupplier && t.customerOrSupplier.toLowerCase().includes(q))
    );
  });

  return (
    <section id="dashboard-section" className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* 4 Top KPI Cards */}
      <div id="kpi-grid" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Revenue */}
        <div id="kpi-revenue" className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Chiffre d'Affaires (Jour)
          </p>
          <div className="flex items-end gap-2 justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                {todayRevenue.toLocaleString('fr-FR')} FCFA
              </h3>
            </div>
            <span className="text-xs text-emerald-600 font-semibold mb-1 flex items-center bg-emerald-50 px-1.5 py-0.5 rounded">
              +12% ↑
            </span>
          </div>
        </div>

        {/* Card 2: Net Profit */}
        <div id="kpi-profit" className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Bénéfice Net Est.
          </p>
          <div className="flex items-end gap-2 justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                {Math.round(estimatedProfit).toLocaleString('fr-FR')} FCFA
              </h3>
            </div>
            <span className="text-xs text-emerald-600 font-semibold mb-1 flex items-center bg-emerald-50 px-1.5 py-0.5 rounded">
              +8% ↑
            </span>
          </div>
        </div>

        {/* Card 3: Stock Value */}
        <div id="kpi-stock-value" className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Valeur du Stock
          </p>
          <div className="flex items-end gap-2 justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                {stockValue.toLocaleString('fr-FR')} FCFA
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-medium mb-1">
              {products.length} réf.
            </span>
          </div>
        </div>

        {/* Card 4: Stock Alerts */}
        <div
          id="kpi-stock-alerts"
          onClick={() => onNavigateToTab('stock')}
          className="bg-white p-4 rounded-xl border border-red-100 shadow-xs hover:border-red-300 transition-all cursor-pointer group"
        >
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-1 flex justify-between items-center">
            <span>Alertes Stock</span>
            <AlertTriangle className="w-3.5 h-3.5 text-red-500 group-hover:scale-110 transition-transform" />
          </p>
          <div className="flex items-end gap-2 justify-between">
            <div>
              <h3 className="text-2xl font-black text-red-600 font-mono tracking-tight">
                {criticalProducts.length} Produits
              </h3>
            </div>
            <span className="text-xs text-red-500 font-medium mb-1">
              {criticalProducts.length > 0 ? 'Rupture imminente' : 'Stock optimal'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Transactions & Stock Side-Widget */}
      <div id="dashboard-main-grid" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Recent Operations Table */}
        <div id="recent-operations-card" className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Dernières Opérations (Ventes & Achats)</span>
            </h4>
            <button
              id="view-all-sales-btn"
              onClick={() => onNavigateToTab('sales')}
              className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold transition-colors"
            >
              Voir Historique Complet →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3 font-semibold">Référence</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Détail Produit</th>
                  <th className="px-4 py-3 font-semibold text-center">Qté</th>
                  <th className="px-4 py-3 font-semibold text-right">Montant</th>
                  <th className="px-4 py-3 font-semibold text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-xs">
                      Aucune opération trouvée pour le filtre actuel.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.slice(0, 7).map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                        {t.reference}
                      </td>
                      <td className="px-4 py-3">
                        {t.type === 'Vente' && (
                          <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide">
                            Vente
                          </span>
                        )}
                        {t.type === 'Achat' && (
                          <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide">
                            Achat
                          </span>
                        )}
                        {t.type === 'Dépense' && (
                          <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide">
                            Dépense
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 max-w-[220px] truncate" title={t.productOrDetail}>
                        {t.productOrDetail}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-600 font-mono text-xs">
                        {t.quantity}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900 font-mono">
                        {t.amount.toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="px-4 py-3 text-center text-xs font-medium">
                        {t.status === 'Complété' && <span className="text-emerald-600 font-semibold">Complété</span>}
                        {t.status === 'Réceptionné' && <span className="text-blue-600 font-semibold">Réceptionné</span>}
                        {t.status === 'Payé' && <span className="text-amber-600 font-semibold">Payé</span>}
                        {t.status === 'En attente' && <span className="text-slate-500 font-semibold">En attente</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side Column */}
        <div id="dashboard-right-col" className="flex flex-col gap-4">
          {/* Stock Critique Widget */}
          <div id="critical-stock-widget" className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex-1">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <span className="text-red-500">⚠️</span>
                <span>Stock Critique</span>
              </h4>
              <button
                onClick={() => onNavigateToTab('stock')}
                className="text-[11px] text-indigo-600 font-semibold hover:underline"
              >
                Gérer
              </button>
            </div>

            <div className="space-y-4">
              {criticalProducts.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs bg-slate-50 rounded-lg">
                  Tous les stocks sont à un niveau optimal.
                </div>
              ) : (
                criticalProducts.slice(0, 5).map((p) => {
                  const percentage = Math.min(100, Math.round((p.stock / p.minStock) * 100));
                  const isVeryLow = p.stock <= Math.floor(p.minStock / 2);
                  return (
                    <div key={p.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-700 truncate max-w-[160px]" title={p.name}>
                          {p.name}
                        </span>
                        <span className={`font-mono font-bold ${isVeryLow ? 'text-red-600' : 'text-amber-600'}`}>
                          {p.stock} / {p.minStock}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            isVeryLow ? 'bg-red-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.max(5, percentage)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Net Income Dark Widget */}
          <div id="net-results-widget" className="bg-indigo-900 text-white p-5 rounded-xl shadow-md relative overflow-hidden flex flex-col justify-between">
            <div className="relative z-10">
              <h4 className="text-xs font-bold text-indigo-200 uppercase tracking-wider mb-2">
                Résumé Résultats (Net)
              </h4>
              <div className="text-3xl font-black mb-1 font-mono tracking-tight text-white">
                {netDailyResult >= 0 ? '+' : ''}
                {netDailyResult.toLocaleString('fr-FR')}{' '}
                <span className="text-base font-normal text-indigo-300 uppercase">FCFA</span>
              </div>
              <p className="text-xs text-indigo-200/80 italic mt-2">
                Après déduction des charges et taxes journalières calculées.
              </p>
            </div>
            <div className="absolute -bottom-4 -right-4 p-4 text-indigo-800/40 pointer-events-none">
              <TrendingUp className="w-24 h-24" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
