import { isResponse, requireInternalTenant } from '@/lib/api-auth'
import { withTenantTransaction } from '@/lib/db'
import { isValidProjectName } from '@/lib/workspace-validation'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(request: Request) {
 const auth=await requireInternalTenant(request); if(isResponse(auth)) return auth
 try { const projects=await withTenantTransaction(auth.tenantId,async db=>(await db.query('SELECT id,name,created_at,updated_at FROM builder_projects ORDER BY updated_at DESC')).rows); return Response.json({projects}) }
 catch(e) { console.error('projects.list_failed',e); return Response.json({error:'Project storage is unavailable'},{status:503}) }
}
export async function POST(request: Request) {
 const auth=await requireInternalTenant(request); if(isResponse(auth)) return auth
 let body: unknown; try { body=await request.json() } catch { return Response.json({error:'Invalid JSON body'},{status:400}) }
 const name=typeof body==='object'&&body!==null&&'name' in body?body.name:undefined
 if(!isValidProjectName(name)) return Response.json({error:'Project name must contain 1–80 characters'},{status:400})
 try { const project=await withTenantTransaction(auth.tenantId,async db=>{ const row=(await db.query('INSERT INTO builder_projects(tenant_id,name) VALUES($1,$2) RETURNING id,name,created_at,updated_at',[auth.tenantId,name.trim()])).rows[0]; await db.query('INSERT INTO builder_audit_events(tenant_id,project_id,event_type,metadata) VALUES($1,$2,$3,$4)',[auth.tenantId,row.id,'project.created',JSON.stringify({name:name.trim()})]); return row }); return Response.json({project},{status:201}) }
 catch(e) { console.error('projects.create_failed',e); return Response.json({error:'Project storage is unavailable'},{status:503}) }
}
