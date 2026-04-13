import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product, Supplier } from '@/services/api';

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Product, 'id'>) => void;
  product?: Product | null;
  suppliers: Supplier[];
}

export function ProductForm({ open, onClose, onSubmit, product, suppliers }: ProductFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [supplierId, setSupplierId] = useState('');

  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description ?? '');
      setPrice(product.price.toString());
      setQuantity(product.quantity.toString());
      setMinStock(product.minStock.toString());
      setSupplierId(product.supplierId ?? '');
    } else {
      setName(''); setDescription(''); setPrice(''); setQuantity(''); setMinStock(''); setSupplierId('');
    }
  }, [product, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || !quantity || !minStock) return;
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      price: parseFloat(price),
      quantity: parseInt(quantity),
      minStock: parseInt(minStock),
      supplierId: supplierId || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-heading">{product ? 'Edit Product' : 'Add Product'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} className="mt-1 bg-background border-border" required />
          </div>
          <div>
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Description</Label>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="mt-1 bg-background border-border min-h-24 resize-none"
              placeholder="Optional product description"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Price</Label>
              <Input type="number" step="0.01" min="0" value={price} onChange={e => setPrice(e.target.value)} className="mt-1 bg-background border-border" required />
            </div>
            <div>
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Quantity</Label>
              <Input type="number" min="0" value={quantity} onChange={e => setQuantity(e.target.value)} className="mt-1 bg-background border-border" required />
            </div>
            <div>
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Min Stock</Label>
              <Input type="number" min="0" value={minStock} onChange={e => setMinStock(e.target.value)} className="mt-1 bg-background border-border" required />
            </div>
          </div>
          <div>
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Supplier</Label>
            <select
              value={supplierId}
              onChange={e => setSupplierId(e.target.value)}
              className="mt-1 flex h-10 w-full border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors"
            >
              <option value="">No supplier assigned</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{product ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
