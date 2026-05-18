import {useQuery} from '@tanstack/react-query';
import {orderService, ActiveOrder} from '../services/orders';

export const useActiveOrder = () =>
  useQuery<ActiveOrder | null, Error>({
    queryKey: ['active-order'],
    queryFn: () => orderService.getFirstActiveOrder(),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
    retry: 1,
  });
