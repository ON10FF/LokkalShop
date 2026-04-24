import React from "react";
import { Store, ExternalLink, LogOut } from "lucide-react";
import { UserProfile, Shop } from "../../types";

export const Navbar = ({ userProfile, shop, onSignOut }: { userProfile: UserProfile, shop: Shop | null, onSignOut: () => void }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-surface border-b border-border z-50 px-6 h-16 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-2">
        <Store className="text-primary w-6 h-6" />
        <span className="font-extrabold text-2xl tracking-tighter text-foreground">Lokkal<span>Shop</span></span>
      </div>
      
      <div className="flex items-center gap-6">
        {shop && (
          <a 
            href={`/b/${shop.slug}`} 
            target="_blank" 
            className="hidden md:flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary transition-colors"
          >
            Ma vitrine <ExternalLink className="w-3 h-3" />
          </a>
        )}
        <div className="h-6 w-px bg-border" />
        <button 
          onClick={onSignOut}
          className="p-2 text-danger hover:bg-danger/10 rounded-xl transition-all"
          title="Déconnexion"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};
