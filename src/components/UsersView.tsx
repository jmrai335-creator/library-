import React, { useState } from 'react';
import { UserProfile, Transaction } from '../types';
import { Users, ShieldCheck, ShoppingBag, Plus, KeyRound, Lock, CheckCircle2 } from 'lucide-react';

interface UsersViewProps {
  users: UserProfile[];
  currentUser: UserProfile;
  transactions: Transaction[];
  onUpdateUserPin: (userId: string, newPin: string) => void;
  onAddUser: (newUser: UserProfile) => void;
  onSwitchUser: (user: UserProfile) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  currentUser,
  transactions,
  onUpdateUserPin,
  onAddUser,
  onSwitchUser,
}) => {
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [newPinVal, setNewPinVal] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  const [newName, setNewName] = useState<string>('');
  const [newCode, setNewCode] = useState<string>('');
  const [newRole, setNewRole] = useState<'admin' | 'cashier'>('cashier');
  const [newPin, setNewPin] = useState<string>('3333');

  // Compute sales per cashier
  const sales = transactions.filter((t) => t.type === 'Vente');

  const getCashierStats = (userName: string) => {
    const cashierSales = sales.filter(
      (t) => t.cashierName?.toLowerCase() === userName.toLowerCase()
    );
    const totalAmount = cashierSales.reduce((acc, curr) => acc + curr.amount, 0);
    return {
      count: cashierSales.length,
      amount: totalAmount,
    };
  };

  const handleSavePin = (userId: string) => {
    if (!newPinVal || newPinVal.length < 4) return;
    onUpdateUserPin(userId, newPinVal);
    setEditingUserId(null);
    setNewPinVal('');
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCode.trim()) return;

    const colors = ['bg-purple-600', 'bg-blue-600', 'bg-teal-600', 'bg-rose-600', 'bg-orange-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const user: UserProfile = {
      id: 'user-' + Date.now(),
      name: newName.trim(),
      code: newCode.trim().toUpperCase(),
      role: newRole,
      pin: newPin.trim() || '1234',
      avatarColor: randomColor,
    };

    onAddUser(user);
    setNewName('');
    setNewCode('');
    setShowAddForm(false);
  };

  return (
    <div id="users-view" className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-xl border border-slate-200 shadow-xs gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Gestion des Caisses & Utilisateurs</h2>
            <p className="text-xs text-slate-500">
              Contrôle des accès, rôles (Administrateur, Caissier 1, Caissier 2) et codes PIN
            </p>
          </div>
        </div>

        {currentUser.role === 'admin' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Ajouter une Caisse / Utilisateur</span>
          </button>
        )}
      </div>

      {/* Add User Form Modal / Expansion */}
      {showAddForm && (
        <form onSubmit={handleCreateUser} className="bg-white p-5 rounded-xl border border-indigo-200 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
            Créer une Nouvelle Caisse ou Profil Utilisateur
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nom (ex: Caissier 3)</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Caissier 3..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Code / Sigle (ex: C3)</label>
              <input
                type="text"
                required
                maxLength={4}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="C3..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rôle</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-indigo-500"
              >
                <option value="cashier">Caissier / Caisse</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Code PIN</label>
              <input
                type="text"
                required
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="3333..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 cursor-pointer"
            >
              Enregistrer l'Utilisateur
            </button>
          </div>
        </form>
      )}

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {users.map((u) => {
          const stats = getCashierStats(u.name);
          const isCurrent = currentUser.id === u.id;
          const isAdmin = u.role === 'admin';

          return (
            <div
              key={u.id}
              className={`bg-white rounded-xl border p-5 flex flex-col justify-between space-y-4 shadow-xs transition-all ${
                isCurrent ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl text-white font-black text-base flex items-center justify-center shadow-xs ${u.avatarColor}`}
                    >
                      {u.code}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                        <span>{u.name}</span>
                        {isCurrent && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-1.5 py-0.5 rounded">
                            Session Active
                          </span>
                        )}
                      </h3>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        {isAdmin ? (
                          <span className="font-semibold text-indigo-600 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Accès Administrateur
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-600">Poste Caisse</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Performance stats */}
                <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-slate-400" /> Ventes réalisées :
                    </span>
                    <span className="font-mono font-bold text-slate-800">{stats.count} ventes</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Recette Totale :</span>
                    <span className="font-mono font-black text-emerald-600">
                      {stats.amount.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                </div>

                {/* PIN Code box */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                  <span className="text-slate-500 flex items-center gap-1 font-medium">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-500" /> Code PIN :
                  </span>

                  {editingUserId === u.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        maxLength={6}
                        value={newPinVal}
                        onChange={(e) => setNewPinVal(e.target.value)}
                        placeholder={u.pin}
                        className="w-16 px-1.5 py-0.5 border border-indigo-400 rounded text-center font-mono font-bold text-xs"
                      />
                      <button
                        onClick={() => handleSavePin(u.id)}
                        className="p-1 bg-emerald-600 text-white rounded cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <code className="bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-slate-800 text-xs">
                        {currentUser.role === 'admin' ? u.pin : '••••••'}
                      </code>
                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            setEditingUserId(u.id);
                            setNewPinVal(u.pin);
                          }}
                          className="text-[11px] text-indigo-600 hover:underline cursor-pointer"
                        >
                          Modifier
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action */}
              <div>
                {!isCurrent ? (
                  <button
                    onClick={() => onSwitchUser(u)}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Basculer vers {u.name}</span>
                  </button>
                ) : (
                  <div className="w-full py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-lg text-center">
                    Session En Cours
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
