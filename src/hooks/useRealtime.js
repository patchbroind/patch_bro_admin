import { useEffect } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export function useRealtime({ table, event = "*", onPayload }) {
  useEffect(() => {
    if (!isSupabaseConfigured || !table || !onPayload) return;

    const channel = supabase
      .channel(`realtime-${table}`)
      .on(
        "postgres_changes",
        { event, schema: "public", table },
        (payload) => onPayload(payload)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, event, onPayload]);
}
export default useRealtime;
