import React, { useState } from 'react';
import { Product, Transaction, UserProfile } from '../types';
import { X, Plus, Trash2, ShoppingCart, CheckCircle2 } from 'lucide-react';

interface NewSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onCompleteSale: (newTransaction: Transaction, updatedProducts: Product[]) => void;
  currentUser?: UserProfile;
}

interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
}

export const NewSaleModal: React.FC<NewSaleModalProps> = ({
  isOpen,
  onClose,
  products,
  onCompleteSale,
  currentUser,
}) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedCustomPrice, setSelectedCustomPrice] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('Client Comptoir');
  const [error, setError] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleProductSelect = (id: string) => {
    setSelectedProductId(id);
    const prod = products.find((p) => p.id === id);
    if (prod) {
      setSelectedCustomPrice(String(prod.sellPrice));
    } else {
      setSelectedCustomPrice('');
    }
  };

  const handleAddToCart = () => {
    if (!selectedProductId) return;
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;

    if (prod.stock <= 0) {
      setError(`Le produit "${prod.name}" est actuellement en rupture de stock.`);
      return;
    }

    const priceNum = parseFloat(selectedCustomPrice);
    const unitPrice = !isNaN(priceNum) && priceNum >= 0 ? priceNum : prod.sellPrice;

    const existingIndex = cart.findIndex((item) => item.product.id === prod.id);
    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty + 1 > prod.stock) {
        setError(`Stock insuffisant pour ${prod.name} (Max: ${prod.stock})`);
        return;
      }
      const newCart = [...cart];
      newCart[existingIndex].quantity += 1;
      newCart[existingIndex].unitPrice = unitPrice;
      setCart(newCart);
    } else {
      setCart([...cart, { product: prod, quantity: 1, unitPrice }]);
    }
    setError('');
  };

  const handleUnitPriceChange = (productId: string, valStr: string) => {
    const val = parseFloat(valStr);
    const newPrice = isNaN(val) || val < 0 ? 0 : val;
    setCart(
      cart.map((i) => (i.product.id === productId ? { ...i, unitPrice: newPrice } : i))
    );
  };

  const handleQuantityChange = (productId: string, delta: number) => {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty > item.product.stock) {
      setError(`Stock maximum disponible : ${item.product.stock}`);
      return;
    }

    if (newQty <= 0) {
      setCart(cart.filter((i) => i.product.id !== productId));
    } else {
      setCart(
        cart.map((i) => (i.product.id === productId ? { ...i, quantity: newQty } : i))
      );
    }
    setError('');
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter((i) => i.product.id !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError('Veuillez ajouter au moins un produit au panier.');
      return;
    }

    const total = calculateTotal();
    const refNumber = `V23-${Math.floor(1000 + Math.random() * 9000)}`;

    const detailsSummary = cart
      .map((item) => {
        const priceStr = `${item.unitPrice.toLocaleString('fr-FR')} FCFA`;
        return `${item.product.name} (x${item.quantity} à ${priceStr})`;
      })
      .join(', ');

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);

    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      reference: refNumber,
      type: 'Vente',
      productOrDetail: cart.length === 1 ? `${cart[0].product.name} (x${cart[0].quantity})` : detailsSummary,
      quantity: cart.reduce((a, b) => a + b.quantity, 0),
      unitPrice: cart.length === 1 ? cart[0].unitPrice : undefined,
      amount: total,
      status: 'Complété',
      date: dateStr,
      customerOrSupplier: customerName || 'Client Comptoir',
      cashierId: currentUser?.id || 'user-admin',
      cashierName: currentUser?.name || 'Administrateur',
    };

    // Update stocks
    const updatedProducts = products.map((prod) => {
      const cartItem = cart.find((i) => i.product.id === prod.id);
      if (cartItem) {
        return {
          ...prod,
          stock: Math.max(0, prod.stock - cartItem.quantity)
        };
      }
      return prod;
    });

    setIsSuccess(true);
    setTimeout(() => {
      onCompleteSale(newTx, updatedProducts);
      setCart([]);
      setIsSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div id="new-sale-modal-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div id="new-sale-modal-card" className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-800 text-white flex justify-between items-center border-b border-slate-700">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-base">Nouvelle Vente / Point de Vente</h3>
          </div>
          <button
            id="close-sale-modal-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-bounce" />
            <h4 className="text-xl font-bold text-slate-800">Vente Enregistrée !</h4>
            <p className="text-sm text-slate-500">Transaction effectuée et stock mis à jour.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {/* Customer and Product input */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Client / Acheteur
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nom du client..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-5">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Sélectionner un Article
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Sélectionner un produit...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                        {p.name} — {p.sellPrice.toLocaleString('fr-FR')} FCFA ({p.stock} en stock)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Prix de vente (FCFA)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={selectedCustomPrice}
                      onChange={(e) => setSelectedCustomPrice(e.target.value)}
                      placeholder="Prix..."
                      disabled={!selectedProductId}
                      className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono font-bold text-slate-800 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={!selectedProductId}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {error}
                </div>
              )}

              {/* Cart Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden mt-3">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Article</th>
                      <th className="px-3 py-2.5 text-center">Quantité</th>
                      <th className="px-3 py-2.5 text-right">Prix Unitaire (Editable)</th>
                      <th className="px-3 py-2.5 text-right">Total Line</th>
                      <th className="px-3 py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {cart.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-8 text-center text-slate-400">
                          Aucun article ajouté au panier. Sélectionner un produit ci-dessus.
                        </td>
                      </tr>
                    ) : (
                      cart.map((item) => {
                        const isModified = item.unitPrice !== item.product.sellPrice;
                        return (
                          <tr key={item.product.id} className="hover:bg-slate-50/80">
                            <td className="px-3 py-2.5 font-medium text-slate-800">
                              <div>{item.product.name}</div>
                              <div className="text-[10px] text-slate-400 font-mono">Ref: {item.product.code}</div>
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <div className="inline-flex items-center gap-1.5 bg-slate-100 rounded-md p-1">
                                <button
                                  type="button"
                                  onClick={() => handleQuantityChange(item.product.id, -1)}
                                  className="w-5 h-5 flex items-center justify-center bg-white rounded border border-slate-200 hover:bg-slate-50 font-bold"
                                >
                                  -
                                </button>
                                <span className="w-6 text-center font-semibold text-slate-800 font-mono">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQuantityChange(item.product.id, 1)}
                                  className="w-5 h-5 flex items-center justify-center bg-white rounded border border-slate-200 hover:bg-slate-50 font-bold"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              <div className="flex flex-col items-end">
                                <div className="flex items-center justify-end gap-1">
                                  <input
                                    type="number"
                                    min="0"
                                    step="25"
                                    value={item.unitPrice}
                                    onChange={(e) => handleUnitPriceChange(item.product.id, e.target.value)}
                                    className={`w-28 px-2 py-1 text-right font-mono text-xs font-bold rounded border transition-colors focus:outline-none ${
                                      isModified
                                        ? 'bg-amber-50 text-amber-900 border-amber-300 focus:border-amber-500'
                                        : 'bg-slate-50 text-slate-900 border-slate-200 focus:border-indigo-500'
                                    }`}
                                  />
                                  <span className="text-[11px] text-slate-400 font-semibold">FCFA</span>
                                </div>
                                {isModified && (
                                  <span className="text-[10px] text-amber-600 font-medium mt-0.5">
                                    Cat. : {item.product.sellPrice.toLocaleString('fr-FR')} FCFA
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-right font-bold text-slate-900 font-mono">
                              {(item.unitPrice * item.quantity).toLocaleString('fr-FR')} FCFA
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveFromCart(item.product.id)}
                                className="text-red-500 hover:text-red-700 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer Summary */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs uppercase font-semibold text-slate-500 block">Total À Payer</span>
                <span className="text-2xl font-black text-indigo-900 font-mono">
                  {calculateTotal().toLocaleString('fr-FR')} FCFA
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-sm font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-bold transition-colors shadow-sm"
                >
                  Valider la Vente
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
