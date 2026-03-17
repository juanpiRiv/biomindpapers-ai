import { createBrowserClient as createBrowserSupabaseClient } from "@supabase/ssr";
import { createServerClient as createServerSupabaseClient } from "@supabase/ssr";
import type { CookieOptions } from "@supabase/ssr";

function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return "https://placeholder.supabase.co";
  return url;
}

function getSupabaseAnonKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) return "placeholder-key";
  return key;
}

/**
 * Create a Supabase client for use in the browser (Client Components).
 */
export function createBrowserClient() {
  return createBrowserSupabaseClient(getSupabaseUrl(), getSupabaseAnonKey());
}

/**
 * Create a Supabase client for use in Next.js Server Components / Route Handlers.
 * Accepts the cookieStore from `cookies()` in next/headers.
 */
export function createServerClient(
  cookieStore: {
    get: (name: string) => { name: string; value: string } | undefined;
    set: (name: string, value: string, options?: CookieOptions) => void;
    remove: (name: string, options?: CookieOptions) => void;
  },
) {
  return createServerSupabaseClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set(name, value, options);
        } catch {
          // The `set` method may throw in Server Components —
          // this can safely be ignored when the middleware refreshes sessions.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.remove(name, options);
        } catch {
          // Same as above.
        }
      },
    },
  });
}
