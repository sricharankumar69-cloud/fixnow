import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp'

export const sql = file => readFile(new URL('../' + file, import.meta.url), 'utf8')

// No connection string. Simulate only the database roles and UID provided by Auth.
export async function fixture(setup) {
  const db = new PGlite({ extensions: { uuid_ossp } })
  try {
    await db.exec(`
      SET plpgsql.check_asserts = on;
      CREATE ROLE anon;
      CREATE ROLE authenticated;
      CREATE SCHEMA auth;
      CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb);
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
        SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
      $$;
      GRANT USAGE ON SCHEMA auth TO anon,authenticated;
    `)
    if (setup) {
      await db.exec(setup)
    } else {
      await db.exec(await sql('src/lib/schema.sql'))
      await db.exec(await sql('src/lib/phase5b.sql'))
    }
    return db
  } catch (error) {
    await db.close()
    throw error
  }
}

export function asUser(db, id, statement, values = []) {
  return db.transaction(async tx => {
    await tx.exec('SET LOCAL ROLE authenticated')
    await tx.query("SELECT set_config('request.jwt.claim.sub',$1,true)", [id])
    return (await tx.query(statement, values)).rows
  })
}
