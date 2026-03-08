import api from './api';

export type ShippingTimeApi = {
  id: number | string;
  // New backend contract:
  // name = from time (e.g. "09:00")
  // cost = to time   (e.g. "11:00")
  // description = time window description
  name?: string;
  cost?: string | number;
  description?: string;
  // Legacy/alternate fields kept for backward compatibility
  from?: string;
  to?: string;
  label?: string;
  start_time?: string;
  end_time?: string;
};

export type ShippingTimeSlot = {
  id: string;
  from: string;
  to: string;
  label?: string;
};

const normalizeSlot = (s: any, idx: number): ShippingTimeSlot => {
  const id = s?.id ?? s?.slot_id ?? idx;

  // Prefer new API shape: name = from, cost = to
  let from: string | undefined = (s?.name ?? s?.from ?? s?.start_time) as string | undefined;
  let to: string | undefined = (s?.cost ?? s?.to ?? s?.end_time) as string | undefined;

  // Normalize potential numeric values to strings
  if (from != null) from = String(from);
  if (to != null) to = String(to);

  if (!from || !to) {
    const rawName = String(s?.name ?? '').trim();
    if (rawName) {
      const parts = rawName.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        from = parts[0];
        to = parts[parts.length - 1];
      }
    }
  }

  // Sensible fallbacks in case parsing fails
  from = from || '09:00';
  to = to || '11:00';

  // Description/label to show under the time range
  const label = s?.description ?? s?.label ?? undefined;

  return {
    id: String(id),
    from,
    to,
    label,
  };
};

export const shippingTimeService = {
  async list(): Promise<ShippingTimeSlot[]> {
    try {
      const res = await api.get<any>('/api/shipping-methods');
      const raw = res?.data?.data ?? res?.data ?? res;
      const list =
        Array.isArray(raw?.data)
          ? raw.data
          : Array.isArray(raw?.slots)
          ? raw.slots
          : Array.isArray(raw?.shipping_times)
          ? raw.shipping_times
          : Array.isArray(raw)
          ? raw
          : null;
      if (!list) {
        throw new Error('Unable to load shipping times');
      }
      return list.map(normalizeSlot);
    } catch (error) {
      // Fallback to mock slots so UI is still usable
      return [
        {id: '1', from: '09:00', to: '11:00', label: 'Morning'},
        {id: '2', from: '11:00', to: '15:00', label: 'Afternoon'},
        {id: '3', from: '15:00', to: '18:00', label: 'Evening'},
      ];
    }
  },
};

export default shippingTimeService;



