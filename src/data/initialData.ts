import { Product, Transaction, Expense, Contact } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    code: 'PRD-001',
    name: "L'Étranger - Albert Camus",
    category: 'Livres & Romans',
    stock: 24,
    minStock: 10,
    buyPrice: 3200,
    sellPrice: 4500,
    unit: 'Unité'
  },
  {
    id: 'p2',
    code: 'PRD-002',
    name: 'Lot Cahiers 200p (Hachette)',
    category: 'Papeterie',
    stock: 85,
    minStock: 20,
    buyPrice: 350,
    sellPrice: 500,
    unit: 'Lot de 10'
  },
  {
    id: 'p3',
    code: 'PRD-003',
    name: 'Stylo BIC Bleu (Boîte de 50)',
    category: 'Fournitures Bureau',
    stock: 42,
    minStock: 15,
    buyPrice: 1800,
    sellPrice: 2500,
    unit: 'Boîte'
  },
  {
    id: 'p4',
    code: 'PRD-004',
    name: 'Calculatrice TI-30X IIB',
    category: 'Électronique',
    stock: 12,
    minStock: 5,
    buyPrice: 14000,
    sellPrice: 18000,
    unit: 'Unité'
  },
  {
    id: 'p5',
    code: 'PRD-005',
    name: 'Cahiers 100p Grand Format',
    category: 'Papeterie',
    stock: 3,
    minStock: 50,
    buyPrice: 200,
    sellPrice: 300,
    unit: 'Unité'
  },
  {
    id: 'p6',
    code: 'PRD-006',
    name: 'Roman: Terre Promise',
    category: 'Livres & Romans',
    stock: 8,
    minStock: 40,
    buyPrice: 3000,
    sellPrice: 4200,
    unit: 'Unité'
  },
  {
    id: 'p7',
    code: 'PRD-007',
    name: 'Cartouche Encre Imprimante HP 652',
    category: 'Informatique',
    stock: 1,
    minStock: 10,
    buyPrice: 12500,
    sellPrice: 16000,
    unit: 'Cartouche'
  },
  {
    id: 'p8',
    code: 'PRD-008',
    name: 'Rame de Papier A4 80g (500 feuilles)',
    category: 'Papeterie',
    stock: 64,
    minStock: 25,
    buyPrice: 2800,
    sellPrice: 3800,
    unit: 'Rame'
  },
  {
    id: 'p9',
    code: 'PRD-009',
    name: 'Surligneurs Stabilo Boss (Pochette de 4)',
    category: 'Fournitures Bureau',
    stock: 28,
    minStock: 12,
    buyPrice: 2200,
    sellPrice: 3200,
    unit: 'Pochette'
  },
  {
    id: 'p10',
    code: 'PRD-010',
    name: 'Dictionnaire Le Petit Robert 2024',
    category: 'Livres & Dictionnaires',
    stock: 15,
    minStock: 5,
    buyPrice: 22000,
    sellPrice: 28000,
    unit: 'Unité'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    reference: 'V23-1024',
    type: 'Vente',
    productOrDetail: "L'Étranger - Albert Camus",
    quantity: 2,
    unitPrice: 4500,
    amount: 9000,
    status: 'Complété',
    date: '2023-10-24 14:32',
    customerOrSupplier: 'Client Comptoir'
  },
  {
    id: 't2',
    reference: 'A23-0056',
    type: 'Achat',
    productOrDetail: 'Lot Cahiers 200p (Hachette)',
    quantity: 50,
    unitPrice: 500,
    amount: 25000,
    status: 'Réceptionné',
    date: '2023-10-24 11:15',
    customerOrSupplier: 'Fournisseur Hachette'
  },
  {
    id: 't3',
    reference: 'V23-1025',
    type: 'Vente',
    productOrDetail: 'Stylo BIC Bleu (Boîte)',
    quantity: 5,
    unitPrice: 2500,
    amount: 12500,
    status: 'Complété',
    date: '2023-10-24 10:45',
    customerOrSupplier: 'École Saint-Exupéry'
  },
  {
    id: 't4',
    reference: 'D23-0112',
    type: 'Dépense',
    productOrDetail: 'Électricité Boutique Octobre',
    quantity: '-',
    amount: 42000,
    status: 'Payé',
    date: '2023-10-24 09:20',
    customerOrSupplier: 'CIE Énergie'
  },
  {
    id: 't5',
    reference: 'V23-1026',
    type: 'Vente',
    productOrDetail: 'Calculatrice TI-30X IIB',
    quantity: 1,
    unitPrice: 18000,
    amount: 18000,
    status: 'Complété',
    date: '2023-10-24 08:50',
    customerOrSupplier: 'M. Kouassi Jean'
  },
  {
    id: 't6',
    reference: 'V23-1027',
    type: 'Vente',
    productOrDetail: 'Surligneurs Stabilo Boss (Pochette de 4)',
    quantity: 3,
    unitPrice: 3200,
    amount: 9600,
    status: 'Complété',
    date: '2023-10-23 16:40',
    customerOrSupplier: 'Client Comptoir'
  },
  {
    id: 't7',
    reference: 'A23-0057',
    type: 'Achat',
    productOrDetail: 'Rame de Papier A4 80g',
    quantity: 20,
    unitPrice: 2800,
    amount: 56000,
    status: 'Réceptionné',
    date: '2023-10-23 14:00',
    customerOrSupplier: 'Papeterie Centrale'
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'e1',
    reference: 'D23-0112',
    category: 'Utilitaires',
    description: 'Électricité Boutique Octobre',
    amount: 42000,
    date: '2023-10-24',
    status: 'Payé'
  },
  {
    id: 'e2',
    reference: 'D23-0111',
    category: 'Loyer',
    description: 'Loyer Mensuel Magasin Principal',
    amount: 250000,
    date: '2023-10-01',
    status: 'Payé'
  },
  {
    id: 'e3',
    reference: 'D23-0110',
    category: 'Internet & Tel',
    description: 'Abonnement Fibre Optique',
    amount: 35000,
    date: '2023-10-05',
    status: 'Payé'
  },
  {
    id: 'e4',
    reference: 'D23-0113',
    category: 'Maintenance',
    description: 'Nettoyage climatisations',
    amount: 15000,
    date: '2023-10-20',
    status: 'Payé'
  }
];

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'c1',
    name: 'École Saint-Exupéry',
    type: 'Client',
    phone: '+225 07 08 12 34 56',
    email: 'comptabilite@st-exupery.ci',
    balance: 45000,
    totalOrders: 18
  },
  {
    id: 'c2',
    name: 'M. Kouassi Jean',
    type: 'Client',
    phone: '+225 05 44 33 22 11',
    email: 'j.kouassi@gmail.com',
    balance: 0,
    totalOrders: 5
  },
  {
    id: 'c3',
    name: 'Grossiste Hachette Livre',
    type: 'Fournisseur',
    phone: '+225 27 21 00 11 22',
    email: 'commandes@hachette.ci',
    balance: -120000,
    totalOrders: 24
  },
  {
    id: 'c4',
    name: 'Papeterie Centrale SA',
    type: 'Fournisseur',
    phone: '+225 27 20 30 40 50',
    email: 'contact@papeteriecentrale.ci',
    balance: 0,
    totalOrders: 42
  }
];
