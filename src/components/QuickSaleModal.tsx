import React, { useState, useEffect } from "react";
import { XCircle } from "lucide-react";
import { motion } from "motion/react";
import { collection, query, where, getDocs, addDoc, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, Product, Transaction, PaymentMethod } from "../types";

export function QuickSaleModal({ shop, onClose, onSuccess }: { shop: Shop, onClose: () => void, onSuccess: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedItems, setSelectedItems] = useState<{product: Product, qty: number}[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "products"), where("shopId", "==", shop.id), where("isActive", "==", true));
    getDocs(q).then(snap => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Product[]);
    });
  }, [shop.id]);

  const total = selectedItems.reduce((acc, item) => acc + (item.product.price * item.qty), 0);

  const addItem = (product: Product) => {
    const existing = selectedItems.find(i => i.product.id === product.id);
    if (existing) {
      setSelectedItems(selectedItems.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setSelectedItems([...selectedItems, { product, qty: 1 }]);
    }
  };

  const handleSale = async () => {
    if (total <= 0 || loading) return;
    setLoading(true);
    try {
      if (!shop.ownerId) throw new Error("Shop owner information missing");

      // 1. Create Transaction
      const transaction: Partial<Transaction> = {
        shopId: shop.id,
        ownerId: shop.ownerId,
        type: "income",
        amount: total,
        label: `Vente POS - ${customerName || "Client Comptoir"}`,
        paymentMethod,
        date: serverTimestamp(),
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, "transactions"), transaction);

      // 2. If it's a Credit, create CustomerCredit
      if (paymentMethod === "Customer Credit") {
        await addDoc(collection(db, "credits"), {
          shopId: shop.id,
          ownerId: shop.ownerId,
          customerName: customerName || "Client Inconnu",
          amount: total,
          isPaid: false,
          createdAt: serverTimestamp()
        });
      }

      // 3. Update shop stats
      await updateDoc(doc(db, "shops", shop.id), {
        "stats.totalSales": (shop.stats?.totalSales || 0) + total,
        "stats.orderCount": (shop.stats?.orderCount || 0) + 1
      });

      onSuccess();
    } catch (error: any) {
      console.error("Sale error", error);
      alert("Erreur lors de la validation : " + (error.message || "Permissions insuffisantes"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-surface w-full max-w-4xl max-h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="p-8 border-b border-border flex items-center justify-between">
          <h2 className="text-2xl font-black text-foreground">Nouvelle Vente</h2>
          <button onClick={onClose} className="p-2 hover:bg-background rounded-full transition-colors">
            <XCircle className="w-6 h-6 text-secondary" />
          </button>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Catalog Selection */}
          <div className="flex-1 p-8 overflow-y-auto border-r border-border bg-background/50">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map(p => (
                <button 
                  key={p.id}
                  onClick={() => addItem(p)}
                  className="bg-surface p-4 rounded-3xl border border-border text-left hover:border-primary transition-all shadow-sm group"
                >
                  <p className="font-extrabold text-foreground group-hover:text-primary transition-colors">{p.name}</p>
                  <p className="text-secondary text-xs uppercase font-black tracking-widest mt-1">{p.price.toLocaleString()} F</p>
                </button>
              ))}
            </div>
          </div>

          {/* Cart & Checkout */}
          <div className="w-full md:w-96 p-8 flex flex-col bg-surface">
            <div className="flex-1 overflow-y-auto mb-6">
              <h3 className="text-xs font-black text-secondary uppercase tracking-widest mb-6">Articles sélectionnés</h3>
              {selectedItems.length === 0 && <p className="text-secondary text-sm italic py-10 text-center">Panier vide</p>}
              <div className="space-y-4">
                {selectedItems.map(item => (
                  <div key={item.product.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-foreground">{item.product.name}</p>
                      <p className="text-[10px] text-secondary font-bold uppercase tracking-widest">{item.qty} x {item.product.price} F</p>
                    </div>
                    <p className="font-black text-foreground">{(item.qty * item.product.price).toLocaleString()} F</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6 pt-6 border-t border-border">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-secondary uppercase tracking-widest">Nom Client (Facultatif)</label>
                <input 
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full bg-background px-4 py-3 rounded-xl border border-transparent focus:border-primary/20 outline-none font-bold text-sm"
                  placeholder="Ex: Client Passage"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-secondary uppercase tracking-widest">Mode de paiement</label>
                <div className="grid grid-cols-2 gap-2">
                  {["Cash", "Wave", "Orange Money", "Customer Credit"].map(m => (
                    <button 
                      key={m}
                      onClick={() => setPaymentMethod(m as PaymentMethod)}
                      className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                        paymentMethod === m 
                          ? "bg-primary text-white border-primary shadow-md shadow-primary/20" 
                          : "bg-background text-secondary border-transparent hover:border-primary/20"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-4">
                 <span className="text-lg font-extrabold text-foreground">TOTAL</span>
                 <span className="text-3xl font-black text-primary tracking-tighter">{total.toLocaleString()} F</span>
              </div>

              <button 
                onClick={handleSale}
                disabled={loading || total === 0}
                className="w-full bg-primary text-white py-5 rounded-2xl font-black shadow-xl shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? "Encaissement..." : "VALIDER LA VENTE"}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
