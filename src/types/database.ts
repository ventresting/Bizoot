export interface Database {
  public: {
    Tables: {
      recurring_payments: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          amount: number;
          previous_amount: number | null;
          previous_amount_changed_at: string | null;
          currency: string;
          category: string;
          frequency: string;
          icon_key: string | null;
          next_due_date: string;
          reminder_enabled: boolean;
          reminder_timing: string;
          is_trial: boolean;
          trial_end_date: string | null;
          trial_reminder_enabled: boolean;
          converts_to_paid_amount: number | null;
          trial_notes: string | null;
          cancellation_url: string | null;
          cancellation_notes: string | null;
          cancellation_difficulty: string | null;
          cancellation_status: string;
          status: string;
          cancelled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          amount: number;
          previous_amount?: number | null;
          previous_amount_changed_at?: string | null;
          currency: string;
          category: string;
          frequency: string;
          icon_key?: string | null;
          next_due_date: string;
          reminder_enabled?: boolean;
          reminder_timing?: string;
          is_trial?: boolean;
          trial_end_date?: string | null;
          trial_reminder_enabled?: boolean;
          converts_to_paid_amount?: number | null;
          trial_notes?: string | null;
          cancellation_url?: string | null;
          cancellation_notes?: string | null;
          cancellation_difficulty?: string | null;
          cancellation_status?: string;
          status?: string;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          amount?: number;
          previous_amount?: number | null;
          previous_amount_changed_at?: string | null;
          currency?: string;
          category?: string;
          frequency?: string;
          icon_key?: string | null;
          next_due_date?: string;
          reminder_enabled?: boolean;
          reminder_timing?: string;
          is_trial?: boolean;
          trial_end_date?: string | null;
          trial_reminder_enabled?: boolean;
          converts_to_paid_amount?: number | null;
          trial_notes?: string | null;
          cancellation_url?: string | null;
          cancellation_notes?: string | null;
          cancellation_difficulty?: string | null;
          cancellation_status?: string;
          status?: string;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "recurring_payments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      user_settings: {
        Row: {
          id: string;
          user_id: string;
          monthly_income: number | null;
          country: string;
          currency: string;
          estimated_subscriptions: number | null;
          estimated_monthly_spend: number | null;
          financial_goal: string | null;
          onboarding_completed: boolean;
          theme_preference: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          monthly_income?: number | null;
          country?: string;
          currency?: string;
          estimated_subscriptions?: number | null;
          estimated_monthly_spend?: number | null;
          financial_goal?: string | null;
          onboarding_completed?: boolean;
          theme_preference?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          monthly_income?: number | null;
          country?: string;
          currency?: string;
          estimated_subscriptions?: number | null;
          estimated_monthly_spend?: number | null;
          financial_goal?: string | null;
          onboarding_completed?: boolean;
          theme_preference?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_preferences: {
        Row: {
          id: string;
          user_id: string;
          push_reminders_enabled: boolean;
          email_reminders_enabled: boolean;
          weekly_summary_enabled: boolean;
          still_using_alerts_enabled: boolean;
          default_reminder_timing: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          push_reminders_enabled?: boolean;
          email_reminders_enabled?: boolean;
          weekly_summary_enabled?: boolean;
          still_using_alerts_enabled?: boolean;
          default_reminder_timing?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          push_reminders_enabled?: boolean;
          email_reminders_enabled?: boolean;
          weekly_summary_enabled?: boolean;
          still_using_alerts_enabled?: boolean;
          default_reminder_timing?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      price_history: {
        Row: {
          id: string;
          user_id: string;
          recurring_payment_id: string;
          previous_amount: number;
          new_amount: number;
          changed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          recurring_payment_id: string;
          previous_amount: number;
          new_amount: number;
          changed_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          recurring_payment_id?: string;
          previous_amount?: number;
          new_amount?: number;
          changed_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "price_history_recurring_payment_id_fkey";
            columns: ["recurring_payment_id"];
            isOneToOne: false;
            referencedRelation: "recurring_payments";
            referencedColumns: ["id"];
          },
        ];
      };
      weekly_reports: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          due_this_week: number;
          upcoming_next_week: number;
          potential_savings_yearly: number;
          new_subscriptions_added: number;
          cancelled_subscriptions: number;
          health_score: number;
          health_score_change: number;
          biggest_upcoming_payment_name: string | null;
          biggest_upcoming_payment_amount: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          week_start: string;
          due_this_week?: number;
          upcoming_next_week?: number;
          potential_savings_yearly?: number;
          new_subscriptions_added?: number;
          cancelled_subscriptions?: number;
          health_score?: number;
          health_score_change?: number;
          biggest_upcoming_payment_name?: string | null;
          biggest_upcoming_payment_amount?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          week_start?: string;
          due_this_week?: number;
          upcoming_next_week?: number;
          potential_savings_yearly?: number;
          new_subscriptions_added?: number;
          cancelled_subscriptions?: number;
          health_score?: number;
          health_score_change?: number;
          biggest_upcoming_payment_name?: string | null;
          biggest_upcoming_payment_amount?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "weekly_reports_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      insight_events: {
        Row: {
          id: string;
          user_id: string;
          event_key: string;
          title: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          event_key: string;
          title: string;
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          event_key?: string;
          title?: string;
          description?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "insight_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
