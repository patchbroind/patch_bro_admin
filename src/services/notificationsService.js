import { marketplaceApi } from "./api/marketplaceApi";

export const notificationsService = {
  getAll: (filters) => marketplaceApi.getNotifications(filters),
  send: (data, adminUser) => marketplaceApi.sendNotification(data, adminUser),
};
export default notificationsService;
