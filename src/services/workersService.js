import { marketplaceApi } from "./api/marketplaceApi";

export const workersService = {
  getAll: (filters) => marketplaceApi.getWorkers(filters),
  getById: (id) => marketplaceApi.getWorkerById(id),
  verifyKyc: (workerId, reason, adminUser) =>
    marketplaceApi.verifyWorkerKyc(workerId, reason, adminUser),
  rejectKyc: (workerId, reason, adminUser) =>
    marketplaceApi.rejectWorkerKyc(workerId, reason, adminUser),
  bulkVerify: (workerIds, reason, adminUser) =>
    marketplaceApi.bulkVerifyWorkers(workerIds, reason, adminUser),
  block: (workerId, reason, adminUser) =>
    marketplaceApi.blockWorker(workerId, reason, adminUser),
  unblock: (workerId, reason, adminUser) =>
    marketplaceApi.unblockWorker(workerId, reason, adminUser),
  adjustWallet: (workerId, amount, reason, adminUser) =>
    marketplaceApi.adjustWorkerWallet(workerId, amount, reason, adminUser),
  awardBadge: (workerId, badgeData, adminUser) =>
    marketplaceApi.awardWorkerBadge(workerId, badgeData, adminUser),
  forceLogout: (workerId, adminUser) =>
    marketplaceApi.forceLogoutWorker(workerId, adminUser),
  getVerifications: (filters) =>
    marketplaceApi.getVerifications(filters),
};

export default workersService;
