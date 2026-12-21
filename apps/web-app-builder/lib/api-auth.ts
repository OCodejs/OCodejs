import { createHmac, timingSafeEqual } from 'node:crypto'
import { withTenantTransaction } from '@/lib/db'

export type TenantContext = { tenantId: string; requestId: string }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function requireInternalTenant(req: Request): Promise<TenantContext | Response> {
  const secret = process.env.BUILDER_INTERNAL_API_SECRET
  const timestamp = req.headers.get('x-builder-timestamp') ?? ''
  const tenantId = req.headers.get('x-builder-tenant-id') ?? ''
  const requestId = req.headers.get('x-builder-request-id') ?? ''
  const signature = req.headers.get('x-builder-signature') ?? ''
  const seconds = Number(timestamp)
  const now = Math.floor(Date.now() / 1000)

  if (!secret || !/^\\d{10}$/.test(timestamp) || !Number.isSafeInteger(seconds) ||
      Math.abs(now - seconds) > 300 || !UUID.test(tenantId) || !UUID.test(requestId) ||
      !/^[a-f0-9]{64}$/i.test(signature)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const pathname = new URL(req.url).pathname
  const canonical = [timestamp, tenantId, requestId, req.method.toUpperCase(), pathname].join('.')
  const expected = createHmac('sha256', secret).update(canonical).digest()
  const supplied = Buffer.from(signature, 'hex')
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await withTenantTransaction(tenantId, async db => {
      await db.query('DELETE FROM builder_request_nonces WHERE tenant_id=$1 AND expires_at < now()', [tenantId])
      await db.query(
        'INSERT INTO builder_request_nonces(tenant_id,request_id,expires_at) VALUES($1,$2,now()+interval \'10 minutes\')',
        [tenantId, requestId],
      )
    })
    return { tenantId, requestId }
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('internal_auth.replay_store_unavailable', error)
    return Response.json({ error: 'Request authorization service unavailable' }, { status: 503 })
  }
}

export function isResponse(value: TenantContext | Response): value is Response {
  return value instanceof Response
}
