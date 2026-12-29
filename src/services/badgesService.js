import { marketplaceApi } from "./api/marketplaceApi";

export const badgesService = {
  getAll: () => marketplaceApi.getBadges(),
  getById: (id) => marketplaceApi.getBadgeById(id),
  getHolders: (badgeId) => marketplaceApi.getBadgeHolders(badgeId),
  create: (data, reason, adminUser) => marketplaceApi.createBadge(data, reason, adminUser),
  update: (id, data, reason, adminUser) => marketplaceApi.updateBadge(id, data, reason, adminUser),
  delete: (id, reason, adminUser) => marketplaceApi.deleteBadge(id, reason, adminUser),
  award: (awardData, adminUser) => marketplaceApi.awardBadge(awardData, adminUser),
  revoke: (holderId, reason, adminUser) => marketplaceApi.revokeBadge(holderId, reason, adminUser),
};
export default badgesService;
