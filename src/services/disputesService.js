import { marketplaceApi } from "./api/marketplaceApi";

export const disputesService = {
  getAll: (filters) => marketplaceApi.getDisputes(filters),
  getById: (id) => marketplaceApi.getDisputeById(id),
  resolve: (id, data, reason, adminUser) =>
    marketplaceApi.resolveDispute(id, data, reason, adminUser),
  addNote: (id, note, adminUser) => marketplaceApi.addDisputeInternalNote(id, note, adminUser),
};
export default disputesService;
