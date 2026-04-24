import React from "react";
import { Store } from "lucide-react";

export function LoginView({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-10">
      <div className="max-w-md w-full text-center">
        <div className="inline-flex p-6 bg-accent rounded-[32px] mb-10 shadow-sm">
          <Store className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-5xl font-extrabold text-foreground mb-4 tracking-tighter">Lokkal<span>Shop</span></h1>
        <p className="text-secondary text-lg mb-12 font-medium leading-relaxed">
          Gérez votre boutique comme un pro. <br/>
          Factures, stock et vitrine PWA à Dakar.
        </p>
        
        <button 
          onClick={onSignIn}
          className="w-full flex items-center justify-center gap-4 bg-foreground text-surface py-5 px-8 rounded-2xl font-bold shadow-xl hover:opacity-90 transition-all active:scale-[0.98]"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
          Continuer avec Google
        </button>
        
        <p className="mt-10 text-secondary text-[11px] font-bold uppercase tracking-widest">
          SaaS de commerce local • Sénégal
        </p>
      </div>
    </div>
  );
}
