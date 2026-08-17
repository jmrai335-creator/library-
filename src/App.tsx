import React, { useState, useEffect } from 'react';
import { Product, Transaction, Expense, Contact, UserProfile } from './types';
import {
  INITIAL_PRODUCTS,
  INITIAL_TRANSACTIONS,
  INITIAL_EXPENSES,
  INITIAL_CONTACTS,
} from './data/initialData';
import { INITIAL_USERS } from './data/initialUsers';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { DashboardView } from './components/DashboardView';
import { ProductsView } from './components/ProductsView';
import { SalesView } from './components/SalesView';
import { StockView } from './components/StockView';
import { ContactsView } from './components/ContactsView';
import { ExpensesView } from './components/ExpensesView';
import { ReportsView } from './components/ReportsView';
import { UsersView } from './components/UsersView';
import { NewSaleModal } from './components/NewSaleModal';
import { NewProductModal } from './components/NewProductModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { UserSwitchModal } from './components/UserSwitchModal';
import { Lock, ShieldAlert, UserCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('sales');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [isNewSaleOpen, setIsNewSaleOpen] = useState<boolean>(false);
  const [isNewProductOpen, setIsNewProductOpen] = useState<boolean>(false);
  const [isExcelImportOpen, setIsExcelImportOpen] = useState<boolean>(false);
  const [isUserSwitchOpen, setIsUserSwitchOpen] = useState<boolean>(false);

  // Users & Session State
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('librairie_pro_users');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('librairie_pro_current_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_USERS[0]; // Admin by default
  });

  // Save users & current session to LocalStorage
  useEffect(() => {
    localStorage.setItem('librairie_pro_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('librairie_pro_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  // Persistent LocalStorage State
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('librairie_pro_products');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_PRODUCTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('librairie_pro_transactions');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_TRANSACTIONS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('librairie_pro_expenses');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_EXPENSES;
  });

  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('librairie_pro_contacts');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_CONTACTS;
  });

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('librairie_pro_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('librairie_pro_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('librairie_pro_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('librairie_pro_contacts', JSON.stringify(contacts));
  }, [contacts]);

  // Handlers
  const handleUpdateUserPin = (userId: string, newPin: string) => {
    setUsers(users.map((u) => (u.id === userId ? { ...u, pin: newPin } : u)));
    if (currentUser.id === userId) {
      setCurrentUser({ ...currentUser, pin: newPin });
    }
  };

  const handleAddUser = (newUser: UserProfile) => {
    setUsers([...users, newUser]);
  };

  const handleSelectUser = (user: UserProfile) => {
    setCurrentUser(user);
    if (user.role === 'cashier' && ['dashboard', 'stock', 'expenses', 'reports'].includes(activeTab)) {
      setActiveTab('sales');
    }
  };

  const handleCompleteSale = (newTx: Transaction, updatedProducts: Product[]) => {
    setTransactions([newTx, ...transactions]);
    setProducts(updatedProducts);
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts([newProduct, ...products]);
  };

  const handleImportProducts = (importedProducts: Product[], updateExisting: boolean) => {
    setProducts((prevProducts) => {
      const updatedList = [...prevProducts];

      importedProducts.forEach((impProd) => {
        const existingIdx = updatedList.findIndex(
          (p) => p.code.toLowerCase() === impProd.code.toLowerCase()
        );

        if (existingIdx !== -1 && updateExisting) {
          updatedList[existingIdx] = {
            ...updatedList[existingIdx],
            name: impProd.name || updatedList[existingIdx].name,
            category: impProd.category || updatedList[existingIdx].category,
            buyPrice: impProd.buyPrice > 0 ? impProd.buyPrice : updatedList[existingIdx].buyPrice,
            sellPrice: impProd.sellPrice > 0 ? impProd.sellPrice : updatedList[existingIdx].sellPrice,
            stock: impProd.stock !== undefined ? impProd.stock : updatedList[existingIdx].stock,
            minStock: impProd.minStock || updatedList[existingIdx].minStock,
            unit: impProd.unit || updatedList[existingIdx].unit,
          };
        } else {
          updatedList.unshift(impProd);
        }
      });

      return updatedList;
    });
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const handleUpdateStock = (id: string, newStock: number) => {
    setProducts(
      products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, newStock) } : p))
    );
  };

  const handleAddTransaction = (tx: Transaction) => {
    setTransactions([tx, ...transactions]);
  };

  const handleAddExpense = (exp: Expense) => {
    setExpenses([exp, ...expenses]);
    const tx: Transaction = {
      id: 'tx-' + exp.id,
      reference: exp.reference,
      type: 'Dépense',
      productOrDetail: `${exp.category}: ${exp.description}`,
      quantity: '-',
      amount: exp.amount,
      status: 'Payé',
      date: exp.date + ' 10:00',
      customerOrSupplier: exp.category,
      cashierId: currentUser.id,
      cashierName: currentUser.name,
    };
    setTransactions([tx, ...transactions]);
  };

  const handleAddContact = (contact: Contact) => {
    setContacts([contact, ...contacts]);
  };

  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const isAdmin = currentUser.role === 'admin';

  // Check role restriction for current tab
  const adminOnlyTabs = ['dashboard', 'stock', 'expenses', 'reports'];
  const isAccessRestricted = !isAdmin && adminOnlyTabs.includes(activeTab);

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] text-slate-900 font-sans overflow-hidden antialiased">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockCount}
        currentUser={currentUser}
        onOpenUserSwitch={() => setIsUserSwitchOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#f8fafc]">
        {/* Header */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenNewSale={() => setIsNewSaleOpen(true)}
          currentUser={currentUser}
          onOpenUserSwitch={() => setIsUserSwitchOpen(true)}
        />

        {/* View Router */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {isAccessRestricted ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-4 shadow-2xs">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Accès Réservé à l'Administrateur</h2>
              <p className="text-sm text-slate-500 max-w-md mb-6">
                Le compte actif <span className="font-bold text-slate-800">({currentUser.name})</span> n'a pas les autorisations nécessaires pour consulter ou modifier ce module.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setActiveTab('sales')}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Retour au POS Ventes
                </button>
                <button
                  onClick={() => setIsUserSwitchOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Connexion Administrateur</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  products={products}
                  transactions={transactions}
                  expenses={expenses}
                  searchQuery={searchQuery}
                  onOpenNewSale={() => setIsNewSaleOpen(true)}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'products' && (
                <ProductsView
                  products={products}
                  searchQuery={searchQuery}
                  onOpenNewProduct={() => setIsNewProductOpen(true)}
                  onOpenExcelImport={() => setIsExcelImportOpen(true)}
                  onDeleteProduct={handleDeleteProduct}
                  onUpdateStock={handleUpdateStock}
                />
              )}

              {activeTab === 'sales' && (
                <SalesView
                  transactions={transactions}
                  searchQuery={searchQuery}
                  onOpenNewSale={() => setIsNewSaleOpen(true)}
                />
              )}

              {activeTab === 'stock' && (
                <StockView
                  products={products}
                  searchQuery={searchQuery}
                  onUpdateStock={handleUpdateStock}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {activeTab === 'contacts' && (
                <ContactsView
                  contacts={contacts}
                  searchQuery={searchQuery}
                  onAddContact={handleAddContact}
                />
              )}

              {activeTab === 'expenses' && (
                <ExpensesView
                  expenses={expenses}
                  searchQuery={searchQuery}
                  onAddExpense={handleAddExpense}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  products={products}
                  transactions={transactions}
                  expenses={expenses}
                />
              )}

              {activeTab === 'users' && (
                <UsersView
                  users={users}
                  currentUser={currentUser}
                  transactions={transactions}
                  onUpdateUserPin={handleUpdateUserPin}
                  onAddUser={handleAddUser}
                  onSwitchUser={(user) => {
                    setCurrentUser(user);
                    setIsUserSwitchOpen(true);
                  }}
                />
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <Footer />
      </main>

      {/* Modals */}
      <UserSwitchModal
        isOpen={isUserSwitchOpen}
        onClose={() => setIsUserSwitchOpen(false)}
        users={users}
        currentUser={currentUser}
        onSelectUser={handleSelectUser}
      />

      <NewSaleModal
        isOpen={isNewSaleOpen}
        onClose={() => setIsNewSaleOpen(false)}
        products={products}
        onCompleteSale={handleCompleteSale}
        currentUser={currentUser}
      />

      <NewProductModal
        isOpen={isNewProductOpen}
        onClose={() => setIsNewProductOpen(false)}
        onAddProduct={handleAddProduct}
        onOpenExcelImport={() => setIsExcelImportOpen(true)}
      />

      <ExcelImportModal
        isOpen={isExcelImportOpen}
        onClose={() => setIsExcelImportOpen(false)}
        onImportProducts={handleImportProducts}
        existingProductsCount={products.length}
      />
    </div>
  );
}

