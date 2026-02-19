import { useState } from 'react';
import { X, Plus, Minus, ShoppingCart, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CartItem } from '@/types/inventory';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TransactionCartProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCompleteTransaction: (receiptNumber: string, cashReceived: number) => void;
}

export function TransactionCart({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCompleteTransaction
}: TransactionCartProps) {
  const [receiptNumber, setReceiptNumber] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  const formatIDR = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  const totalCost = cart.reduce(
    (sum, item) => sum + item.product.costPrice * item.quantity,
    0
  );

  const cashReceivedAmount = parseFloat(cashReceived) || 0;
  const profit = cashReceivedAmount - totalCost;

  const handleCompleteTransaction = () => {
    if (cart.length === 0) return;
    if (cashReceivedAmount <= 0) return;

    onCompleteTransaction(receiptNumber, cashReceivedAmount);
    setReceiptNumber('');
    setCashReceived('');
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-emerald-600" />
            <h2 className="text-xl font-bold font-['Outfit'] text-gray-900">
              Transaction Cart
            </h2>
          </div>
          {cart.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearCart}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 p-6">
        {cart.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-sm">
              Produk akan otomatis ditambahkan ke Transaction Cart jika SKU cocok
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="bg-gray-50 rounded-lg p-4 space-y-3 animate-in slide-in-from-right duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono mt-1">
                      {formatIDR(item.product.costPrice)} × {item.quantity}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveItem(item.product.id)}
                    className="h-6 w-6 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onUpdateQuantity(item.product.id, item.quantity - 1)
                      }
                      className="h-8 w-8 p-0"
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="text-sm font-mono font-semibold w-8 text-center">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onUpdateQuantity(item.product.id, item.quantity + 1)
                      }
                      className="h-8 w-8 p-0"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <span className="text-sm font-mono font-semibold text-gray-900">
                    {formatIDR(item.product.costPrice * item.quantity)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="border-t border-gray-200 p-6 space-y-4">
        <div className="space-y-3">
          <div>
            <Label htmlFor="receiptNumber" className="text-sm text-gray-600 flex items-center gap-1">
              <Receipt className="w-4 h-4" />
              Receipt Number (No Resi)
            </Label>
            <Input
              id="receiptNumber"
              placeholder="Enter receipt number"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              className="mt-1 font-mono"
              disabled={cart.length === 0}
            />
          </div>

          <div>
            <Label htmlFor="cashReceived" className="text-sm text-gray-600">
              Cash Received (Uang Masuk)
            </Label>
            <Input
              id="cashReceived"
              type="number"
              placeholder="0"
              value={cashReceived}
              onChange={(e) => setCashReceived(e.target.value)}
              className="mt-1 font-mono"
              disabled={cart.length === 0}
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Total Cost</span>
            <span className="font-mono font-semibold text-gray-900">
              {formatIDR(totalCost)}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Cash Received</span>
            <span className="font-mono font-semibold text-gray-900">
              {formatIDR(cashReceivedAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <span className="text-base font-semibold text-gray-900">Profit</span>
            <Badge
              className={`font-mono font-semibold text-base ${
                profit >= 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {profit >= 0 ? '+' : ''}
              {formatIDR(profit)}
            </Badge>
          </div>
        </div>

        <Button
          onClick={handleCompleteTransaction}
          disabled={cart.length === 0 || cashReceivedAmount <= 0}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-['Outfit'] font-semibold text-base py-6"
        >
          Complete Transaction
        </Button>
      </div>
    </div>
  );
}
