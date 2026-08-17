import React, { useState } from 'react';
import { Contact } from '../types';
import { Users, UserPlus, Phone, Mail, Building2, CreditCard } from 'lucide-react';

interface ContactsViewProps {
  contacts: Contact[];
  searchQuery: string;
  onAddContact: (contact: Contact) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  contacts,
  searchQuery,
  onAddContact,
}) => {
  const [filterType, setFilterType] = useState<'Tous' | 'Client' | 'Fournisseur'>('Tous');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'Client' | 'Fournisseur'>('Client');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const filteredContacts = contacts.filter((c) => {
    const matchesType = filterType === 'Tous' || c.type === filterType;
    const matchesSearch =
      !searchQuery ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newC: Contact = {
      id: 'c-' + Date.now(),
      name,
      type,
      phone,
      email,
      balance: 0,
      totalOrders: 0
    };

    onAddContact(newC);
    setName('');
    setPhone('');
    setEmail('');
    setIsModalOpen(false);
  };

  return (
    <div id="contacts-view" className="flex-1 p-6 overflow-y-auto space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-indigo-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Répertoire Clients & Fournisseurs</h2>
            <p className="text-xs text-slate-500">
              Gérez vos partenaires commerciaux, comptes clients et encours fournisseurs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setFilterType('Tous')}
              className={`px-3 py-1 rounded-md transition-all ${
                filterType === 'Tous' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setFilterType('Client')}
              className={`px-3 py-1 rounded-md transition-all ${
                filterType === 'Client' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              Clients
            </button>
            <button
              onClick={() => setFilterType('Fournisseur')}
              className={`px-3 py-1 rounded-md transition-all ${
                filterType === 'Fournisseur' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              Fournisseurs
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nouveau Contact</span>
          </button>
        </div>
      </div>

      {/* Grid of Contacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.length === 0 ? (
          <div className="col-span-full bg-white p-8 text-center text-slate-400 rounded-xl border border-slate-200 text-xs">
            Aucun contact trouvé.
          </div>
        ) : (
          filteredContacts.map((c) => (
            <div key={c.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                  <span
                    className={`inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      c.type === 'Client' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {c.type}
                  </span>
                </div>
                <div className="text-right font-mono">
                  <span className="text-[10px] text-slate-400 uppercase block">Solde</span>
                  <span
                    className={`font-bold text-xs ${
                      c.balance > 0
                        ? 'text-emerald-600'
                        : c.balance < 0
                        ? 'text-red-600'
                        : 'text-slate-700'
                    }`}
                  >
                    {c.balance.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100 font-sans">
                {c.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.phone}</span>
                  </div>
                )}
                {c.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{c.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{c.totalOrders} Opérations enregistrées</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Contact Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
              Ajouter un Nouveau Contact
            </h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Nom Complet / Raison Sociale
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Librairie Centrale / M. Diallo..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Type de Contact
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'Client' | 'Fournisseur')}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                >
                  <option value="Client">Client</option>
                  <option value="Fournisseur">Fournisseur</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Téléphone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+225 07..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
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
                  Créer le Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
