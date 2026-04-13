import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Product } from '@/services/api';

interface StockMovementFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (qty: number) => void;
  product: Product | null;
  type: 'IN' | 'OUT';
}

export function StockMovementForm({ open, onClose, onSubmit, product, type }: StockMovementFormProps) {
  const [qty, setQty] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = parseInt(qty);
    if (!q || q <= 0) return;
    if (type === 'OUT' && product && q > product.quantity) return;
    onSubmit(q);
    setQty('');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-heading">
            Stock {type === 'IN' ? 'In' : 'Out'}: {product?.name}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Quantity</Label>
            <Input
              type="number"
              min="1"
              max={type === 'OUT' ? product?.quantity : undefined}
              value={qty}
              onChange={e => setQty(e.target.value)}
              className="mt-1 bg-background border-border"
              required
              autoFocus
            />
            {type === 'OUT' && product && (
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                Available: {product.quantity}
              </p>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className={type === 'IN' ? 'bg-success hover:bg-success/90 text-success-foreground' : 'bg-warning hover:bg-warning/90 text-warning-foreground'}>
              {type === 'IN' ? 'Stock In' : 'Stock Out'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
