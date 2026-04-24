import React, { useState } from "react";
import { ShoppingCart, CheckCircle2, QrCode, Plus, ChevronRight, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, Product } from "../types";

export function StorefrontView({ shop, products }: { shop: Shop, products: Product[] }) {
  const [cart, setCart] = useState<any[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const addToCart = (product: Product) => {
    setCart([...cart, { ...product, qty: 1 }]);
    setShowCart(true);
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const payload = {
      shopId: shop.id,
      ownerId: shop.ownerId,
      customer: {
        name: formData.get("name"),
        phone: formData.get("phone"),
        address: formData.get("address")
      },
      items: cart.map(i => ({ productId: i.id, name: i.name, qty: 1, price: i.price })),
      totalAmount: total,
      status: "pending",
      invoiceNumber: `FAC-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, "orders"), payload);
    setOrderComplete(true);
    setCart([]);
  };

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-10 text-center">
         <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mb-10 shadow-sm border border-primary/5">
            <CheckCircle2 className="w-12 h-12 text-primary" />
         </div>
         <h1 className="text-4xl font-extrabold mb-4 tracking-tighter">Commande reçue !</h1>
         <p className="text-secondary max-w-sm mb-12 font-medium">
            Merci pour votre commande. {shop.name} va vous contacter prochainement pour la livraison.
         </p>
         
         <div className="bg-surface p-10 rounded-[32px] w-full max-w-sm border border-border shadow-md mb-12 flex flex-col items-center">
            <div className="bg-accent text-primary px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-6 border border-primary/10">
               Paiement Scan & Pay
            </div>
            <p className="text-sm font-bold text-foreground mb-8">Payez par Wave au {shop.contact.phone}</p>
            <div className="bg-background p-6 rounded-3xl border-2 border-dashed border-border flex flex-col items-center group hover:border-primary/20 transition-all">
               <QrCode className="w-40 h-40 text-foreground/20 group-hover:text-primary transition-colors" />
               <p className="mt-4 text-[10px] font-black text-primary uppercase tracking-widest">Scanner pour payer</p>
            </div>
         </div>

         <button 
           onClick={() => setOrderComplete(false)}
           className="w-full max-w-sm bg-foreground text-surface py-5 rounded-2xl font-bold shadow-xl hover:opacity-90 transition-all"
         >
           Retour à la boutique
         </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 font-sans">
      <header className="bg-surface border-b border-border sticky top-0 z-40 backdrop-blur-md bg-opacity-90">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
           <h1 className="font-extrabold text-2xl text-foreground tracking-tighter">Lokkal<span>Shop</span></h1>
           <button 
             onClick={() => setShowCart(true)}
             className="relative p-3 text-foreground bg-background rounded-2xl shadow-sm hover:translate-y-[-1px] transition-all"
           >
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-surface">
                  {cart.length}
                </span>
              )}
           </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-14 text-center">
           <h2 className="text-4xl font-extrabold text-foreground mb-4 tracking-tighter">{shop.name}</h2>
           <p className="text-secondary font-medium text-lg">{shop.description || "Découvrez nos produits de qualité."}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {products.map(p => (
            <div key={p.id} className="bg-surface rounded-3xl border border-border overflow-hidden shadow-md flex flex-col group hover:shadow-xl transition-all duration-500">
              <div className="aspect-[4/5] bg-background relative overflow-hidden">
                 <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={p.name} />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                 <h3 className="font-extrabold text-lg text-foreground mb-1 leading-tight">{p.name}</h3>
                 <p className="text-secondary text-[11px] mb-4 line-clamp-2 font-medium leading-relaxed">{p.description}</p>
                 <div className="mt-auto flex items-center justify-between">
                    <span className="font-black text-xl text-foreground tracking-tighter">{p.price.toLocaleString()} F</span>
                    <button 
                      onClick={() => addToCart(p)}
                      className="p-3 bg-accent text-primary rounded-xl hover:bg-primary hover:text-white transition-all transform active:scale-90 shadow-sm"
                    >
                       <Plus className="w-5 h-5" />
                    </button>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 z-50 overflow-hidden">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowCart(false)}
               className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ x: "100%" }}
               animate={{ x: 0 }}
               exit={{ x: "100%" }}
               className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col"
             >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                   <h2 className="text-xl font-black">Mon Panier</h2>
                   <button onClick={() => setShowCart(false)} className="p-2 text-slate-400"><XCircle className="w-6 h-6" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                   {cart.length === 0 && <p className="text-center text-slate-400 py-10 font-medium">Votre panier est vide.</p>}
                   {cart.map((item, idx) => (
                     <div key={idx} className="flex gap-4 items-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                           <img src={item.imageUrl} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                           <h4 className="font-bold text-slate-900">{item.name}</h4>
                           <p className="text-indigo-600 font-bold">{item.price.toLocaleString()} F</p>
                        </div>
                     </div>
                   ))}

                   {cart.length > 0 && (
                     <form onSubmit={submitOrder} id="order-form" className="pt-8 space-y-4">
                        <h4 className="font-black text-sm uppercase tracking-widest text-slate-400">Vos informations</h4>
                        <input name="name" required placeholder="Nom complet" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 outline-none" />
                        <input name="phone" required placeholder="Téléphone" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 outline-none" />
                        <input name="address" required placeholder="Adresse de livraison" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 outline-none" />
                     </form>
                   )}
                </div>

                {cart.length > 0 && (
                  <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between mb-6">
                       <span className="font-bold text-slate-500">Total</span>
                       <span className="text-2xl font-black text-slate-900">{total.toLocaleString()} F</span>
                    </div>
                    <button 
                      form="order-form"
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all"
                    >
                      Commander <ChevronRight className="w-5 h-5" />
                    </button>
                    <p className="mt-4 text-[10px] text-center text-slate-400 font-medium">
                       En commandant, vous recevrez les instructions de paiement par Wave/OM.
                    </p>
                  </div>
                )}
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
