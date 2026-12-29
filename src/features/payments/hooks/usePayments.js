import { useQuery } from "@tanstack/react-query";
import { paymentsService } from "@/services/paymentsService";

export function usePayments(filters = {}) {
  return useQuery({
    queryKey: ["payments-ledger", filters],
    queryFn: async () => {
      return await paymentsService.getAll(filters);
    },
  });
}

export function usePaymentReconciliation() {
  return useQuery({
    queryKey: ["payments-reconciliation"],
    queryFn: async () => {
      return await paymentsService.getReconciliation();
    },
  });
}

export default usePayments;
