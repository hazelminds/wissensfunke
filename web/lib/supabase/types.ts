/**
 * Handgeschriebene Teilmenge des Supabase-Schemas, synchron zu
 * supabase/migrations/*.sql zu halten. Sobald die Supabase-CLI angebunden
 * ist, ersetzt `supabase gen types typescript` diese Datei durch eine
 * vollständige, generierte Version.
 */
export interface Database {
  public: {
    Tables: {
      purchases: {
        Row: {
          id: string;
          quiz_slug: string;
          provider: string;
          provider_reference: string;
          provider_secondary_reference: string | null;
          customer_email: string | null;
          user_id: string | null;
          amount_cents: number;
          currency: string;
          status: "pending" | "paid" | "failed";
          created_at: string;
          paid_at: string | null;
          widerruf_verzicht_bestaetigt_um: string | null;
          widerruf_verzicht_ip: string | null;
        };
        Insert: {
          id?: string;
          quiz_slug: string;
          provider: string;
          provider_reference: string;
          provider_secondary_reference?: string | null;
          customer_email?: string | null;
          user_id?: string | null;
          amount_cents: number;
          currency?: string;
          status?: "pending" | "paid" | "failed";
          created_at?: string;
          paid_at?: string | null;
          widerruf_verzicht_bestaetigt_um?: string | null;
          widerruf_verzicht_ip?: string | null;
        };
        Update: {
          id?: string;
          quiz_slug?: string;
          provider?: string;
          provider_reference?: string;
          provider_secondary_reference?: string | null;
          customer_email?: string | null;
          user_id?: string | null;
          amount_cents?: number;
          currency?: string;
          status?: "pending" | "paid" | "failed";
          created_at?: string;
          paid_at?: string | null;
          widerruf_verzicht_bestaetigt_um?: string | null;
          widerruf_verzicht_ip?: string | null;
        };
        Relationships: [];
      };
      streaks: {
        Row: {
          user_id: string;
          count: number;
          best_count: number;
          last_completed_date: string | null;
          freezes_available: number;
          freezes_granted_month: string | null;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          count?: number;
          best_count?: number;
          last_completed_date?: string | null;
          freezes_available?: number;
          freezes_granted_month?: string | null;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          count?: number;
          best_count?: number;
          last_completed_date?: string | null;
          freezes_available?: number;
          freezes_granted_month?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_users: {
        Row: {
          user_id: string;
          granted_by: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          granted_by?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          granted_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      plus_grants: {
        Row: {
          user_id: string;
          plus_until: string;
          granted_by: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          plus_until: string;
          granted_by?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          plus_until?: string;
          granted_by?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_admin_notes: {
        Row: {
          id: string;
          user_id: string;
          note: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          note: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          note?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          subject: string;
          status: "open" | "closed";
          admin_unread: boolean;
          user_unread: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject: string;
          status?: "open" | "closed";
          admin_unread?: boolean;
          user_unread?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          subject?: string;
          status?: "open" | "closed";
          admin_unread?: boolean;
          user_unread?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      support_messages: {
        Row: {
          id: string;
          ticket_id: string;
          sender: "user" | "admin";
          author_id: string | null;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          sender: "user" | "admin";
          author_id?: string | null;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          ticket_id?: string;
          sender?: "user" | "admin";
          author_id?: string | null;
          body?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      game_events: {
        Row: {
          id: number;
          slug: string;
          event: "started" | "completed";
          user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          slug: string;
          event: "started" | "completed";
          user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          slug?: string;
          event?: "started" | "completed";
          user_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      seen_questions: {
        Row: {
          user_id: string;
          quiz_slug: string;
          keys: string[];
          updated_at: string;
        };
        Insert: {
          user_id: string;
          quiz_slug: string;
          keys?: string[];
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          quiz_slug?: string;
          keys?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      page_views: {
        Row: {
          id: number;
          path: string;
          referrer: string | null;
          country: string;
          device: string;
          created_at: string;
          visitor_hash: string | null;
        };
        Insert: {
          id?: number;
          path: string;
          referrer?: string | null;
          country?: string;
          device?: string;
          created_at?: string;
          visitor_hash?: string | null;
        };
        Update: {
          id?: number;
          path?: string;
          referrer?: string | null;
          country?: string;
          device?: string;
          created_at?: string;
          visitor_hash?: string | null;
        };
        Relationships: [];
      };
      scores: {
        Row: {
          id: number;
          user_id: string;
          category: "quiz" | "puzzle";
          slug: string;
          points: number;
          time_seconds: number;
          moves: number | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          category: "quiz" | "puzzle";
          slug: string;
          points: number;
          time_seconds: number;
          moves?: number | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          category?: "quiz" | "puzzle";
          slug?: string;
          points?: number;
          time_seconds?: number;
          moves?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      page_view_daily: {
        Row: {
          day: string;
          path: string;
          country: string;
          device: string;
          views: number;
          unique_visitors: number;
        };
        Insert: {
          day: string;
          path: string;
          country?: string;
          device?: string;
          views?: number;
          unique_visitors?: number;
        };
        Update: {
          day?: string;
          path?: string;
          country?: string;
          device?: string;
          views?: number;
          unique_visitors?: number;
        };
        Relationships: [];
      };
      announcements: {
        Row: {
          id: string;
          message: string;
          active: boolean;
          start_date: string;
          end_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          message: string;
          active?: boolean;
          start_date: string;
          end_date: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          message?: string;
          active?: boolean;
          start_date?: string;
          end_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      question_reports: {
        Row: {
          id: string;
          quiz_slug: string;
          question_text: string;
          reason: string | null;
          user_id: string | null;
          status: "open" | "resolved";
          created_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          quiz_slug: string;
          question_text: string;
          reason?: string | null;
          user_id?: string | null;
          status?: "open" | "resolved";
          created_at?: string;
          resolved_at?: string | null;
        };
        Update: {
          id?: string;
          quiz_slug?: string;
          question_text?: string;
          reason?: string | null;
          user_id?: string | null;
          status?: "open" | "resolved";
          created_at?: string;
          resolved_at?: string | null;
        };
        Relationships: [];
      };
      challenge_emails: {
        Row: {
          id: string;
          user_id: string;
          sent_to_email: string;
          created_at: string;
          game_title: string | null;
          from_name: string | null;
          from_email: string | null;
          challenger_points: number | null;
          challenger_seconds: number | null;
          completed_at: string | null;
          opponent_points: number | null;
          opponent_seconds: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          sent_to_email: string;
          created_at?: string;
          game_title?: string | null;
          from_name?: string | null;
          from_email?: string | null;
          challenger_points?: number | null;
          challenger_seconds?: number | null;
          completed_at?: string | null;
          opponent_points?: number | null;
          opponent_seconds?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          sent_to_email?: string;
          created_at?: string;
          game_title?: string | null;
          from_name?: string | null;
          from_email?: string | null;
          challenger_points?: number | null;
          challenger_seconds?: number | null;
          completed_at?: string | null;
          opponent_points?: number | null;
          opponent_seconds?: number | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
