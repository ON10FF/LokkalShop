import React, { useState } from "react";
import { XCircle } from "lucide-react";
import { motion } from "motion/react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, TransactionType, PaymentMethod } from "../types";

export function TransactionModal({ shop, onClose, onSuccess }: { shop: Shop, onClose: () => void, onSuccess: () => void }) {
  const [type, setType] = useState<TransactionType>("income");
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState("Autre");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !label) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "transactions"), {
        shopId: shop.id,
        ownerId: shop.ownerId,
        type,
        amount: Number(amount),
        label,
        category,
        paymentMethod,
        date: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      onSuccess();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-surface w-full max-w-lg rounded-[40px] p-10 shadow-2xl space-y-10">
        <div className="flex items-center justify-between">
           <h2 className="text-2xl font-black text-foreground">Saisie Mouvement</h2>
           <button onClick={onClose}><XCircle className="text-secondary" /></button>
        </div>

        <div className="flex gap-2 p-1 bg-background rounded-2xl">
           <button onClick={() => setType("income")} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${type === "income" ? "bg-success text-white shadow-lg shadow-success/20" : "text-secondary"}`}>Recette</button>
           <button onClick={() => setType("expense")} className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${type === "expense" ? "bg-danger text-white shadow-lg shadow-danger/20" : "text-secondary"}`}>Dépense</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest">Montant (F CFA)</label>
              <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-background px-6 py-5 rounded-2xl border-none outline-none font-black text-2xl text-foreground placeholder:text-foreground/20" placeholder="0 F" />
           </div>

           <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest">Libellé</label>
              <input required value={label} onChange={e => setLabel(e.target.value)} className="w-full bg-background px-5 py-4 rounded-2xl border-none outline-none font-bold text-foreground" placeholder="Ex: Achat de riz, Loyer..." />
           </div>

           <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-secondary uppercase tracking-widest">Catégorie</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-background px-5 py-4 rounded-2xl border-none outline-none font-bold text-foreground appearance-none">
                   <option>Achat stock</option>
                   <option>Loyer</option>
                   <option>Transport</option>
                   <option>Salaires</option>
                   <option>Charges</option>
                   <option>Autre</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-secondary uppercase tracking-widest">Mode</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full bg-background px-5 py-4 rounded-2xl border-none outline-none font-bold text-foreground appearance-none">
                   <option>Cash</option>
                   <option>Wave</option>
                   <option>Orange Money</option>
                   <option>Autre</option>
                </select>
              </div>
           </div>

           <button disabled={loading} className={`w-full py-5 rounded-2xl font-black shadow-xl transition-all active:scale-[0.98] ${type === "income" ? "bg-success text-white shadow-success/20" : "bg-danger text-white shadow-danger/20"}`}>
              {loading ? "Enregistrement..." : "ENREGISTRER LE MOUVEMENT"}
           </button>
        </form>
      </motion.div>
    </div>
  );
}
