import React, { useState } from "react";
import { Shop } from "../types";

export function OnboardingView({ onComplete }: { onComplete: (data: any) => void }) {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    ninea: "",
    rccm: "",
    phone: "",
    address: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: formData.name,
      slug: formData.slug.toLowerCase().replace(/\s+/g, '-'),
      contact: { email: "", phone: formData.phone, address: formData.address },
      legal: { ninea: formData.ninea, rccm: formData.rccm },
      settings: { currency: "XOF" }
    });
  };

  return (
    <div className="min-h-screen bg-background py-20 px-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-14">
          <h1 className="text-4xl font-extrabold text-foreground tracking-tighter">Votre boutique commence ici.</h1>
          <p className="text-secondary mt-3 font-medium text-lg">Plus que quelques étapes pour lancer votre LokkalShop.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface rounded-[40px] border border-border p-12 shadow-md space-y-10">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">Nom de l'entreprise</label>
              <input 
                required
                type="text" 
                className="w-full px-5 py-4 rounded-xl bg-background border border-transparent focus:border-primary/20 outline-none transition-all font-medium"
                placeholder="Ex: Boutique Diallo & Fils"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">Identifiant unique</label>
              <div className="flex items-center gap-2 bg-background px-5 py-4 rounded-xl border border-transparent text-secondary text-sm font-bold">
                lokkal.sn/b/
                <input 
                  required
                  type="text" 
                  className="flex-1 bg-transparent border-none outline-none text-foreground font-black placeholder:font-medium"
                  placeholder="nom-boutique"
                  value={formData.slug}
                  onChange={e => setFormData({...formData, slug: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 pt-6 border-t border-background">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">NINEA (Optionnel)</label>
              <input 
                type="text" 
                className="w-full px-5 py-4 rounded-xl bg-background border border-transparent focus:border-primary/20 outline-none transition-all font-medium"
                placeholder="Ex: 1234567 2G3"
                value={formData.ninea}
                onChange={e => setFormData({...formData, ninea: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">RCCM (Optionnel)</label>
              <input 
                type="text" 
                className="w-full px-5 py-4 rounded-xl bg-background border border-transparent focus:border-primary/20 outline-none transition-all font-medium"
                placeholder="Ex: SN DKR 2024 B 12345"
                value={formData.rccm}
                onChange={e => setFormData({...formData, rccm: e.target.value})}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">Téléphone Public</label>
              <input 
                required
                type="tel" 
                className="w-full px-5 py-4 rounded-xl bg-background border border-transparent focus:border-primary/20 outline-none transition-all font-medium"
                placeholder="+221 77 000 00 00"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-secondary uppercase tracking-widest px-1">Adresse</label>
              <input 
                required
                type="text" 
                className="w-full px-5 py-4 rounded-xl bg-background border border-transparent focus:border-primary/20 outline-none transition-all font-medium"
                placeholder="Ex: Dakar, Plateau"
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary text-white py-5 rounded-2xl font-bold shadow-xl shadow-primary/20 hover:opacity-90 transition-all active:scale-[0.99]"
          >
            Créer ma boutique
          </button>
        </form>
      </div>
    </div>
  );
}
