import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const manifestationsQuery = queryOptions({
  queryKey: ["manifestations"],
  queryFn: async () => {
    const { data, error } = await supabase.from("manifestations").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) throw error;
    return data;
  },
});
export type ManifestationRow = Awaited<ReturnType<typeof manifestationsQuery.queryFn & {}>>[number];
