import { createClient } from "@supabase/supabase-js";


// ============================================================
// AUMVEDA SUPABASE CLIENT
// ============================================================

export const SUPABASE_URL = String(
    import.meta.env.VITE_SUPABASE_URL || ""
).trim().replace(/\/+$/, "");

const supabaseAnonKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY;


// ============================================================
// ENVIRONMENT VALIDATION
// ============================================================

if (!SUPABASE_URL) {

    throw new Error(
        "VITE_SUPABASE_URL is missing from the Customer Web .env file."
    );

}


if (!supabaseAnonKey) {

    throw new Error(
        "VITE_SUPABASE_ANON_KEY is missing from the Customer Web .env file."
    );

}

// ============================================================
// SUPABASE CLIENT
// ============================================================

export const supabase = createClient(
    SUPABASE_URL,
    supabaseAnonKey,
    {
        auth: {

            // Keep the customer logged in
            // after refreshing the browser.
            persistSession: true,

            // Automatically refresh expired
            // Supabase access tokens.
            autoRefreshToken: true,

            // Required for OAuth redirect handling.
            detectSessionInUrl: true,

        },
    }
);

export function getPublicStorageUrl(bucket, ...pathSegments) {
    const encodedPath = [bucket, ...pathSegments]
        .map((segment) => encodeURIComponent(segment))
        .join("/");

    return `${SUPABASE_URL}/storage/v1/object/public/${encodedPath}`;
}

export default supabase;