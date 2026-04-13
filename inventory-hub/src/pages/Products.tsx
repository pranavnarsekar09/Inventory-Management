import { useEffect, useState, useMemo } from 'react';
import { Plus, MagnifyingGlass, ArrowUp, ArrowDown, PencilSimple, Trash, Export } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ProductForm } from '@/components/ProductForm';
import { StockMovementForm } from '@/components/StockMovementForm';
import { hasAnyRole, productAPI, supplierAPI, type Product, type Supplier } from '@/services/api';
import { exportToCSV, exportToPDF } from '@/utils/export';
import { toast } from 'sonner';

type StockFilter = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [stockModal, setStockModal] = useState<{ product: Product; type: 'IN' | 'OUT' } | null>(null);
  const canCreateProduct = hasAnyRole('ADMIN', 'MANAGER');
  const canUpdateProduct = hasAnyRole('ADMIN', 'MANAGER');
  const canDeleteProduct = hasAnyRole('ADMIN');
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
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const supplierNameById = useMemo(
    () => suppliers.reduce<Record<string, string>>((lookup, supplier) => {
      lookup[supplier.id] = supplier.name;
      return lookup;
    }, {}),
    [suppliers],
  );

  const filtered = useMemo(() => {
    let list = products;
    if (search) {
      const term = search.toLowerCase();
      list = list.filter((product) =>
        product.name.toLowerCase().includes(term) ||
        (product.description ? product.description.toLowerCase().includes(term) : false) ||
        (product.supplierId ? supplierNameById[product.supplierId]?.toLowerCase().includes(term) : false),
      );
    }
    if (filter === 'in_stock') list = list.filter(p => p.quantity > p.minStock);
    if (filter === 'low_stock') list = list.filter(p => p.quantity > 0 && p.quantity <= p.minStock);
    if (filter === 'out_of_stock') list = list.filter(p => p.quantity === 0);
    return list;
  }, [products, search, filter, supplierNameById]);

  const handleCreate = async (data: Omit<Product, 'id'>) => {
    try {
      await productAPI.create(data);
      toast.success('Product created');
      setFormOpen(false);
      fetchProducts();
    } catch { toast.error('Failed to create product'); }
  };

  const handleUpdate = async (data: Omit<Product, 'id'>) => {
    if (!editProduct) return;
    try {
      await productAPI.update(editProduct.id, data);
      toast.success('Product updated');
      setEditProduct(null);
      fetchProducts();
    } catch { toast.error('Failed to update product'); }
  };

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await productAPI.delete(p.id);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete product'); }
  };

  const handleStock = async (qty: number) => {
    if (!stockModal) return;
    try {
      if (stockModal.type === 'IN') await productAPI.stockIn(stockModal.product.id, qty);
      else await productAPI.stockOut(stockModal.product.id, qty);
      toast.success(`Stock ${stockModal.type.toLowerCase()} successful`);
      setStockModal(null);
      fetchProducts();
    } catch { toast.error('Stock operation failed'); }
  };

  const getStatusBadge = (p: Product) => {
    if (p.quantity === 0) return <span className="text-xs font-mono px-2 py-0.5 bg-destructive/15 text-destructive">OUT</span>;
    if (p.quantity <= p.minStock) return <span className="text-xs font-mono px-2 py-0.5 bg-warning/15 text-warning">LOW</span>;
    return <span className="text-xs font-mono px-2 py-0.5 bg-success/15 text-success">OK</span>;
  };

  const filters: { key: StockFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'in_stock', label: 'In Stock' },
    { key: 'low_stock', label: 'Low Stock' },
    { key: 'out_of_stock', label: 'Out of Stock' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold tracking-tight">Products</h1>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" data-testid="export-btn">
                <Export size={16} weight="bold" className="mr-1" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportToCSV(filtered)}>Export CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filtered)}>Export PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {canCreateProduct && (
            <Button size="sm" onClick={() => setFormOpen(true)} data-testid="add-product-btn">
              <Plus size={16} weight="bold" className="mr-1" /> Add Product
            </Button>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-card border-border"
            data-testid="product-search-input"
          />
        </div>
        <div className="flex gap-1" data-testid="stock-filter">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-colors ${
                filter === f.key
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-muted-foreground font-mono text-sm animate-pulse-glow text-center py-12">LOADING...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground font-mono text-sm">No products found</div>
      ) : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Name</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Description</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Supplier</th>
                <th className="text-right px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Price</th>
                <th className="text-right px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Qty</th>
                <th className="text-right px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Min</th>
                <th className="text-center px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border hover:bg-accent/50 transition-colors" data-testid={`product-row-${p.id}`}>
                  <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                  <td className="px-4 py-3 text-muted-foreground max-w-72 truncate">{p.description || '-'}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.supplierId
                      ? (canManageSuppliers ? supplierNameById[p.supplierId] ?? 'Unknown supplier' : 'Restricted')
                      : 'Unassigned'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-muted-foreground">${p.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-foreground">{p.quantity}</td>
                  <td className="px-4 py-3 text-right font-mono text-muted-foreground">{p.minStock}</td>
                  <td className="px-4 py-3 text-center">{getStatusBadge(p)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setStockModal({ product: p, type: 'IN' })} className="p-1.5 text-success hover:bg-success/10 transition-colors" title="Stock In" data-testid={`stock-in-btn-${p.id}`}>
                        <ArrowUp size={14} weight="bold" />
                      </button>
                      <button onClick={() => setStockModal({ product: p, type: 'OUT' })} className="p-1.5 text-warning hover:bg-warning/10 transition-colors" title="Stock Out" data-testid={`stock-out-btn-${p.id}`}>
                        <ArrowDown size={14} weight="bold" />
                      </button>
                      {canUpdateProduct && (
                        <button onClick={() => setEditProduct(p)} className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Edit" data-testid={`edit-btn-${p.id}`}>
                          <PencilSimple size={14} weight="bold" />
                        </button>
                      )}
                      {canDeleteProduct && (
                        <button onClick={() => handleDelete(p)} className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Delete" data-testid={`delete-btn-${p.id}`}>
                          <Trash size={14} weight="bold" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {canCreateProduct && (
        <ProductForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleCreate} suppliers={suppliers} />
      )}
      {canUpdateProduct && (
        <ProductForm open={!!editProduct} onClose={() => setEditProduct(null)} onSubmit={handleUpdate} product={editProduct} suppliers={suppliers} />
      )}
      <StockMovementForm
        open={!!stockModal}
        onClose={() => setStockModal(null)}
        onSubmit={handleStock}
        product={stockModal?.product ?? null}
        type={stockModal?.type ?? 'IN'}
      />
    </div>
  );
}
