import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export function useStaff() {
  const [state, setState] = useState<{ loading: boolean; user: User | null; roles: string[] }>({ loading: true, user: null, roles: [] });
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      let roles: string[] = [];
      if (user) {
        const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
        roles = (r ?? []).map((x) => x.role);
      }
      if (alive) setState({ loading: false, user, roles });
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => { setTimeout(load, 0); });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);
  return { ...state, isStaff: state.roles.length > 0, isAdmin: state.roles.includes("admin") };
}
