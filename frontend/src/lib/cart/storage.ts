import type { CartItem } from '@/store/slices/cartSlice';

const LEGACY_CART_STORAGE_KEY = 'visioncare_cart';

function getCartStorageKey(userId: string) {
  return `visioncare_cart_${userId}`;
}

function parseCartItems(raw: string | null): CartItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item) =>
        item &&
        typeof item.productId === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.quantity === 'number'
    );
  } catch {
    return [];
  }
}

export function loadCartForUser(userId: string): CartItem[] {
  if (typeof window === 'undefined' || !userId) {
    return [];
  }

  const userCart = parseCartItems(window.localStorage.getItem(getCartStorageKey(userId)));
  if (userCart.length > 0) {
    return userCart;
  }

  // One-time migration from the old shared cart key.
  const legacyCart = parseCartItems(window.localStorage.getItem(LEGACY_CART_STORAGE_KEY));
  if (legacyCart.length > 0) {
    saveCartForUser(userId, legacyCart);
    window.localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
    return legacyCart;
  }

  return [];
}

export function saveCartForUser(userId: string, items: CartItem[]) {
  if (typeof window === 'undefined' || !userId) {
    return;
  }

  window.localStorage.setItem(getCartStorageKey(userId), JSON.stringify(items));
}

export function clearLegacyCartStorage() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
}
