// Tipi del database GENERATI da Supabase CLI:
//   npm run db:types   (supabase gen types typescript --project-id $SUPABASE_PROJECT_REF)
// Questo file è un fallback minimale per il typecheck prima del primo generate.
// Verrà sovrascritto dal comando sopra.

export type user_role = 'visitor' | 'registered' | 'premium' | 'admin';
export type access_level = 'public' | 'registered' | 'premium' | 'admin';
export type report_status = 'draft' | 'published' | 'archived';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; role: user_role; full_name: string | null; avatar_url: string | null; locale: string; prefs: unknown; created_at: string; updated_at: string };
      };
      reports: {
        Row: { id: string; slug: string; title: string; date: string; status: report_status; access_level: access_level; [k: string]: unknown };
      };
    };
  };
}
