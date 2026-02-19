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
import { Product } from '@/types/inventory';

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (product: {
    name: string;
    sku: string;
    costPrice: number;
    stockLevel: number;
  }) => void;
  onEdit?: (id: string, product: {
    name: string;
    sku: string;
    costPrice: number;
    stockLevel: number;
  }) => void;
  editProduct?: Product | null;
}

export function AddProductModal({ open, onClose, onAdd, onEdit, editProduct }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    costPrice: '',
    stockLevel: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editProduct) {
      setFormData({
        name: editProduct.name,
        sku: editProduct.sku,
        costPrice: editProduct.costPrice.toString(),
        stockLevel: editProduct.stockLevel.toString()
      });
    } else {
      setFormData({ name: '', sku: '', costPrice: '', stockLevel: '' });
    }
  }, [editProduct, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }

    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU is required';
    }

    const costPrice = parseFloat(formData.costPrice);
    if (!formData.costPrice || isNaN(costPrice) || costPrice <= 0) {
      newErrors.costPrice = 'Valid cost price is required';
    }

    const stockLevel = parseInt(formData.stockLevel);
    if (!formData.stockLevel || isNaN(stockLevel) || stockLevel < 0) {
      newErrors.stockLevel = 'Valid stock level is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      const productData = {
        name: formData.name,
        sku: formData.sku,
        costPrice: parseFloat(formData.costPrice),
        stockLevel: parseInt(formData.stockLevel)
      };

      if (editProduct && onEdit) {
        onEdit(editProduct.id, productData);
      } else {
        onAdd(productData);
      }

      setFormData({ name: '', sku: '', costPrice: '', stockLevel: '' });
      setErrors({});
      onClose();
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', sku: '', costPrice: '', stockLevel: '' });
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[480px] bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-['Outfit']">
            {editProduct ? 'Edit Product' : 'Add New Product'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-gray-700">
              Product Name
            </Label>
            <Input
              id="name"
              placeholder="e.g., Premium Coffee Beans"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sku" className="text-sm font-medium text-gray-700">
              SKU
            </Label>
            <Input
              id="sku"
              placeholder="e.g., COFFEE-001"
              value={formData.sku}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, sku: e.target.value }))
              }
              className={`font-mono ${errors.sku ? 'border-red-500' : ''}`}
            />
            {errors.sku && <p className="text-sm text-red-600">{errors.sku}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="costPrice" className="text-sm font-medium text-gray-700">
              Cost Price (IDR)
            </Label>
            <Input
              id="costPrice"
              type="number"
              placeholder="0"
              value={formData.costPrice}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, costPrice: e.target.value }))
              }
              className={`font-mono ${errors.costPrice ? 'border-red-500' : ''}`}
            />
            {errors.costPrice && (
              <p className="text-sm text-red-600">{errors.costPrice}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stockLevel" className="text-sm font-medium text-gray-700">
              Initial Stock
            </Label>
            <Input
              id="stockLevel"
              type="number"
              placeholder="0"
              value={formData.stockLevel}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, stockLevel: e.target.value }))
              }
              className={`font-mono ${errors.stockLevel ? 'border-red-500' : ''}`}
            />
            {errors.stockLevel && (
              <p className="text-sm text-red-600">{errors.stockLevel}</p>
            )}
          </div>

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
              {editProduct ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
