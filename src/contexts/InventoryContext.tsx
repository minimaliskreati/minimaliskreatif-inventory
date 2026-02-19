import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Transaction, DashboardMetrics } from '@/types/inventory';

interface InventoryContextType {
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
  metrics: DashboardMetrics;
  dateRange: { from: Date; to: Date };
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addToCart: (product: Product) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeTransaction: (receiptNumber: string, cashReceived: number) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  searchProductBySKU: (sku: string) => Product | undefined;
  importProducts: (products: Omit<Product, 'id'>[]) => void;
  replaceProducts: (products: Omit<Product, 'id'>[]) => void;
  setDateRange: (range: { from: Date; to: Date }) => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
};

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial data from localStorage or use sample data
  const loadInitialProducts = (): Product[] => {
    const stored = localStorage.getItem('inventory_products');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse stored products:', e);
      }
    }
    return [
      {
        id: '1',
        name: 'Premium Coffee Beans',
        sku: 'COFFEE-001',
        costPrice: 120000,
        stockLevel: 98
      },
      {
        id: '2',
        name: 'Artisan Tea Collection',
        sku: 'TEA-002',
        costPrice: 85000,
        stockLevel: 38
      },
      {
        id: '3',
        name: 'Organic Honey',
        sku: 'HONEY-003',
        costPrice: 65000,
        stockLevel: 25
      },
      {
        id: '4',
        name: 'Ceramic Mug Set',
        sku: 'MUG-004',
        costPrice: 150000,
        stockLevel: 15
      }
    ];
  };

  const loadInitialTransactions = (): Transaction[] => {
    const stored = localStorage.getItem('inventory_transactions');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return parsed.map((t: any) => ({
          ...t,
          timestamp: new Date(t.timestamp)
        }));
      } catch (e) {
        console.error('Failed to parse stored transactions:', e);
      }
    }
    return [
      {
        id: '3',
        receiptNumber: '0044123456',
        timestamp: new Date('2026-02-17T07:10:07'),
        items: [
          { product: { id: '2', name: 'Artisan Tea Collection', sku: 'TEA-002', costPrice: 85000, stockLevel: 38 }, quantity: 2 }
        ],
        totalCost: 170000,
        cashReceived: 200000,
        profit: 30000
      },
      {
        id: '2',
        receiptNumber: '0044123456',
        timestamp: new Date('2026-02-17T07:11:38'),
        items: [
          { product: { id: '2', name: 'Artisan Tea Collection', sku: 'TEA-002', costPrice: 85000, stockLevel: 38 }, quantity: 1 },
          { product: { id: '3', name: 'Organic Honey', sku: 'HONEY-003', costPrice: 65000, stockLevel: 25 }, quantity: 1 },
          { product: { id: '4', name: 'Ceramic Mug Set', sku: 'MUG-004', costPrice: 150000, stockLevel: 15 }, quantity: 1 }
        ],
        totalCost: 300000,
        cashReceived: 310000,
        profit: 10000
      },
      {
        id: '1',
        receiptNumber: '0044123456',
        timestamp: new Date('2026-02-17T07:16:15'),
        items: [
          { product: { id: '3', name: 'Organic Honey', sku: 'HONEY-003', costPrice: 65000, stockLevel: 25 }, quantity: 1 },
          { product: { id: '4', name: 'Ceramic Mug Set', sku: 'MUG-004', costPrice: 150000, stockLevel: 15 }, quantity: 1 }
        ],
        totalCost: 215000,
        cashReceived: 200000,
        profit: -15000
      }
    ];
  };

  const [products, setProducts] = useState<Product[]>(loadInitialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialTransactions);
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return { from: today, to: today };
  });
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalStockValue: 0,
    dailyCashFlow: 0,
    dailyProfit: 0,
    todayTransactions: 0
  });

  // Save to localStorage whenever products or transactions change
  useEffect(() => {
    localStorage.setItem('inventory_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('inventory_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Calculate metrics whenever products, transactions, or dateRange change
  useEffect(() => {
    const totalStockValue = products.reduce(
      (sum, product) => sum + product.costPrice * product.stockLevel,
      0
    );

    const fromDate = new Date(dateRange.from);
    fromDate.setHours(0, 0, 0, 0);
    const toDate = new Date(dateRange.to);
    toDate.setHours(23, 59, 59, 999);

    const filteredTransactions = transactions.filter((t) => {
      const txDate = new Date(t.timestamp);
      return txDate >= fromDate && txDate <= toDate;
    });

    const dailyCashFlow = filteredTransactions.reduce((sum, t) => sum + t.cashReceived, 0);
    const dailyProfit = filteredTransactions.reduce((sum, t) => sum + t.profit, 0);

    setMetrics({
      totalStockValue,
      dailyCashFlow,
      dailyProfit,
      todayTransactions: filteredTransactions.length
    });
  }, [products, transactions, dateRange]);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString()
    };
    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, ...updates } : product
      )
    );
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existingItem = prev.find((item) => item.product.id === product.id);
      if (existingItem) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const completeTransaction = (receiptNumber: string, cashReceived: number) => {
    const totalCost = cart.reduce(
      (sum, item) => sum + item.product.costPrice * item.quantity,
      0
    );
    const profit = cashReceived - totalCost;

    const transaction: Transaction = {
      id: Date.now().toString(),
      receiptNumber: receiptNumber || undefined,
      timestamp: new Date(),
      items: [...cart],
      totalCost,
      cashReceived,
      profit
    };

    setTransactions((prev) => [transaction, ...prev]);

    // Update stock levels
    cart.forEach((item) => {
      updateProduct(item.product.id, {
        stockLevel: item.product.stockLevel - item.quantity
      });
    });

    clearCart();
  };

  const searchProductBySKU = (sku: string): Product | undefined => {
    return products.find(
      (product) => product.sku.toLowerCase() === sku.toLowerCase()
    );
  };

  const importProducts = (newProducts: Omit<Product, 'id'>[]) => {
    const productsWithIds = newProducts.map(product => ({
      ...product,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
    }));
    setProducts((prev) => [...prev, ...productsWithIds]);
  };

  const replaceProducts = (newProducts: Omit<Product, 'id'>[]) => {
    const productsWithIds = newProducts.map(product => ({
      ...product,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
    }));
    setProducts(productsWithIds);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === id ? { ...transaction, ...updates } : transaction
      )
    );
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((transaction) => transaction.id !== id));
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        cart,
        transactions,
        metrics,
        dateRange,
        addProduct,
        updateProduct,
        deleteProduct,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        completeTransaction,
        updateTransaction,
        deleteTransaction,
        searchProductBySKU,
        importProducts,
        replaceProducts,
        setDateRange
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};
