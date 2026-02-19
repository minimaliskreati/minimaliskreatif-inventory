import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Transaction } from '@/types/inventory';

interface EditTransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Transaction>) => void;
  transaction: Transaction | null;
}

export function EditTransactionModal({
  open,
  onClose,
  onSave,
  transaction,
}: EditTransactionModalProps) {
  const [receiptNumber, setReceiptNumber] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  useEffect(() => {
    if (transaction) {
      setReceiptNumber(transaction.receiptNumber || '');
      setCashReceived(transaction.cashReceived.toString());
    }
  }, [transaction, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction) return;

    const newCashReceived = parseFloat(cashReceived);
    if (isNaN(newCashReceived) || newCashReceived < 0) {
      alert('Please enter a valid cash received amount');
      return;
    }

    const profit = newCashReceived - transaction.totalCost;

    onSave(transaction.id, {
      receiptNumber: receiptNumber || undefined,
      cashReceived: newCashReceived,
      profit,
    });

    onClose();
  };

  const handleCancel = () => {
    setReceiptNumber('');
    setCashReceived('');
    onClose();
  };

  const formatIDR = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  if (!transaction) return null;

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[480px] bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-['Outfit']">
            Edit Transaction
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Cost:</span>
              <span className="font-mono font-semibold">
                {formatIDR(transaction.totalCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Items:</span>
              <span className="text-sm">
                {transaction.items.map((item) => item.product.name).join(', ')}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="receiptNumber" className="text-sm font-medium text-gray-700">
              Receipt Number (Optional)
            </Label>
            <Input
              id="receiptNumber"
              placeholder="e.g., 0044123456"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cashReceived" className="text-sm font-medium text-gray-700">
              Cash Received (IDR)
            </Label>
            <Input
              id="cashReceived"
              type="number"
              placeholder="0"
              value={cashReceived}
              onChange={(e) => setCashReceived(e.target.value)}
              className="font-mono"
              required
            />
          </div>

          {cashReceived && (
            <div className="bg-emerald-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Profit/Loss:</span>
                <span
                  className={`font-mono font-bold text-lg ${
                    parseFloat(cashReceived) - transaction.totalCost >= 0
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }`}
                >
                  {formatIDR(parseFloat(cashReceived) - transaction.totalCost)}
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-['Outfit'] font-semibold"
            >
              Update Transaction
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
