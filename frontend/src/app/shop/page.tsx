'use client';

import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/shop/ProductCard';
import { productsApi } from '@/lib/api/products';
import type { Product } from '@/types/api';

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await productsApi.list();
        const payload = response.data?.data;
        const list = Array.isArray(payload) ? payload : (payload as { data?: Product[] })?.data || [];
        setProducts(list);
      } catch {
        setError('Unable to load products.');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!search.trim()) {
      return products;
    }

    const query = search.toLowerCase();
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.brand || '').toLowerCase().includes(query)
    );
  }, [products, search]);

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-2xl font-semibold">Shop</h1>
      <div className="mt-4">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, category, or brand"
          className="w-full rounded border px-3 py-2"
        />
      </div>

      {loading ? <p className="mt-4 text-slate-600">Loading products...</p> : null}
      {error ? <p className="mt-4 text-red-600">{error}</p> : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
}
