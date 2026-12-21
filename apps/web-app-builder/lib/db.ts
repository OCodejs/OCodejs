import { Pool, type PoolClient } from 'pg'
const globalForDb = globalThis as typeof globalThis & { builderPool?: Pool }
export function getDbPool() {
 const url = process.env.DATABASE_URL
 if (!url) throw new Error('DATABASE_URL is not configured')
 if (!globalForDb.builderPool) globalForDb.builderPool = new Pool({ connectionString: url, max: Number(process.env.DB_POOL_MAX ?? 5), idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000, application_name: 'ocodejs-web-app-builder', ssl: process.env.DATABASE_SSL === 'require' ? { rejectUnauthorized: true } : undefined })
 return globalForDb.builderPool
}
export async function withTenantTransaction<T>(tenantId: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
 const client = await getDbPool().connect()
 try { await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id', $1, true)",[tenantId]); const result=await work(client); await client.query('COMMIT'); return result }
 catch(e) { await client.query('ROLLBACK').catch(()=>undefined); throw e } finally { client.release() }
}
