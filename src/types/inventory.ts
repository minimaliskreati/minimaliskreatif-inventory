export interface Product {
  id: string;
  name: string;
  sku: string;
  costPrice: number;
  stockLevel: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  receiptNumber?: string;
  timestamp: Date;
  items: CartItem[];
  totalCost: number;
  cashReceived: number;
  profit: number;
}

export interface DashboardMetrics {
  totalStockValue: number;
  dailyCashFlow: number;
  dailyProfit: number;
  todayTransactions: number;
}
