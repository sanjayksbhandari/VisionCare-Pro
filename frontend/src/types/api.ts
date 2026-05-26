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
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  brand?: string;
  price: number;
  stock: number;
  images?: string[];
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

export type Order = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  total: number;
  created_at: string;
};
