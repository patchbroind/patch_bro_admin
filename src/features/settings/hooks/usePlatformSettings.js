import { useQuery } from "@tanstack/react-query";
import { settingsService } from "@/services/settingsService";

export function usePlatformSettings() {
  return useQuery({
    queryKey: ["platform-settings"],
    queryFn: () => settingsService.get(),
  });
}
export default usePlatformSettings;
