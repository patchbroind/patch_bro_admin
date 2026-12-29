import { marketplaceApi } from "./api/marketplaceApi";

export const walletsService = {
  getAll: (filters) => marketplaceApi.getWallets(filters),
  getLedger: (walletId) => marketplaceApi.getWalletLedger(walletId),
  getNegativeWatchlist: () => marketplaceApi.getNegativeWatchlist(),
  getBlocksHistory: () => marketplaceApi.getWalletBlocksHistory(),
  unblock: (walletId, reason, adminUser) =>
    marketplaceApi.unblockWallet(walletId, reason, adminUser),
  adjust: (workerId, amount, type, reason, adminUser) =>
    marketplaceApi.adminAdjustWallet(workerId, amount, type, reason, adminUser),
};

export default walletsService;
