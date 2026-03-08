import api from './api';

export type CartItemApi = {
  id: number | string;
  cart_id?: number | string;
  item_id: number | string;
  unit_id?: number | string;
  name?: string;
  price?: number;
  quantity: number;
  image?: string;
};

export type CartTotalItemPayload = {
  item_id: number | string;
  quantity: number;
  unit_id?: number | string;
};

export type CartTotals = {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
};

export const cartService = {
  async getCartItems(params?: {cart_id?: number; item_id?: number}) {
    const response = await api.get('/api/cart/items', {params});
    return response?.data ?? response;
  },

  async addToCart(payload: {item_id: number | string; unit_id?: number | string; quantity: number}) {
    const response = await api.post('/api/cart/add', {
      item_id: payload.item_id,
      unit_id: payload.unit_id,
      quantity: payload.quantity,
    });
    return response?.data ?? response;
  },

  async updateQuantity(payload: {cart_id?: number | string; item_id: number | string; quantity: number}) {
    const response = await api.patch('/api/cart/update-quantity', {
      cart_id: payload.cart_id,
      item_id: payload.item_id,
      quantity: payload.quantity,
    });
    return response?.data ?? response;
  },

  async removeItem(payload: {item_id: number | string}) {
    const response = await api.delete('/api/cart/remove', {
      item_id: payload.item_id,
    });
    return response?.data ?? response;
  },

  async calculateTotals(payload: {
    items: CartTotalItemPayload[];
    shipping_method_id: number | string;
  }): Promise<CartTotals> {
    const response = await api.post<any>('/api/cart/total', payload);
    const root = response?.data?.data ?? response?.data ?? response;

    const toNumber = (value: any, fallback = 0): number => {
      const n = Number(value);
      return Number.isFinite(n) ? n : fallback;
    };

    // New API response structure:
    // {
    //   "subtotal": 5,
    //   "items": [...],
    //   "shipping": { "id": 2, "name": "10:00 12:30", "cost": 2 },
    //   "total": 7
    // }
    const subtotal = toNumber(root?.subtotal ?? root?.sub_total ?? root?.items_total, 0);
    const deliveryFee = toNumber(
      root?.shipping?.cost ?? 
      root?.delivery_fee ?? 
      root?.shipping_cost ?? 
      root?.shipping_fee,
      0,
    );
    const discount = toNumber(root?.discount ?? root?.discount_total, 0);
    const total = toNumber(root?.total, subtotal + deliveryFee - discount);

    return {
      subtotal,
      deliveryFee,
      discount,
      total,
    };
  },
};


