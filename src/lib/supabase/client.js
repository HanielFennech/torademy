import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please click "Connect to Supabase" button to set up your database connection.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'x-retry-count': '0'
    }
  },
  db: {
    schema: 'public'
  },
  realtime: {
    params: {
      eventsPerSecond: 2
    }
  }
});

const RETRY_COUNT = 3;
const INITIAL_RETRY_DELAY = 1000;
const MAX_RETRY_DELAY = 10000;

// Improved connectivity check that uses the Supabase client directly
async function checkConnectivity() {
  try {
    // Use a simple health check query instead of a raw fetch
    const { data, error } = await supabase
      .from('books')
      .select('id')
      .limit(1)
      .maybeSingle();

    // If we get either data or a "no rows" error, the connection is working
    if (data || (error && error.code === 'PGRST116')) {
      return true;
    }

    // For other errors, consider the connection failed
    return false;
  } catch (error) {
    console.warn('Connectivity check failed:', error);
    return false;
  }
}

async function retryWithBackoff(operation, retries = RETRY_COUNT) {
  let lastError;
  
  for (let i = 0; i < retries; i++) {
    try {
      // Only check connectivity on retry attempts, not on the first try
      if (i > 0) {
        const isConnected = await checkConnectivity();
        if (!isConnected) {
          console.warn('Connection check failed, retrying...');
          throw new Error('No connection to Supabase. Please check your network and try again.');
        }
      }

      return await operation();
    } catch (error) {
      lastError = error;
      
      const shouldRetry = 
        error.name === 'TypeError' || 
        error.message.includes('Failed to fetch') ||
        error.code === 'PGRST301' || 
        error.code === '20P0011' ||
        (error.status >= 500 && error.status < 600);

      if (!shouldRetry || i === retries - 1) {
        break;
      }

      const delay = Math.min(
        INITIAL_RETRY_DELAY * Math.pow(2, i) * (0.5 + Math.random()),
        MAX_RETRY_DELAY
      );
      
      console.warn(`Retry attempt ${i + 1} after ${delay}ms for operation`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

export async function handleSupabaseError(promise) {
  try {
    // Skip initial connectivity check to avoid double-checking
    const { data, error } = await retryWithBackoff(async () => await promise);
    
    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }

      switch (error.code) {
        case 'PGRST301':
          throw new Error('Database connection error. Please try again later.');
        case '20P0011':
          throw new Error('Database is currently unavailable. Please try again in a few minutes.');
        case '42501':
          throw new Error('You do not have permission to access this resource.');
        case '23505':
          throw new Error('This record already exists.');
        case '23503':
          throw new Error('This operation would violate database constraints.');
        default:
          console.error('Supabase error:', error);
          throw new Error(error.message || 'An unexpected error occurred');
      }
    }

    return data;
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      console.warn('Network connectivity issue detected, returning empty data');
      return null; // Return null instead of throwing to allow app to continue
    }
    
    if (error.status === 404) {
      throw new Error('The requested resource was not found. Please check the URL and try again.');
    }
    
    if (error.status === 403) {
      throw new Error('Access denied. Please check your authentication credentials.');
    }
    
    if (error.message) {
      throw error;
    }

    console.error('Supabase operation failed:', error);
    return null; // Return null instead of throwing to allow app to continue
  }
}