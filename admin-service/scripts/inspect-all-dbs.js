const { Client } = require('pg');

async function listDbs() {
  const client = new Client({
    host: 'db.niklo.co',
    port: 5432,
    user: 'postgres',
    password: 'niklo_postgres_password',
    database: 'postgres'
  });
  await client.connect();

  const dbs = await client.query(`SELECT datname FROM pg_database WHERE datistemplate = false;`);
  console.log('DATABASES:', dbs.rows.map(r => r.datname));

  for (const db of dbs.rows.map(r => r.datname)) {
    try {
      const dbClient = new Client({
        host: 'db.niklo.co',
        port: 5432,
        user: 'postgres',
        password: 'niklo_postgres_password',
        database: db
      });
      await dbClient.connect();
      const tables = await dbClient.query(`
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE';
      `);
      console.log(`DB [${db}] Tables:`, tables.rows.map(t => t.table_name));
      for (const t of tables.rows.map(r => r.table_name)) {
        const c = await dbClient.query(`SELECT count(*) FROM "${t}"`);
        console.log(`  - ${db}.${t}: ${c.rows[0].count}`);
      }
      await dbClient.end();
    } catch (e) {
      console.log(`Could not query ${db}:`, e.message);
    }
  }

  await client.end();
}

listDbs().catch(console.error);
