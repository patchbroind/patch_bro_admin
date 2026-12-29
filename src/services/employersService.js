import { marketplaceApi } from "./api/marketplaceApi";

export const employersService = {
  getAll: (filters) => marketplaceApi.getEmployers(filters),
  getById: (id) => marketplaceApi.getEmployerById(id),
  update: (id, updates, adminUser) =>
    marketplaceApi.updateEmployer(id, updates, adminUser),
  sendNotification: (id, notification, adminUser) =>
    marketplaceApi.sendEmployerNotification(id, notification, adminUser),
};

export default employersService;
