import { createClient } from "@supabase/supabase-js";

// Server-side client factory for actions/route handlers
export function createSupabaseServerClient() {
  return createClient(
    process.env.SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      (process.env.SUPABASE_ANON_KEY as string),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

export type Order = {
  id: string;
  title: string;
  created_by: string | null;
  created_at: string;
};

export type Participant = {
  id: string;
  order_id: string;
  name: string;
  amount: number;
  paid: boolean;
  paid_at: string | null;
};
