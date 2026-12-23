// Connection settings come from the deployment, never the publicly writable catalogue.
import { publicSettings } from './publicSettings.js';

export const DEFAULT_SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || (typeof process !== "undefined" ? process.env.VITE_SUPABASE_URL : "") || "";
export const DEFAULT_SUPABASE_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || (typeof process !== "undefined" ? process.env.VITE_SUPABASE_ANON_KEY : "") || "";

const baseUrl = DEFAULT_SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const apiKey = DEFAULT_SUPABASE_KEY.trim();
const headers = (token = apiKey) => ({ apikey: apiKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
export const isCloudConfigured = Boolean(baseUrl && apiKey);
let ownerSession = null;
export const hasOwnerSession = () => Boolean(ownerSession && Date.now() < ownerSession.expiresAt);

export async function signInOwner(email, password) {
  if (!isCloudConfigured) return {success: false, error: "Configure a separate Supabase demo project using .env.example to try the owner dashboard."};
  try {
    ownerSession = null;
    const auth = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: headers(), body: JSON.stringify({ email, password })
    });
    if (!auth.ok) return { success: false, error: 'Unable to sign in. Check your email and password.' };
    const session = await auth.json();
    if (!session.access_token || !Number.isFinite(session.expires_in) || session.expires_in <= 0) throw new Error('Invalid session');
    const check = await fetch(`${baseUrl}/rest/v1/rpc/smokehouse_is_admin`, {
      method: 'POST', headers: headers(session.access_token), body: '{}'
    });
    if (!check.ok || await check.json() !== true) {
      await fetch(`${baseUrl}/auth/v1/logout?scope=local`, {method: 'POST', headers: headers(session.access_token)}).catch(() => {});
      return {success: false, error: 'This account is not authorized as a Smoke House administrator.'};
    }
    // Short-lived token held in memory only; no passwords or refresh tokens in storage.
    ownerSession = { token: session.access_token, expiresAt: Date.now() + session.expires_in * 1000 };
    return { success: true };
  } catch {
    return { success: false, error: 'Secure sign-in is unavailable. Please try again.' };
  }
}

export async function signOutOwner() {
  const token = ownerSession?.token;
  ownerSession = null;
  if (token) await fetch(`${baseUrl}/auth/v1/logout?scope=local`, {method: 'POST', headers: headers(token)}).catch(() => {});
}

export const syncToCloud = async (storeData) => {
  if (!hasOwnerSession()) return {success: false, error: 'Sign in to your owner account before saving changes.', provider: 'supabase'};
  const payload = {
    sections: storeData.sections || [],
    products: storeData.products || [],
    settings: publicSettings(storeData.settings),
    syncedAt: new Date().toISOString(),
    version: storeData.version || 'portfolio-v1'
  };
  try {
    const res = await fetch(`${baseUrl}/rest/v1/smokehouse_store?on_conflict=id`, {
      method: 'POST', headers: {...headers(ownerSession.token), Prefer: 'resolution=merge-duplicates'},
      body: JSON.stringify({id: 'catalog', data: payload, updated_at: payload.syncedAt})
    });
    if (!res.ok) {
      if ([401, 403].includes(res.status)) ownerSession = null;
      return {success: false, error: `Database rejected the write (${res.status}). Sign in again or contact the owner.`, provider: 'supabase'};
    }
    return {success: true, provider: 'supabase', syncedAt: payload.syncedAt};
  } catch {
    return {success: false, error: 'Cloud write failed. Check your connection and try again.', provider: 'supabase'};
  }
};

export const fetchFromCloud = async () => {
  if (!isCloudConfigured) return {success: false, offline: true};
  try {
    const res = await fetch(`${baseUrl}/rest/v1/smokehouse_store?id=eq.catalog&select=data,updated_at`, {headers: headers()});
    if (res.ok) {
      const rows = await res.json();
      if (rows?.[0]?.data) return {success: true, provider: 'supabase', data: {...rows[0].data, settings: publicSettings(rows[0].data.settings)}, updatedAt: rows[0].updated_at};
    }
  } catch { /* Keep storefront fallback when offline. */ }
  return {success: false};
};
