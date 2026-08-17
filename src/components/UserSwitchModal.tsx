import React, { useState } from 'react';
import { UserProfile } from '../types';
import { ShieldCheck, UserCheck, Lock, X, Check, KeyRound, AlertCircle } from 'lucide-react';

interface UserSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
}

export const UserSwitchModal: React.FC<UserSwitchModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onSelectUser,
}) => {
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  if (!isOpen) return null;

  const handleUserClick = (u: UserProfile) => {
    setSelectedUser(u);
    setPinInput('');
    setPinError('');
  };

  const handleConfirmSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (selectedUser.pin && pinInput !== selectedUser.pin) {
      setPinError('Code PIN incorrect. Veuillez réessayer.');
      return;
    }

    onSelectUser(selectedUser);
    handleClose();
  };

  const handleClose = () => {
    setSelectedUser(null);
    setPinInput('');
    setPinError('');
    onClose();
  };

  return (
    <div
      id="user-switch-modal-overlay"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
    >
      <div
        id="user-switch-modal-card"
        className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">Changer de Session / Caissier</h3>
              <p className="text-xs text-slate-400">
                Sélectionnez votre compte utilisateur
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-500 font-medium">
            Session actuelle : <span className="font-bold text-slate-800">{currentUser.name}</span> ({currentUser.role === 'admin' ? 'Administrateur' : 'Caissier'})
          </div>

          {!selectedUser ? (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Choisissez un compte
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {users.map((u) => {
                  const isCurrent = currentUser.id === u.id;
                  const isAdmin = u.role === 'admin';
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleUserClick(u)}
                      className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-indigo-500 bg-indigo-50/50 shadow-2xs'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs ${u.avatarColor}`}
                        >
                          {u.code}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                            <span>{u.name}</span>
                            {isAdmin ? (
                              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5">
                                <ShieldCheck className="w-3 h-3" /> Admin
                              </span>
                            ) : (
                              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-semibold">
                                Caisse
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            {currentUser.role === 'admin' ? (
                              <>Code PIN : <code className="font-mono bg-slate-100 px-1 rounded text-slate-800 font-bold">{u.pin}</code></>
                            ) : (
                              <span className="text-slate-400 italic">Code PIN confidentiel</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {isCurrent ? (
                        <div className="p-1 bg-indigo-600 text-white rounded-full">
                          <Check className="w-4 h-4" />
                        </div>
                      ) : (
                        <Lock className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmSwitch} className="space-y-4 pt-1">
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0 ${selectedUser.avatarColor}`}
                >
                  {selectedUser.code}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">{selectedUser.name}</div>
                  <div className="text-xs text-slate-500">
                    {selectedUser.role === 'admin' ? 'Administrateur Général' : 'Session Caisse'}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Code PIN ({selectedUser.name})</span>
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder={currentUser.role === 'admin' ? `Entrez le PIN (${selectedUser.pin})` : 'Saisir le code PIN...'}
                  autoFocus
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-center font-mono text-lg tracking-widest font-bold focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
                {currentUser.role === 'admin' ? (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Code PIN (Admin) : <span className="font-mono font-bold text-slate-600">{selectedUser.pin}</span>
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Entrez votre code PIN secret à 4 chiffres.
                  </p>
                )}
              </div>

              {pinError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{pinError}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="flex-1 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                >
                  Se Connecter
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
