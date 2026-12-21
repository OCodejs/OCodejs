import { createHmac, timingSafeEqual } from 'node:crypto'
export type TenantContext = { tenantId: string }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
export function requireInternalTenant(req: Request): TenantContext | Response {
 const secret=process.env.BUILDER_INTERNAL_API_SECRET, ts=req.headers.get('x-builder-timestamp')??'', tenantId=req.headers.get('x-builder-tenant-id')??'', sig=req.headers.get('x-builder-signature')??''
 const n=Number(ts), now=Math.floor(Date.now()/1000)
 if(!secret || !/^\d{10}$/.test(ts) || !Number.isSafeInteger(n) || Math.abs(now-n)>300 || !UUID.test(tenantId) || !/^[a-f0-9]{64}$/i.test(sig)) return Response.json({error:'Unauthorized'},{status:401})
 const message=ts+'.'+tenantId+'.'+req.method.toUpperCase()+'.'+new URL(req.url).pathname
 const expected=createHmac('sha256',secret).update(message).digest()
 const supplied=Buffer.from(sig,'hex')
 if(supplied.length!==expected.length || !timingSafeEqual(supplied,expected)) return Response.json({error:'Unauthorized'},{status:401})
 return {tenantId}
}
export function isResponse(v: TenantContext | Response): v is Response { return v instanceof Response }
