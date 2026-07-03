'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '@/lib/api/errors';
import { extractListData } from '@/lib/api/helpers';
import { productsApi, type ProductInput } from '@/lib/api/products';
import { USER_ROLES } from '@/lib/auth/roles';
import { formatInr } from '@/lib/format/currency';
import { useRequireRole } from '@/hooks/useRequireRole';
import type { Product } from '@/types/api';

const EMPTY_FORM: ProductInput = {
  name: '',
  description: '',
  category: 'Eyewear',
  brand: '',
  sku: '',
  price: 0,
  stock: 0,
  images: ['https://placehold.co/600x400?text=Product'],
  prescription_required: false,
  isActive: true,
};

export default function AdminProductsPage() {
  const { isReady } = useRequireRole([USER_ROLES.ADMIN, USER_ROLES.STAFF], '/admin/products');
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<ProductInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await productsApi.list({ limit: 100 });
      setProducts(extractListData<Product>(response.data?.data));
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to load products.'));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      loadProducts();
    }
  }, [isReady, loadProducts]);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');

    try {
      if (editingId) {
        await productsApi.update(editingId, formData);
        setMessage('Product updated successfully.');
      } else {
        await productsApi.create(formData);
        setMessage('Product created successfully.');
      }

      resetForm();
      await loadProducts();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to save product.'));
    }
  };

  const startEdit = async (product: Product) => {
    setMessage('');

    try {
      const response = await productsApi.byId(product.id);
      const fullProduct = response.data?.data;
      if (!fullProduct) {
        throw new Error('Product not found');
      }

      setEditingId(fullProduct.id);
      setFormData({
        name: fullProduct.name,
        description: fullProduct.description,
        category: fullProduct.category,
        brand: fullProduct.brand || '',
        sku: fullProduct.sku || '',
        price: fullProduct.price,
        stock: fullProduct.stock,
        images: fullProduct.images?.length
          ? fullProduct.images
          : ['https://placehold.co/600x400?text=Product'],
        prescription_required: false,
        isActive: fullProduct.is_active !== false,
      });
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to load product for editing.'));
    }
  };

  const removeProduct = async (productId: string) => {
    setMessage('');

    try {
      await productsApi.remove(productId);
      setMessage('Product deleted successfully.');
      await loadProducts();
    } catch (error) {
      setMessage(getApiErrorMessage(error, 'Unable to delete product.'));
    }
  };

  if (!isReady) {
    return <main className="mx-auto max-w-6xl p-8">Loading products...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Product Management</h1>
      <p className="mt-2 text-slate-600">Create, update, and deactivate catalog products.</p>

      <form onSubmit={onSubmit} className="mt-6 grid gap-4 rounded-xl border bg-white p-6 shadow-sm md:grid-cols-2">
        <input
          required
          placeholder="Name"
          value={formData.name}
          onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
          className="rounded border px-3 py-2"
        />
        <input
          required
          placeholder="SKU"
          value={formData.sku}
          onChange={(event) => setFormData((current) => ({ ...current, sku: event.target.value }))}
          className="rounded border px-3 py-2"
        />
        <input
          required
          placeholder="Category"
          value={formData.category}
          onChange={(event) => setFormData((current) => ({ ...current, category: event.target.value }))}
          className="rounded border px-3 py-2"
        />
        <input
          placeholder="Brand"
          value={formData.brand}
          onChange={(event) => setFormData((current) => ({ ...current, brand: event.target.value }))}
          className="rounded border px-3 py-2"
        />
        <input
          required
          type="number"
          min="0"
          placeholder="Price"
          value={formData.price || ''}
          onChange={(event) =>
            setFormData((current) => ({ ...current, price: Number(event.target.value) }))
          }
          className="rounded border px-3 py-2"
        />
        <input
          required
          type="number"
          min="0"
          placeholder="Stock"
          value={formData.stock || ''}
          onChange={(event) =>
            setFormData((current) => ({ ...current, stock: Number(event.target.value) }))
          }
          className="rounded border px-3 py-2"
        />
        <textarea
          required
          placeholder="Description"
          value={formData.description}
          onChange={(event) =>
            setFormData((current) => ({ ...current, description: event.target.value }))
          }
          className="rounded border px-3 py-2 md:col-span-2"
          rows={3}
        />
        <input
          required
          placeholder="Image URL"
          value={formData.images[0]}
          onChange={(event) =>
            setFormData((current) => ({ ...current, images: [event.target.value] }))
          }
          className="rounded border px-3 py-2 md:col-span-2"
        />
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" className="rounded bg-primary px-4 py-2 text-white">
            {editingId ? 'Update product' : 'Create product'}
          </button>
          {editingId ? (
            <button type="button" onClick={resetForm} className="rounded border px-4 py-2">
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      {message ? <p className="mt-4 text-sm text-slate-700">{message}</p> : null}

      <div className="mt-8 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={5}>
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={5}>
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-b">
                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3">{formatInr(product.price)}</td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(product)}
                        className="rounded border px-2 py-1 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        className="rounded border px-2 py-1 text-xs text-rose-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
