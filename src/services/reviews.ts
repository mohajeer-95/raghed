import api from './api';
import {Review} from '../types/review';

const normalizeReview = (r: any, idx: number): Review => {
  const id = r?.id ?? idx;
  const product_id = r?.product_id ?? r?.item_id ?? 0;

  return {
    id: Number(id),
    product_id: Number(product_id),
    rating: Number(r?.rating ?? 0),
    comment: r?.comment ?? r?.review ?? '',
    user_name: r?.user?.name ?? r?.user_name ?? r?.name,
    created_at: r?.created_at ?? r?.createdAt ?? r?.date,
  };
};

export const reviewService = {
  async list(productId: number | string): Promise<Review[]> {
    const response = await api.get<any>('/api/reviews', {
      params: {product_id: productId},
    });

    const root = response?.data?.data ?? response?.data ?? response;
    const list: any[] =
      Array.isArray(root?.data) ? root.data : Array.isArray(root?.reviews) ? root.reviews : Array.isArray(root) ? root : [];

    return list.map(normalizeReview);
  },

  async create(payload: {product_id: number | string; rating: number; comment?: string}) {
    const response = await api.post<any>('/api/reviews', payload);
    const root = response?.data?.data ?? response?.data ?? response;
    return normalizeReview(root, 0);
  },
};

export default reviewService;


