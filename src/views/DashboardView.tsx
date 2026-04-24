import React, { useState, useEffect } from "react";
import { TrendingUp, ShoppingCart, Package } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, where, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, Transaction } from "../types";
import { StatCard } from "../components/common/StatCard";
import { QuickSaleModal } from "../components/QuickSaleModal";

export function DashboardView({ shop, onNavigateToView }: { shop: Shop, onNavigateToView: (v: any) => void }) {
  const [showQuickSale, setShowQuickSale] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "transactions"), 
      where("ownerId", "==", shop.ownerId), 
      orderBy("date", "desc"), 
      limit(5)
    );
    getDocs(q).then(snap => {
      setRecentTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Transaction[]);
      setLoading(false);
    }).catch(err => {
      console.error("Dashboard list error", err);
      setLoading(false);
    });
  }, [shop.id]);

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Bonjour, {shop.name}</h1>
          <p className="text-secondary mt-1 font-medium">{shop.contact.address} • NINEA: {shop.legal.ninea}</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => onNavigateToView("accounting")}
            className="bg-surface border border-border px-6 py-3 rounded-xl font-bold text-foreground shadow-sm hover:bg-background transition-all"
          >
            Finances
          </button>
          <button 
            onClick={() => setShowQuickSale(true)}
            className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-md hover:opacity-90 transition-all"
          >
            + Nouvelle Vente
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard 
          icon={TrendingUp} 
          label="Ventes aujourd'hui" 
          value={`${shop.stats.totalSales.toLocaleString()} F`} 
          sub="+12% vs hier"
          subColor="text-success"
        />
        <StatCard 
          icon={ShoppingCart} 
          label="Commandes en cours" 
          value="14" 
          sub="3 en livraison"
          subColor="text-primary"
        />
        <StatCard 
          icon={Package} 
          label="Alerte Stock" 
          value="03" 
          sub="Articles à réapprovisionner"
          subColor="text-danger"
          valueColor="text-danger"
        />
      </div>

      <div className="bg-surface rounded-3xl border border-border p-8 shadow-md">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-extrabold text-xl text-foreground">Dernières Transactions</h3>
          <button 
            onClick={() => onNavigateToView("accounting")} 
            className="text-primary text-sm font-bold hover:underline"
          >
            Voir tout
          </button>
        </div>
        
        <div className="space-y-2">
           <div className="grid grid-cols-3 pb-4 border-b-2 border-background text-secondary text-sm font-bold uppercase tracking-wider">
              <span>Date</span>
              <span>Libellé</span>
              <span className="text-right">Montant</span>
           </div>
           {loading ? (
             <div className="py-10 text-center text-secondary animate-pulse">Chargement des transactions...</div>
           ) : recentTransactions.length === 0 ? (
             <div className="py-10 text-center text-secondary font-medium italic">Aucune transaction enregistrée.</div>
           ) : recentTransactions.map(t => (
             <TransactionRow 
               key={t.id}
               date={t.date?.seconds ? new Date(t.date.seconds * 1000).toLocaleDateString("fr-FR") : new Date(t.date).toLocaleDateString("fr-FR")}
               label={t.label} 
               amount={t.amount.toLocaleString() + " F"}
               isIncome={t.type === "income"}
             />
           ))}
        </div>
      </div>

      <AnimatePresence>
        {showQuickSale && (
          <QuickSaleModal 
            shop={shop} 
            onClose={() => setShowQuickSale(false)} 
            onSuccess={() => {
              setShowQuickSale(false);
              window.location.reload();
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const TransactionRow = ({ date, label, amount, isIncome }: any) => (
  <div className="grid grid-cols-3 py-4 border-b border-background text-sm font-medium">
    <span className="text-secondary">{date}</span>
    <span className="text-foreground">{label}</span>
    <span className={`text-right font-bold ${isIncome ? "text-success" : "text-danger"}`}>
      {isIncome ? "+" : "-"} {amount}
    </span>
  </div>
);
