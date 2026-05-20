/**
 * Hand-typed Database schema mirroring the SQL migrations.
 *
 * Kept manually until the project enables `supabase gen types typescript`.
 * Pair the SDK with this generic and you get full inference on .from(), eq(),
 * select(), etc.: createClient<Database>(...).
 *
 * Naming rule for this module: snake_case columns exactly as they appear in
 * Postgres. Camel-case mapping happens at the service boundary.
 */

export type AppRole = 'admin' | 'user';

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      products: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string;
          price: number;
          image_url: string;
          category_id: string;
          stock: number;
          is_available: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug?: string;
          description?: string;
          price: number;
          image_url: string;
          category_id: string;
          stock?: number;
          is_available?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string;
          price?: number;
          image_url?: string;
          category_id?: string;
          stock?: number;
          is_available?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };

      users_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: AppRole;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: AppRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: AppRole;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      app_role: AppRole;
    };
  };
}
