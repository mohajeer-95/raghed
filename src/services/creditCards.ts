import api from './api';

export type CreditCardApi = {
  id?: number | string;
  brand?: string;
  last4?: string;
  holder?: string;
  name?: string;
  card_number?: string;
  expiry_date?: string;
  is_default?: boolean | number;
};

const normalizeCard = (c: any, idx: number) => {
  const id = c?.id ?? c?.card_id ?? idx;
  const rawNumber = c?.number || c?.card_number || '';
  const last4 =
    c?.last4 ||
    c?.last_4 ||
    (typeof rawNumber === 'string' && rawNumber.length >= 4
      ? rawNumber.slice(-4)
      : '');
  const brand = c?.brand || c?.type || c?.provider || 'Card';
  return {
    id: String(id),
    brand,
    last4,
    holder: c?.holder || c?.name || c?.cardholder,
    is_default: c?.is_default ? 1 : 0,
    expiry_date: c?.expiry_date,
  };
};

export const creditCardService = {
  async list() {
    const res = await api.get<any>('/api/credit-cards/list');
    const raw = res?.data?.data ?? res?.data ?? res;
    const list =
      Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.cards)
        ? raw.cards
        : Array.isArray(raw?.credit_cards)
        ? raw.credit_cards
        : Array.isArray(raw)
        ? raw
        : null;
    if (!list) {
      throw new Error('Unable to load credit cards');
    }
    return list.map(normalizeCard);
  },

  async create(payload: {name: string; card_number: string; expiry_date: string; is_default?: boolean | number}) {
    const res = await api.post<any>('/api/credit-cards/add', {
      name: payload.name,
      card_number: payload.card_number,
      expiry_date: payload.expiry_date,
      is_default: payload.is_default ? 1 : 0,
    });
    const data = res?.data?.data ?? res?.data ?? res;
    const card = data?.card || data;
    return normalizeCard(card, 0);
  },

  async update(id: number | string, payload: {name: string; card_number?: string; expiry_date?: string; is_default?: boolean | number}) {
    const res = await api.patch<any>(`/api/credit-cards/update/${id}`, {
      name: payload.name,
      card_number: payload.card_number,
      expiry_date: payload.expiry_date,
      is_default: payload.is_default ? 1 : 0,
    });
    const data = res?.data?.data ?? res?.data ?? res;
    const card = data?.card || data;
    return normalizeCard(card, 0);
  },

  async setDefault(id: number | string) {
    return api.patch<any>(`/api/credit-cards/${id}`, {});
  },
};

export default creditCardService;
