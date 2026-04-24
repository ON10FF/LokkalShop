import React, { useState, useEffect, useMemo } from "react";
import { Download, FileSpreadsheet, Banknote, History, ArrowUpRight, ArrowDownRight, Target, AlertTriangle, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, where, orderBy, getDocs, updateDoc, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, Transaction, CustomerCredit, PaymentMethod } from "../types";
import { StatCard } from "../components/common/StatCard";
import { TransactionModal } from "../components/TransactionModal";

export function AccountingView({ shop, onNavigateToView }: { shop: Shop, onNavigateToView: (v: any) => void }) {
  const [activeTab, setActiveTab] = useState<"dashboard" | "transactions" | "credits">("dashboard");
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [credits, setCredits] = useState<CustomerCredit[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("Ce mois");

  useEffect(() => {
    const fetchAccountingData = async () => {
      setLoading(true);
      const tQ = query(
        collection(db, "transactions"), 
        where("ownerId", "==", shop.ownerId), 
        orderBy("date", "desc")
      );
      const cQ = query(
        collection(db, "credits"), 
        where("ownerId", "==", shop.ownerId), 
        orderBy("createdAt", "desc")
      );
      
      const [tSnap, cSnap] = await Promise.all([getDocs(tQ), getDocs(cQ)]);
      
      setTransactions(tSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Transaction[]);
      setCredits(cSnap.docs.map(d => ({ id: d.id, ...d.data() })) as CustomerCredit[]);
      setLoading(false);
    };

    fetchAccountingData();
  }, [shop.id]);

  const stats = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
    const totalCredits = credits.filter(c => !c.isPaid).reduce((acc, c) => acc + c.amount, 0);
    return {
      totalIncome,
      totalExpense,
      netResult: totalIncome - totalExpense,
      totalCredits,
      tva: totalIncome * 0.18
    };
  }, [transactions, credits]);

  const exportCSV = () => {
    const headers = ["Date", "Type", "Libellé", "Catégorie", "Mode paiement", "Montant HT", "TVA", "Montant TTC"];
    const rows = transactions.map(t => {
      const date = t.date?.seconds ? new Date(t.date.seconds * 1000).toLocaleDateString("fr-FR") : new Date(t.date).toLocaleDateString("fr-FR");
      const amount = t.amount;
      const tva = amount * 0.18;
      return [
        date,
        t.type === "income" ? "Recette" : "Dépense",
        t.label,
        t.category || "-",
        t.paymentMethod || "-",
        amount,
        tva.toFixed(0),
        (amount + tva).toFixed(0)
      ];
    });

    const csvContent = headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `comptabilite_${shop.slug}.csv`);
    link.click();
  };

  const generateMonthlyReport = async () => {
    const now = new Date();
    const reportData = {
      month: now.toLocaleString('fr-FR', { month: 'long' }),
      year: now.getFullYear(),
      totalIncome: stats.totalIncome,
      totalExpense: stats.totalExpense,
      netResult: stats.netResult,
      tvaToPay: stats.tva
    };

    const res = await fetch("/api/reports/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report: reportData, shop, transactions: transactions.slice(0, 50) })
    });

    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bilan-mensuel-${reportData.month}.pdf`;
      a.click();
    }
  };

  const sendWhatsAppRemind = (credit: CustomerCredit) => {
    const message = encodeURIComponent(`Bonjour ${credit.customerName}, c'est LokkalShop. Nous vous rappelons un solde impayé de ${credit.amount.toLocaleString()} F. Merci de votre fidélité !`);
    window.open(`https://wa.me/${credit.customerPhone}?text=${message}`);
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Comptabilité Simplifiée</h1>
          <p className="text-secondary mt-1 font-medium">Gérez vos revenus, dépenses et crédits.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button onClick={exportCSV} className="flex items-center gap-2 bg-surface border border-border px-6 py-3 rounded-xl font-bold text-foreground shadow-sm hover:bg-background transition-all">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={generateMonthlyReport} className="flex items-center gap-2 bg-surface border border-border px-6 py-3 rounded-xl font-bold text-foreground shadow-sm hover:bg-background transition-all">
            <FileSpreadsheet className="w-4 h-4" /> Bilan PDF
          </button>
          <button onClick={() => setShowTransactionModal(true)} className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-md hover:opacity-90 transition-all">
            + Saisie Rapide
          </button>
        </div>
      </header>

      <div className="flex gap-2 p-1 bg-surface border border-border rounded-2xl w-fit">
        {["dashboard", "transactions", "credits"].map((tab: any) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === tab ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-secondary hover:text-foreground"
            }`}
          >
            {tab === "dashboard" ? "Tableau de Bord" : tab === "transactions" ? "Mouvements" : "Crédits Client"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "dashboard" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard icon={ArrowUpRight} label="Recettes" value={`${stats.totalIncome.toLocaleString()} F`} subColor="text-success" />
              <StatCard icon={ArrowDownRight} label="Dépenses" value={`${stats.totalExpense.toLocaleString()} F`} subColor="text-danger" valueColor="text-danger" />
              <StatCard icon={Target} label="Résultat Net" value={`${stats.netResult.toLocaleString()} F`} subColor="text-primary" />
              <StatCard icon={AlertTriangle} label="Crédits dus" value={`${stats.totalCredits.toLocaleString()} F`} subColor="text-orange-500" valueColor="text-orange-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-surface rounded-[40px] border border-border p-10 shadow-md">
                <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                  <Banknote className="text-primary" /> Recettes par mode
                </h3>
                <div className="space-y-6">
                  {["Cash", "Wave", "Orange Money", "Customer Credit"].map(m => {
                    const amount = transactions.filter(t => t.type === "income" && t.paymentMethod === m).reduce((acc, t) => acc + t.amount, 0);
                    const percent = stats.totalIncome > 0 ? (amount / stats.totalIncome) * 100 : 0;
                    return (
                      <div key={m} className="space-y-2">
                        <div className="flex justify-between text-sm font-bold">
                          <span className="text-secondary">{m}</span>
                          <span className="text-foreground">{amount.toLocaleString()} F</span>
                        </div>
                        <div className="h-3 bg-background rounded-full overflow-hidden">
                           <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} className="h-full bg-primary" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-surface rounded-[40px] border border-border p-10 shadow-md">
                 <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                    <History className="text-primary" /> Derniers Mouvements
                 </h3>
                 <div className="space-y-1">
                    {transactions.slice(0, 5).map(t => (
                      <div key={t.id} className="flex items-center justify-between py-4 border-b border-background last:border-0">
                         <div>
                            <p className="font-bold text-foreground">{t.label}</p>
                            <p className="text-[10px] text-secondary font-black uppercase tracking-widest">
                              {t.date?.seconds ? new Date(t.date.seconds * 1000).toLocaleDateString() : new Date(t.date).toLocaleDateString()} • {t.paymentMethod}
                            </p>
                         </div>
                         <p className={`font-black tracking-tight ${t.type === "income" ? "text-success" : "text-danger"}`}>
                           {t.type === "income" ? "+" : "-"} {t.amount.toLocaleString()} F
                         </p>
                      </div>
                    ))}
                 </div>
              </div>
            </div>

            {/* TVA Block */}
            <div className="bg-primary/5 border-2 border-primary/10 rounded-[40px] p-10 flex flex-col md:flex-row items-center gap-10">
               <div className="bg-primary text-white p-6 rounded-3xl shadow-xl">
                  <Banknote className="w-8 h-8" />
               </div>
               <div className="flex-1 text-center md:text-left">
                  <h4 className="text-xl font-black text-foreground">Estimation TVA (18%)</h4>
                  <p className="text-secondary font-medium mt-1">Basé sur vos recettes de la période.</p>
               </div>
               <div className="text-right">
                  <p className="text-4xl font-black text-primary tracking-tighter">{stats.tva.toLocaleString()} F</p>
                  <p className="text-[10px] font-black text-secondary uppercase tracking-widest mt-1">A Réserver</p>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === "transactions" && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-surface rounded-3xl border border-border overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-background">
                  <tr className="text-[10px] font-black text-secondary uppercase tracking-widest">
                    <th className="px-8 py-6">Date</th>
                    <th className="px-8 py-6">Type</th>
                    <th className="px-8 py-6">Libellé</th>
                    <th className="px-8 py-6">Mode</th>
                    <th className="px-8 py-6 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background">
                  {transactions.map(t => (
                    <tr key={t.id} className="text-sm font-medium hover:bg-background/50 transition-colors">
                      <td className="px-8 py-6 text-secondary">{t.date?.seconds ? new Date(t.date.seconds * 1000).toLocaleDateString() : new Date(t.date).toLocaleDateString()}</td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${t.type === "income" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                          {t.type === "income" ? "Recette" : "Dépense"}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-foreground font-bold">{t.label}</td>
                      <td className="px-8 py-6 text-secondary">{t.paymentMethod || "-"}</td>
                      <td className={`px-8 py-6 text-right font-black ${t.type === "income" ? "text-success" : "text-danger"}`}>
                        {t.type === "income" ? "+" : "-"} {t.amount.toLocaleString()} F
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </motion.div>
        )}

        {activeTab === "credits" && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {credits.length === 0 && <div className="col-span-full py-20 text-center text-secondary font-medium italic">Aucun crédit client en cours.</div>}
              {credits.map(c => {
                const isOverdue = c.dueDate && new Date(c.dueDate.seconds * 1000) < new Date();
                return (
                  <div key={c.id} className="bg-surface rounded-[32px] p-8 border border-border shadow-md flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                       <div>
                          <h4 className="font-extrabold text-xl text-foreground">{c.customerName}</h4>
                          <p className="text-secondary text-sm font-medium">{c.customerPhone || "Numéro non saisi"}</p>
                       </div>
                       <button onClick={() => sendWhatsAppRemind(c)} className="p-3 bg-success/10 text-success rounded-2xl hover:bg-success hover:text-white transition-all">
                          <MessageCircle className="w-5 h-5" />
                       </button>
                    </div>
                    
                    <div className="mb-8">
                       <p className="text-3xl font-black text-foreground tracking-tighter">{c.amount.toLocaleString()} F</p>
                       <p className="text-[10px] font-black text-secondary uppercase tracking-widest mt-1">Solde restant</p>
                    </div>

                    <div className="mt-auto space-y-4">
                       <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-secondary uppercase tracking-widest">Échéance</span>
                          <span className={isOverdue && !c.isPaid ? "text-danger" : "text-foreground"}>
                            {c.dueDate ? new Date(c.dueDate.seconds * 1000).toLocaleDateString() : "Non définie"}
                          </span>
                       </div>
                       {!c.isPaid && (
                         <button 
                          onClick={async () => {
                            await updateDoc(doc(db, "credits", c.id), { isPaid: true });
                            await addDoc(collection(db, "transactions"), {
                              shopId: shop.id,
                              ownerId: shop.ownerId,
                              type: "income",
                              amount: c.amount,
                              label: `Remboursement Crédit - ${c.customerName}`,
                              paymentMethod: "Cash",
                              date: serverTimestamp(),
                              createdAt: serverTimestamp()
                            });
                            window.location.reload();
                          }}
                          className="w-full bg-background text-foreground border border-border py-4 rounded-2xl font-bold text-sm hover:bg-surface transition-all"
                         >
                           Marquer comme Payé
                         </button>
                       )}
                    </div>
                  </div>
                );
              })}
           </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTransactionModal && (
          <TransactionModal shop={shop} onClose={() => setShowTransactionModal(false)} onSuccess={() => { setShowTransactionModal(false); window.location.reload(); }} />
        )}
      </AnimatePresence>
    </div>
  );
}
