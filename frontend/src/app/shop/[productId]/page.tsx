'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { productsApi } from '@/lib/api/products';
import { Product } from '@/types/api';
import { useAppDispatch } from '@/store/hooks';
import { addToCart } from '@/store/slices/cartSlice';
import { formatInr } from '@/lib/format/currency';

export default function ProductDetailPage() {
  const params = useParams<{ productId: string }>();
  const dispatch = useAppDispatch();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await productsApi.byId(params.productId);
        setProduct(response.data?.data as Product);
      } catch {
        setError('Unable to load product.');
      }
    };

    load();
  }, [params.productId]);

  if (error) {
    return <main className="mx-auto max-w-4xl p-8">{error}</main>;
  }

  if (!product) {
    return <main className="mx-auto max-w-4xl p-8">Loading product...</main>;
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold">{product.name}</h1>
      <p className="mt-3 text-slate-600">{product.description}</p>
      <p className="mt-4 text-xl font-semibold">{formatInr(Number(product.price))}</p>
      <button
        type="button"
        onClick={() =>
          dispatch(
            addToCart({
              productId: product.id,
              name: product.name,
              price: Number(product.price),
              quantity: 1,
              image: product.images?.[0],
            })
          )
        }
        className="mt-6 rounded bg-primary px-4 py-2 text-white"
      >
        Add to cart
      </button>
    </main>
  );
}
