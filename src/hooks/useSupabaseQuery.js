import { useQuery } from "@tanstack/react-query";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export function useSupabaseQuery({
  queryKey,
  table,
  select = "*",
  filters = {},
  fallbackFn,
  options = {},
}) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      if (!isSupabaseConfigured && fallbackFn) {
        return fallbackFn();
      }

      let query = supabase.from(table).select(select);
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== "ALL") {
          query = query.eq(key, val);
        }
      });

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    ...options,
  });
}
export default useSupabaseQuery;
