import { useState, useRef } from 'react';
import { Plus, Package, DollarSign, TrendingUp, ShoppingCart, Search, Download, Upload } from 'lucide-react';
import { useInventory } from '@/contexts/InventoryContext';
import { MetricCard } from './MetricCard';
import { ProductCard } from './ProductCard';
import { AddProductModal } from './AddProductModal';
import { TransactionCart } from './TransactionCart';
import { TransactionHistory } from './TransactionHistory';
import { EditTransactionModal } from './EditTransactionModal';
import { DateRangeFilter } from './DateRangeFilter';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  downloadProductsExcel, 
  downloadTransactionsExcel, 
  uploadExcelFile, 
  excelToProducts 
} from '@/lib/excel-utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Product, Transaction } from '@/types/inventory';

export function InventoryManagement() {
  const {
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
  } = useInventory();

  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [deletingTransactionId, setDeletingTransactionId] = useState<string | null>(null);
  const [skuSearch, setSkuSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatIDR = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  const handleSkuSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skuSearch.trim()) return;

    const product = searchProductBySKU(skuSearch);
    if (product) {
      addToCart(product);
      setSkuSearch('');
      toast.success(`${product.name} added to cart`);
    } else {
      toast.error('Product not found with that SKU');
    }
  };

  const handleDownloadInventory = () => {
    downloadProductsExcel(products);
    toast.success('Inventory downloaded successfully');
  };

  const handleDownloadTransactions = () => {
    downloadTransactionsExcel(transactions);
    toast.success('Transactions downloaded successfully');
  };

  const handleUploadInventory = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const excelData = await uploadExcelFile(file);
      const newProducts = excelToProducts(excelData);
      
      if (confirm(`Import ${newProducts.length} products? This will ADD them to your current inventory. Click Cancel to REPLACE your entire inventory instead.`)) {
        importProducts(newProducts);
        toast.success(`${newProducts.length} products imported successfully`);
      } else {
        replaceProducts(newProducts);
        toast.success(`Inventory replaced with ${newProducts.length} products`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file. Please check the format.');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCompleteTransaction = (receiptNumber: string, cashReceived: number) => {
    completeTransaction(receiptNumber, cashReceived);
    toast.success('Transaction completed successfully!');
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsAddProductModalOpen(true);
  };

  const handleUpdateProduct = (id: string, updates: any) => {
    updateProduct(id, updates);
    toast.success('Product updated successfully!');
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    setDeletingProductId(id);
  };

  const confirmDeleteProduct = () => {
    if (deletingProductId) {
      deleteProduct(deletingProductId);
      toast.success('Product deleted successfully!');
      setDeletingProductId(null);
    }
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
  };

  const handleUpdateTransaction = (id: string, updates: Partial<Transaction>) => {
    updateTransaction(id, updates);
    toast.success('Transaction updated successfully!');
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    setDeletingTransactionId(id);
  };

  const confirmDeleteTransaction = () => {
    if (deletingTransactionId) {
      deleteTransaction(deletingTransactionId);
      toast.success('Transaction deleted successfully!');
      setDeletingTransactionId(null);
    }
  };

  const handleCloseProductModal = () => {
    setIsAddProductModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold font-['Outfit'] text-gray-900">
                Inventory Management
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Track stock, transactions & profit
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleDownloadInventory}
                variant="outline"
                className="font-['Outfit'] font-semibold"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Inventory
              </Button>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="font-['Outfit'] font-semibold"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Inventory
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleUploadInventory}
                className="hidden"
              />
              <Button
                onClick={() => setIsAddProductModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-['Outfit'] font-semibold px-6"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Product
              </Button>
            </div>
          </div>
        </header>

        {/* Metrics Dashboard */}
        <div className="px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold font-['Outfit'] text-gray-900">Dashboard Metrics</h2>
            <DateRangeFilter
              from={dateRange.from}
              to={dateRange.to}
              onRangeChange={(from, to) => setDateRange({ from, to })}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="Total Stock Value"
              value={formatIDR(metrics.totalStockValue)}
              icon={Package}
              iconColor="bg-blue-100 text-blue-600"
            />
            <MetricCard
              title="Daily Cash Flow"
              value={formatIDR(metrics.dailyCashFlow)}
              icon={DollarSign}
              iconColor="bg-emerald-100 text-emerald-600"
            />
            <MetricCard
              title="Daily Profit"
              value={formatIDR(metrics.dailyProfit)}
              icon={TrendingUp}
              iconColor={
                metrics.dailyProfit >= 0
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-red-100 text-red-600'
              }
            />
            <MetricCard
              title="Total Transactions"
              value={metrics.todayTransactions}
              icon={ShoppingCart}
              iconColor="bg-amber-100 text-amber-600"
            />
          </div>
        </div>

        {/* Tabs Section */}
        <div className="flex-1 px-8 pb-8">
          <Tabs defaultValue="inventory" className="w-full">
            <TabsList className="bg-white border border-gray-200">
              <TabsTrigger
                value="inventory"
                className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white font-['Outfit'] font-semibold"
              >
                <Package className="w-4 h-4 mr-2" />
                Inventory
              </TabsTrigger>
              <TabsTrigger
                value="transactions"
                className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white font-['Outfit'] font-semibold"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Transactions
              </TabsTrigger>
            </TabsList>

            <TabsContent value="inventory" className="mt-6 space-y-6">
              {/* Product Inventory Section */}
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold font-['Outfit'] text-gray-900 mb-2">
                    Product Inventory
                  </h2>
                  <p className="text-sm text-gray-600 mb-4">
                    Click on products to add to cart, click stock level to adjust
                  </p>

                  {/* Barcode Scanner Input */}
                  <form onSubmit={handleSkuSearch} className="relative max-w-2xl">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Scan barcode atau ketik SKU produk..."
                      value={skuSearch}
                      onChange={(e) => setSkuSearch(e.target.value)}
                      className="pl-12 pr-32 py-6 text-base font-mono"
                    />
                    <Button
                      type="submit"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-emerald-600 hover:bg-emerald-700 text-white font-['Outfit'] font-semibold"
                    >
                      Tambah ke Cart
                    </Button>
                  </form>
                  <p className="text-xs text-gray-500 mt-2">
                    Produk akan otomatis ditambahkan ke Transaction Cart jika SKU cocok
                  </p>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={addToCart}
                      onUpdateStock={(id, stockLevel) =>
                        updateProduct(id, { stockLevel })
                      }
                      onEdit={handleEditProduct}
                      onDelete={handleDeleteProduct}
                    />
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="transactions" className="mt-6">
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button
                    onClick={handleDownloadTransactions}
                    variant="outline"
                    className="font-['Outfit'] font-semibold"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Transactions
                  </Button>
                </div>
                <TransactionHistory 
                  transactions={transactions}
                  onEdit={handleEditTransaction}
                  onDelete={handleDeleteTransaction}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Transaction Cart Sidebar */}
      <TransactionCart
        cart={cart}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onCompleteTransaction={handleCompleteTransaction}
      />

      {/* Add/Edit Product Modal */}
      <AddProductModal
        open={isAddProductModalOpen}
        onClose={handleCloseProductModal}
        onAdd={addProduct}
        onEdit={handleUpdateProduct}
        editProduct={editingProduct}
      />

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        open={!!editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleUpdateTransaction}
        transaction={editingTransaction}
      />

      {/* Delete Product Confirmation */}
      <AlertDialog open={!!deletingProductId} onOpenChange={() => setDeletingProductId(null)}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteProduct}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Transaction Confirmation */}
      <AlertDialog open={!!deletingTransactionId} onOpenChange={() => setDeletingTransactionId(null)}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transaction? This action cannot be undone and will not restore stock levels.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteTransaction}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
