import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';


let supabaseClient;

dotenv.config()

export function initDB() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.warn('⚠️ Warning: SUPABASE_URL or SUPABASE_KEY environment variables are missing! API requests will fail.');
  }

  supabaseClient = createClient(
    supabaseUrl || 'https://placeholder-url.supabase.co',
    supabaseKey || 'placeholder-key'
  );

  console.log('Supabase client initialized successfully.');
}

export function getSupabase() {
  if (!supabaseClient) {
    initDB();
  }
  return supabaseClient;
}
