const bcrypt = require('bcrypt');
const { Client } = require('pg');

const client = new Client({
  host: 'db.YOCAR.co',
  port: 5432,
  user: 'postgres',
  password: 'YOCAR_postgres_password',
  database: 'postgres'
});

async function main() {
  await client.connect();

  // 1. Ensure Bus Operator and Hotel Manager roles exist
  const busRole = await client.query(`
    INSERT INTO admin_roles (id, name, description, permissions, created_at, updated_at)
    VALUES (
      'a1111111-2222-3333-4444-555555555555',
      'Bus Vendor',
      'Bus operator vendor portal access',
      '["read:buses","write:buses","read:routes","write:routes","read:schedules","write:schedules","read:bookings","read:payouts"]',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, permissions = EXCLUDED.permissions
    RETURNING id;
  `);

  const hotelRole = await client.query(`
    INSERT INTO admin_roles (id, name, description, permissions, created_at, updated_at)
    VALUES (
      'b2222222-3333-4444-5555-666666666666',
      'Hotel Manager',
      'Hotel & Resort manager portal access',
      '["read:hotels","write:hotels","read:rooms","write:rooms","read:bookings","read:reviews","read:payouts"]',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, permissions = EXCLUDED.permissions
    RETURNING id;
  `);

  const passHash = await bcrypt.hash('Vendor@123!', 10);
  const adminPassHash = await bcrypt.hash('Admin@123!', 10);

  // Update super admin password
  await client.query(`UPDATE admin_users SET password_hash = $1 WHERE email = 'admin@YOCAR.com';`, [adminPassHash]);
  console.log('Admin password set to Admin@123!');

  // Seed Bus Vendor Account (Mahesh Patel / Shree Travels)
  await client.query(`
    INSERT INTO admin_users (id, email, name, password_hash, is_active, role_id, created_at, updated_at)
    VALUES (
      'c3333333-4444-5555-6666-777777777777',
      'busvendor@YOCAR.com',
      'Mahesh Patel',
      $1,
      true,
      'a1111111-2222-3333-4444-555555555555',
      NOW(), NOW()
    )
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role_id = EXCLUDED.role_id, password_hash = EXCLUDED.password_hash;
  `, [passHash]);
  console.log('Bus Vendor user ready: busvendor@YOCAR.com / Vendor@123!');

  // Seed Hotel Manager Account (Rohan Patel / Sea Adventure & Resort)
  await client.query(`
    INSERT INTO admin_users (id, email, name, password_hash, is_active, role_id, created_at, updated_at)
    VALUES (
      'd4444444-5555-6666-7777-888888888888',
      'hotelmanager@YOCAR.com',
      'Rohan Patel',
      $1,
      true,
      'b2222222-3333-4444-5555-666666666666',
      NOW(), NOW()
    )
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role_id = EXCLUDED.role_id, password_hash = EXCLUDED.password_hash;
  `, [passHash]);
  console.log('Hotel Manager user ready: hotelmanager@YOCAR.com / Vendor@123!');

  const users = await client.query(`
    SELECT a.id, a.email, a.name, r.name as role_name 
    FROM admin_users a 
    JOIN admin_roles r ON a.role_id = r.id;
  `);
  console.log('ALL ADMIN & VENDOR USERS:', users.rows);

  await client.end();
}

main().catch(err => {
  console.error(err);
  client.end();
});
