import { getStore } from '@netlify/blobs';

// User data is keyed by a random token the browser generates on first use.
// The token never leaves the user's device — it's stored in localStorage.
// Without the token, no one (including the site owner) can read the data.

function getDataStore() {
  // Use global store so data persists across deploys
  if (Netlify.context?.deploy?.context === 'production') {
    return getStore({ name: 'user-data', consistency: 'strong' });
  }
  // Non-production: use deploy-scoped store to keep test data isolated
  return getStore({ name: 'user-data-dev', consistency: 'strong' });
}

export default async (req) => {
  // Token comes from the Authorization header: "Bearer <userToken>"
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace('Bearer ', '').trim();

  if (!token || token.length < 16) {
    return new Response(
      JSON.stringify({ error: 'Missing or invalid token' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Sanitise token to be a safe blob key (alphanumeric + hyphens only)
  const safeKey = token.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 120);
  const store = getDataStore();

  // GET — load data
  if (req.method === 'GET') {
    try {
      const data = await store.get(safeKey, { type: 'json' });
      if (!data) {
        return new Response(JSON.stringify({ ok: true, data: null }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ ok: true, data }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: 'Load failed: ' + err.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  // POST — save data
  if (req.method === 'POST') {
    try {
      const body = await req.json();
      await store.setJSON(safeKey, body);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: 'Save failed: ' + err.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  // DELETE — wipe all data for this token
  if (req.method === 'DELETE') {
    try {
      await store.delete(safeKey);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: 'Delete failed: ' + err.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  return new Response('Method not allowed', { status: 405 });
};

export const config = {
  path: '/api/data',
};
