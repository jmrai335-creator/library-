export type TransactionType = 'Vente' | 'Achat' | 'Dépense';

export type TransactionStatus = 'Complété' | 'Réceptionné' | 'Payé' | 'En attente' | 'Annulé';

export type UserRole = 'admin' | 'cashier';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  code: string; // e.g. "C1", "C2", "ADM"
  pin: string;
  avatarColor: string;
  activeShiftStart?: string;
}

export interface Transaction {
  id: string;
  reference: string;
  type: TransactionType;
  productOrDetail: string;
  quantity: number | string;
  unitPrice?: number;
  amount: number;
  status: TransactionStatus;
  date: string;
  customerOrSupplier?: string;
  cashierId?: string;
  cashierName?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  buyPrice: number;
  sellPrice: number;
  unit: string;
}

export interface Expense {
  id: string;
  reference: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  status: 'Payé' | 'En attente';
}

export interface Contact {
  id: string;
  name: string;
  type: 'Client' | 'Fournisseur';
  phone: string;
  email: string;
  balance: number;
  totalOrders: number;
}
