import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, Save } from 'lucide-react';
import { Button, Card, Input, PageHeader, Select, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';

export const ProductFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, categories, addProduct, updateProduct } = useDukaan();
  const { showToast } = useToast();

  const existing = id ? products.find((p) => p.id === id) : undefined;
  const isEdit = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? '');
  const [sku, setSku] = useState(existing?.sku ?? `SKU-${Math.floor(1000 + Math.random() * 9000)}`);
  const [barcode, setBarcode] = useState(existing?.barcode ?? '8901000000000');
  const [category, setCategory] = useState(existing?.category ?? categories[0]?.name ?? 'Biscuits & Snacks');
  const [unit, setUnit] = useState(existing?.unit ?? 'pack');
  const [purchasePrice, setPurchasePrice] = useState(String(existing?.purchasePrice ?? ''));
  const [sellingPrice, setSellingPrice] = useState(String(existing?.sellingPrice ?? ''));
  const [stock, setStock] = useState(String(existing?.stock ?? ''));
  const [minStock, setMinStock] = useState(String(existing?.minStock ?? '15'));
  const [description, setDescription] = useState(existing?.description ?? '');
  const [imageName, setImageName] = useState<string>('product-sample-pack.jpg');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Product name is required';
    if (!sku.trim()) errs.sku = 'SKU is required';
    if (!purchasePrice || Number(purchasePrice) <= 0) errs.purchasePrice = 'Enter valid purchase price';
    if (!sellingPrice || Number(sellingPrice) <= 0) errs.sellingPrice = 'Enter valid selling price';
    if (stock === '' || Number(stock) < 0) errs.stock = 'Enter valid stock quantity';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim(),
      barcode: barcode.trim(),
      category,
      unit,
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      stock: Number(stock),
      minStock: Number(minStock) || 10,
      description: description.trim() || 'Retail inventory item',
    };

    if (isEdit && existing) {
      updateProduct(existing.id, payload);
      showToast('Product updated', { type: 'success', description: payload.name });
    } else {
      addProduct(payload);
      showToast('Product added to inventory', { type: 'success', description: payload.name });
    }
    navigate('/app/inventory');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Product' : 'Add New Product'}
        subtitle={isEdit ? `Updating details for ${existing?.name}` : 'Create a new SKU in your shop inventory.'}
        backTo="/app/inventory"
        backLabel="Back to Inventory"
      />

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              required
              placeholder="e.g. Parle-G Gold Biscuits (250g)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              className="sm:col-span-2"
            />
            <Input label="SKU" required value={sku} onChange={(e) => setSku(e.target.value)} error={errors.sku} />
            <Input label="Barcode" value={barcode} onChange={(e) => setBarcode(e.target.value)} />
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Select label="Unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="pack">Pack</option>
              <option value="bottle">Bottle</option>
              <option value="litre">Litre</option>
              <option value="kg">Kg</option>
              <option value="bag">Bag</option>
              <option value="box">Box</option>
              <option value="loaf">Loaf</option>
              <option value="unit">Unit</option>
            </Select>
            <Input
              label="Purchase Price (₹)"
              type="number"
              required
              placeholder="20"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              error={errors.purchasePrice}
            />
            <Input
              label="Selling Price (₹)"
              type="number"
              required
              placeholder="25"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              error={errors.sellingPrice}
            />
            <Input
              label="Stock Quantity"
              type="number"
              required
              placeholder="50"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              error={errors.stock}
            />
            <Input
              label="Minimum Stock Level (Alert Threshold)"
              type="number"
              value={minStock}
              onChange={(e) => setMinStock(e.target.value)}
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            placeholder="Pack weight, brand, or shelf notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Simulated Product Image Upload */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink-primary">Product Image (Simulated UI)</label>
            <label className="flex items-center justify-between rounded-card border border-dashed border-line bg-surface-secondary/50 px-4 py-4 cursor-pointer hover:border-brand/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-brand-light text-brand flex items-center justify-center">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-primary">{imageName}</p>
                  <p className="text-xs text-ink-secondary">Click to choose a local preview filename</p>
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setImageName(file.name);
                }}
              />
              <span className="text-xs font-semibold text-brand">Browse</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <Button type="button" variant="outline" onClick={() => navigate('/app/inventory')}>
              Cancel
            </Button>
            <Button type="submit" icon={<Save className="h-4 w-4" />}>
              {isEdit ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
