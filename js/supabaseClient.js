/**
 * VolunteerConnect — Supabase JS v2 Client Initialization & Connection Check
 * Expects @supabase/supabase-js@2 CDN and js/config.js to be loaded first.
 */
(() => {
  'use strict';

  window.sb = null;

  const cfg = window.APP_CONFIG;

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error(
      '[VolunteerConnect] Supabase JS v2 library (window.supabase) is missing. Check that the CDN script loaded before js/supabaseClient.js.'
    );
    return;
  }

  if (!cfg || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
    console.error(
      '[VolunteerConnect] Missing window.APP_CONFIG.SUPABASE_URL or SUPABASE_ANON_KEY in js/config.js.'
    );
    return;
  }

  if (cfg.SUPABASE_URL.includes('/rest/v1')) {
    console.error(
      '[VolunteerConnect] SUPABASE_URL must be the base project URL (without /rest/v1/).'
    );
    return;
  }

  try {
    window.sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  } catch (err) {
    console.error('[VolunteerConnect] Failed to initialize Supabase client:', err);
    window.sb = null;
  }

  /**
   * Verifies that window.sb is initialized and can read public data
   * from `events` or `hubs` without exposing any key values.
   * @returns {Promise<{ ok: boolean, table: string|null, rows: number, message: string }>}
   */
  window.checkSupabaseConnection = async function checkSupabaseConnection() {
    if (!window.sb) {
      const result = {
        ok: false,
        table: null,
        rows: 0,
        message: 'Supabase client (window.sb) is not initialized.'
      };
      console.error('[VolunteerConnect] Connection check failed:', result.message);
      return result;
    }

    const publicTables = ['events', 'hubs'];
    let lastError = null;

    for (const table of publicTables) {
      try {
        const { data, error } = await window.sb.from(table).select('id').limit(1);
        if (!error) {
          const rows = Array.isArray(data) ? data.length : 0;
          const result = {
            ok: true,
            table,
            rows,
            message: `Connected to Supabase and read public table "${table}" (${rows} sample row${rows === 1 ? '' : 's'} returned).`
          };
          console.info('[VolunteerConnect] Supabase OK:', result.message);
          return result;
        }
        lastError = error;
      } catch (err) {
        lastError = err;
      }
    }

    const errMsg =
      (lastError && (lastError.message || String(lastError))) ||
      'Unable to query public tables (events or hubs).';
    const result = {
      ok: false,
      table: null,
      rows: 0,
      message: `Supabase client initialized, but public read check failed: ${errMsg}`
    };
    console.warn('[VolunteerConnect] Supabase check:', result.message);
    return result;
  };
})();
