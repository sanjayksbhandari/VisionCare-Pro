export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: Record<string, unknown>;
};

export type User = {
  id: string;
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  is_active?: boolean;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  brand?: string;
  sku?: string;
  price: number;
  stock: number;
  images?: string[];
  is_active?: boolean;
};

export type Appointment = {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  reason: string;
  type: 'in-person' | 'telemedicine';
};

export type OrderItem = {
  product_name?: string;
  product_image?: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  subtotal?: number;
  tax?: number;
  shipping_fee?: number;
  total: number;
  created_at: string;
  items?: OrderItem[] | null;
};
