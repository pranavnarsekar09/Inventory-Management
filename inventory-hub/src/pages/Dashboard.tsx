import { useEffect, useState } from 'react';
import { Package, Warning, XCircle, CurrencyDollar, ArrowUp, Buildings } from '@phosphor-icons/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { StatsCard } from '@/components/StatsCard';
import { StockMovementForm } from '@/components/StockMovementForm';
import { hasAnyRole, productAPI, supplierAPI, type Product, type Supplier } from '@/services/api';
import { toast } from 'sonner';

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [stockModal, setStockModal] = useState<{ product: Product; type: 'IN' | 'OUT' } | null>(null);
  const canManageSuppliers = hasAnyRole('ADMIN', 'MANAGER');

  const fetchProducts = async () => {
    try {
      const productData = await productAPI.getAll();
      setProducts(productData);
      if (canManageSuppliers) {
        const supplierData = await supplierAPI.getAll();
        setSuppliers(supplierData);
      } else {
        setSuppliers([]);
      }
    } catch {
      toast.error('Failed to fetch products. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const totalProducts = products.length;
  const totalSuppliers = suppliers.length;
  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= p.minStock);
  const outOfStock = products.filter(p => p.quantity === 0);
  const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const supplierNameById = suppliers.reduce<Record<string, string>>((lookup, supplier) => {
    lookup[supplier.id] = supplier.name;
    return lookup;
  }, {});

  const chartData = products
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 10)
    .map(p => ({
      name: p.name.length > 12 ? `${p.name.slice(0, 12)}...` : p.name,
      quantity: p.quantity,
      minStock: p.minStock,
      isLow: p.quantity <= p.minStock,
    }));

  const handleStockIn = async (qty: number) => {
    if (!stockModal) return;
    try {
      await productAPI.stockIn(stockModal.product.id, qty);
      toast.success(`Added ${qty} units to ${stockModal.product.name}`);
      setStockModal(null);
      fetchProducts();
    } catch {
      toast.error('Stock in failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground font-mono text-sm animate-pulse-glow">LOADING...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-heading font-bold tracking-tight">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatsCard title="Total Products" value={totalProducts} icon={<Package size={20} weight="bold" />} />
        {canManageSuppliers && (
          <StatsCard title="Suppliers" value={totalSuppliers} icon={<Buildings size={20} weight="bold" />} />
        )}
        <StatsCard title="Low Stock" value={lowStock.length} icon={<Warning size={20} weight="bold" />} variant="warning" />
        <StatsCard title="Out of Stock" value={outOfStock.length} icon={<XCircle size={20} weight="bold" />} variant="destructive" />
        <StatsCard
          title="Inventory Value"
          value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          icon={<CurrencyDollar size={20} weight="bold" />}
          variant="success"
        />
      </div>

      {chartData.length > 0 && (
        <div className="border border-border bg-card p-5">
          <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground mb-4">Stock Levels (Top 10)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <Tooltip
                cursor={{ fill: 'hsl(var(--accent) / 0.4)' }}
                contentStyle={{
                  background: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 0,
                  fontFamily: 'Manrope',
                }}
                labelStyle={{ color: 'hsl(var(--popover-foreground))' }}
              />
              <Bar dataKey="quantity" name="Quantity">
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.isLow ? 'hsl(var(--warning))' : 'hsl(var(--primary))'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {lowStock.length > 0 && (
        <div className="border border-warning/30 bg-warning/5 p-5">
          <h2 className="text-sm font-mono uppercase tracking-widest text-warning mb-4 flex items-center gap-2">
            <Warning weight="bold" size={16} /> Low Stock Alerts
          </h2>
          <div className="space-y-2">
            {lowStock.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 px-3 border border-border bg-card">
                <div>
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className="ml-3 text-xs font-mono text-warning">
                    {p.quantity} / {p.minStock} min
                  </span>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Supplier: {p.supplierId ? supplierNameById[p.supplierId] ?? 'Unknown supplier' : 'Unassigned'}
                  </div>
                </div>
                <button
                  onClick={() => setStockModal({ product: p, type: 'IN' })}
                  className="flex items-center gap-1 text-xs font-mono text-success hover:text-success/80 transition-colors"
                >
                  <ArrowUp size={14} weight="bold" /> STOCK IN
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {outOfStock.length > 0 && (
        <div className="border border-destructive/30 bg-destructive/5 p-5">
          <h2 className="text-sm font-mono uppercase tracking-widest text-destructive mb-4 flex items-center gap-2">
            <XCircle weight="bold" size={16} /> Out of Stock
          </h2>
          <div className="space-y-2">
            {outOfStock.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 px-3 border border-border bg-card">
                <div>
                  <span className="font-medium text-foreground">{p.name}</span>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Supplier: {p.supplierId ? supplierNameById[p.supplierId] ?? 'Unknown supplier' : 'Unassigned'}
                  </div>
                </div>
                <button
                  onClick={() => setStockModal({ product: p, type: 'IN' })}
                  className="flex items-center gap-1 text-xs font-mono text-success hover:text-success/80 transition-colors"
                >
                  <ArrowUp size={14} weight="bold" /> RESTOCK
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <StockMovementForm
        open={!!stockModal}
        onClose={() => setStockModal(null)}
        onSubmit={handleStockIn}
        product={stockModal?.product ?? null}
        type="IN"
      />
    </div>
  );
}
