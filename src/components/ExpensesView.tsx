import React, { useState } from 'react';
import { Expense } from '../types';
import { Receipt, Plus, Calendar, DollarSign, Tag } from 'lucide-react';

interface ExpensesViewProps {
  expenses: Expense[];
  searchQuery: string;
  onAddExpense: (expense: Expense) => void;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  expenses,
  searchQuery,
  onAddExpense,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState('Utilitaires');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(10000);

  const filteredExpenses = expenses.filter((e) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.reference.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q)
    );
  });

  const totalExpensesAmount = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!description.trim()) return;

    const newExp: Expense = {
      id: 'exp-' + Date.now(),
      reference: `D23-${Math.floor(1000 + Math.random() * 9000)}`,
      category,
      description,
      amount: Number(amount),
      date: new Date().toISOString().slice(0, 10),
      status: 'Payé'
    };

    onAddExpense(newExp);
    setDescription('');
    setIsModalOpen(false);
  };

  return (
    <div id="expenses-view" className="flex-1 p-6 overflow-y-auto space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Receipt className="w-5 h-5 text-amber-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Suivi des Dépenses & Charges</h2>
            <p className="text-xs text-slate-500">
              Total Dépenses Enregistrées :{' '}
              <span className="font-bold text-amber-700 font-mono">
                {totalExpensesAmount.toLocaleString('fr-FR')} FCFA
              </span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Saisir une Dépense</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Réf Dépense</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Description / Motif</th>
                <th className="px-4 py-3 text-right">Montant (FCFA)</th>
                <th className="px-4 py-3 text-center">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Aucune dépense trouvée.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-700">{e.reference}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{e.date}</td>
                    <td className="px-4 py-3">
                      <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-semibold">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">{e.description}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-amber-700 text-sm">
                      {e.amount.toLocaleString('fr-FR')} FCFA
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
              Enregistrer une Nouvelle Dépense
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Catégorie
                </label>
                <select
                  value={category}
                  onChange={(ev) => setCategory(ev.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                >
                  <option value="Utilitaires">Utilitaires (Électricité, Eau)</option>
                  <option value="Loyer">Loyer Magasin</option>
                  <option value="Internet & Tel">Internet & Téléphonie</option>
                  <option value="Maintenance">Maintenance & Entretien</option>
                  <option value="Transport">Transport & Livraisons</option>
                  <option value="Autre">Autre Charge</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Description / Motif
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(ev) => setDescription(ev.target.value)}
                  placeholder="ex: Facture Électricité Boutique..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Montant (FCFA)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(ev) => setAmount(Number(ev.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono font-bold"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
                >
                  Valider la Dépense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
