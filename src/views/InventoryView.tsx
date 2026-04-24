import React, { useState, useEffect } from "react";
import { Plus, Package } from "lucide-react";
import { motion } from "motion/react";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop, Product } from "../types";

export function InventoryView({ shop }: { shop: Shop }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "products"), where("shopId", "==", shop.id));
    getDocs(q).then(snap => {
       setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Product[]);
       setLoading(false);
    });
  }, [shop.id]);

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const data = new FormData(form);
    
    await addDoc(collection(db, "products"), {
      shopId: shop.id,
      name: data.get("name"),
      price: Number(data.get("price")),
      stock: Number(data.get("stock")),
      description: data.get("description"),
      category: data.get("category"),
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80",
      isActive: true,
      createdAt: serverTimestamp()
    });
    
    setShowAdd(false);
    window.location.reload(); 
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-extrabold text-foreground">Inventaire</h2>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Ajouter un produit
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {products.map(p => (
          <div key={p.id} className="bg-surface rounded-3xl border border-border overflow-hidden shadow-md group border-transparent hover:border-primary/20 transition-all">
            <div className="aspect-square bg-background relative overflow-hidden">
               <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={p.name} />
               <div className="absolute top-4 right-4 bg-surface/90 backdrop-blur px-3 py-1.5 rounded-full text-[10px] font-black text-foreground uppercase tracking-wider">
                  {p.category}
               </div>
            </div>
            <div className="p-8">
              <h3 className="font-extrabold text-xl text-foreground mb-1 leading-tight">{p.name}</h3>
              <p className="text-primary font-black text-2xl mb-6 tracking-tighter">{p.price.toLocaleString()} F</p>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-2 text-secondary tracking-widest uppercase"><Package className="w-4 h-4" /> Stock: {p.stock}</span>
                <span className={`px-3 py-1 rounded-full uppercase tracking-widest text-[9px] ${p.isActive ? "bg-accent text-primary" : "bg-danger/10 text-danger"}`}>
                  {p.isActive ? "En vente" : "Inactif"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
           <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl"
           >
             <h2 className="text-2xl font-black mb-6">Nouveau produit</h2>
             <form onSubmit={addProduct} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nom du produit</label>
                  <input name="name" required className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prix (XOF)</label>
                    <input name="price" type="number" required className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100 outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stock initial</label>
                    <input name="stock" type="number" required className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100 outline-none" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Catégorie</label>
                  <input name="category" required className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</label>
                  <textarea name="description" rows={3} className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100 outline-none resize-none" />
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">Annuler</button>
                  <button type="submit" className="flex-2 bg-indigo-600 text-white py-3 px-8 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">Enregistrer</button>
                </div>
             </form>
           </motion.div>
        </div>
      )}
    </div>
  );
}
