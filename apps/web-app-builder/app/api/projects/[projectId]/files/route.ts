import { isResponse, requireInternalTenant } from '@/lib/api-auth'
import { withTenantTransaction } from '@/lib/db'
import { MAX_FILE_BYTES, normalizeProjectPath } from '@/lib/workspace-validation'
import type { PoolClient } from 'pg'
export const runtime='nodejs'
export const dynamic='force-dynamic'
type Context={params:Promise<{projectId:string}>}
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
async function exists(db:PoolClient,id:string){return UUID.test(id)&&(await db.query('SELECT id FROM builder_projects WHERE id=$1',[id])).rowCount===1}
export async function GET(request:Request,context:Context){
 const auth=await requireInternalTenant(request); if(isResponse(auth))return auth; const {projectId}=await context.params
 try { const result=await withTenantTransaction(auth.tenantId,async db=>{ if(!await exists(db,projectId))return null; const raw=new URL(request.url).searchParams.get('path'); if(raw!==null){const path=normalizeProjectPath(raw);if(!path)return {invalid:true as const};return {file:(await db.query('SELECT path,content,octet_length(content) AS size_bytes,updated_at FROM builder_project_files WHERE project_id=$1 AND path=$2',[projectId,path])).rows[0]??null}} return {files:(await db.query('SELECT path,octet_length(content) AS size_bytes,updated_at FROM builder_project_files WHERE project_id=$1 ORDER BY path LIMIT 1000',[projectId])).rows} }); if(result===null)return Response.json({error:'Project not found'},{status:404}); if('invalid' in result)return Response.json({error:'Invalid file path'},{status:400}); return Response.json(result) }
 catch(e){console.error('files.read_failed',e);return Response.json({error:'Project storage is unavailable'},{status:503})}
}
export async function PUT(request:Request,context:Context){
 const auth=await requireInternalTenant(request);if(isResponse(auth))return auth;const {projectId}=await context.params
 if(Number(request.headers.get('content-length')??0)>MAX_FILE_BYTES+8192)return Response.json({error:'Request body too large'},{status:413})
 let body:unknown;try{body=await request.json()}catch{return Response.json({error:'Invalid JSON body'},{status:400})}
 const pathValue=typeof body==='object'&&body!==null&&'path'in body?body.path:undefined,content=typeof body==='object'&&body!==null&&'content'in body?body.content:undefined
 const path=normalizeProjectPath(pathValue);if(!path)return Response.json({error:'Invalid file path'},{status:400});if(typeof content!=='string')return Response.json({error:'Content must be a string'},{status:400})
 const size=Buffer.byteLength(content,'utf8');if(size>MAX_FILE_BYTES)return Response.json({error:'File exceeds 1 MiB limit'},{status:413})
 try{const file=await withTenantTransaction(auth.tenantId,async db=>{if(!await exists(db,projectId))return null;const row=(await db.query('INSERT INTO builder_project_files(tenant_id,project_id,path,content) VALUES($1,$2,$3,$4) ON CONFLICT(project_id,path) DO UPDATE SET content=EXCLUDED.content,updated_at=now() RETURNING path,octet_length(content) AS size_bytes,updated_at',[auth.tenantId,projectId,path,content])).rows[0];await db.query('INSERT INTO builder_audit_events(tenant_id,project_id,event_type,metadata) VALUES($1,$2,$3,$4)',[auth.tenantId,projectId,'file.written',JSON.stringify({path,sizeBytes:size})]);return row});if(file===null)return Response.json({error:'Project not found'},{status:404});return Response.json({file})}
 catch(e){console.error('files.write_failed',e);return Response.json({error:'Project storage is unavailable'},{status:503})}
}
export async function DELETE(request:Request,context:Context){
 const auth=await requireInternalTenant(request);if(isResponse(auth))return auth;const {projectId}=await context.params;const path=normalizeProjectPath(new URL(request.url).searchParams.get('path'));if(!path)return Response.json({error:'Valid path query parameter required'},{status:400})
 try{const deleted=await withTenantTransaction(auth.tenantId,async db=>{if(!await exists(db,projectId))return null;const result=await db.query('DELETE FROM builder_project_files WHERE project_id=$1 AND path=$2 RETURNING path',[projectId,path]);if(result.rowCount)await db.query('INSERT INTO builder_audit_events(tenant_id,project_id,event_type,metadata) VALUES($1,$2,$3,$4)',[auth.tenantId,projectId,'file.deleted',JSON.stringify({path})]);return result.rowCount===1});if(deleted===null)return Response.json({error:'Project not found'},{status:404});if(!deleted)return Response.json({error:'File not found'},{status:404});return Response.json({deleted:true,path})}
 catch(e){console.error('files.delete_failed',e);return Response.json({error:'Project storage is unavailable'},{status:503})}
}
