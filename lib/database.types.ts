export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      channels: {
        Row: {
          avatar_path: string | null
          created_at: string
          handle: string
          id: string
          name: string
          owner_id: string
        }
        Insert: {
          avatar_path?: string | null
          created_at?: string
          handle: string
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          handle?: string
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      playlist_items: {
        Row: {
          id: string
          playlist_id: string
          position: number
          video_id: string
        }
        Insert: {
          id?: string
          playlist_id: string
          position: number
          video_id: string
        }
        Update: {
          id?: string
          playlist_id?: string
          position?: number
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "playlist_items_playlist_id_fkey"
            columns: ["playlist_id"]
            isOneToOne: false
            referencedRelation: "playlists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "playlist_items_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      playlists: {
        Row: {
          channel_id: string
          created_at: string
          description: string | null
          id: string
          title: string
        }
        Insert: {
          channel_id: string
          created_at?: string
          description?: string | null
          id?: string
          title?: string
        }
        Update: {
          channel_id?: string
          created_at?: string
          description?: string | null
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "playlists_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
        ]
      }
      videos: {
        Row: {
          channel_id: string
          chapters: Json | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          id: string
          ik_file_id: string | null
          ik_file_path: string | null
          ik_is_private: boolean
          members_only: boolean
          published_at: string | null
          status: string
          thumbnail_offset: number
          title: string
        }
        Insert: {
          channel_id: string
          chapters?: Json | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          ik_file_id?: string | null
          ik_file_path?: string | null
          ik_is_private?: boolean
          members_only?: boolean
          published_at?: string | null
          status?: string
          thumbnail_offset?: number
          title?: string
        }
        Update: {
          channel_id?: string
          chapters?: Json | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          ik_file_id?: string | null
          ik_file_path?: string | null
          ik_is_private?: boolean
          members_only?: boolean
          published_at?: string | null
          status?: string
          thumbnail_offset?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      owns_channel: { Args: { cid: string }; Returns: boolean }
      reorder_playlist: {
        Args: { p_playlist: string; p_items: string[] }
        Returns: undefined
      }
      get_members_gate: {
        Args: { vid: string }
        Returns: {
          title: string
          channel_name: string
          channel_handle: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"]
