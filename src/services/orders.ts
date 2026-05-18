import api from './api';

export type OrderHistoryEntry = {
  status: string;
  date?: string;
  is_completed?: boolean;
};

export type OrderListItem = {
  id: number;
  total?: number | string;
  items_count?: number;
  placed_on?: string;
  payment_method?: string;
  order_history?: OrderHistoryEntry[];
};

export type ActiveOrderApi = {
  order_id: number;
  order_status_id: number;
  order_status_name: string;
};

export type ActiveOrder = {
  id: string;
  statusId: number;
  statusName: string;
};

export type OrderItem = {
  id?: number | string;
  name?: string;
  quantity: number;
  price?: number | string;
  image?: string;
};

export type OrderDetail = {
  id: number;
  placed_on?: string;
  status?: string;
  total?: number | string;
  payment_method?: string;
  items?: OrderItem[];
  history?: OrderHistoryEntry[];
};

export type CreateOrderItemPayload = {
  item_id: number | string;
  quantity: number;
  unit_id?: number | string;
};

export type CreateOrderPayload = {
  address_id: number | string;
  shipping_method_id?: number | string;
  payment_method_id: number | string;
  items: CreateOrderItemPayload[];
};

const ACTIVE_STATUS_IDS = [1, 2, 3, 4, 5, 6];

const normalizeActiveOrder = (raw: ActiveOrderApi): ActiveOrder => ({
  id: String(raw.order_id),
  statusId: raw.order_status_id,
  statusName: (raw.order_status_name ?? '').trim(),
});

export const orderService = {
  async create(payload: CreateOrderPayload) {
    const response = await api.post<any>('/api/orders/create', payload);
    const root = response?.data ?? response;
    return root?.data ?? root;
  },

  async list(): Promise<OrderListItem[]> {
    const response = await api.get<any>('/api/orders/list');
    const root = response?.data ?? response;
    const list = Array.isArray(root?.data?.orders)
      ? root.data.orders
      : Array.isArray(root?.data)
        ? root.data
        : Array.isArray(root)
          ? root
          : [];
    return list;
  },

  async getActiveOrders(): Promise<ActiveOrder[]> {
    const response = await api.get<any>('/api/profile/orders');
    const root = response?.data ?? response;
    const list: ActiveOrderApi[] = Array.isArray(root?.data?.orders)
      ? root.data.orders
      : Array.isArray(root?.data)
        ? root.data
        : Array.isArray(root)
          ? root
          : [];
    return list
      .filter(o => ACTIVE_STATUS_IDS.includes(o.order_status_id))
      .map(normalizeActiveOrder);
  },

  async getFirstActiveOrder(): Promise<ActiveOrder | null> {
    const orders = await this.getActiveOrders();
    return orders[0] ?? null;
  },

  async getById(orderId: string): Promise<OrderDetail | null> {
    try {
      const response = await api.get<any>(`/api/orders/${orderId}`);
      const root = response?.data ?? response;
      const data = root?.data ?? root;

      return {
        id: data?.id ?? Number(orderId),
        placed_on: data?.placed_on,
        status: data?.status ?? data?.order_status_name,
        total: data?.total,
        payment_method: data?.payment_method,
        items: Array.isArray(data?.items) ? data.items : [],
        history: Array.isArray(data?.order_history)
          ? data.order_history
          : Array.isArray(data?.history)
            ? data.history
            : [],
      };
    } catch (error: any) {
      const orders = await this.list();
      const match = orders.find(o => o.id === Number(orderId));
      if (!match) return null;
      const lastHistory = match.order_history ?? [];
      const lastStatus = lastHistory.length > 0
        ? lastHistory[lastHistory.length - 1].status
        : undefined;
      return {
        id: match.id,
        placed_on: match.placed_on,
        status: lastStatus,
        total: match.total,
        payment_method: match.payment_method,
        items: [],
        history: lastHistory,
      };
    }
  },
};

export default orderService;
