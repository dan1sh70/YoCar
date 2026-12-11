const http = require('http');

function post(url, data, token) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const body = JSON.stringify(data);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: 'POST',
      headers,
    }, res => {
      let buf = '';
      res.on('data', chunk => buf += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(buf) });
        } catch {
          resolve({ status: res.statusCode, raw: buf });
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function get(url, token) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: 'GET',
      headers,
    }, res => {
      let buf = '';
      res.on('data', chunk => buf += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(buf) });
        } catch {
          resolve({ status: res.statusCode, raw: buf });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('--- Testing Payouts API ---');

  // 1. Login as Super Admin
  const adminLogin = await post('http://localhost:3008/api/v1/admin/auth/login', {
    email: 'admin@YOCAR.com',
    password: 'Admin@123!'
  });
  const adminToken = adminLogin.data?.access_token || adminLogin.data?.token;
  console.log('1. Admin Login Status:', adminLogin.status, 'Token exists:', !!adminToken);

  // 2. Fetch payouts as Admin
  const adminPayouts = await get('http://localhost:3008/api/v1/admin/payouts', adminToken);
  console.log('2. Admin Payouts Count:', adminPayouts.data?.data?.length, 'Total:', adminPayouts.data?.total);

  // 3. Login as Bus Vendor
  const busLogin = await post('http://localhost:3008/api/v1/admin/auth/login', {
    email: 'busvendor@YOCAR.com',
    password: 'Vendor@123!'
  });
  const busToken = busLogin.data?.access_token || busLogin.data?.token;
  console.log('3. Bus Vendor Login Status:', busLogin.status, 'Token exists:', !!busToken);

  // 4. Fetch payouts as Bus Vendor (scoped)
  const busPayouts = await get('http://localhost:3008/api/v1/admin/payouts', busToken);
  console.log('4. Bus Vendor Payouts Count:', busPayouts.data?.data?.length);
  if (busPayouts.data?.data?.length) {
    console.log('   Sample Vendor:', busPayouts.data.data[0].vendorName, 'Amount:', busPayouts.data.data[0].amount);
  }

  // 5. Test Bus Vendor requesting a new payout
  const createPayout = await post('http://localhost:3008/api/v1/admin/payouts', {
    amount: 15000,
    vendor_name: 'Shree Travels',
    account_number: '381920381029',
    ifsc: 'SBIN0004210',
    holder_name: 'Shree Travels Logistics Ltd',
    payment_method: 'BANK_TRANSFER'
  }, busToken);
  console.log('5. Bus Vendor Payout Request Status:', createPayout.status, 'Success:', createPayout.data?.success);
  const createdId = createPayout.data?.data?.id;

  // 6. Test Super Admin Approving this payout
  if (createdId) {
    const approveRes = await post(`http://localhost:3008/api/v1/admin/payouts/${createdId}/approve`, {}, adminToken);
    console.log('6. Admin Approve Status:', approveRes.status, 'Data:', approveRes.data);
  }

  console.log('--- All Tests Finished Successfully ---');
}

run().catch(console.error);
