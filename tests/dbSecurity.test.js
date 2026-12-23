import test from 'node:test';
import assert from 'node:assert/strict';
process.env.VITE_SUPABASE_URL = "https://example.invalid";
process.env.VITE_SUPABASE_ANON_KEY = "mock-public-key";
const { signInOwner, signOutOwner, hasOwnerSession, syncToCloud, fetchFromCloud } = await import("../src/services/dbService.js");
import {publicSettings} from '../src/services/publicSettings.js';
test('public catalogue settings exclude credentials and unrecognized fields', () => {
  assert.deepEqual(publicSettings({shopName:'Smoke House', adminPin:'legacy', supabaseKey:'secret', access_token:'secret', arbitrary:'x'}), {shopName:'Smoke House'});
});
test('catalogue authorization and public read', async () => {
  const actualFetch = globalThis.fetch;
  const requests = [];
  try {
    globalThis.fetch = async (url, opts={}) => {
      requests.push({url, opts});
      if (url.includes('/token?')) return Response.json({access_token:'mock-owner-token', expires_in:60});
      if (url.includes('/rpc/')) return Response.json(false);
      if (url.includes('/logout')) return new Response(null, {status:204});
      return Response.json([]);
    };
    assert.equal((await syncToCloud({products:[]})).success, false);
    assert.equal(requests.length,0);
    assert.equal((await signInOwner('test@example.com','mock-password')).success,false);
    assert.equal(hasOwnerSession(),false);
    assert.equal((await syncToCloud({products:[]})).success,false);
    requests.length=0;
    globalThis.fetch = async (url, opts={}) => {
      requests.push({url, opts});
      if(url.includes('/token?')) return Response.json({access_token:'mock-owner-token', expires_in:60});
      if(url.includes('/rpc/')) return Response.json(true);
      if(url.includes('/logout')) return new Response(null,{status:204});
      if(opts.method==='POST') return new Response(null,{status:204});
      return Response.json([{data:{products:[], settings:{shopName:'Smoke House', adminPin:'old', supabaseKey:'legacy'}},updated_at:'now'}]);
    };
    assert.equal((await signInOwner('test@example.com','mock-password')).success,true);
    assert.equal(hasOwnerSession(),true);
    assert.equal((await syncToCloud({products:[],settings:{shopName:'Smoke House',adminPin:'old'}})).success,true);
    const write=requests.find(r=>r.url.includes('on_conflict=id'));
    assert.equal(write.opts.headers.Authorization,'Bearer mock-owner-token');
    assert.deepEqual(JSON.parse(write.opts.body).data.settings,{shopName:'Smoke House'});
    assert.deepEqual((await fetchFromCloud()).data.settings,{shopName:'Smoke House'});
    await signOutOwner();
    assert.equal(hasOwnerSession(),false);
    assert.equal((await syncToCloud({products:[]})).success,false);
  } finally { await signOutOwner(); globalThis.fetch=actualFetch; }
});
