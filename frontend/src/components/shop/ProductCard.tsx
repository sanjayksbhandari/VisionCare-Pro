'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types/api';
import { formatInr } from '@/lib/format/currency';
import { useAppDispatch } from '@/store/hooks';
import { addToCart } from '@/store/slices/cartSlice';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="relative h-40 w-full overflow-hidden rounded bg-slate-100">
        {product.images?.[0] ? (
          <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No image
          </div>
        )}
      </div>
      <h3 className="mt-3 text-lg font-semibold">{product.name}</h3>
      <p className="mt-1 text-sm text-slate-600 line-clamp-2">{product.description}</p>
      <p className="mt-2 text-base font-bold">{formatInr(Number(product.price))}</p>
      <div className="mt-3 flex gap-2">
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
          className="rounded bg-primary px-3 py-2 text-sm text-white"
        >
          Add to cart
        </button>
        <Link href={`/shop/${product.id}`} className="rounded border px-3 py-2 text-sm">
          View
        </Link>
      </div>
    </div>
  );
}
