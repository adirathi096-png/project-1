import React, { useState } from 'react';
import { Edit3, FolderPlus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Input, Modal, PageHeader, Textarea } from '@/components/ui/Primitives';
import { useDukaan } from '@/context/DukaanContext';
import { useToast } from '@/context/ToastContext';
import { Category } from '@/types';

export const CategoriesPage: React.FC = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useDukaan();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#059669');

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setColor('#059669');
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setColor(c.color);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateCategory(editing.id, { name: name.trim(), description, color });
      showToast('Category updated', { type: 'success' });
    } else {
      addCategory({ name: name.trim(), description, color });
      showToast('Category created', { type: 'success' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories Management"
        subtitle="Organize your retail inventory into clear product groups."
        backTo="/app/inventory"
        backLabel="Back to Inventory"
        actions={
          <Button size="sm" onClick={openNew} icon={<FolderPlus className="h-4 w-4" />}>
            Add Category
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = products.filter((p) => !p.archived && p.category === cat.name).length;
          return (
            <Card key={cat.id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <h3 className="text-base font-bold text-ink-primary">{cat.name}</h3>
                  </div>
                  <Badge variant="neutral">{count} SKUs</Badge>
                </div>
                <p className="text-xs text-ink-secondary">{cat.description}</p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                <Button size="xs" variant="ghost" onClick={() => openEdit(cat)} icon={<Edit3 className="h-3.5 w-3.5" />}>
                  Edit
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    deleteCategory(cat.id);
                    showToast(`Category "${cat.name}" deleted`, { type: 'info' });
                  }}
                  icon={<Trash2 className="h-3.5 w-3.5 text-red-500" />}
                >
                  Delete
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'New Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Category Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Beverages" />
          <Textarea label="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink-primary">Accent Tag Color</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-20 rounded cursor-pointer" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Create Category'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
