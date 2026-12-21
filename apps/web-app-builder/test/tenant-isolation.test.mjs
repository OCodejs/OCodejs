import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import pg from 'pg'

const url = process.env.DATABASE_URL_TEST
test('PostgreSQL RLS isolates tenant reads and writes', { skip: !url }, async () => {
  const pool = new pg.Pool({ connectionString: url, max: 2, ssl: process.env.DATABASE_SSL === 'require' ? { rejectUnauthorized: true } : undefined })
  const tenantA = randomUUID(), tenantB = randomUUID()
  let projectA, projectB
  async function asTenant(tenantId, fn) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId])
      const result = await fn(client)
      await client.query('COMMIT')
      return result
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally { client.release() }
  }
  try {
    const role = await pool.query('SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname=current_user')
    assert.equal(role.rows[0]?.rolsuper, false, 'test role must not be superuser')
    assert.equal(role.rows[0]?.rolbypassrls, false, 'test role must not have BYPASSRLS')

    projectA = await asTenant(tenantA, async db => (await db.query(
      "INSERT INTO builder_projects(tenant_id,name) VALUES($1,'tenant-a-test') RETURNING id", [tenantA])).rows[0].id)
    projectB = await asTenant(tenantB, async db => {
      const id = (await db.query(
        "INSERT INTO builder_projects(tenant_id,name) VALUES($1,'tenant-b-test') RETURNING id", [tenantB])).rows[0].id
      await db.query("INSERT INTO builder_audit_events(tenant_id,project_id,event_type) VALUES($1,$2,'test.b')", [tenantB, id])
      return id
    })

    await asTenant(tenantA, async db => {
      await db.query("INSERT INTO builder_project_files(tenant_id,project_id,path,content) VALUES($1,$2,'private.txt','A secret')", [tenantA, projectA])
      await db.query("INSERT INTO builder_audit_events(tenant_id,project_id,event_type) VALUES($1,$2,'test.a')", [tenantA, projectA])
      const foreignProject = await db.query('SELECT id FROM builder_projects WHERE id=$1', [projectB])
      const foreignFile = await db.query('SELECT path FROM builder_project_files WHERE project_id=$1', [projectB])
      const foreignAudit = await db.query('SELECT id FROM builder_audit_events WHERE project_id=$1', [projectB])
      assert.equal(foreignProject.rowCount, 0, 'tenant A must not read tenant B project')
      assert.equal(foreignFile.rowCount, 0, 'tenant A must not read tenant B files')
      assert.equal(foreignAudit.rowCount, 0, 'tenant A must not read tenant B audit events')
      const changed = await db.query("UPDATE builder_projects SET name='cross-tenant-write' WHERE id=$1", [projectB])
      assert.equal(changed.rowCount, 0, 'tenant A must not update tenant B project')
      await assert.rejects(
        db.query("INSERT INTO builder_project_files(tenant_id,project_id,path,content) VALUES($1,$2,'intrude.txt','x')", [tenantA, projectB]),
        error => error.code === '23503' || error.code === '42501',
        'tenant A must not attach a file to tenant B project',
      )
    })
    const visible = await asTenant(tenantB, async db => db.query('SELECT name FROM builder_projects WHERE id=$1', [projectB]))
    assert.equal(visible.rowCount, 1, 'tenant B must retain access to its own project')
  } finally {
    if (projectA) await asTenant(tenantA, async db => { await db.query('DELETE FROM builder_audit_events WHERE project_id=$1', [projectA]); await db.query('DELETE FROM builder_projects WHERE id=$1', [projectA]) })
    if (projectB) await asTenant(tenantB, async db => { await db.query('DELETE FROM builder_audit_events WHERE project_id=$1', [projectB]); await db.query('DELETE FROM builder_projects WHERE id=$1', [projectB]) })
    await pool.end()
  }
})
