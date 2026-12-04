import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  FolderTree,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  Modal,
  PageHeader,
  Pagination,
} from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { Product } from '@/types';
import { downloadCSV, formatIndianDate, formatINR } from '@/utils/format';

export const InventoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { products, categories, kpis, archiveProduct, addProduct } = useDukaan();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'sellingPrice'>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [drawerProduct, setDrawerProduct] = useState<Product | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const activeProducts = useMemo(() => products.filter((p) => !p.archived), [products]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return activeProducts
      .filter((p) => {
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
        const matchCat = catFilter === 'All' || p.category === catFilter;
        const matchStock = stockFilter === 'all' || p.status === stockFilter;
        return matchQ && matchCat && matchStock;
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortBy === 'name') return a.name.localeCompare(b.name) * dir;
        return (a[sortBy] - b[sortBy]) * dir;
      });
  }, [activeProducts, search, catFilter, stockFilter, sortBy, sortAsc]);

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const statusBadge = (status: Product['status']) => {
    if (status === 'out_of_stock') return <Badge variant="error">Out of Stock</Badge>;
    if (status === 'low_stock') return <Badge variant="warning">Low Stock</Badge>;
    return <Badge variant="success">In Stock</Badge>;
  };

  const handleSort = (col: 'name' | 'stock' | 'sellingPrice') => {
    if (sortBy === col) setSortAsc((v) => !v);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const handleExport = () => {
    downloadCSV(
      'dukaanos-inventory.csv',
      ['Name', 'SKU', 'Category', 'Purchase Price', 'Selling Price', 'Stock', 'Status'],
      filtered.map((p) => [p.name, p.sku, p.category, p.purchasePrice, p.sellingPrice, p.stock, p.status])
    );
    showToast('Inventory exported to CSV', { type: 'success' });
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        showToast('CSV must include a header row and at least one product row', { type: 'error' });
        return;
      }
      let added = 0;
      for (const line of lines.slice(1)) {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        const [name, sku, category, purchasePrice, sellingPrice, stock] = cols;
        if (!name || !sellingPrice || Number(sellingPrice) <= 0) continue;
        addProduct({
          name,
          sku: sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
          barcode: '',
          description: '',
          category: category || categories[0]?.name || 'Biscuits & Snacks',
          unit: 'unit',
          purchasePrice: Math.max(0, Number(purchasePrice) || 0),
          sellingPrice: Number(sellingPrice),
          stock: Math.max(0, Number(stock) || 0),
          minStock: 10,
        });
        added += 1;
      }
      setImportOpen(false);
      showToast(added > 0 ? `Imported ${added} product(s) from CSV` : 'No valid product rows found in CSV', {
        type: added > 0 ? 'success' : 'error',
      });
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        subtitle="Track product stock, margins, categories, and reorder levels across your shop."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/inventory/categories')} icon={<FolderTree className="h-3.5 w-3.5" />}>
              Manage Categories
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/inventory/adjustments')} icon={<SlidersHorizontal className="h-3.5 w-3.5" />}>
              Stock Adjustments
            </Button>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)} icon={<Upload className="h-3.5 w-3.5" />}>
              Import CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} icon={<Download className="h-3.5 w-3.5" />}>
              Export
            </Button>
            <Button size="sm" onClick={() => navigate('/app/inventory/new')} icon={<Plus className="h-3.5 w-3.5" />}>
              Add Product
            </Button>
          </>
        }
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Total Products</p>
          <p className="text-2xl font-bold text-ink-primary mt-1">{activeProducts.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Low Stock</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{kpis.lowStockCount}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{kpis.outOfStockCount}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-secondary">Inventory Value (Cost)</p>
          <p className="text-2xl font-bold text-brand mt-1">{formatINR(kpis.inventoryValue)}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card padding="none">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name or SKU..."
              className="w-full h-9 rounded-control border border-line bg-surface-main pl-9 pr-3 text-sm text-ink-primary focus:outline-none focus:border-brand"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by category"
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary focus:outline-none focus:border-brand"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by stock status"
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-control border border-line bg-surface-main px-3 text-xs text-ink-primary focus:outline-none focus:border-brand"
            >
              <option value="all">All Stock Status</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Package className="h-6 w-6" />}
              title="No matching products found"
              description="Adjust your search or category filter, or add a new product to inventory."
              action={
                <Button size="sm" onClick={() => navigate('/app/inventory/new')} icon={<Plus className="h-4 w-4" />}>
                  Add Product
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-line">
              {paginated.map((p) => (
                <div key={p.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={`/app/inventory/${p.id}`} className="text-sm font-bold text-ink-primary hover:text-brand block">
                        {p.name}
                      </Link>
                      <p className="text-xs text-ink-secondary">{p.category} • {p.sku}</p>
                    </div>
                    {statusBadge(p.status)}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <div>
                      <span className="text-ink-secondary">Selling: </span>
                      <strong className="text-ink-primary">{formatINR(p.sellingPrice)}</strong>
                      <span className="text-ink-secondary ml-2">Cost: {formatINR(p.purchasePrice)}</span>
                    </div>
                    <span className="font-bold text-ink-primary">
                      {p.stock} {p.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-ink-secondary">Updated {formatIndianDate(p.lastUpdated)}</span>
                    <div className="inline-flex items-center gap-1">
                      <Button variant="outline" size="xs" onClick={() => setDrawerProduct(p)} icon={<Eye className="h-3.5 w-3.5" />}>
                        Preview
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => navigate(`/app/inventory/${p.id}/edit`)} icon={<Edit3 className="h-3.5 w-3.5" />}>
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-secondary/60 text-xs uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => handleSort('name')} className="inline-flex items-center gap-1 hover:text-ink-primary">
                      Product <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Purchase</th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => handleSort('sellingPrice')} className="inline-flex items-center gap-1 hover:text-ink-primary">
                      Selling <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    <button type="button" onClick={() => handleSort('stock')} className="inline-flex items-center gap-1 hover:text-ink-primary">
                      Stock <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {paginated.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-secondary/40 transition-colors">
                    <td className="px-4 py-3">
                      <Link to={`/app/inventory/${p.id}`} className="font-semibold text-ink-primary hover:text-brand">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary font-mono">{p.sku}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{p.category}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{formatINR(p.purchasePrice)}</td>
                    <td className="px-4 py-3 font-semibold text-ink-primary">{formatINR(p.sellingPrice)}</td>
                    <td className="px-4 py-3 font-semibold text-ink-primary">
                      {p.stock} <span className="text-xs font-normal text-ink-secondary">{p.unit}</span>
                    </td>
                    <td className="px-4 py-3">{statusBadge(p.status)}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">
                      {formatIndianDate(p.lastUpdated)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDrawerProduct(p)}
                          title="Quick Preview"
                          aria-label={`Quick view ${p.name}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/app/inventory/${p.id}/edit`)}
                          title="Edit Product"
                          aria-label={`Edit ${p.name}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:bg-surface-secondary hover:text-brand"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(p)}
                          title="Archive Product"
                          aria-label={`Archive ${p.name}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} />
      </Card>

      {/* Product Quick Details Drawer */}
      <Drawer open={Boolean(drawerProduct)} onClose={() => setDrawerProduct(null)} title={drawerProduct?.name || 'Product'}>
        {drawerProduct && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="neutral">{drawerProduct.category}</Badge>
              {statusBadge(drawerProduct.status)}
            </div>
            <p className="text-sm text-ink-secondary">{drawerProduct.description}</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-line p-3">
                <span className="text-xs text-ink-secondary block">Selling Price</span>
                <span className="text-lg font-bold text-ink-primary">{formatINR(drawerProduct.sellingPrice)}</span>
              </div>
              <div className="rounded-xl border border-line p-3">
                <span className="text-xs text-ink-secondary block">Purchase Price</span>
                <span className="text-lg font-bold text-ink-primary">{formatINR(drawerProduct.purchasePrice)}</span>
              </div>
              <div className="rounded-xl border border-line p-3">
                <span className="text-xs text-ink-secondary block">Current Stock</span>
                <span className="text-lg font-bold text-brand">{drawerProduct.stock} {drawerProduct.unit}</span>
              </div>
              <div className="rounded-xl border border-line p-3">
                <span className="text-xs text-ink-secondary block">Sold This Month</span>
                <span className="text-lg font-bold text-ink-primary">{drawerProduct.soldThisMonth}</span>
              </div>
            </div>
            <div className="text-xs text-ink-secondary space-y-1 border-t border-line pt-3">
              <p>SKU: <strong className="text-ink-primary">{drawerProduct.sku}</strong></p>
              <p>Barcode: <strong className="text-ink-primary">{drawerProduct.barcode}</strong></p>
              <p>Minimum Alert Level: <strong className="text-ink-primary">{drawerProduct.minStock}</strong></p>
            </div>
            <div className="flex gap-2 pt-2">
              <Button className="flex-1" onClick={() => navigate(`/app/inventory/${drawerProduct.id}`)}>
                Full Details
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => navigate(`/app/inventory/${drawerProduct.id}/edit`)}>
                Edit Product
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Archive Confirmation Modal */}
      <Modal
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        title="Archive Product"
        subtitle="Archived products are hidden from active inventory lists."
      >
        {archiveTarget && (
          <div className="space-y-4">
            <p className="text-sm text-ink-secondary">
              Are you sure you want to archive <strong className="text-ink-primary">{archiveTarget.name}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setArchiveTarget(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={() => {
                  archiveProduct(archiveTarget.id);
                  showToast(`${archiveTarget.name} archived`, { type: 'info' });
                  setArchiveTarget(null);
                }}
              >
                Archive Product
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Import CSV Modal */}
      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Import Products via CSV">
        <div className="space-y-4">
          <label className="block rounded-xl border border-dashed border-line bg-surface-secondary/50 p-6 text-center space-y-2 cursor-pointer hover:border-brand/50">
            <Upload className="h-8 w-8 text-brand mx-auto" />
            <p className="text-sm font-medium text-ink-primary">Click to upload your CSV file</p>
            <p className="text-xs text-ink-secondary">Columns: Name, SKU, Category, PurchasePrice, SellingPrice, Stock</p>
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleCSVUpload} />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setImportOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
