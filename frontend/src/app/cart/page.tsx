'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { USER_ROLES } from '@/lib/auth/roles';
import { useRequireRole } from '@/hooks/useRequireRole';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { removeFromCart, updateQuantity } from '@/store/slices/cartSlice';
import { formatInr } from '@/lib/format/currency';

export default function CartPage() {
  const { isReady } = useRequireRole([USER_ROLES.PATIENT], '/cart');
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  if (!isReady) {
    return <main className="mx-auto max-w-4xl p-8">Loading cart...</main>;
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-semibold">Cart</h1>

      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center justify-between rounded border bg-white p-4">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-slate-600">{formatInr(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(event) =>
                  dispatch(
                    updateQuantity({
                      productId: item.productId,
                      quantity: Number(event.target.value),
                    })
                  )
                }
                className="w-16 rounded border px-2 py-1"
              />
              <button
                type="button"
                onClick={() => dispatch(removeFromCart(item.productId))}
                className="rounded border px-3 py-1 text-sm"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-white p-6 shadow">
        <p className="text-lg font-semibold">Total: {formatInr(total)}</p>
        <Link href="/checkout" className="mt-4 inline-block rounded bg-primary px-4 py-2 text-white">
          Proceed to checkout
        </Link>
      </div>
    </main>
  );
}
