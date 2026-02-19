import { useState } from 'react';
import { Search, ArrowUpDown, Edit2, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Transaction } from '@/types/inventory';
import { format } from 'date-fns';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
}

type SortField = 'receiptNumber' | 'timestamp' | 'totalCost' | 'profit';
type SortDirection = 'asc' | 'desc';

export function TransactionHistory({ transactions, onEdit, onDelete }: TransactionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const formatIDR = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const query = searchQuery.toLowerCase();
    const receiptMatch = transaction.receiptNumber?.toLowerCase().includes(query);
    const amountMatch = transaction.totalCost.toString().includes(query);
    return receiptMatch || amountMatch;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let comparison = 0;

    switch (sortField) {
      case 'receiptNumber':
        comparison = (a.receiptNumber || '').localeCompare(b.receiptNumber || '');
        break;
      case 'timestamp':
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        break;
      case 'totalCost':
        comparison = a.totalCost - b.totalCost;
        break;
      case 'profit':
        comparison = a.profit - b.profit;
        break;
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-['Outfit'] text-gray-900 mb-2">
          Transaction History
        </h2>
        <p className="text-sm text-gray-600">
          View all completed transactions with receipt numbers and profit
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="Search by receipt number or amount..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>
                <button
                  onClick={() => handleSort('receiptNumber')}
                  className="flex items-center gap-2 font-['Outfit'] font-semibold text-gray-900 hover:text-emerald-600"
                >
                  Receipt No.
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('timestamp')}
                  className="flex items-center gap-2 font-['Outfit'] font-semibold text-gray-900 hover:text-emerald-600"
                >
                  Date & Time
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead className="font-['Outfit'] font-semibold text-gray-900">
                Items
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('totalCost')}
                  className="flex items-center gap-2 font-['Outfit'] font-semibold text-gray-900 hover:text-emerald-600"
                >
                  Total Cost
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead className="font-['Outfit'] font-semibold text-gray-900">
                Cash Received
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('profit')}
                  className="flex items-center gap-2 font-['Outfit'] font-semibold text-gray-900 hover:text-emerald-600"
                >
                  Profit
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead className="font-['Outfit'] font-semibold text-gray-900">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                  {searchQuery
                    ? 'No transactions found matching your search'
                    : 'No transactions yet'}
                </TableCell>
              </TableRow>
            ) : (
              sortedTransactions.map((transaction) => (
                <TableRow key={transaction.id} className="hover:bg-gray-50">
                  <TableCell className="font-mono text-sm">
                    {transaction.receiptNumber || '-'}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div>
                      <div className="font-medium">
                        {format(new Date(transaction.timestamp), 'dd MMM yyyy')}
                      </div>
                      <div className="text-gray-500 text-xs">
                        {format(new Date(transaction.timestamp), 'HH:mm:ss')}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {transaction.items.map((item, index) => (
                        <div key={index} className="text-sm">
                          <span className="text-gray-900">
                            {item.product.name}
                          </span>
                          <span className="text-gray-500"> × {item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm font-medium">
                    {formatIDR(transaction.totalCost)}
                  </TableCell>
                  <TableCell className="font-mono text-sm font-medium">
                    {formatIDR(transaction.cashReceived)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`font-mono font-semibold ${
                        transaction.profit >= 0
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {transaction.profit >= 0 ? '+' : ''}
                      {formatIDR(transaction.profit)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {onEdit && (
                        <Button
                          onClick={() => onEdit(transaction)}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-gray-500 hover:text-emerald-600"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          onClick={() => onDelete(transaction.id)}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-gray-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
