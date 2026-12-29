import { marketplaceApi } from "./api/marketplaceApi";

export const adminsService = {
  getAll: () => marketplaceApi.getAdmins(),
  invite: (data, reason, adminUser) =>
    marketplaceApi.inviteAdmin(data, reason, adminUser),
  create: (data, reason, adminUser) =>
    marketplaceApi.createAdmin(data, reason, adminUser),
  updatePermissions: (id, { role, permissions }, reason, adminUser) =>
    marketplaceApi.updateAdminPermissions(id, { role, permissions }, reason, adminUser),
  updateStatus: (id, status, reason, adminUser) =>
    marketplaceApi.updateAdminStatus(id, status, reason, adminUser),
  resetPassword: (id, reason, adminUser) =>
    marketplaceApi.resetAdminPassword(id, reason, adminUser),
  delete: (id, reason, adminUser) =>
    marketplaceApi.deleteAdmin(id, reason, adminUser),
};

export default adminsService;
