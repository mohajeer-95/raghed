import api from './api';

export type OrderItemPayload = {
  item_id: number | string;
  quantity: number;
  unit_id?: number | string;
};

export type CreateOrderPayload = {
  address_id: number | string;
  shipping_method_id: number | string;
  payment_method_id: number | string;
  items: OrderItemPayload[];
};

export interface OrderHistoryEntry {
  status: string;
  date: string;
  is_completed?: boolean;
  time?: string;
}

export interface OrderListItem {
  id: number;
  placed_on: string;
  items_count: number;
  payment_method: string | null;
  total: string;
  order_history: OrderHistoryEntry[];
}

export interface OrderDetailsItem {
  id: number;
  item_id: number;
  quantity: number;
  price: string;
  unit_id: number | null;
  item_name: string;
  unit_name: string | null;
  subtotal: string;
  images: {id: number; image_path: string}[];
}

export interface OrderDetails {
  id: number;
  placed_on: string;
  time: string;
  status: string;
  payment_method: string;
  shipping_method: {name: string | null; cost: string | null};
  total: string;
  items: OrderDetailsItem[];
  history: OrderHistoryEntry[];
}

export const orderService = {
  async create(payload: CreateOrderPayload) {
    const res = await api.post<any>('/api/orders/create', payload);
    return res?.data?.data ?? res?.data ?? res;
  },

  async list(): Promise<OrderListItem[]> {
    const res = await api.get<any>('/api/orders/list');
    const root = res?.data?.data ?? res?.data ?? res;
    return Array.isArray(root?.orders) ? root.orders : [];
  },

  async getById(id: number | string): Promise<OrderDetails> {
    const res = await api.get<any>(`/api/orders/${id}`);
    return (res?.data?.data ?? res?.data ?? res) as OrderDetails;
  },
};

export default orderService;
