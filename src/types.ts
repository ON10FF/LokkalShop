export type UserRole = "super_admin" | "merchant";

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  createdAt: any;
}

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  legal: {
    ninea: string;
    rccm: string;
  };
  settings: {
    currency: string;
    wave_qr_url?: string;
    om_qr_url?: string;
    logo_url?: string;
  };
  stats: {
    totalSales: number;
    orderCount: number;
  };
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  isActive: boolean;
  createdAt: any;
}

export interface Order {
  id: string;
  shopId: string;
  ownerId?: string;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  items: {
    productId: string;
    name: string;
    qty: number;
    price: number;
    variant?: string;
  }[];
  totalAmount: number;
  status: "pending" | "preparing" | "delivered" | "cancelled";
  isPaid?: boolean;
  paymentMethod?: string;
  invoiceNumber: string;
  createdAt: any;
}

export type TransactionType = "income" | "expense";
export type PaymentMethod = "Cash" | "Wave" | "Orange Money" | "Customer Credit" | "Other";

export interface Transaction {
  id: string;
  shopId: string;
  ownerId: string;
  type: TransactionType;
  amount: number;
  label: string;
  category?: string;
  paymentMethod?: PaymentMethod;
  orderId?: string;
  date: any;
  receiptUrl?: string;
  createdAt: any;
}

export interface CustomerCredit {
  id: string;
  shopId: string;
  ownerId: string;
  customerName: string;
  customerPhone?: string;
  amount: number;
  dueDate?: any;
  isPaid: boolean;
  orderId?: string;
  createdAt: any;
}

export interface MonthlyReport {
  id: string;
  shopId: string;
  ownerId: string;
  month: string;
  year: number;
  totalIncome: number;
  totalExpense: number;
  netResult: number;
  tvaToPay?: number;
  createdAt: any;
}
