# LokkalShop - Spécifications Techniques MVP

## 1. Schéma de Base de Données (Firestore)

Structure NoSQL optimisée pour le partitionnement par boutique.

```ascii
/users/{userId}
  ├── email: string
  ├── role: "super_admin" | "merchant"
  └── createdAt: timestamp

/shops/{shopId} (ID unique ou slug)
  ├── ownerId: string (ref /users)
  ├── name: string
  ├── slug: string (ex: "boutique-diallo")
  ├── description: string
  ├── contact: { email, phone, address }
  ├── legal: { ninea: string, rccm: string }
  ├── settings: { 
  │     currency: "XOF",
  │     wave_qr_url: string, 
  │     om_qr_url: string,
  │     logo_url: string 
  │   }
  └── stats: { totalSales: number, orderCount: number }

/products/{productId}
  ├── shopId: string (ref /shops)
  ├── name: string
  ├── description: string
  ├── category: string
  ├── price: number
  ├── stock: number
  ├── imageUrl: string
  ├── variants: [
  │     { label: "Taille", options: ["S", "M", "L"] },
  │     { label: "Couleur", options: ["Bleu", "Rouge"] }
  │   ]
  └── isActive: boolean

/orders/{orderId}
  ├── shopId: string
  ├── customer: { name, phone, address }
  ├── items: [
  │     { productId: string, name: string, qty: number, price: number, variant: string }
  │   ]
  ├── totalAmount: number
  ├── status: "pending" | "preparing" | "delivered" | "cancelled"
  ├── createdAt: timestamp
  └── invoiceNumber: string (ex: "FAC-2024-0001")

/configs/global
  └── lastInvoiceSequence: number
```

## 2. Arborescence de l'API (Express)

L'API gère principalement les actions ne pouvant être faites en direct client-Firestore (PDF, Stats complexes).

- `POST /api/auth/setup` : Finalise l'inscription et crée l'entité `shop`.
- `GET /api/shops/:slug` : Retourne les infos publiques d'une boutique.
- `GET /api/products/:shopId` : Liste des produits pour la vitrine.
- `POST /api/orders` : Soumission d'une nouvelle commande client.
- `GET /api/invoices/:orderId` : Génère et retourne le flux binaire du PDF.
- `POST /api/merchant/export-csv` : Génère un export des ventes.

## 3. Structure Frontend (React)

- `src/layouts/` : DashboardLayout (Commerçant), StorefrontLayout (Client).
- `src/pages/` :
  - `admin/` : Gestion globale.
  - `merchant/` : Dashboard, Inventaire, Commandes, Paramètres.
  - `store/` : Accueil client, Catalogue, Panier, Succès commande.
- `src/components/` : ProductCard, OrderStatusBadge, QRGenerator, InvoicePreview.

## 4. Flux d'Inscription et Onboarding

1. **Phase 1: Auth** -> Utilisateur se connecte via Google ou Email.
2. **Phase 2: Rôle** -> Si nouvel utilisateur, rôle par défaut `merchant`. Redirection vers `/setup`.
3. **Phase 3: Wizard** -> Formulaire obligatoire :
   - Étape 1 : Identité Boutique (Nom, Slug, Logo).
   - Étape 2 : Légalité (NINEA, RCCM, Adresse).
   - Étape 3 : Paiements (Upload des captures d'écran QR Wave/OM).
4. **Phase 4: Activation** -> Création du slug `lokkalshop.sn/b/nom`.

## 5. Logique de Génération PDF (Facture Normalisée)

Utilisation de `pdfkit` sur le serveur.
- **Header** : Logo à gauche, Infos Commerçant à droite (NINEA/RCCM en gras).
- **Body** : Tableau des articles (Désignation, PU, Qté, Total).
- **Footer** : Mentions légales sénégalaises + Message de remerciement.

## 6. Sécurité

- **Firestore Rules** : Accès `read` public sur `/products` filtré par `shopId`, `write` restreint au `ownerId`.
- **JWT/Auth** : Sessions gérées par Firebase SDK.
- **Validation** : Zod côté frontend et backend pour valider les schémas NINEA/RCCM.

## 7. PWA & Offline (Service Worker)

Le Service Worker mettra en cache :
1. Les assets statiques (fonts, css, js).
2. Les données Firestore (automatique via `enableIndexedDbPersistence`).
3. Les images des produits déjà consultées.
