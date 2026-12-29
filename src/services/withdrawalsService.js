import { marketplaceApi } from "./api/marketplaceApi";

export const withdrawalsService = {
  getAll: (filters) => marketplaceApi.getWithdrawals(filters),
  approve: (id, reason, adminUser) =>
    marketplaceApi.approveWithdrawal(id, reason, adminUser),
  reject: (id, reason, adminUser) =>
    marketplaceApi.rejectWithdrawal(id, reason, adminUser),
  bulkApprove: (ids, reason, adminUser) =>
    marketplaceApi.bulkApproveWithdrawals(ids, reason, adminUser),
};

export default withdrawalsService;
