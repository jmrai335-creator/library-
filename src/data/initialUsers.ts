import { UserProfile } from '../types';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user-admin',
    name: 'Administrateur',
    role: 'admin',
    code: 'ADM',
    pin: '1234',
    avatarColor: 'bg-indigo-600',
  },
  {
    id: 'user-cashier-1',
    name: 'Caissier 1',
    role: 'cashier',
    code: 'C1',
    pin: '1111',
    avatarColor: 'bg-emerald-600',
  },
  {
    id: 'user-cashier-2',
    name: 'Caissier 2',
    role: 'cashier',
    code: 'C2',
    pin: '2222',
    avatarColor: 'bg-amber-600',
  },
];
