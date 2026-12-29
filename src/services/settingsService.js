import { marketplaceApi } from "./api/marketplaceApi";

export const settingsService = {
  get: () => marketplaceApi.getPlatformConfig(),
  update: (config, reason, adminUser) =>
    marketplaceApi.updatePlatformConfig(config, reason, adminUser),
};
export default settingsService;
