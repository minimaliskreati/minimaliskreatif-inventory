import { Plus, Package, Edit2, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/inventory';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onUpdateStock: (id: string, stockLevel: number) => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export function ProductCard({ product, onAddToCart, onUpdateStock, onEdit, onDelete }: ProductCardProps) {
  const [isEditingStock, setIsEditingStock] = useState(false);
  const [stockInput, setStockInput] = useState(product.stockLevel.toString());

  const formatIDR = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  const handleStockClick = () => {
    setIsEditingStock(true);
    setStockInput(product.stockLevel.toString());
  };

  const handleStockSubmit = () => {
    const newStock = parseInt(stockInput);
    if (!isNaN(newStock) && newStock >= 0) {
      onUpdateStock(product.id, newStock);
    }
    setIsEditingStock(false);
  };

  const handleStockKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleStockSubmit();
    } else if (e.key === 'Escape') {
      setIsEditingStock(false);
    }
  };

  return (
    <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Package className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 font-['Outfit']">
                {product.name}
              </h3>
              <p className="text-sm text-gray-500 font-mono">{product.sku}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => onEdit(product)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-gray-500 hover:text-emerald-600"
            >
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => onDelete(product.id)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-gray-500 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Cost Price</span>
            <span className="text-base font-semibold font-mono text-gray-900">
              {formatIDR(product.costPrice)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Stock Level</span>
            {isEditingStock ? (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={stockInput}
                  onChange={(e) => setStockInput(e.target.value)}
                  onBlur={handleStockSubmit}
                  onKeyDown={handleStockKeyDown}
                  className="w-20 h-8 text-sm"
                  autoFocus
                />
              </div>
            ) : (
              <Badge
                className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 cursor-pointer font-mono font-medium"
                onClick={handleStockClick}
              >
                {product.stockLevel}
              </Badge>
            )}
          </div>
        </div>

        <Button
          onClick={() => onAddToCart(product)}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-['Outfit'] font-semibold active:scale-[0.98] transition-transform"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </div>
    </Card>
  );
}
