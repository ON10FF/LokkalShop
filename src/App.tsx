import React, { useState, useEffect } from "react";
import { auth, db } from "./lib/firebase";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User 
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  serverTimestamp
} from "firebase/firestore";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Settings, 
  PieChart
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

// Types
import { UserProfile, Shop, Product } from "./types";

// Components
import { LoadingScreen } from "./components/common/LoadingScreen";
import { Navbar } from "./components/common/Navbar";
import { SidebarItem } from "./components/common/SidebarItem";
import { QrCodeButton } from "./components/common/QrCodeButton";
import { QrCode } from "lucide-react";

// Views
import { LoginView } from "./views/LoginView";
import { OnboardingView } from "./views/OnboardingView";
import { DashboardView } from "./views/DashboardView";
import { InventoryView } from "./views/InventoryView";
import { OrdersView } from "./views/OrdersView";
import { SettingsView } from "./views/SettingsView";
import { AccountingView } from "./views/AccountingView";
import { StorefrontView } from "./views/StorefrontView";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"dashboard" | "inventory" | "orders" | "settings" | "storefront" | "accounting">("dashboard");
  const [publicShop, setPublicShop] = useState<Shop | null>(null);
  const [publicProducts, setPublicProducts] = useState<Product[]>([]);

  // Auth & Profile Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Fetch profile
        const profileRef = doc(db, "users", u.uid);
        const profileSnap = await getDoc(profileRef);
        
        if (profileSnap.exists()) {
          const profileData = profileSnap.data() as UserProfile;
          setUserProfile(profileData);
          
          // Fetch shop
          const shopsRef = collection(db, "shops");
          const q = query(shopsRef, where("ownerId", "==", u.uid));
          const shopSnap = await getDocs(q);
          
          if (!shopSnap.empty) {
            const sData = { id: shopSnap.docs[0].id, ...shopSnap.docs[0].data() } as Shop;
            setShop(sData);
          }
        }
      } else {
        setUserProfile(null);
        setShop(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Handle Public Storefront Routing
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/b/")) {
      const slug = path.split("/")[2];
      loadPublicStore(slug);
    }
  }, []);

  const loadPublicStore = async (slug: string) => {
    setLoading(true);
    const shopsRef = collection(db, "shops");
    const q = query(shopsRef, where("slug", "==", slug));
    const shopSnap = await getDocs(q);
    
    if (!shopSnap.empty) {
      const sData = { id: shopSnap.docs[0].id, ...shopSnap.docs[0].data() } as Shop;
      setPublicShop(sData);
      
      // Load products
      const productsRef = collection(db, "products");
      const pq = query(productsRef, where("shopId", "==", sData.id), where("isActive", "==", true));
      const pSnap = await getDocs(pq);
      const items = pSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Product[];
      setPublicProducts(items);
      setView("storefront");
    }
    setLoading(false);
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const u = result.user;
      
      const profileRef = doc(db, "users", u.uid);
      const profileSnap = await getDoc(profileRef);
      
      if (!profileSnap.exists()) {
        const newProfile: UserProfile = {
          uid: u.uid,
          email: u.email || "",
          role: "merchant",
          createdAt: serverTimestamp()
        };
        await setDoc(profileRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (error) {
      console.error("Auth error", error);
    }
  };

  const handleCreateShop = async (shopData: Partial<Shop>) => {
    if (!user) return;
    try {
      const shopRef = collection(db, "shops");
      const newShop = {
        ...shopData,
        ownerId: user.uid,
        stats: { totalSales: 0, orderCount: 0 },
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(shopRef, newShop);
      setShop({ id: docRef.id, ...newShop } as Shop);
    } catch (error) {
      console.error("Create shop error", error);
    }
  };

  if (loading) return <LoadingScreen />;

  // --- RENDERING LOGIC ---

  if (view === "storefront" && publicShop) {
    return <StorefrontView shop={publicShop} products={publicProducts} />;
  }

  if (!user) {
    return <LoginView onSignIn={handleGoogleSignIn} />;
  }

  if (!shop) {
    return <OnboardingView onComplete={handleCreateShop} />;
  }

  return (
    <div className="min-h-screen bg-background pt-16 font-sans">
      <Navbar userProfile={userProfile!} shop={shop} onSignOut={() => signOut(auth)} />
      
      <div className="max-w-7xl mx-auto px-10 py-10 flex flex-col lg:flex-row gap-10">
        {/* Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="bg-surface rounded-3xl border border-border p-6 shadow-md">
            <nav className="space-y-2">
              <SidebarItem 
                icon={LayoutDashboard} 
                label="Tableau de bord" 
                active={view === "dashboard"} 
                onClick={() => setView("dashboard")} 
              />
              <SidebarItem 
                icon={Package} 
                label="Produits" 
                active={view === "inventory"} 
                onClick={() => setView("inventory")} 
              />
              <SidebarItem 
                icon={ShoppingCart} 
                label="Commandes" 
                active={view === "orders"} 
                onClick={() => setView("orders")} 
              />
              <SidebarItem 
                icon={PieChart} 
                label="Comptabilité" 
                active={view === "accounting"} 
                onClick={() => setView("accounting")} 
              />
              <SidebarItem 
                icon={Settings} 
                label="Paramètres" 
                active={view === "settings"} 
                onClick={() => setView("settings")} 
              />
            </nav>
          </div>
          
          <div className="mt-8 bg-surface rounded-3xl p-8 border border-border shadow-md text-center flex flex-col items-center">
            <div className="bg-accent text-primary px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-success rounded-full" /> Boutique Active
            </div>
            <h3 className="font-extrabold text-xl mb-2 text-foreground">Votre Vitrine</h3>
            <p className="text-secondary text-sm mb-6">Partagez ce QR code pour que vos clients puissent commander en ligne.</p>
            <div className="bg-background w-36 h-36 border-2 border-dashed border-border rounded-2xl flex items-center justify-center mb-6 overflow-hidden">
               <QrCode className="w-24 h-24 text-foreground/10" />
            </div>
            <p className="text-xs font-bold text-foreground mb-6">lokkal.sn/b/{shop.slug}</p>
            <QrCodeButton slug={shop.slug} />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
             <AnimatePresence mode="wait">
                {view === "dashboard" && (
                  <motion.div key="dash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <DashboardView shop={shop} onNavigateToView={setView} />
                  </motion.div>
                )}
                {view === "inventory" && (
                  <motion.div key="inv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <InventoryView shop={shop} />
                  </motion.div>
                )}
                {view === "orders" && (
                  <motion.div key="ord" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <OrdersView shop={shop} />
                  </motion.div>
                )}
                {view === "accounting" && (
                  <motion.div key="acc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <AccountingView shop={shop} onNavigateToView={setView} />
                  </motion.div>
                )}
                {view === "settings" && (
                  <motion.div key="set" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <SettingsView shop={shop} onUpdate={(s) => setShop(s)} />
                  </motion.div>
                )}
             </AnimatePresence>
          </main>
        </div>
      </div>
    );
}
