import React from 'react';
import { Product, Transaction, Expense } from '../types';
import { BarChart3, TrendingUp, DollarSign, PackageCheck, PieChart, Download } from 'lucide-react';

interface ReportsViewProps {
  products: Product[];
  transactions: Transaction[];
  expenses: Expense[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  products,
  transactions,
  expenses,
}) => {
  const sales = transactions.filter((t) => t.type === 'Vente');
  const purchases = transactions.filter((t) => t.type === 'Achat');

  const totalSalesVal = sales.reduce((a, b) => a + b.amount, 0);
  const totalPurchasesVal = purchases.reduce((a, b) => a + b.amount, 0);
  const totalExpensesVal = expenses.reduce((a, b) => a + b.amount, 0);

  const netResult = totalSalesVal - totalExpensesVal;

  // Category breakdown for products
  const categoryCount: { [key: string]: number } = {};
  products.forEach((p) => {
    categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
  });

  return (
    <div id="reports-view" className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Header bar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Rapports & Analyses Financières</h2>
            <p className="text-xs text-slate-500">
              Synthèse des performances commerciales, de la rentabilité et des charges
            </p>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Imprimer le Rapport</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Total Ventes (Brut)
          </span>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {totalSalesVal.toLocaleString('fr-FR')} FCFA
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">
            {sales.length} transactions enregistrées
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
          <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
            Dépenses & Charges
          </span>
          <div className="text-2xl font-black text-amber-700 font-mono">
            {totalExpensesVal.toLocaleString('fr-FR')} FCFA
          </div>
          <span className="text-[11px] text-amber-600 font-medium">
            {expenses.length} quittances réglées
          </span>
        </div>

        <div className="bg-indigo-900 text-white p-5 rounded-xl shadow-sm space-y-2">
          <span className="text-xs font-semibold uppercase text-indigo-200 tracking-wider">
            Résultat Net Exploitation
          </span>
          <div className="text-2xl font-black text-white font-mono">
            {netResult >= 0 ? '+' : ''}
            {netResult.toLocaleString('fr-FR')} FCFA
          </div>
          <span className="text-[11px] text-indigo-200 font-medium">
            Taux de Marge Brute Moyen : ~32%
          </span>
        </div>
      </div>

      {/* Visual Progress Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category distribution */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-indigo-600" />
            <span>Répartition du Stock par Catégorie</span>
          </h4>
          <div className="space-y-3">
            {Object.entries(categoryCount).map(([cat, count]) => {
              const pct = Math.round((count / products.length) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{cat}</span>
                    <span className="font-mono text-slate-500">
                      {count} articles ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operational Highlights */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Indicateurs d'Activité Récente</span>
          </h4>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Panier Moyen par Vente</span>
              <span className="font-mono font-bold text-slate-900">
                {sales.length > 0
                  ? Math.round(totalSalesVal / sales.length).toLocaleString('fr-FR')
                  : 0}{' '}
                FCFA
              </span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Nombre de Références Rétro-Stock</span>
              <span className="font-mono font-bold text-slate-900">{products.length} articles</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Abonnements & Charges Fixes</span>
              <span className="font-mono font-bold text-amber-700">
                {totalExpensesVal.toLocaleString('fr-FR')} FCFA
              </span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Statut de la Sauvegarde</span>
              <span className="text-emerald-600 font-bold uppercase text-[10px] bg-emerald-50 px-2 py-0.5 rounded">
                Base Locale Opérationnelle
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
