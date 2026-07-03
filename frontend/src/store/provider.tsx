'use client';

import { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { loadCartForUser, saveCartForUser } from '@/lib/cart/storage';
import { useAppDispatch, useAppSelector } from './hooks';
import { hydrateCart } from './slices/cartSlice';
import { store } from './store';

function CartSync() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const items = useAppSelector((state) => state.cart.items);
  const previousUserIdRef = useRef<string | null | undefined>(undefined);
  const skipNextSaveRef = useRef(false);

  useEffect(() => {
    const previousUserId = previousUserIdRef.current;
    previousUserIdRef.current = userId ?? null;

    if (userId) {
      skipNextSaveRef.current = true;
      dispatch(hydrateCart(loadCartForUser(userId)));
      return;
    }

    if (previousUserId) {
      dispatch(hydrateCart([]));
    }
  }, [dispatch, userId]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    saveCartForUser(userId, items);
  }, [userId, items]);

  return null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <CartSync />
      {children}
    </Provider>
  );
}
