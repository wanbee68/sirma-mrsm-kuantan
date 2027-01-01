import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const STORE_NAME = 'sirma-mrsm-kuantan';
const STATE_KEY = 'sirma-shared-state-prod-v4';

export default async (req: Request, _context: Context) => {
  const store = getStore({ name: STORE_NAME, consistency: 'strong' });

  if (req.method === 'GET') {
    try {
      const data = await store.get(STATE_KEY, { type: 'json' });
      return Response.json(
        { ok: true, state: data ?? null },
        {
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    } catch (err) {
      return Response.json(
        { ok: false, error: err instanceof Error ? err.message : 'Read error' },
        { status: 500 }
      );
    }
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    try {
      const body = await req.json();
      if (!body || typeof body !== 'object' || !Array.isArray(body.members)) {
        return Response.json(
          { ok: false, error: 'Payload tidak sah' },
          { status: 400 }
        );
      }
      const payload = {
        ...body,
        updatedAt: new Date().toISOString(),
      };
      await store.setJSON(STATE_KEY, payload);
      return Response.json(
        { ok: true, updatedAt: payload.updatedAt },
        {
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    } catch (err) {
      return Response.json(
        {
          ok: false,
          error: err instanceof Error ? err.message : 'Write error',
        },
        { status: 500 }
      );
    }
  }

  return new Response('Method Not Allowed', { status: 405 });
};

export const config: Config = {
  path: '/api/sirma-state',
};
