import { createClient } from '@supabase/supabase-js';

// Cliente de Supabase. La sesion se guarda en el almacenamiento local,
// por eso sigue activa al cerrar y volver a abrir la app.
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
});
