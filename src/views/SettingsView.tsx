import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import { updateDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Shop } from "../types";

export function SettingsView({ shop, onUpdate }: { shop: Shop, onUpdate: (s: Shop) => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: shop.name,
    phone: shop.contact.phone,
    address: shop.contact.address,
    ninea: shop.legal.ninea,
    rccm: shop.legal.rccm
  });

  const handleSave = async () => {
    setLoading(true);
    const updated = {
      ...shop,
      name: formData.name,
      contact: { ...shop.contact, phone: formData.phone, address: formData.address },
      legal: { ninea: formData.ninea, rccm: formData.rccm }
    };
    await updateDoc(doc(db, "shops", shop.id), updated);
    onUpdate(updated);
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-extrabold text-foreground">Configuration</h2>
      
      <div className="bg-surface rounded-3xl border border-border p-10 shadow-md space-y-10">
        <section className="space-y-6">
          <h3 className="font-extrabold text-lg text-foreground">Informations générales</h3>
          <div className="grid md:grid-cols-2 gap-8">
             <div className="space-y-2">
               <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">Nom de la boutique</label>
               <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-5 py-4 bg-background rounded-xl border border-transparent focus:border-primary/20 outline-none transition-all font-medium" />
             </div>
             <div className="space-y-2">
               <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">Lien public</label>
               <div className="bg-background px-5 py-4 rounded-xl text-secondary font-bold text-sm truncate flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" /> lokkal.sn/b/{shop.slug}
               </div>
             </div>
          </div>
        </section>

        <section className="space-y-6 pt-10 border-t border-border">
          <h3 className="font-extrabold text-lg text-foreground">Identifiants légaux (Sénégal)</h3>
          <div className="grid md:grid-cols-2 gap-8">
             <div className="space-y-2">
               <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">NINEA (Optionnel)</label>
               <input value={formData.ninea} onChange={e => setFormData({ ...formData, ninea: e.target.value })} className="w-full px-5 py-4 bg-background rounded-xl border border-transparent focus:border-primary/20 outline-none transition-all font-medium" />
             </div>
             <div className="space-y-2">
               <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">RCCM (Optionnel)</label>
               <input value={formData.rccm} onChange={e => setFormData({ ...formData, rccm: e.target.value })} className="w-full px-5 py-4 bg-background rounded-xl border border-transparent focus:border-primary/20 outline-none transition-all font-medium" />
             </div>
          </div>
        </section>

        <div className="flex justify-end pt-6">
          <button 
            onClick={handleSave}
            disabled={loading}
            className="bg-primary text-white py-4 px-10 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            {loading ? "Mise à jour..." : "Enregistrer les modifications"}
          </button>
        </div>
      </div>
    </div>
  );
}
