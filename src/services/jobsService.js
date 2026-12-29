import { marketplaceApi } from "./api/marketplaceApi";

export const jobsService = {
  getAll: (filters) => marketplaceApi.getJobs(filters),
  getById: (id) => marketplaceApi.getJobById(id),
  getJobSheet: (jobId) => marketplaceApi.getJobSheetByJobId(jobId),
};
export default jobsService;
