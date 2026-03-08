import api from './api';

export type AddressApi = {
  id: number | string;
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  default_address?: number;
  label?: string;
  details?: string;
  full_address?: string;
  street?: string;
};

// Try multiple endpoints because backend routing differs across screens
const ADDRESS_ENDPOINTS = [
  '/api/addresses/list',
];

const normalizeAddress = (a: any, idx: number) => {
  const id = a?.id ?? a?.address_id ?? idx;
  const label =
    a?.label ||
    a?.name ||
    a?.title ||
    (a?.default_address ? 'Default address' : `Address ${idx + 1}`);
  const details =
    a?.details ||
    a?.address ||
    a?.full_address ||
    [a?.street, a?.city, a?.country].filter(Boolean).join(', ') ||
    '';

  return {
    id: String(id),
    label,
    details,
    name: a?.name,
    phone: a?.phone,
    address: a?.address,
    city: a?.city,
    country: a?.country,
    latitude: a?.latitude,
    longitude: a?.longitude,
    default_address: a?.default_address,
  };
};

export const addressService = {
  async list() {
    let lastError: any = null;
    for (const path of ADDRESS_ENDPOINTS) {
      try {
        const res = await api.get<any>(path);
        const raw = res?.data?.data ?? res?.data ?? res;
        const list =
          Array.isArray(raw?.data)
            ? raw.data
            : Array.isArray(raw?.addresses)
            ? raw.addresses
            : Array.isArray(raw)
            ? raw
            : null;
        if (list) {
          return list.map(normalizeAddress);
        }
      } catch (error: any) {
        lastError = error;
        // Continue to next endpoint on 404 or other recoverable errors
        if (error?.response?.status !== 404) {
          break;
        }
      }
    }
    const err: any = new Error(lastError?.message || 'Unable to load addresses');
    err.original = lastError;
    throw err;
  },

  async create(payload: AddressApi) {
    const path = '/api/addresses/add';
    const res = await api.post<any>(path, payload);
    const data = res?.data?.data ?? res?.data ?? res;
    return normalizeAddress(data, 0);
  },

  async update(id: number | string, payload: AddressApi) {
    const path = `/api/addresses/update/${id}`;
    const res = await api.patch<any>(path, payload);
    const data = res?.data?.data ?? res?.data ?? res;
    return normalizeAddress(data, 0);
  },

  async setDefault(id: number | string) {
    const path = `/api/addresses/update/${id}`;
    return api.patch(path, {default_address: 1});
  },

  async delete(id: number | string) {
    const path = `/api/addresses/delete/${id}`;
    return api.delete(path);
  },
};

export default addressService;
