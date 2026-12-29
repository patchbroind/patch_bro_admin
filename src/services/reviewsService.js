import { marketplaceApi } from "./api/marketplaceApi";

export const reviewsService = {
  getAll: (filters) => marketplaceApi.getReviews(filters),
  moderate: (id, status, reason, adminUser) =>
    marketplaceApi.moderateReview(id, status, reason, adminUser),
  delete: (id, reason, adminUser) => marketplaceApi.deleteReview(id, reason, adminUser),
  getWorkerDistribution: (workerId) => marketplaceApi.getWorkerReviewDistribution(workerId),
};
export default reviewsService;
