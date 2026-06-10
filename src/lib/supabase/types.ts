export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      auth_events: {
        Row: {
          created_at: string;
          event_type: string;
          id: string;
          metadata: Json;
          path: string | null;
          provider: string | null;
          user_agent: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          event_type: string;
          id?: string;
          metadata?: Json;
          path?: string | null;
          provider?: string | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          event_type?: string;
          id?: string;
          metadata?: Json;
          path?: string | null;
          provider?: string | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "auth_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      daily_activity: {
        Row: {
          activity_date: string;
          ai_mentor_uses: number;
          lessons_completed: number;
          lessons_started: number;
          mistakes_total: number;
          pages_visited: number;
          sessions_count: number;
          total_time_seconds: number;
          user_id: string;
          xp_earned: number;
        };
        Insert: {
          activity_date: string;
          ai_mentor_uses?: number;
          lessons_completed?: number;
          lessons_started?: number;
          mistakes_total?: number;
          pages_visited?: number;
          sessions_count?: number;
          total_time_seconds?: number;
          user_id: string;
          xp_earned?: number;
        };
        Update: {
          activity_date?: string;
          ai_mentor_uses?: number;
          lessons_completed?: number;
          lessons_started?: number;
          mistakes_total?: number;
          pages_visited?: number;
          sessions_count?: number;
          total_time_seconds?: number;
          user_id?: string;
          xp_earned?: number;
        };
        Relationships: [
          {
            foreignKeyName: "daily_activity_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_attempts: {
        Row: {
          course_id: string;
          energy_spent: number;
          finished_at: string | null;
          hearts_lost: number;
          id: string;
          lesson_id: string;
          lesson_type: string;
          mistakes: number;
          started_at: string;
          success: boolean;
          time_spent_seconds: number;
          used_ai_mentor: boolean;
          used_full_help: boolean;
          used_hint: boolean;
          used_solution: boolean;
          user_id: string;
        };
        Insert: {
          course_id: string;
          energy_spent?: number;
          finished_at?: string | null;
          hearts_lost?: number;
          id?: string;
          lesson_id: string;
          lesson_type: string;
          mistakes?: number;
          started_at?: string;
          success?: boolean;
          time_spent_seconds?: number;
          used_ai_mentor?: boolean;
          used_full_help?: boolean;
          used_hint?: boolean;
          used_solution?: boolean;
          user_id: string;
        };
        Update: {
          course_id?: string;
          energy_spent?: number;
          finished_at?: string | null;
          hearts_lost?: number;
          id?: string;
          lesson_id?: string;
          lesson_type?: string;
          mistakes?: number;
          started_at?: string;
          success?: boolean;
          time_spent_seconds?: number;
          used_ai_mentor?: boolean;
          used_full_help?: boolean;
          used_hint?: boolean;
          used_solution?: boolean;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      page_views: {
        Row: {
          duration_seconds: number | null;
          entered_at: string;
          exited_at: string | null;
          id: string;
          page_title: string | null;
          path: string;
          session_id: string | null;
          user_id: string;
        };
        Insert: {
          duration_seconds?: number | null;
          entered_at?: string;
          exited_at?: string | null;
          id?: string;
          page_title?: string | null;
          path: string;
          session_id?: string | null;
          user_id: string;
        };
        Update: {
          duration_seconds?: number | null;
          entered_at?: string;
          exited_at?: string | null;
          id?: string;
          page_title?: string | null;
          path?: string;
          session_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "page_views_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "user_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "page_views_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      product_events: {
        Row: {
          created_at: string;
          event_name: string;
          id: string;
          path: string | null;
          properties: Json;
          session_id: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          event_name: string;
          id?: string;
          path?: string | null;
          properties?: Json;
          session_id?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          event_name?: string;
          id?: string;
          path?: string | null;
          properties?: Json;
          session_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_events_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "user_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          auth_provider: string;
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          email: string | null;
          id: string;
          last_active_date: string | null;
          last_seen_at: string | null;
          lessons_completed: number;
          level: number;
          locale: string | null;
          onboarding_completed: boolean;
          streak_days: number;
          timezone: string | null;
          total_session_seconds: number;
          unlocked_tools: string[];
          updated_at: string;
          username: string | null;
          xp: number;
        };
        Insert: {
          auth_provider?: string;
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id: string;
          last_active_date?: string | null;
          last_seen_at?: string | null;
          lessons_completed?: number;
          level?: number;
          locale?: string | null;
          onboarding_completed?: boolean;
          streak_days?: number;
          timezone?: string | null;
          total_session_seconds?: number;
          unlocked_tools?: string[];
          updated_at?: string;
          username?: string | null;
          xp?: number;
        };
        Update: {
          auth_provider?: string;
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id?: string;
          last_active_date?: string | null;
          last_seen_at?: string | null;
          lessons_completed?: number;
          level?: number;
          locale?: string | null;
          onboarding_completed?: boolean;
          streak_days?: number;
          timezone?: string | null;
          total_session_seconds?: number;
          unlocked_tools?: string[];
          updated_at?: string;
          username?: string | null;
          xp?: number;
        };
        Relationships: [];
      };
      user_game_state: {
        Row: {
          aids: Json;
          cards: Json;
          effects: Json;
          energy: number;
          hearts: number;
          last_daily_refill: string;
          merch_owned: Json;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          aids?: Json;
          cards?: Json;
          effects?: Json;
          energy?: number;
          hearts?: number;
          last_daily_refill?: string;
          merch_owned?: Json;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          aids?: Json;
          cards?: Json;
          effects?: Json;
          energy?: number;
          hearts?: number;
          last_daily_refill?: string;
          merch_owned?: Json;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_game_state_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_lesson_progress: {
        Row: {
          attempts: number;
          completed_at: string | null;
          course_id: string;
          first_started_at: string;
          id: string;
          lesson_id: string;
          lesson_type: string;
          mistakes: number;
          status: string;
          time_spent_seconds: number;
          updated_at: string;
          user_id: string;
          xp_earned: number;
        };
        Insert: {
          attempts?: number;
          completed_at?: string | null;
          course_id: string;
          first_started_at?: string;
          id?: string;
          lesson_id: string;
          lesson_type: string;
          mistakes?: number;
          status?: string;
          time_spent_seconds?: number;
          updated_at?: string;
          user_id: string;
          xp_earned?: number;
        };
        Update: {
          attempts?: number;
          completed_at?: string | null;
          course_id?: string;
          first_started_at?: string;
          id?: string;
          lesson_id?: string;
          lesson_type?: string;
          mistakes?: number;
          status?: string;
          time_spent_seconds?: number;
          updated_at?: string;
          user_id?: string;
          xp_earned?: number;
        };
        Relationships: [
          {
            foreignKeyName: "user_lesson_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_preferences: {
        Row: {
          email_notifications: boolean;
          theme: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          email_notifications?: boolean;
          theme?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          email_notifications?: boolean;
          theme?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_sessions: {
        Row: {
          device_type: string | null;
          duration_seconds: number | null;
          ended_at: string | null;
          entry_path: string;
          exit_path: string | null;
          id: string;
          is_active: boolean;
          referrer: string | null;
          started_at: string;
          user_agent: string | null;
          user_id: string;
        };
        Insert: {
          device_type?: string | null;
          duration_seconds?: number | null;
          ended_at?: string | null;
          entry_path?: string;
          exit_path?: string | null;
          id?: string;
          is_active?: boolean;
          referrer?: string | null;
          started_at?: string;
          user_agent?: string | null;
          user_id: string;
        };
        Update: {
          device_type?: string | null;
          duration_seconds?: number | null;
          ended_at?: string | null;
          entry_path?: string;
          exit_path?: string | null;
          id?: string;
          is_active?: boolean;
          referrer?: string | null;
          started_at?: string;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      analytics_auth_summary: {
        Row: {
          event_count: number | null;
          event_date: string | null;
          event_type: string | null;
          provider: string | null;
        };
        Relationships: [];
      };
      analytics_daily_active_users: {
        Row: {
          active_users: number | null;
          activity_date: string | null;
          lessons_completed: number | null;
          total_sessions: number | null;
          total_time_seconds: number | null;
          xp_earned: number | null;
        };
        Relationships: [];
      };
      analytics_lesson_difficulty: {
        Row: {
          avg_mistakes: number | null;
          avg_success_seconds: number | null;
          course_id: string | null;
          failed_attempts: number | null;
          failure_rate_pct: number | null;
          help_used_count: number | null;
          lesson_id: string | null;
          lesson_type: string | null;
          total_attempts: number | null;
        };
        Relationships: [];
      };
      analytics_top_entry_pages: {
        Row: {
          avg_duration_seconds: number | null;
          entry_path: string | null;
          session_count: number | null;
          unique_users: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      end_user_session: {
        Args: { p_exit_path?: string; p_session_id: string };
        Returns: undefined;
      };
      level_from_xp: { Args: { xp_val: number }; Returns: number };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
