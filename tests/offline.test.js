import test from 'node:test';
import assert from 'node:assert/strict';

test('unconfigured portfolio stays offline and prevents owner sign-in', async () => {
  delete process.env.VITE_SUPABASE_URL;
  delete process.env.VITE_SUPABASE_ANON_KEY;
  const db = await import('../src/services/dbService.js');
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('Network must not be called in demo mode'); };
  try {
    assert.equal(db.isCloudConfigured, false);
    assert.deepEqual(await db.fetchFromCloud(), {success:false, offline:true});
    assert.equal((await db.signInOwner('demo@example.com','not-a-real-password')).success, false);
    assert.equal((await db.syncToCloud({products:[]})).success, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});