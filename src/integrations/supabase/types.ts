export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_logs: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string
          details: Json | null
          entity_affected: string | null
          id: string
          ip_address: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string
          details?: Json | null
          entity_affected?: string | null
          id?: string
          ip_address?: string | null
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          entity_affected?: string | null
          id?: string
          ip_address?: string | null
        }
        Relationships: []
      }
      blog_author_badges: {
        Row: {
          author_id: string
          awarded_at: string
          awarded_by: string | null
          badge_id: string
          id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          awarded_at?: string
          awarded_by?: string | null
          badge_id: string
          id?: string
          reason?: string | null
        }
        Update: {
          author_id?: string
          awarded_at?: string
          awarded_by?: string | null
          badge_id?: string
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_author_badges_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "blog_authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_author_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "blog_badges"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_authors: {
        Row: {
          bio: string | null
          created_at: string
          created_by: string | null
          id: string
          internal_notes: string | null
          joined_at: string | null
          name: string
          photo_url: string | null
          professional_links: NonNullable<Json>
          slug: string
          topic_area: string | null
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          internal_notes?: string | null
          joined_at?: string | null
          name: string
          photo_url?: string | null
          professional_links?: NonNullable<Json>
          slug: string
          topic_area?: string | null
          updated_at?: string
          visible?: boolean
        }
        Update: {
          bio?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          internal_notes?: string | null
          joined_at?: string | null
          name?: string
          photo_url?: string | null
          professional_links?: NonNullable<Json>
          slug?: string
          topic_area?: string | null
          updated_at?: string
          visible?: boolean
        }
        Relationships: []
      }
      blog_badges: {
        Row: {
          badge_type: Database["public"]["Enums"]["blog_badge_type"]
          created_at: string
          criteria: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          badge_type?: Database["public"]["Enums"]["blog_badge_type"]
          created_at?: string
          criteria?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          badge_type?: Database["public"]["Enums"]["blog_badge_type"]
          created_at?: string
          criteria?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      blog_comments: {
        Row: {
          author_name: string | null
          body: string
          created_at: string
          id: string
          moderated_at: string | null
          moderated_by: string | null
          parent_id: string | null
          post_id: string
          status: Database["public"]["Enums"]["blog_comment_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          body: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          parent_id?: string | null
          post_id: string
          status?: Database["public"]["Enums"]["blog_comment_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          author_name?: string | null
          body?: string
          created_at?: string
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          parent_id?: string | null
          post_id?: string
          status?: Database["public"]["Enums"]["blog_comment_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "blog_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_honours: {
        Row: {
          author_id: string | null
          awarded_at: string
          awarded_by: string | null
          created_at: string
          id: string
          image_url: string | null
          narrative: string | null
          period: string | null
          person_name: string | null
          reason: string | null
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          awarded_at?: string
          awarded_by?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          narrative?: string | null
          period?: string | null
          person_name?: string | null
          reason?: string | null
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          awarded_at?: string
          awarded_by?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          narrative?: string | null
          period?: string | null
          person_name?: string | null
          reason?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_honours_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "blog_authors"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_media: {
        Row: {
          alt_text: string | null
          created_at: string
          description: string | null
          file_name: string
          file_url: string
          height: number | null
          id: string
          kind: Database["public"]["Enums"]["blog_media_kind"]
          mime_type: string | null
          size_bytes: number | null
          tags: string[]
          updated_at: string
          uploaded_by: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          description?: string | null
          file_name: string
          file_url: string
          height?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["blog_media_kind"]
          mime_type?: string | null
          size_bytes?: number | null
          tags?: string[]
          updated_at?: string
          uploaded_by?: string | null
          width?: number | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          description?: string | null
          file_name?: string
          file_url?: string
          height?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["blog_media_kind"]
          mime_type?: string | null
          size_bytes?: number | null
          tags?: string[]
          updated_at?: string
          uploaded_by?: string | null
          width?: number | null
        }
        Relationships: []
      }
      blog_post_revisions: {
        Row: {
          created_at: string
          edited_by: string | null
          id: string
          note: string | null
          post_id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edited_by?: string | null
          id?: string
          note?: string | null
          post_id: string
          snapshot: NonNullable<Json>
        }
        Update: {
          created_at?: string
          edited_by?: string | null
          id?: string
          note?: string | null
          post_id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_revisions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_tags: {
        Row: {
          post_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          tag_id: string
        }
        Update: {
          post_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "blog_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          canonical_url: string | null
          category_id: string | null
          comment_count: number
          content: NonNullable<Json>
          content_updated_at: string | null
          cover_alt: string | null
          cover_url: string | null
          created_at: string
          created_by: string | null
          excerpt: string | null
          featured: boolean
          focus_keyword: string | null
          id: string
          language: string
          last_edited_by: string | null
          like_count: number
          og_image_url: string | null
          published_at: string | null
          reading_minutes: number
          scheduled_for: string | null
          seo_description: string | null
          seo_title: string | null
          share_count: number
          slug: string
          status: Database["public"]["Enums"]["blog_post_status"]
          subtitle: string | null
          title: string
          unique_view_count: number
          updated_at: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          canonical_url?: string | null
          category_id?: string | null
          comment_count?: number
          content?: NonNullable<Json>
          content_updated_at?: string | null
          cover_alt?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          featured?: boolean
          focus_keyword?: string | null
          id?: string
          language?: string
          last_edited_by?: string | null
          like_count?: number
          og_image_url?: string | null
          published_at?: string | null
          reading_minutes?: number
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          share_count?: number
          slug: string
          status?: Database["public"]["Enums"]["blog_post_status"]
          subtitle?: string | null
          title: string
          unique_view_count?: number
          updated_at?: string
          view_count?: number
        }
        Update: {
          author_id?: string | null
          canonical_url?: string | null
          category_id?: string | null
          comment_count?: number
          content?: NonNullable<Json>
          content_updated_at?: string | null
          cover_alt?: string | null
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          featured?: boolean
          focus_keyword?: string | null
          id?: string
          language?: string
          last_edited_by?: string | null
          like_count?: number
          og_image_url?: string | null
          published_at?: string | null
          reading_minutes?: number
          scheduled_for?: string | null
          seo_description?: string | null
          seo_title?: string | null
          share_count?: number
          slug?: string
          status?: Database["public"]["Enums"]["blog_post_status"]
          subtitle?: string | null
          title?: string
          unique_view_count?: number
          updated_at?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "blog_authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_redirects: {
        Row: {
          created_at: string
          from_path: string
          id: string
          note: string | null
          status_code: number
          to_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_path: string
          id?: string
          note?: string | null
          status_code?: number
          to_path: string
        }
        Update: {
          created_at?: string
          from_path?: string
          id?: string
          note?: string | null
          status_code?: number
          to_path?: string
        }
        Relationships: []
      }
      blog_saved_posts: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_saved_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_tags: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_views: {
        Row: {
          created_at: string
          id: string
          locale: string | null
          post_id: string
          referrer: string | null
          session_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          locale?: string | null
          post_id: string
          referrer?: string | null
          session_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          locale?: string | null
          post_id?: string
          referrer?: string | null
          session_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          newsletter: boolean
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          newsletter?: boolean
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          newsletter?: boolean
          subject?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          alt_text: string | null
          category: Database["public"]["Enums"]["gallery_category"]
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string | null
          external_link: string | null
          featured: boolean
          id: string
          media_type: Database["public"]["Enums"]["media_type"]
          media_url: string
          sort_order: number
          thumbnail_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          category: Database["public"]["Enums"]["gallery_category"]
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string | null
          external_link?: string | null
          featured?: boolean
          id?: string
          media_type?: Database["public"]["Enums"]["media_type"]
          media_url: string
          sort_order?: number
          thumbnail_url?: string | null
          title: string
        }
        Update: {
          alt_text?: string | null
          category?: Database["public"]["Enums"]["gallery_category"]
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string | null
          external_link?: string | null
          featured?: boolean
          id?: string
          media_type?: Database["public"]["Enums"]["media_type"]
          media_url?: string
          sort_order?: number
          thumbnail_url?: string | null
          title?: string
        }
        Relationships: []
      }
      impact_counters: {
        Row: {
          created_at: string
          id: string
          label: string
          label_en: string | null
          label_fr: string | null
          sort_order: number
          suffix: string
          value: number
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          label_en?: string | null
          label_fr?: string | null
          sort_order?: number
          suffix?: string
          value?: number
          visible?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          label_en?: string | null
          label_fr?: string | null
          sort_order?: number
          suffix?: string
          value?: number
          visible?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      program_downloads: {
        Row: {
          created_at: string
          id: string
          ip_hash: string | null
          locale: string | null
          program_id: string
          referrer: string | null
          user_agent_family: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash?: string | null
          locale?: string | null
          program_id?: string
          referrer?: string | null
          user_agent_family?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string | null
          locale?: string | null
          program_id?: string
          referrer?: string | null
          user_agent_family?: string | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket: string
          created_at: string
          hits: number
          id: string
          ip_address: string
          window_hour: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          hits?: number
          id?: string
          ip_address: string
          window_hour: string
        }
        Update: {
          bucket?: string
          created_at?: string
          hits?: number
          id?: string
          ip_address?: string
          window_hour?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: NonNullable<Json>
          route: string | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: NonNullable<Json>
          route?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: NonNullable<Json>
          route?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      site_announcements: {
        Row: {
          active: boolean
          badge: string | null
          countdown_to: string | null
          created_at: string
          cta_label: string
          description: string | null
          ends_at: string | null
          id: string
          link_url: string
          show_fireworks: boolean
          sort_order: number
          starts_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          badge?: string | null
          countdown_to?: string | null
          created_at?: string
          cta_label?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          link_url?: string
          show_fireworks?: boolean
          sort_order?: number
          starts_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          badge?: string | null
          countdown_to?: string | null
          created_at?: string
          cta_label?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          link_url?: string
          show_fireworks?: boolean
          sort_order?: number
          starts_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      transparency_documents: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          description_en: string | null
          description_fr: string | null
          file_url: string | null
          id: string
          published_at: string | null
          status: string
          title: string
          title_en: string | null
          title_fr: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_en?: string | null
          description_fr?: string | null
          file_url?: string | null
          id?: string
          published_at?: string | null
          status?: string
          title: string
          title_en?: string | null
          title_fr?: string | null
          year?: number | null
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_en?: string | null
          description_fr?: string | null
          file_url?: string | null
          id?: string
          published_at?: string | null
          status?: string
          title?: string
          title_en?: string | null
          title_fr?: string | null
          year?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_blog: { Args: { _user_id: string }; Returns: boolean }
      cleanup_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user" | "editor"
      blog_badge_type: "historico" | "reconhecimento"
      blog_comment_status: "pendente" | "aprovado" | "rejeitado" | "spam"
      blog_media_kind: "image" | "pdf" | "document" | "file" | "video" | "audio"
      blog_post_status:
        | "rascunho"
        | "em_revisao"
        | "aprovado"
        | "agendado"
        | "publicado"
        | "actualizado"
        | "arquivado"
      gallery_category: "event" | "olympiads" | "training" | "partnerships"
      media_type: "image" | "video"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user", "editor"],
      blog_badge_type: ["historico", "reconhecimento"],
      blog_comment_status: ["pendente", "aprovado", "rejeitado", "spam"],
      blog_media_kind: ["image", "pdf", "document", "file", "video", "audio"],
      blog_post_status: [
        "rascunho",
        "em_revisao",
        "aprovado",
        "agendado",
        "publicado",
        "actualizado",
        "arquivado",
      ],
      gallery_category: ["event", "olympiads", "training", "partnerships"],
      media_type: ["image", "video"],
    },
  },
} as const
