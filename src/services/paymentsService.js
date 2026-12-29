import { marketplaceApi } from "./api/marketplaceApi";

export const paymentsService = {
  getAll: (filters) => marketplaceApi.getPayments(filters),
  getReconciliation: () => marketplaceApi.getPaymentReconciliation(),
};

export default paymentsService;
