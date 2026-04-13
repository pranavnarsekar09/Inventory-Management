import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown } from '@phosphor-icons/react';
import { productAPI, type Product } from '@/services/api';
import { toast } from 'sonner';

interface MockMovement {
  id: string;
  productName: string;
  type: 'IN' | 'OUT';
  quantity: number;
  date: string;
}

function generateMockMovements(products: Product[]): MockMovement[] {
  if (products.length === 0) return [];
  const movements: MockMovement[] = [];
  const now = Date.now();
  for (let i = 0; i < 20; i++) {
    const p = products[Math.floor(Math.random() * products.length)];
    movements.push({
      id: `mock-${i}`,
      productName: p.name,
      type: Math.random() > 0.4 ? 'IN' : 'OUT',
      quantity: Math.floor(Math.random() * 50) + 1,
      date: new Date(now - Math.random() * 7 * 86400000).toISOString(),
    });
  }
  return movements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export default function StockMovements() {
  const [movements, setMovements] = useState<MockMovement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productAPI.getAll()
      .then(products => setMovements(generateMockMovements(products)))
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold tracking-tight">Stock Movements</h1>
        <span className="text-xs font-mono text-muted-foreground border border-border px-3 py-1">DEMO DATA</span>
      </div>

      {loading ? (
        <div className="text-muted-foreground font-mono text-sm animate-pulse-glow text-center py-12">LOADING...</div>
      ) : movements.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground font-mono text-sm">No movements recorded</div>
      ) : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Date</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Product</th>
                <th className="text-center px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Type</th>
                <th className="text-right px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {movements.map(m => (
                <tr key={m.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {new Date(m.date).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">{m.productName}</td>
                  <td className="px-4 py-3 text-center">
                    {m.type === 'IN' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 bg-success/15 text-success">
                        <ArrowUp size={12} weight="bold" /> IN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 bg-warning/15 text-warning">
                        <ArrowDown size={12} weight="bold" /> OUT
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-foreground">{m.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
