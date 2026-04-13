import { useEffect, useMemo, useState } from 'react';
import { Buildings, MagnifyingGlass, Package, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SupplierForm } from '@/components/SupplierForm';
import { productAPI, supplierAPI, type Product, type Supplier } from '@/services/api';
import { toast } from 'sonner';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState<Supplier | null>(null);

  const fetchData = async () => {
    try {
      const [supplierData, productData] = await Promise.all([
        supplierAPI.getAll(),
        productAPI.getAll(),
      ]);
      setSuppliers(supplierData);
      setProducts(productData);
    } catch {
      toast.error('Failed to fetch suppliers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const productCountBySupplier = useMemo(
    () => products.reduce<Record<string, number>>((counts, product) => {
      if (product.supplierId) {
        counts[product.supplierId] = (counts[product.supplierId] ?? 0) + 1;
      }
      return counts;
    }, {}),
    [products],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return suppliers;

    return suppliers.filter((supplier) =>
      [
        supplier.name,
        supplier.contactPerson,
        supplier.email,
        supplier.phone,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(term)),
    );
  }, [search, suppliers]);

  const handleCreate = async (data: Omit<Supplier, 'id'>) => {
    try {
      await supplierAPI.create(data);
      toast.success('Supplier created');
      setFormOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to create supplier');
    }
  };

  const handleUpdate = async (data: Omit<Supplier, 'id'>) => {
    if (!editSupplier) return;
    try {
      await supplierAPI.update(editSupplier.id, data);
      toast.success('Supplier updated');
      setEditSupplier(null);
      fetchData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to update supplier');
    }
  };

  const handleDelete = async (supplier: Supplier) => {
    if (!confirm(`Delete "${supplier.name}"?`)) return;
    try {
      await supplierAPI.delete(supplier.id);
      toast.success('Supplier deleted');
      fetchData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to delete supplier');
    }
  };

  const assignedSuppliers = suppliers.filter((supplier) => productCountBySupplier[supplier.id] > 0).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">Suppliers</h1>
          <p className="text-sm text-muted-foreground">Manage vendor contacts and connect them to your products.</p>
        </div>
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus size={16} weight="bold" className="mr-1" /> Add Supplier
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Total Suppliers</span>
            <Buildings size={18} className="text-primary" />
          </div>
          <div className="mt-3 text-2xl font-heading font-bold">{suppliers.length}</div>
        </div>
        <div className="border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Linked Suppliers</span>
            <Package size={18} className="text-success" />
          </div>
          <div className="mt-3 text-2xl font-heading font-bold">{assignedSuppliers}</div>
        </div>
        <div className="border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Unassigned</span>
            <Package size={18} className="text-warning" />
          </div>
          <div className="mt-3 text-2xl font-heading font-bold">{suppliers.length - assignedSuppliers}</div>
        </div>
      </div>

      <div className="relative">
        <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search suppliers by name, contact, phone, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-card border-border"
        />
      </div>

      {loading ? (
        <div className="text-muted-foreground font-mono text-sm animate-pulse-glow text-center py-12">LOADING...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground font-mono text-sm">No suppliers found</div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((supplier) => (
            <div key={supplier.id} className="border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-heading font-semibold">{supplier.name}</h2>
                  <p className="mt-1 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                    {productCountBySupplier[supplier.id] ?? 0} linked products
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditSupplier(supplier)}
                    className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    title="Edit"
                  >
                    <PencilSimple size={14} weight="bold" />
                  </button>
                  <button
                    onClick={() => handleDelete(supplier)}
                    className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Delete"
                  >
                    <Trash size={14} weight="bold" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Contact</div>
                  <div className="mt-1 text-foreground">{supplier.contactPerson || 'Not provided'}</div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Phone</div>
                    <div className="mt-1 text-foreground">{supplier.phone || 'Not provided'}</div>
                  </div>
                  <div>
                    <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</div>
                    <div className="mt-1 text-foreground break-all">{supplier.email || 'Not provided'}</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Address</div>
                  <div className="mt-1 text-foreground">{supplier.address || 'Not provided'}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <SupplierForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleCreate} />
      <SupplierForm open={!!editSupplier} onClose={() => setEditSupplier(null)} onSubmit={handleUpdate} supplier={editSupplier} />
    </div>
  );
}
