export const PAYMENT_SUCCESS_FLASH_KEY = 'visioncare_payment_success';

export function setPaymentSuccessFlash() {
  if (typeof window === 'undefined') {
    return;
  }
  window.sessionStorage.setItem(PAYMENT_SUCCESS_FLASH_KEY, '1');
}

export function consumePaymentSuccessFlash(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  if (window.sessionStorage.getItem(PAYMENT_SUCCESS_FLASH_KEY) === '1') {
    window.sessionStorage.removeItem(PAYMENT_SUCCESS_FLASH_KEY);
    return true;
  }

  return false;
}
