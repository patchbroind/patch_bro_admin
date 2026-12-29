import { marketplaceApi } from "./api/marketplaceApi";

export const auditLogsService = {
  getAll: (filters) => marketplaceApi.getAuditLogs(filters),
};
export default auditLogsService;
