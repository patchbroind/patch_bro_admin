import { marketplaceApi } from "./api/marketplaceApi";
import { exportToCsv } from "@/lib/exports";

export const reportsService = {
  getReports: (filters) => marketplaceApi.getReportsData(filters),

  exportCsv: (rows = [], filename = "marketplace_report") => {
    return exportToCsv(rows, filename);
  },
};

export default reportsService;
