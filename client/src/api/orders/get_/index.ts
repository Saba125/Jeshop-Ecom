import { useQuery } from "@tanstack/react-query";
import Api from "@/api/axios";
import { queryKeys } from "@/constants/query_keys";
import type { TGetOrders } from "@/types";

export const useGetOrders = (customerUid:number) => {
  return useQuery({
    queryKey: queryKeys.orders.all,
    queryFn: async () => {
      const { data } = await Api.get(`/orders/get/${customerUid}`);
      return data as TGetOrders
    },
  });
};
