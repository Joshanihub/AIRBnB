/**
 * Database type definitions for Supabase client.
 * This provides typed access to our Supabase tables.
 * Generated types are supplemented with manual definitions for our schema.
 */
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          supabase_auth_id: string | null;
          email: string;
          name: string | null;
          role: string;
          phone: string | null;
          avatar: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          supabase_auth_id?: string | null;
          email: string;
          name?: string | null;
          role?: string;
          phone?: string | null;
          avatar?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      rooms: {
        Row: {
          id: string;
          host_id: string;
          title: string;
          description: string | null;
          price_per_night: number;
          currency: string;
          location: string | null;
          city: string | null;
          country: string;
          latitude: number | null;
          longitude: number | null;
          max_guests: number;
          bedrooms: number;
          bathrooms: number;
          amenities: string[];
          images: string[];
          status: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['rooms']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['rooms']['Insert']>;
      };
      bookings: {
        Row: {
          id: string;
          room_id: string;
          guest_id: string;
          host_id: string;
          check_in: string;
          check_out: string;
          guests: number;
          total_price: number;
          currency: string;
          status: string;
          payment_status: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          room_id: string;
          reviewer_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['reviews']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>;
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          user_id: string;
          amount: number;
          currency: string;
          method: string;
          status: string;
          provider_ref: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['payments']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['payments']['Insert']>;
      };
      co_hosts: {
        Row: {
          id: string;
          host_id: string;
          co_host_id: string;
          permissions: Record<string, boolean>;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['co_hosts']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['co_hosts']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
