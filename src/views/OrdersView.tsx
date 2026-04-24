import React, { useState, useEffect } from "react";
import { ShoppingCart, CheckCircle2, AlertTriangle, Banknote, FileText } from "lucide-react";
import { collection, query, where, getDocs, updateDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, Order } from "../types";

export function OrdersView({ shop }: { shop: Shop }) {
  const [orders, setOrders] = useState<Order[]>([]);
  
  useEffect(() => {
    const q = query(collection(db, "orders"), where("ownerId", "==", shop.ownerId));
    getDocs(q).then(snap => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Order[]);
    });
  }, [shop.id]);

  const downloadInvoice = async (order: Order) => {
    const res = await fetch("/api/invoices/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order, shop })
    });
    
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `facture-${order.invoiceNumber}.pdf`;
      a.click();
    }
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    await updateDoc(doc(db, "orders", orderId), { status: newStatus });
    window.location.reload();
  };

  const markAsPaid = async (order: Order, method: string) => {
    try {
      // 1. Update Order
      await updateDoc(doc(db, "orders", order.id), { 
        isPaid: true,
        paymentMethod: method 
      });

      // 2. Create Transaction
      await addDoc(collection(db, "transactions"), {
        shopId: shop.id,
        ownerId: shop.ownerId,
        type: "income",
        amount: order.totalAmount,
        label: `Paiement Commande ${order.invoiceNumber}`,
        paymentMethod: method,
        orderId: order.id,
        date: serverTimestamp(),
        createdAt: serverTimestamp()
      });

      window.location.reload();
    } catch (error) {
      console.error("Reconciliation error", error);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-extrabold text-foreground">Commandes récentes</h2>

      <div className="space-y-6">
        {orders.length === 0 && (
          <div className="bg-surface rounded-3xl p-16 text-center border border-border shadow-md">
             <ShoppingCart className="w-16 h-16 text-border mx-auto mb-6" />
             <p className="text-secondary font-bold">Aucune commande reçue.</p>
          </div>
        )}
        {orders.map(o => (
          <div key={o.id} className="bg-surface rounded-3xl border border-border p-8 shadow-md flex flex-col md:flex-row md:items-center gap-8 border-transparent hover:border-primary/20 transition-all">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <span className="text-[10px] font-black text-primary bg-accent px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                  {o.invoiceNumber}
                </span>
                <span className="text-secondary text-[11px] font-bold uppercase tracking-wider">
                  {o.createdAt?.seconds ? new Date(o.createdAt.seconds * 1000).toLocaleDateString("fr-FR") : new Date(o.createdAt).toLocaleDateString("fr-FR")}
                </span>
                {o.isPaid ? (
                  <span className="flex items-center gap-1 text-success text-[10px] font-black uppercase tracking-widest">
                    <CheckCircle2 className="w-3 h-3" /> Payé
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-danger text-[10px] font-black uppercase tracking-widest">
                    <AlertTriangle className="w-3 h-3" /> Impayé
                  </span>
                )}
              </div>
              <h3 className="font-extrabold text-xl text-foreground mb-1">{o.customer.name}</h3>
              <p className="text-secondary text-sm font-medium">{o.customer.phone} • {o.items.length} article(s)</p>
            </div>
            
            <div className="flex items-center gap-4">
              <select 
                value={o.status} 
                onChange={(e) => updateStatus(o.id, e.target.value)}
                className="bg-background border-none px-6 py-3 rounded-xl text-sm font-bold text-foreground outline-none focus:ring-2 focus:ring-primary/20 appearance-none shadow-sm cursor-pointer"
              >
                <option value="pending">En attente</option>
                <option value="preparing">En cours</option>
                <option value="delivered">Livrée</option>
                <option value="cancelled">Annulée</option>
              </select>
              
              {!o.isPaid && o.status === "delivered" && (
                <button 
                  onClick={() => markAsPaid(o, "Cash")}
                  className="bg-success text-white px-6 py-3 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2"
                >
                  <Banknote className="w-4 h-4" /> Marquer payée
                </button>
              )}

              <button 
                onClick={() => downloadInvoice(o)}
                className="flex items-center gap-3 text-primary bg-accent hover:bg-primary hover:text-white px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-sm"
              >
                <FileText className="w-4 h-4" /> Facture
              </button>
            </div>
            
            <div className="text-right flex-shrink-0">
               <p className="text-2xl font-black text-foreground tracking-tighter">{o.totalAmount.toLocaleString()} F</p>
               <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mt-1">Total</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
