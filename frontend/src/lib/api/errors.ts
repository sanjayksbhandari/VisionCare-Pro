import axios from 'axios';

type ApiErrorBody = {
  message?: string;
  error?: {
    details?: Array<{ field?: string; message?: string } | string>;
  };
};

export function isUnauthorizedError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  if (!error.response) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }

  const data = error.response.data as ApiErrorBody | undefined;
  const details = data?.error?.details;

  if (Array.isArray(details) && details.length > 0) {
    return details
      .map((detail) => {
        if (typeof detail === 'string') {
          return detail;
        }
        if (detail.field) {
          return `${detail.field}: ${detail.message}`;
        }
        return detail.message || '';
      })
      .filter(Boolean)
      .join('. ');
  }

  if (data?.message) {
    return data.message;
  }

  return fallback;
}

export function getLoginErrorMessage(error: unknown): string {
  return getApiErrorMessage(error, 'Invalid email or password.');
}

export function getRegisterErrorMessage(error: unknown): string {
  return getApiErrorMessage(error, 'Registration failed. Please check your details and try again.');
}
