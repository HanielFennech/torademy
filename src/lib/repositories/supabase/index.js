import { createClient } from '@supabase/supabase-js';
import { handleSupabaseError } from '../../supabase/client';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please click "Connect to Supabase" button to set up the connection.');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'supabase-js/2.x',
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

export class SupabaseRepository {
  constructor(tableName) {
    this.tableName = tableName;
  }

  // Convertit les noms de champs de camelCase à snake_case
  _convertToSnakeCase(data) {
    if (!data) return data;
    
    const result = {};
    for (const [key, value] of Object.entries(data)) {
      // Convertir camelCase en snake_case
      const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      result[snakeKey] = value;
    }
    return result;
  }

  // Convertit les noms de champs de snake_case à camelCase
  _convertToCamelCase(data) {
    if (!data) return data;
    
    const result = {};
    for (const [key, value] of Object.entries(data)) {
      // Convertir snake_case en camelCase
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = value;
    }
    return result;
  }

  async findAll() {
    if (!supabase) {
      throw new Error('Supabase client is not initialized');
    }

    return handleSupabaseError(
      supabase
        .from(this.tableName)
        .select('*')
    );
  }

  async findById(id) {
    if (!supabase) {
      throw new Error('Supabase client is not initialized');
    }

    if (!id) {
      throw new Error(`Invalid ID provided for ${this.tableName}`);
    }

    return handleSupabaseError(
      supabase
        .from(this.tableName)
        .select('*')
        .eq('id', id)
        .maybeSingle()
    );
  }

  async create(data) {
    if (!supabase) {
      throw new Error('Supabase client is not initialized');
    }

    return handleSupabaseError(
      supabase
        .from(this.tableName)
        .insert([data])
        .select()
        .single()
    );
  }

  async update(id, data) {
    if (!supabase) {
      throw new Error('Supabase client is not initialized');
    }

    if (!id) {
      throw new Error(`Invalid ID provided for updating ${this.tableName}`);
    }

    return handleSupabaseError(
      supabase
        .from(this.tableName)
        .update(data)
        .eq('id', id)
        .select()
        .single()
    );
  }

  async delete(id) {
    if (!supabase) {
      throw new Error('Supabase client is not initialized');
    }

    if (!id) {
      throw new Error(`Invalid ID provided for deleting ${this.tableName}`);
    }

    return handleSupabaseError(
      supabase
        .from(this.tableName)
        .delete()
        .eq('id', id)
    ).then(() => true);
  }
}